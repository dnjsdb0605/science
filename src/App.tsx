import { useEffect, useRef, useState } from 'react';
import { UNITS, termName } from './data/curriculum.ts';
import type { Term, Unit } from './data/curriculum.ts';
import { CONTENT } from './data/content.ts';
import { finishKnown, finishLab, finishQuiz, streak } from './utils/progress.ts';
import { useProgress } from './utils/useProgress.ts';
import { Account } from './components/Account.tsx';
import { World } from './components/World.tsx';
import { STEPS, UnitScreen } from './components/UnitScreen.tsx';
import type { StepId } from './components/UnitScreen.tsx';
import { Notebook } from './components/Notebook.tsx';
import { BoardScreen } from './components/BoardScreen.tsx';
import { PrintScreen } from './components/PrintScreen.tsx';
import { SheetScreen } from './components/SheetScreen.tsx';
import { Star } from './components/icons.tsx';

type Route =
  | { name: 'home' } | { name: 'notebook' } | { name: 'print'; unit: Unit }
  | { name: 'sheets'; term: Term }
  | { name: 'board'; unit: Unit; lab?: string }
  | { name: 'unit'; unit: Unit; step: StepId; lab?: string };

// 주소: #/ 처음 화면 · #/force 단원 · #/force/lab/push 실험 · #/notebook 수첩 · #/print/force 인쇄 · #/sheets/3-1 관찰 기록지 묶음 · #/board/force/push 전자칠판
function readRoute(): Route {
  const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/');
  const open = (id: string) => UNITS.find((u) => u.id === id && u.ready);
  if (a === 'notebook') return { name: 'notebook' };
  const sheets = UNITS.find((u) => u.term === b && u.ready);
  if (a === 'sheets' && sheets) return { name: 'sheets', term: sheets.term };
  if (a === 'print' && open(b)) return { name: 'print', unit: open(b)! };
  const labOf = (u: Unit) => CONTENT[u.id].labs.find((l) => l.id === c)?.id;
  if (a === 'board' && open(b)) return { name: 'board', unit: open(b)!, lab: labOf(open(b)!) };
  const unit = open(a);
  if (!unit) return { name: 'home' };
  const step = STEPS.find((s) => s.id === b)?.id ?? 'wonder';
  return { name: 'unit', unit, step, lab: labOf(unit) };
}

export default function App() {
  const { user, progress, change, saveState, message, clearMessage, signOut } = useProgress();
  const [route, setRoute] = useState(readRoute);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const onHash = () => {
      const next = readRoute();
      setRoute(next);
      if (next.name !== 'home') scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = 'unit' in route ? `${route.unit.title} · 1you 과학교실` : route.name === 'sheets' ? `${termName(route.term)} 관찰 기록지 · 1you 과학교실` : route.name === 'notebook' ? '관찰 수첩 · 1you 과학교실' : '1you 과학교실';
  }, [route]);

  const starCount = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const id = route.name === 'unit' ? route.unit.id : '';

  if (route.name === 'board') return <div className={`app in-${route.unit.place}`}><BoardScreen unit={route.unit} lab={route.lab} /></div>;

  return (
    <div className={`app ${route.name === 'unit' ? `in-${route.unit.place}` : `on-${route.name}`}`}>
      <header className="top">
        <a className="brand" href="#/"><img src="./icon.svg" alt="" width="32" height="32" /><span><span className="brand-1you">1you </span>과학교실</span></a>
        <ul className="stats" aria-label="내 기록">
          <li>연속 <b>{streak(progress.days)}</b>일</li>
          <li><Star on /><span className="wide">별 </span><b>{starCount}</b>개</li>
          <li><a href="#/notebook">수첩 <b>{Object.keys(progress.labs).length}</b>장</a></li>
          <li><Account user={user} saveState={saveState} streak={streak(progress.days)} message={message} onClose={clearMessage} onSignOut={signOut} /></li>
        </ul>
      </header>
      <main ref={main} tabIndex={-1}>
        {route.name === 'home' && <World progress={progress} onTerm={(term) => change((p) => ({ ...p, term }))} />}
        {route.name === 'notebook' && <Notebook progress={progress} />}
        {route.name === 'sheets' && <SheetScreen key={route.term} term={route.term} />}
        {route.name === 'print' && <PrintScreen unit={route.unit} />}
        {route.name === 'unit' && (
          <UnitScreen
            key={id} unit={route.unit} step={route.step} lab={route.lab} progress={progress}
            onLab={(lab) => change((p) => finishLab(p, id, lab))}
            onKnown={() => change((p) => finishKnown(p, id))}
            onQuiz={(correct, solved) => change((p) => finishQuiz(p, id, correct, solved))}
          />
        )}
      </main>
      {route.name !== 'print' && route.name !== 'sheets' && (
        <footer>
          <p>{user ? '기록은 내 계정에 저장돼요.' : '로그인하지 않으면 기록은 이 기기에만 저장돼요.'}</p>
          <p>만든 사람 <a href="https://www.1you.kr/">1you</a></p>
        </footer>
      )}
    </div>
  );
}
