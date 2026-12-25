import { useEffect, useRef, useState } from 'react';
import type { LabInfo, UnitContent } from '../data/types.ts';
import { LABS } from '../labs/index.tsx';
import { Check } from './icons.tsx';

interface Props {
  c: UnitContent;
  lab?: string;
  isDone: (id: string) => boolean;
  onDone: (id: string) => void;
}

export function LabScreen({ c, lab, isDone, onDone }: Props) {
  const at = Math.max(0, lab ? c.labs.findIndex((l) => l.id === lab) : c.labs.findIndex((l) => !isDone(l.id)));
  const info = c.labs[at];
  const next = c.labs[at + 1];
  return (
    <section className="sheet lab">
      <nav className="lab-tabs" aria-label="실험 고르기">
        <ul>
          {c.labs.map((l) => (
            <li key={l.id}>
              <a href={`#/${c.id}/lab/${l.id}`} aria-current={l === info ? 'page' : undefined}>{isDone(l.id) && <Check />}{l.title}</a>
            </li>
          ))}
        </ul>
      </nav>
      <Bench key={info.id} info={info} unitId={c.id} next={next} onDone={() => onDone(info.id)} />
    </section>
  );
}

function Bench({ info, unitId, next, onDone }: { info: LabInfo; unitId: string; next?: LabInfo; onDone: () => void }) {
  const Lab = LABS[info.id];
  const [over, setOver] = useState(false);
  const told = useRef(false);
  const tell = useRef(onDone);
  useEffect(() => { tell.current = onDone; });
  const done = () => {
    if (told.current) return;
    told.current = true;
    setOver(true);
    tell.current();
  };
  return (
    <>
      <h2 className="sr">{info.title}</h2>
      <p className="mission">{info.mission}</p>
      <Lab onDone={done} />
      <div className="found" role="status">
        {over && (
          <>
            <div><p className="found-head"><Check /> 수첩에 붙였어요</p><p>{info.found}</p></div>
            <a className="main-button" href={next ? `#/${unitId}/lab/${next.id}` : `#/${unitId}/know`}>{next ? '다음 실험' : '알아낸 것 정리하기'}</a>
          </>
        )}
      </div>
      <p className="differs"><b>진짜와 다른 점</b> {info.differs}</p>
    </>
  );
}
