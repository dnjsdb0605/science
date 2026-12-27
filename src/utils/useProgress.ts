import { useEffect, useRef, useState } from 'react';
import { currentUser, finishLogin, logout, pull, push, returning, SignedOut } from './account.ts';
import type { User } from './account.ts';
import { blank, drop, load, merge, parse, save } from './progress.ts';
import type { Progress } from './progress.ts';

/** 저장 상태: 아직 안 함 · 올리는 중 · 올렸어요 · 못 올렸어요 */
export type SaveState = '' | 'saving' | 'saved' | 'error';

/**
 * 진도와 로그인. 로그인하지 않은 진도와 로그인한 사람의 진도를 이 기기에 따로 두고,
 * 실험이나 한 판을 마칠 때마다 서버 것과 합쳐서(더 좋은 기록) 올려요.
 */
export function useProgress() {
  const [user, setUser] = useState<User | null>(currentUser);
  const [progress, setProgress] = useState<Progress>(() => load(user?.id));
  const [saveState, setSaveState] = useState<SaveState>('');
  const [message, setMessage] = useState('');
  // 기다리는 사이에 바뀔 수 있어서 가장 새로운 값을 따로 쥐고 있어요.
  const who = useRef(user);
  const latest = useRef(progress);
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));

  const show = (u: User | null, p: Progress) => {
    who.current = u;
    latest.current = p;
    setUser(u);
    setProgress(p);
  };

  const syncOnce = async (u: User): Promise<boolean> => {
    if (who.current?.id !== u.id) return false;
    setSaveState('saving');
    try {
      const server = await pull(u);
      if (who.current?.id !== u.id) return false;
      const theirs = server ? parse(JSON.stringify(server)) : latest.current;
      const both = merge(theirs, latest.current);
      save(both, u.id);
      show(u, both);
      await push(u, both);
      if (who.current?.id === u.id) setSaveState('saved');
      return true;
    } catch (e) {
      if (who.current?.id !== u.id) return false;
      setSaveState('error');
      // 못 올린 진도는 이 기기에 남아 있다가 다시 로그인하면 합쳐져요.
      if (e instanceof SignedOut) {
        show(null, load());
        setSaveState('');
        setMessage('로그인이 끝났어요. 다시 로그인하면 이어서 할 수 있어요.');
      }
      return false;
    }
  };
  /** 하나가 끝난 뒤에 다음 것을 올려요 */
  const sync = (u: User) => (queue.current = queue.current.then(() => syncOnce(u)));

  useEffect(() => {
    const start = async () => {
      if (returning) {
        try {
          const { move } = await finishLogin();
          const u = currentUser();
          if (!u) throw new Error('로그인하지 못했어요. 다시 해 주세요.');
          let mine = load(u.id);
          if (move) {
            mine = merge(load(), mine);
            save(mine, u.id);
            save({ ...blank(), term: mine.term });
          }
          show(u, mine);
        } catch (e) {
          setMessage((e as Error).message);
        }
      }
      if (who.current) sync(who.current);
    };
    start();
    const again = () => who.current && sync(who.current);
    window.addEventListener('online', again);
    return () => window.removeEventListener('online', again);
  }, []);

  /** 진도를 바꾸고, 로그인했으면 서버에도 올려요 */
  const change = (f: (p: Progress) => Progress) => {
    // 다른 탭에서 저장한 것을 지우지 않게, 바꾸기 바로 전에 다시 읽어요
    const next = f({ ...load(who.current?.id), term: latest.current.term });
    save(next, who.current?.id);
    show(who.current, next);
    if (who.current) sync(who.current);
  };

  const signOut = async () => {
    const u = who.current;
    if (!u) return;
    // 인터넷이 느려도 오래 붙잡지 않아요. 다 올렸을 때만 이 기기에서 지워요.
    const done = await Promise.race([sync(u), new Promise<boolean>((r) => setTimeout(() => r(false), 4000))]);
    logout();
    if (done) drop(u.id);
    show(null, load());
    setSaveState('');
  };

  return { user, progress, change, saveState, message, clearMessage: () => setMessage(''), signOut };
}
