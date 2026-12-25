import { useState } from 'react';
import { termName } from '../data/curriculum.ts';
import type { Unit } from '../data/curriculum.ts';
import { CONTENT } from '../data/content.ts';
import type { UnitContent } from '../data/types.ts';
import { labKey } from '../utils/progress.ts';
import type { Progress } from '../utils/progress.ts';
import { LabScreen } from './LabScreen.tsx';
import { Quiz } from './Quiz.tsx';
import { Thing } from './things.tsx';
import { Check, Mark, Stars } from './icons.tsx';

export type StepId = 'wonder' | 'lab' | 'know' | 'quiz' | 'card';
export const STEPS: { id: StepId; name: string }[] = [
  { id: 'wonder', name: '궁금해요' },
  { id: 'lab', name: '실험해요' },
  { id: 'know', name: '알아냈어요' },
  { id: 'quiz', name: '문제 풀어요' },
  { id: 'card', name: '진짜로 해 봐요' },
];

interface Props {
  unit: Unit;
  step: StepId;
  lab?: string;
  progress: Progress;
  onLab: (id: string) => void;
  onKnown: () => void;
  onQuiz: (correct: number, solved: number) => void;
}

export function UnitScreen({ unit, step, lab, progress, onLab, onKnown, onQuiz }: Props) {
  const c = CONTENT[unit.id];
  // 예상은 저장하지 않고, 이 단원을 보는 동안만 기억해요
  const [guess, setGuess] = useState<string>();
  const labDone = (id: string) => !!progress.labs[labKey(unit.id, id)];
  const done: Record<StepId, boolean> = {
    wonder: !!guess, lab: c.labs.every((l) => labDone(l.id)), know: !!progress.known[unit.id], quiz: !!progress.stars[unit.id], card: false,
  };

  return (
    <div className="unit">
      <div className="unit-head">
        <Thing id={unit.id} />
        <div>
          <p><a href="#/">처음 화면</a> · {termName(unit.term)} {unit.no}단원</p>
          <h1>{unit.title}</h1>
        </div>
        {(progress.stars[unit.id] ?? 0) > 0 && <Stars n={progress.stars[unit.id]} />}
      </div>
      <nav className="steps" aria-label="다섯 걸음">
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <a href={`#/${unit.id}/${s.id}`} aria-current={s.id === step ? 'step' : undefined}>
                <span className="n">{done[s.id] ? <Check /> : i + 1}</span>{s.name}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {step === 'wonder' && <Wonder c={c} guess={guess} onGuess={setGuess} />}
      {step === 'lab' && <LabScreen c={c} lab={lab} isDone={labDone} onDone={onLab} />}
      {step === 'know' && <Know c={c} guess={guess} onKnown={onKnown} known={done.know} />}
      {step === 'quiz' && <Quiz unitId={unit.id} pool={c.questions} onFinish={onQuiz} />}
      {step === 'card' && <CardStep c={c} />}
    </div>
  );
}

function Wonder({ c, guess, onGuess }: { c: UnitContent; guess?: string; onGuess: (g: string) => void }) {
  const { scene, ask, options } = c.wonder;
  return (
    <section className="sheet">
      <p className="scene">{scene}</p>
      <h2>{ask}</h2>
      <p className="quiet">지금은 예상만 해요. 실험해 보고 다시 확인할 거예요.</p>
      <ul className="choices">
        {options.map((o) => <li key={o}><button type="button" className="choice" aria-pressed={guess === o} onClick={() => onGuess(o)}>{o}</button></li>)}
      </ul>
      <div className="next-row" role="status">
        {guess && <><p>내 예상을 적어 두었어요.</p><a className="main-button" href={`#/${c.id}/lab/${c.labs[0].id}`}>실험하러 가기</a></>}
      </div>
    </section>
  );
}

function Know({ c, guess, known, onKnown }: { c: UnitContent; guess?: string; known: boolean; onKnown: () => void }) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const right = c.sentences.filter((s, i) => picks[i] === s.answer).length;
  const all = right === c.sentences.length;
  const pick = (i: number, o: string) => {
    const next = { ...picks, [i]: o };
    setPicks(next);
    if (!known && c.sentences.every((s, j) => next[j] === s.answer)) onKnown();
  };
  return (
    <section className="sheet">
      <h2>실험에서 알아낸 것을 문장으로 완성해요</h2>
      <ol className="sentences">
        {c.sentences.map((s, i) => {
          const [before, after] = s.text.split('__');
          const p = picks[i];
          const ok = p === s.answer;
          return (
            <li key={s.text}>
              <p>{before}<span className={`gap ${p ? (ok ? 'right' : 'wrong') : ''}`}>{p ?? '      '}</span>{after} {p && <Mark right={ok} />}</p>
              <div className="gap-options">
                {s.options.map((o) => <button type="button" key={o} aria-pressed={p === o} disabled={ok} onClick={() => pick(i, o)}>{o}</button>)}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="next-row" role="status">
        {all ? (
          <>
            <div>
              <p><b>모두 완성했어요!</b></p>
              <p>처음 물음: {c.wonder.ask}</p>
              <p>{guess ? <>내 예상은 “{guess}”, </> : null}실험으로 알아낸 것은 “{c.wonder.result}”예요. {guess && guess !== c.wonder.result && '예상과 달라서 더 잘 기억날 거예요.'}</p>
            </div>
            <a className="main-button" href={`#/${c.id}/quiz`}>문제 풀러 가기</a>
          </>
        ) : Object.keys(picks).length > right ? <p>실험에서 본 것과 달라요. <a href={`#/${c.id}/lab`}>실험을 다시 보거나</a> 다른 말을 골라 봐요.</p> : null}
      </div>
    </section>
  );
}

function CardStep({ c }: { c: UnitContent }) {
  return (
    <section className="sheet">
      <h2>교실이나 집에서 진짜로 해 봐요</h2>
      <p className="quiet">종이에 인쇄해서 결과를 적어요. 화면 실험과 어떤 점이 다른지도 찾아보세요.</p>
      <ul className="card-list">
        {c.cards.map((card) => (
          <li key={card.title}>
            <h3>{card.title}</h3>
            <p>{card.where}</p>
            <p><b>준비물</b> {card.needs.join(', ')}</p>
          </li>
        ))}
      </ul>
      <div className="next-row">
        <p>학생용 카드 {c.cards.length}장과 선생님 안내 1장이에요.</p>
        <a className="main-button" href={`#/print/${c.id}`}>인쇄 화면 열기</a>
      </div>
    </section>
  );
}
