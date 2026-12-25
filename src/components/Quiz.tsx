import { useEffect, useRef, useState } from 'react';
import type { Question, Table } from '../data/types.ts';
import { ROUND, makeRound } from '../utils/quiz.ts';
import { starsFor } from '../utils/progress.ts';
import { Mark, Stars } from './icons.tsx';

export const DataTable = ({ table }: { table: Table }) => (
  <table className="data">
    <thead><tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j}>{x}</td>)}</tr>)}</tbody>
  </table>
);

const Track = ({ marks }: { marks: boolean[] }) => (
  <ol className="track" aria-label={`${ROUND}문제 가운데 ${marks.length}문제를 풀었어요`}>
    {Array.from({ length: ROUND }, (_, i) => <li key={i} className={marks[i] === undefined ? '' : marks[i] ? 'right' : 'wrong'}>{marks[i] !== undefined && <Mark right={marks[i]} />}</li>)}
  </ol>
);

interface Props {
  unitId: string;
  pool: Question[];
  onFinish: (correct: number, solved: number) => void;
}

export function Quiz({ unitId, pool, onFinish }: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [picks, setPicks] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const q = questions[at] as Question | undefined;
  const picked = picks[at] as string | undefined;

  useEffect(() => {
    if (picked) {
      next.current?.focus({ preventScroll: true });
      next.current?.parentElement?.scrollIntoView({ block: 'nearest' });
    }
    else title.current?.focus({ preventScroll: true });
  }, [at, picked, questions]);

  const start = () => {
    setQuestions(makeRound(pool));
    setPicks([]);
    setAt(0);
  };
  const pick = (c: string) => {
    if (!q || picked) return;
    const all = [...picks, c];
    setPicks(all);
    if (all.length === questions.length) onFinish(all.filter((x, i) => x === questions[i].answer).length, all.length);
  };
  const marks = picks.map((x, i) => x === questions[i].answer);

  if (!questions.length)
    return (
      <section className="sheet">
        <h2>10문제를 풀어 봐요</h2>
        <p>실험 결과를 읽고 답하는 문제가 다섯 개 들어 있어요. 6문제를 맞히면 별 1개, 8문제는 2개, 모두 맞히면 3개예요.</p>
        <div className="next-row"><button type="button" className="main-button" onClick={start}>시작하기</button></div>
      </section>
    );

  if (!q) {
    const correct = marks.filter(Boolean).length;
    const missed = questions.filter((_, i) => !marks[i]);
    return (
      <section className="sheet quiz-end">
        <Track marks={marks} />
        <Stars n={starsFor(correct)} />
        <h2 ref={title} tabIndex={-1}>10문제 가운데 {correct}문제를 맞혔어요</h2>
        {starsFor(correct) === 0 && <p>실험을 다시 해 보고 풀면 더 쉬워요.</p>}
        {missed.length > 0 && (
          <>
            <h3>다시 볼 문제</h3>
            <ul className="missed">{missed.map((x) => <li key={x.id}><p>{x.ask}</p><p><b>{x.answer}</b></p><p>{x.why}</p></li>)}</ul>
          </>
        )}
        <div className="next-row">
          <button type="button" className="main-button" onClick={start}>한 번 더 풀기</button>
          <a className="sub-button" href={`#/${unitId}/card`}>진짜로 해 보기</a>
        </div>
      </section>
    );
  }

  return (
    <section className="sheet quiz">
      <Track marks={marks} />
      <h2 ref={title} tabIndex={-1}><span className="sr">{at + 1}번. </span>{q.ask}</h2>
      {q.table && <DataTable table={q.table} />}
      <ul className="choices">
        {q.choices.map((c) => {
          const state = !picked ? '' : c === q.answer ? 'right' : c === picked ? 'wrong' : 'rest';
          return (
            <li key={c}>
              <button type="button" className={`choice ${state}`} disabled={!!picked} onClick={() => pick(c)}>
                {c}{(state === 'right' || state === 'wrong') && <Mark right={state === 'right'} />}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="next-row" role="status">
        {picked && <><p><b>{picked === q.answer ? '맞았어요!' : '아쉬워요.'}</b> {q.why}</p><button ref={next} type="button" className="main-button" onClick={() => setAt(at + 1)}>{at + 1 < questions.length ? '다음 문제' : '결과 보기'}</button></>}
      </div>
    </section>
  );
}
