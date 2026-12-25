import { TERMS, UNITS, termName } from '../data/curriculum.ts';
import { CONTENT } from '../data/content.ts';
import { labKey } from '../utils/progress.ts';
import type { Progress } from '../utils/progress.ts';
import { Thing } from './things.tsx';

/** 관찰 수첩: 끝낸 실험에서 알아낸 것이 한 장씩 붙어요 */
export function Notebook({ progress }: { progress: Progress }) {
  const open = UNITS.filter((u) => u.ready);
  const has = (unit: string, lab: string) => !!progress.labs[labKey(unit, lab)];
  const any = open.some((u) => CONTENT[u.id].labs.some((l) => has(u.id, l.id)));
  return (
    <div className="notebook">
      <div className="notebook-head">
        <div>
          <p className="no-print"><a href="#/">처음 화면</a></p>
          <h1>나의 관찰 수첩</h1>
          <p>실험을 마치면 알아낸 것이 여기에 붙어요.</p>
        </div>
        {any && <button type="button" className="main-button no-print" onClick={() => print()}>수첩 인쇄하기</button>}
      </div>
      <p className="print-only">이름: ____________________</p>
      {TERMS.flatMap((t) => open.filter((u) => u.term === t)).map((u) => {
        const { labs } = CONTENT[u.id];
        const got = labs.filter((l) => has(u.id, l.id));
        return (
          <section key={u.id} className={`page in-${u.place} ${got.length ? '' : 'empty'}`}>
            <div className="page-head"><Thing id={u.id} /><div><p>{termName(u.term)}</p><h2>{u.title}</h2></div><p>{got.length} / {labs.length}</p></div>
            <ul>
              {labs.map((l) => has(u.id, l.id)
                ? <li key={l.id}><b>{l.title}</b><p>{l.found}</p></li>
                : <li key={l.id} className="blank"><a href={`#/${u.id}/lab/${l.id}`}>{l.title}</a><p>아직 비어 있어요</p></li>)}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
