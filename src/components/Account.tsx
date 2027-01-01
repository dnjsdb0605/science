import { useEffect, useRef, useState } from 'react';
import { login } from '../utils/account.ts';
import type { User } from '../utils/account.ts';
import { load } from '../utils/progress.ts';
import type { SaveState } from '../utils/useProgress.ts';

interface Props {
  user: User | null;
  saveState: SaveState;
  streak: number;
  message: string;
  onClose: () => void;
  onSignOut: () => Promise<void>;
}

const STATE: Record<SaveState, string> = {
  '': '실험이나 문제 한 판을 마칠 때마다 저장해요.',
  saving: '저장하는 중이에요…',
  saved: '저장했어요. 다른 기기에서 로그인하면 이어서 할 수 있어요.',
  error: '아직 올리지 못했어요. 이 기기에 잘 두었다가 다시 올릴게요.',
};

/** 맨 위의 로그인 단추와 그 창 */
export function Account({ user, saveState, streak, message, onClose, onSignOut }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const [move, setMove] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [age, setAge] = useState<'' | 'over' | 'under'>(''); // 저장하지 않고, 창을 열 때마다 새로 물어요

  useEffect(() => {
    if (message && !box.current!.open) box.current!.showModal();
  }, [message]);

  const guest = load();
  const hasGuest = Object.keys(guest.days).length > 0;

  const go = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await login(hasGuest && move);
    } catch {
      setBusy(false);
      setFailed(true);
    }
  };
  const out = async () => {
    setBusy(true);
    await onSignOut();
    setBusy(false);
    box.current!.close();
  };

  return (
    <>
      <button type="button" className="account" onClick={() => { setBusy(false); setAge(''); box.current!.showModal(); }} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="12" cy="8" r="4.2" />
          <path d="M4 20.5c.8-4.4 3.8-6.5 8-6.5s7.2 2.1 8 6.5" />
        </svg>
        <span>{user ? `${user.name}님` : '로그인'}</span>
        {saveState === 'error' && <i role="img" aria-label="아직 저장하지 못했어요" />}
      </button>
      <dialog ref={box} className="login" aria-labelledby="login-title" onClose={onClose}>
        {user ? (
          <>
            <h2 id="login-title">{user.name}님, 반가워요!</h2>
            <p>연속 <b>{streak}</b>일째 공부하고 있어요.</p>
            <p role="status">{STATE[saveState]}</p>
            <p className="small">함께 쓰는 기기라면 공부를 마치고 꼭 로그아웃해 주세요.</p>
            <div className="login-buttons">
              <button type="button" className="main-button" onClick={() => box.current!.close()}>계속 공부해요</button>
              <button type="button" className="sub-button" disabled={busy} onClick={out}>{busy ? '저장하고 있어요…' : '로그아웃'}</button>
            </div>
          </>
        ) : (
          <>
            <h2 id="login-title">구글로 로그인</h2>
            {(message || failed) && <p className="login-alert" role="alert">{message || '로그인 화면을 열지 못했어요. 다시 눌러 주세요.'}</p>}
            <p>로그인하면 별과 관찰 수첩, 공부한 날이 저장돼서 <b>다른 기기에서도 이어서</b> 할 수 있어요. 로그인하지 않아도 공부는 그대로 할 수 있어요.</p>
            <fieldset className="login-age">
              <legend>만 나이를 골라 주세요. 로그인은 만 14세부터 할 수 있어요.</legend>
              <div>
                <label><input type="radio" name="age" checked={age === 'under'} onChange={() => setAge('under')} />14세 미만</label>
                <label><input type="radio" name="age" checked={age === 'over'} onChange={() => setAge('over')} />14세 이상</label>
              </div>
            </fieldset>
            <div role="status">
              {age === 'under' && <p className="login-care">로그인하지 않고 바로 공부해요! 기록은 <b>이 기기에</b> 저장돼요.</p>}
            </div>
            {hasGuest && age === 'over' && (
              <label className="login-move">
                <input type="checkbox" checked={move} onChange={(e) => setMove(e.target.checked)} />
                <span>이 기기에서 공부한 기록을 내 계정으로 옮겨요<small>다른 친구가 공부한 기록이면 체크를 빼 주세요.</small></span>
              </label>
            )}
            <div className="login-buttons">
              <button type="button" className="main-button" disabled={busy || age !== 'over'} onClick={go}>{busy ? '여는 중…' : '구글로 로그인'}</button>
              <button type="button" className="sub-button" onClick={() => box.current!.close()}>{age === 'under' ? '공부하러 가기' : '닫기'}</button>
            </div>
            <p className="small"><a href="https://www.1you.kr/privacy/" target="_blank" rel="noopener">개인정보처리방침 보기</a></p>
          </>
        )}
      </dialog>
    </>
  );
}
