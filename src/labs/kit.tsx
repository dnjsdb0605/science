// 실험이 함께 쓰는 틀이에요. 끌기 대신 눌러서 옮기니 전자칠판과 태블릿에서도 쉬워요.
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { DataTable } from '../components/Quiz.tsx';
import { Mark } from '../components/icons.tsx';
import { shuffle } from '../utils/deck.ts';

export interface LabProps { onDone: () => void }
export const INK = '#1B2433';
export const ink = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** 조건이 맞으면 실험을 끝낸 것으로 알려요 (한 번만 알리는 일은 Bench가 해요) */
export function useDone(cond: boolean, onDone: () => void) {
  useEffect(() => { if (cond) onDone(); }, [cond]); // eslint-disable-line
}

/** 그림과 단추가 한 화면에 함께 보이게, 화면 높이의 반을 넘지 않는 너비예요 */
export const fit = (h: number) => ({ maxWidth: `max(340px, min(760px, ${Math.round((43 * 640) / h)}svh))` });

export const Stage = ({ label, h = 320, children }: { label: string; h?: number; children: ReactNode }) => (
  <svg className="stage" style={fit(h)} viewBox={`0 0 640 ${h}`} role="img" aria-label={label}>{children}</svg>
);

export const Say = ({ children }: { children: ReactNode }) => <p className="say" role="status">{children}</p>;

export function Pick<T extends string | number>({ label, options, value, onChange, name = String }: { label: string; options: readonly T[]; value: T | undefined; onChange: (v: T) => void; name?: (v: T) => string }) {
  return (
    <div className="pick" role="group" aria-label={label}>
      <span>{label}</span>
      <div>{options.map((o) => <button type="button" key={o} aria-pressed={o === value} onClick={() => onChange(o)}>{name(o)}</button>)}</div>
    </div>
  );
}

export const Slider = ({ label, min, max, value, onChange, show }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void; show: string }) => (
  <label className="slider"><span>{label} <b>{show}</b></span><input type="range" min={min} max={max} step="1" value={value} aria-valuetext={show} onChange={(e) => onChange(+e.target.value)} /></label>
);

export const Log = ({ title, head, rows }: { title: string; head: string[]; rows: string[][] }) => (
  <div className="log"><h3>{title}</h3><DataTable table={{ head, rows }} /></div>
);

export interface Item { id: string; name: string; art?: ReactNode; bin: string; why: string }

/** 분류: 물체를 누르고 상자를 누르면 옮겨져요. 모두 나눈 뒤 확인해요 */
export function Sorter({ items, bins, check, onDone, detail }: { items: Item[]; bins: { id: string; name: string }[]; check: string; onDone: () => void; detail?: (x: Item | undefined) => ReactNode }) {
  const [at, setAt] = useState<Record<string, string>>({});
  const [held, setHeld] = useState<string>();
  const [checked, setChecked] = useState(false);
  const waiting = items.filter((x) => !at[x.id]);
  const wrong = items.filter((x) => at[x.id] && at[x.id] !== x.bin);
  const all = checked && !waiting.length && !wrong.length;
  useDone(all, onDone);

  const put = (bin: string) => {
    if (!held) return;
    setAt({ ...at, [held]: bin });
    setChecked(false);
    // 다음 물체를 저절로 집어 줘요
    setHeld(waiting.find((x) => x.id !== held)?.id);
  };
  const chip = (x: Item) => {
    const seen = checked && !!at[x.id];
    return (
      <li key={x.id}>
        <button type="button" className={`chip ${seen ? (at[x.id] === x.bin ? 'right' : 'wrong') : ''}`} aria-pressed={held === x.id} disabled={all} onClick={() => setHeld(held === x.id ? undefined : x.id)}>
          {x.art}<span>{x.name}</span>{seen && <Mark right={at[x.id] === x.bin} />}
        </button>
      </li>
    );
  };
  return (
    <div className="sorter">
      {detail?.(items.find((x) => x.id === held))}
      {waiting.length > 0 && <ul className="chips">{waiting.map(chip)}</ul>}
      <div className="bins">
        {bins.map((b) => (
          <div key={b.id} className="bin">
            <button type="button" className="bin-name" disabled={!held || all} onClick={() => put(b.id)}>{b.name}{held && !all && <small>여기에 넣기</small>}</button>
            <ul className="chips">{items.filter((x) => at[x.id] === b.id).map(chip)}</ul>
          </div>
        ))}
      </div>
      {!checked && <div className="act"><button type="button" className="main-button" disabled={waiting.length > 0} onClick={() => { setChecked(true); setHeld(undefined); }}>{check}</button></div>}
      <Say>
        {checked
          ? all ? '모두 알맞게 나눴어요.' : <>{wrong.length}개가 달라요. {wrong[0].name}: {wrong[0].why} X 표시가 있는 것을 눌러 옮겨 봐요.</>
          : held ? `${items.find((x) => x.id === held)!.name}: 넣을 상자를 눌러요.` : waiting.length ? '나눌 것을 하나 눌러요.' : '모두 나눴어요. 확인해 봐요.'}
      </Say>
    </div>
  );
}

