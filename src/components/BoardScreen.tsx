import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Unit } from '../data/curriculum.ts';
import { CONTENT } from '../data/content.ts';
import { Bench } from './LabScreen.tsx';

const SIZES = [0.8, 1, 1.2, 1.45];

/** 전자칠판: 실험 하나를 화면 가득 보여 줘요. 선생님이 시범을 보이는 화면이라 별과 수첩에는 기록하지 않아요 */
export function BoardScreen({ unit, lab }: { unit: Unit; lab?: string }) {
  const c = CONTENT[unit.id];
  const at = Math.max(0, c.labs.findIndex((l) => l.id === lab));
  const info = c.labs[at];
  const [again, setAgain] = useState(0);
  const [size, setSize] = useState(1);
  const [full, setFull] = useState(!!document.fullscreenElement);
  const [room, setRoom] = useState({ w: innerWidth, h: innerHeight });
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const watch = new ResizeObserver(() => setRoom({ w: body.current!.clientWidth, h: body.current!.clientHeight }));
    watch.observe(body.current!);
    const onFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFull);
    return () => { watch.disconnect(); document.removeEventListener('fullscreenchange', onFull); };
  }, []);
  useEffect(() => { body.current!.scrollTop = 0; }, [info.id, again]);

  const zoom = Math.min(2.8, Math.max(1, Math.min(room.w / 1000, room.h / 540))) * SIZES[size];
  const go = (id: string) => { location.hash = `#/board/${unit.id}/${id}`; };
  const toggle = () => { (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); };
  const leave = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };

  return (
    <main className="board">
      <h1 className="sr">{unit.title} 전자칠판 화면</h1>
      <div ref={body} className="board-body" style={{ '--zoom': room.w < 900 ? 1 : zoom.toFixed(2), '--room': `${room.h}px` } as CSSProperties}>
        <Bench key={`${info.id}-${again}`} board info={info} unitId={unit.id} next={c.labs[at + 1]} onDone={() => {}} />
      </div>
      <div className="board-bar">
        <div>
          <a href={`#/${unit.id}/lab/${info.id}`} onClick={leave}>나가기</a>
          <select aria-label="실험 고르기" value={info.id} onChange={(e) => go(e.target.value)}>
            {c.labs.map((l, i) => <option key={l.id} value={l.id}>{i + 1}. {l.title}</option>)}
          </select>
          <button type="button" disabled={at === 0} onClick={() => go(c.labs[at - 1].id)}>이전</button>
          <button type="button" disabled={at === c.labs.length - 1} onClick={() => go(c.labs[at + 1].id)}>다음</button>
        </div>
        <div>
          <button type="button" onClick={() => setAgain(again + 1)}>처음부터</button>
          <button type="button" disabled={size === 0} onClick={() => setSize(size - 1)}>글자 작게</button>
          <button type="button" disabled={size === SIZES.length - 1} onClick={() => setSize(size + 1)}>글자 크게</button>
          {document.fullscreenEnabled && <button type="button" onClick={toggle}>{full ? '전체 화면 끝내기' : '전체 화면'}</button>}
        </div>
      </div>
    </main>
  );
}
