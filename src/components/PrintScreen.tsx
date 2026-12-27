import type { ReactNode } from 'react';
import { termName } from '../data/curriculum.ts';
import type { Unit } from '../data/curriculum.ts';
import { CONTENT } from '../data/content.ts';
import { DataTable } from './Quiz.tsx';

const topOf = (unit: Unit) => `1you 과학교실 · ${termName(unit.term)} ${unit.no}단원 ${unit.title}`;

/** 학생용 실험 카드. 관찰 기록지 묶음(SheetScreen)에도 넣어요 */
export const CardPages = ({ unit, foot }: { unit: Unit; foot?: (i: number) => ReactNode }) => (
    <>
      {CONTENT[unit.id].cards.map((card, i) => (
        <article key={card.title} className="a4">
          <p className="a4-top"><span>{topOf(unit)}</span><span>____학년 ____반 이름 ____________</span></p>
          <h1>{card.title}</h1>
          <p>{card.where}</p>
          <div className="a4-cols">
            <section><h2>준비물</h2><ul>{card.needs.map((x) => <li key={x}>{x}</li>)}</ul></section>
            <section className="safe"><h2>안전 약속</h2><ul>{card.safe.map((x) => <li key={x}>{x}</li>)}</ul></section>
          </div>
          <section><h2>이렇게 해요</h2><ol>{card.steps.map((x) => <li key={x}>{x}</li>)}</ol></section>
          <section><h2>기록해요</h2><DataTable table={card.table} /></section>
          <section className="think"><h2>생각해요</h2>{card.think.map((x) => <div key={x}><p>{x}</p><div className={x.match(/그려|그리고,/) ? 'box' : 'lines'} /></div>)}</section>
          {foot?.(i)}
        </article>
      ))}
    </>
);

export function PrintScreen({ unit }: { unit: Unit }) {
  const c = CONTENT[unit.id];
  const top = topOf(unit);
  return (
    <div className="print">
      <div className="print-bar no-print">
        <a className="sub-button" href={`#/${unit.id}/card`}>단원으로 돌아가기</a>
        <p>A4 {c.cards.length + 1}장이에요. 마지막 장은 선생님 안내예요.</p>
        <a href={`#/sheets/${unit.term}`}>{termName(unit.term)} 관찰 기록지 묶음</a>
        <button type="button" className="main-button" onClick={() => print()}>인쇄하기</button>
      </div>
      <CardPages unit={unit} />
      <article className="a4">
        <p className="a4-top"><span>{top}</span><span>선생님 안내</span></p>
        <h1>{unit.title} 수업 안내</h1>
        <section><h2>성취기준</h2><ul className="codes">{c.standards.map((s) => <li key={s.code}><b>[{s.code}]</b> {s.text}</li>)}</ul></section>
        <section><h2>화면 실험</h2>
          <table className="data lab-list"><thead><tr><th>실험</th><th>성취기준</th><th>학생이 알아낼 것</th></tr></thead><tbody>{c.labs.map((l) => <tr key={l.id}><td>{l.title}</td><td>{l.code}</td><td>{l.found}</td></tr>)}</tbody></table>
        </section>
        <section><h2>이렇게 물어보세요</h2><ul>{c.teacher.ask.map((x) => <li key={x}>{x}</li>)}</ul></section>
        <section><h2>자주 하는 생각과 도움말</h2><ul>{c.teacher.mistakes.map((m) => <li key={m.think}><b>“{m.think}”</b> {m.help}</li>)}</ul></section>
        <p className="source">근거: 교육부 고시 제2022-33호 [별책 9] 과학과 교육과정. 화면 실험은 진짜 실험을 돕는 자료예요. 진짜 실험은 학교의 안전 수칙에 따라 해 주세요.</p>
      </article>
    </div>
  );
}