/** 순서: 일어난 차례대로 눌러요 */
export function Sequencer({ steps, onDone, ask }: { steps: { name: string; art?: ReactNode; hint: string }[]; onDone: () => void; ask: string }) {
  const [order] = useState(() => {
    const o = shuffle(steps);
    return o.every((x, i) => x === steps[i]) ? [...o].reverse() : o;
  });
  const [got, setGot] = useState(0);
  const [miss, setMiss] = useState<string>();
  useDone(got === steps.length, onDone);
  return (
    <div className="sequencer">
      <ol className="seq-done">{steps.map((x, i) => <li key={i} className={i < got ? 'in' : ''}><span className="n">{i + 1}</span>{i < got ? <>{x.art}<span>{x.name}</span></> : <span className="quiet">?</span>}</li>)}</ol>
      {got < steps.length && (
        <ul className="seq-left">
          {order.filter((x) => steps.indexOf(x) >= got).map((x) => (
            <li key={x.name}><button type="button" className="chip" onClick={() => { if (x === steps[got]) { setGot(got + 1); setMiss(undefined); } else setMiss(steps[got].hint); }}>{x.art}<span>{x.name}</span></button></li>
          ))}
        </ul>
      )}
      <Say>{got === steps.length ? '차례를 모두 맞췄어요.' : miss ? `그것은 더 뒤예요. ${miss}` : got ? '맞아요. 그다음은 무엇일까요?' : ask}</Say>
    </div>
  );
}

/** 연결: 왼쪽을 누르고 오른쪽을 눌러 이어요 */
export function Matcher({ pairs, left, right, onDone }: { pairs: { id: string; from: string; art?: ReactNode; to: string; why: string }[]; left: string; right: string; onDone: () => void }) {
  const [tos] = useState(() => shuffle(pairs));
  const [held, setHeld] = useState<string>();
  const [done, setDone] = useState<string[]>([]);
  const [say, setSay] = useState(`${left}에서 하나를 누르고, ${right}에서 알맞은 것을 눌러요.`);
  useDone(done.length === pairs.length, onDone);
  const no = (id: string) => done.indexOf(id) + 1;
  const join = (id: string) => {
    const p = pairs.find((x) => x.id === held);
    if (!p) return setSay(`먼저 ${left}에서 하나를 눌러요.`);
    if (id === held) {
      setDone([...done, id]);
      setSay(`맞아요. ${p.why}`);
      setHeld(undefined);
    } else setSay('다른 것과 더 잘 어울려요. 다시 골라 봐요.');
  };
  return (
    <div className="matcher">
      <div className="match-cols">
        <div><h3>{left}</h3><ul>{pairs.map((p) => <li key={p.id}><button type="button" className={`chip ${no(p.id) ? 'right' : ''}`} aria-pressed={held === p.id} disabled={!!no(p.id)} onClick={() => setHeld(p.id)}>{p.art}<span>{p.from}</span>{!!no(p.id) && <b className="n" aria-label={`${no(p.id)}번 짝`}>{no(p.id)}</b>}</button></li>)}</ul></div>
        <div><h3>{right}</h3><ul>{tos.map((p) => <li key={p.id}><button type="button" className={`chip ${no(p.id) ? 'right' : ''}`} disabled={!!no(p.id)} onClick={() => join(p.id)}><span>{p.to}</span>{!!no(p.id) && <b className="n" aria-label={`${no(p.id)}번 짝`}>{no(p.id)}</b>}</button></li>)}</ul></div>
      </div>
      <Say>{say}</Say>
    </div>
  );
}
