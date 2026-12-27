// 진도는 이 기기(localStorage)에 저장하고, 로그인한 사람의 것만 서버에도 올려요(useProgress.ts). 키와 형식은 바꾸지 않고 더하기만 해요.
import { TERMS } from '../data/curriculum.ts';
import type { Term } from '../data/curriculum.ts';

/** 로그인한 사람의 진도는 'science_v1:계정번호'에 따로 두어서 다른 사람 것과 섞이지 않아요 */
const keyOf = (id?: string) => (id ? `science_v1:${id}` : 'science_v1');

export interface Progress {
  v: 1;
  term: Term;
  /** 단원마다 가장 많이 받은 별 (1~3) */
  stars: Record<string, number>;
  /** 끝낸 실험 '단원/실험'마다 끝낸 횟수. 수첩에 붙어요 */
  labs: Record<string, number>;
  /** 알게 된 것 문장을 모두 완성한 단원 */
  known: Record<string, number>;
  /** 날짜(2026-12-25)마다 한 실험과 푼 문제 수 */
  days: Record<string, number>;
}

export const blank = (): Progress => ({ v: 1, term: '3-1', stars: {}, labs: {}, known: {}, days: {} });

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const numbers = (x: unknown): Record<string, number> =>
  isObj(x)
    ? Object.fromEntries(Object.entries(x).filter((e): e is [string, number] => Number.isFinite(e[1]) && (e[1] as number) > 0))
    : {};

/** 저장된 글을 읽어요. 모르는 값은 그대로 두고, 망가진 값은 빈 값으로 바꿔요. */
export function parse(raw: string | null): Progress {
  try {
    const x: unknown = JSON.parse(raw ?? '');
    if (!isObj(x)) return blank();
    const term = TERMS.find((t) => t === x.term) ?? '3-1';
    return { ...x, v: 1, term, stars: numbers(x.stars), labs: numbers(x.labs), known: numbers(x.known), days: numbers(x.days) };
  } catch {
    return blank();
  }
}

export function load(id?: string): Progress {
  try {
    return parse(localStorage.getItem(keyOf(id)));
  } catch {
    return blank();
  }
}

export function save(p: Progress, id?: string): void {
  try {
    localStorage.setItem(keyOf(id), JSON.stringify(p));
  } catch {
    // 저장이 막힌 브라우저에서도 공부는 할 수 있어요.
  }
}

/** 로그아웃할 때 이 기기에서 그 사람의 진도를 지워요 */
export function drop(id: string): void {
  try {
    localStorage.removeItem(keyOf(id));
  } catch {
    // 지우지 못해도 로그아웃은 돼요.
  }
}

const most = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
};
/** 두 진도를 합쳐요. 어느 쪽 기록도 줄어들지 않아요. 고른 학기는 b를 따르고, b가 아직 공부한 적이 없으면 a를 따라요 */
export const merge = (a: Progress, b: Progress): Progress => ({
  ...a, ...b,
  term: Object.keys(b.days).length ? b.term : a.term,
  stars: most(a.stars, b.stars), labs: most(a.labs, b.labs), known: most(a.known, b.known), days: most(a.days, b.days),
});

/** 그 기기 시각으로 오늘 날짜 */
export const dayKey = (d = new Date()): string => d.toLocaleDateString('sv-SE');

const studied = (p: Progress, n: number, now: Date) => ({ ...p.days, [dayKey(now)]: (p.days[dayKey(now)] ?? 0) + n });

/** 연속으로 공부한 날. 오늘 아직 안 했으면 어제까지 세요. */
export function streak(days: Record<string, number>, now = new Date()): number {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayKey(d)] > 0) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** 10문제 가운데 맞힌 수로 별을 정해요. */
export const starsFor = (correct: number): number => (correct >= 10 ? 3 : correct >= 8 ? 2 : correct >= 6 ? 1 : 0);

export const labKey = (unit: string, lab: string) => `${unit}/${lab}`;

export function finishLab(p: Progress, unit: string, lab: string, now = new Date()): Progress {
  const k = labKey(unit, lab);
  return { ...p, labs: { ...p.labs, [k]: (p.labs[k] ?? 0) + 1 }, days: studied(p, 1, now) };
}

export const finishKnown = (p: Progress, unit: string): Progress => ({ ...p, known: { ...p.known, [unit]: 1 } });

/** 한 판을 마치면 불러요. 별은 줄어들지 않아요. */
export function finishQuiz(p: Progress, unit: string, correct: number, solved: number, now = new Date()): Progress {
  const s = Math.max(p.stars[unit] ?? 0, starsFor(correct));
  return { ...p, stars: s ? { ...p.stars, [unit]: s } : p.stars, days: studied(p, solved, now) };
}
