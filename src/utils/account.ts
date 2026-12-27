// 구글 로그인과 진도 올리기 (Supabase). 로그인하지 않으면 서버에 아무것도 보내지 않아요.
// 수학교실·영어교실·한자교실과 같은 프로젝트를 쓰지만 표(science_progress)와 로그인 열쇠(science_session)는 따로예요.
import type { Progress } from './progress.ts';

const URL_ = 'https://hnhbaagqvzgjndaxskua.supabase.co';
const KEY = 'sb_publishable_IrqcaCntBiv-XGecc3NqYw_f0rvHfdL'; // 공개용 키예요. 표의 규칙(RLS)이 본인 기록만 열어 줘요
const SESSION = 'science_session';
const WAIT = 'science_login'; // 구글에 다녀오는 동안만 쓰는 값 (sessionStorage)

export interface User {
  id: string;
  name: string;
}
interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
}
interface Wait {
  verifier: string;
  back: string;
  move: boolean;
}

const now = () => Math.floor(Date.now() / 1000);

function getSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) ?? 'null');
    return s?.access_token ? s : null;
  } catch {
    return null;
  }
}
function setSession(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION, JSON.stringify(s));
    else localStorage.removeItem(SESSION);
  } catch {
    // 저장이 막힌 브라우저에서는 로그인이 이어지지 않아요.
  }
}

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function currentUser(): User | null {
  try {
    const body = getSession()!.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const u = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0))));
    if (typeof u.sub !== 'string') return null;
    const name = u.user_metadata?.full_name || u.user_metadata?.name;
    return { id: u.sub, name: typeof name === 'string' ? name : '나' };
  } catch {
    return null;
  }
}

const post = (path: string, body: object, token?: string) =>
  fetch(`${URL_}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });

async function keepSession(r: Response) {
  const d = await r.json();
  setSession({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at ?? now() + d.expires_in });
}

/** 구글 로그인 화면으로 가요. move: 이 기기에서 공부한 기록을 계정으로 옮길지 */
export async function login(move: boolean): Promise<void> {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const wait: Wait = { verifier, back: location.hash, move };
  sessionStorage.setItem(WAIT, JSON.stringify(wait));
  const q = new URLSearchParams({
    provider: 'google',
    redirect_to: location.origin + location.pathname,
    code_challenge: base64url(new Uint8Array(hash)),
    code_challenge_method: 's256',
    prompt: 'select_account', // 함께 쓰는 기기에서 다른 사람 계정으로 들어가지 않게 늘 고르게 해요
  });
  location.assign(`${URL_}/auth/v1/authorize?${q}`);
}

// 구글에서 돌아온 주소(?code=… 또는 ?error=…)를 화면이 뜨기 전에 읽고 지워요.
const came = new URLSearchParams(location.search);
let wait: Wait | null = null;
if (came.has('code') || came.has('error')) {
  try {
    wait = JSON.parse(sessionStorage.getItem(WAIT) ?? 'null');
    sessionStorage.removeItem(WAIT);
  } catch {
    wait = null;
  }
  history.replaceState(null, '', location.pathname + (wait?.back ?? ''));
}
/** 구글에서 돌아오는 중인지 */
export const returning = came.has('code') || came.has('error');

/** 로그인을 마무리해요. 옮길지 여부를 돌려주고, 실패하면 까닭을 던져요. */
export async function finishLogin(): Promise<{ move: boolean }> {
  if (came.get('error') === 'access_denied') throw new Error('로그인을 마치지 않았어요.');
  const code = came.get('code');
  if (!code || !wait) throw new Error('로그인하지 못했어요. 다시 해 주세요.');
  const r = await post('token?grant_type=pkce', { auth_code: code, code_verifier: wait.verifier }).catch(() => null);
  if (!r?.ok) throw new Error('로그인하지 못했어요. 다시 해 주세요.');
  await keepSession(r);
  return { move: wait.move };
}

/** 로그인이 끝나서 다시 로그인해야 해요 */
export class SignedOut extends Error {}

let refreshing: Promise<void> | null = null;
async function token(): Promise<string> {
  const s = getSession();
  if (!s) throw new SignedOut();
  if (s.expires_at - 60 > now()) return s.access_token;
  refreshing ??= post('token?grant_type=refresh_token', { refresh_token: s.refresh_token })
    .then(async (r) => {
      if (r.ok) return keepSession(r);
      if (r.status < 500 && r.status !== 429) {
        setSession(null);
        throw new SignedOut();
      }
      throw new Error(`refresh ${r.status}`);
    })
    .finally(() => { refreshing = null; });
  await refreshing;
  return getSession()!.access_token;
}

async function table(query: string, init: RequestInit = {}): Promise<Response> {
  const r = await fetch(`${URL_}/rest/v1/science_progress?${query}`, {
    ...init,
    headers: { apikey: KEY, Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json', ...init.headers },
  });
  if (!r.ok) throw new Error(`save ${r.status}`);
  return r;
}

/** 서버에 있는 내 진도. 처음이면 null */
export async function pull(user: User): Promise<unknown> {
  const rows = await (await table(`select=data&user_id=eq.${user.id}`)).json();
  return rows[0]?.data ?? null;
}

export async function push(user: User, data: Progress): Promise<void> {
  await table('on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: user.id, data }),
  });
}

/** 이 기기에서만 로그아웃해요. 다른 기기와 다른 교실은 그대로예요. */
export function logout(): void {
  const s = getSession();
  setSession(null);
  if (s) post('logout?scope=local', {}, s.access_token).catch(() => {});
}
