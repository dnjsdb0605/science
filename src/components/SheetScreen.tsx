import { useState } from 'react';
import type { ReactNode } from 'react';
import { UNITS, termName } from '../data/curriculum.ts';
import type { Term, Unit } from '../data/curriculum.ts';
import { CONTENT } from '../data/content.ts';
import { SHEETS } from '../data/sheets.ts';
import type { LabInfo } from '../data/types.ts';
import { CardPages } from './PrintScreen.tsx';
import { DataTable } from './Quiz.tsx';

const pairs = <T,>(list: T[]) => Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2));

/** 한 학기 관찰 기록지 묶음: 표지, 단원마다 실험 기록지(한 장에 두 개), 고르면 실험 카드와 선생님용 정리 */
export function SheetScreen({ term }: { term: Term }) {
  const all = UNITS.filter((u) => u.term === term && u.ready);
  const [off, setOff] = useState<string[]>([]);
  const [cards, setCards] = useState(false);
  const [key, setKey] = useState(false);
  const units = all.filter((u) => !off.includes(u.id));

  // 쪽 번호: 표지가 1쪽이에요
  const start: Record<string, number> = {};
  let count = 1;
  for (const u of units) {
    start[u.id] = count + 1;
    count += Math.ceil(CONTENT[u.id].labs.length / 2) + (cards ? CONTENT[u.id].cards.length : 0);
  }
  const answers = key ? pairs(units) : [];

  return (
    <div className="print">
      <div className="print-bar no-print">
        <a className="sub-button" href="#/">처음 화면으로</a>
        <div className="print-picks" role="group" aria-label="묶음에 넣을 것">
          {all.map((u) => <label key={u.id}><input type="checkbox" checked={!off.includes(u.id)} onChange={() => setOff(off.includes(u.id) ? off.filter((x) => x !== u.id) : [...off, u.id])} />{u.title}</label>)}
          <label><input type="checkbox" checked={cards} onChange={() => setCards(!cards)} />진짜로 해 보는 실험 카드</label>
          <label><input type="checkbox" checked={key} onChange={() => setKey(!key)} />선생님용 정리</label>
        </div>
        <p role="status">{units.length ? `A4 ${count + answers.length}장이에요.` : '단원을 하나 이상 골라요.'}</p>
        <button type="button" className="main-button" disabled={!units.length} onClick={() => print()}>인쇄하기</button>
      </div>
      {units.length > 0 && (
        <article className="a4 a4-cover">
          <p className="a4-top"><span>1you 과학교실</span><span>{termName(term)}</span></p>
          <h1>나의 관찰 기록지</h1>
          <p className="who">{term[0]}학년 ____반 ____번 이름 ____________________</p>
          <section>
            <h2>차례</h2>
            <table className="data toc"><thead><tr><th>단원</th><th>실험 (다 하면 네모에 표시해요)</th><th>쪽</th></tr></thead>
              <tbody>{units.map((u) => <tr key={u.id}><td><b>{u.title}</b></td><td>{CONTENT[u.id].labs.map((l) => <span key={l.id} className="todo-box">{l.title}</span>)}</td><td>{start[u.id]}</td></tr>)}</tbody>
            </table>
          </section>
          <section><h2>기록하는 방법</h2>
            <ul>
              <li>하기 전에 예상을 먼저 적어요. 예상이 달라도 지우지 않아요.</li>
              <li>내가 본 것을 그대로 적고 그려요. 생각한 것은 ‘알게 된 것’에 적어요.</li>
              <li>숫자에는 단위를 함께 써요.</li>
              <li>친구의 기록과 견줘 보고, 다르면 다시 해 봐요.</li>
            </ul>
          </section>
          <p className="source">화면 실험은 s.1you.kr/과학 에서 할 수 있어요. 화면 실험의 칸 수와 시간은 견주기 쉽게 정한 값이 많아요.</p>
        </article>
      )}
      {units.map((u) => <UnitSheets key={u.id} unit={u} start={start[u.id]} cards={cards} />)}
      {answers.map((two, i) => (
        <article key={i} className="a4 a4-key">
          <p className="a4-top"><span>1you 과학교실 · {termName(term)} 관찰 기록지</span><span>선생님용 정리</span></p>
          {two.map((u) => (
            <section key={u.id}><h2>{u.no}단원 {u.title}</h2>
              <table className="data lab-list"><thead><tr><th>실험</th><th>성취기준</th><th>학생이 알아낼 것</th></tr></thead><tbody>{CONTENT[u.id].labs.map((l) => <tr key={l.id}><td>{l.title}</td><td>{l.code}</td><td>{l.found}</td></tr>)}</tbody></table>
            </section>
          ))}
        </article>
      ))}
    </div>
  );
}

function UnitSheets({ unit, start, cards }: { unit: Unit; start: number; cards: boolean }) {
  const { labs } = CONTENT[unit.id];
  const pages = pairs(labs);
  const foot = (i: number): ReactNode => <p className="page-no">{start + i}</p>;
  return (
    <>
      {pages.map((two, i) => (
        <article key={i} className="a4 a4-sheet">
          <p className="a4-top"><span>{termName(unit.term)} {unit.no}단원 {unit.title}</span><span>이름 ____________</span></p>
          {two.map((l, k) => <Record key={l.id} lab={l} no={i * 2 + k + 1} />)}
          {two.length === 1 && <section className="record"><h2>더 알아보고 싶은 것</h2><p>이 단원에서 새로 생긴 물음을 적거나 그려요.</p><div className="box" /></section>}
          {foot(i)}
        </article>
      ))}
      {cards && <CardPages unit={unit} foot={(i) => foot(pages.length + i)} />}
    </>
  );
}

function Record({ lab, no }: { lab: LabInfo; no: number }) {
  const { table, draw, guess } = SHEETS[lab.id];
  return (
    <section className="record">
      <h2>{no}. {lab.title}</h2>
      <p>{lab.mission}</p>
      {guess && <p className="write"><b>내 예상</b><i /></p>}
      <div className={`record-body ${draw && table ? 'two' : ''}`}>
        {draw && <div className="record-draw"><b>{draw}</b><div className="box" /></div>}
        {table && <DataTable table={table} />}
      </div>
      <p className="write"><b>알게 된 것</b><i /></p>
      <p className="write"><i /></p>
    </section>
  );
}
