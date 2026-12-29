// 실험이 함께 쓰는 틀이에요. 끌기 대신 눌러서 옮기니 전자칠판과 태블릿에서도 쉬워요.
import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { DataTable } from '../components/Quiz.tsx';
import { Mark } from '../components/icons.tsx';
import { shuffle } from '../utils/deck.ts';
import { josa } from '../utils/josa.ts';

export interface LabProps { onDone: () => void }
export const INK = '#1B2433';
export const ink = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** 조건이 맞으면 실험을 끝낸 것으로 알려요 (한 번만 알리는 일은 Bench가 해요) */
export function useDone(cond: boolean, onDone: () => void) {
  useEffect(() => { if (cond) onDone(); }, [cond]); // eslint-disable-line
}

/** 그림과 단추가 한 화면에 함께 보이게, 화면 높이의 반을 넘지 않는 너비예요. --h는 전자칠판 화면(index.css의 .board)이 그림 크기를 정할 때 써요 */
export const fit = (h: number) => ({ maxWidth: `max(340px, min(760px, ${Math.round((43 * 640) / h)}svh))`, '--h': h }) as CSSProperties;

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

/** 결과를 다 모은 뒤 스스로 답을 찾는 물음이에요. 틀리면 도움말을 보고 다시 골라요 */
export function Ask({ title, options, answer, hint, yes, onRight }: { title: string; options: string[]; answer: string; hint: string; yes: string; onRight: () => void }) {
  const [got, setGot] = useState<string>();
  const ok = got === answer;
  return (
    <div className="ask">
      <h3>{title}</h3>
      <div className="pick"><div>{options.map((o) => <button type="button" key={o} aria-pressed={got === o} disabled={ok} onClick={() => { setGot(o); if (o === answer) onRight(); }}>{o}</button>)}</div></div>
      <Say>{!got ? '' : ok ? yes : `다시 생각해 봐요. ${hint}`}</Say>
    </div>
  );
}

/** x, y: 물음표 자리 · tx, ty: 가리키는 곳 */
export interface Spot { name: string; text: string; x: number; y: number; tx: number; ty: number }

/** 관찰: 물음표를 눌러 특징을 찾아요. 찾은 것은 밖에서 기억해요 */
export function Spotter({ label, h = 310, art, spots, seen, onSee }: { label: string; h?: number; art: ReactNode; spots: Spot[]; seen: string[]; onSee: (name: string) => void }) {
  const [at, setAt] = useState<Spot>();
  return (
    <>
      <div className="spotter" style={fit(h)}>
        <Stage label={label} h={h}>{art}{spots.map((s) => <g key={s.name}><path d={`M${s.x} ${s.y}L${s.tx} ${s.ty}`} stroke="#fff" strokeWidth="7" /><path d={`M${s.x} ${s.y}L${s.tx} ${s.ty}`} stroke={INK} strokeWidth="3" /><circle cx={s.tx} cy={s.ty} r="5" fill="#fff" {...ink} /></g>)}</Stage>
        {spots.map((s, i) => <button type="button" key={s.name} className={`lens ${seen.includes(s.name) ? 'seen' : ''}`} style={{ left: `${s.x / 6.4}%`, top: `${(s.y / h) * 100}%` }} aria-pressed={at === s} aria-label={`${i + 1}번 살펴보기`} onClick={() => { setAt(s); onSee(s.name); }}>{seen.includes(s.name) ? i + 1 : '?'}</button>)}
      </div>
      <Say>{at ? <><b>{at.name}</b> {at.text}</> : '물음표를 눌러 특징을 찾아요.'}</Say>
    </>
  );
}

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
export function Sequencer({ steps: given, onDone, ask }: { steps: { name: string; art?: ReactNode; hint: string }[]; onDone: () => void; ask: string }) {
  const [steps] = useState(given); // 진도를 저장해서 화면을 다시 그려도 카드가 바뀌지 않게 처음 것을 써요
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

/** 설계: 쓸 곳과 이용할 특징을 고르고 이름과 까닭을 적어요. 쓴 글은 저장하지 않아요 */
export function Designer({ first = '1. 어디에서 쓸까요?', where, trait, traits, thing, thingHint, why, whyHint, onDone }: { first?: string; where: readonly string[]; trait: string; traits: readonly string[]; thing: string; thingHint: string; why: string; whyHint: string; onDone: () => void }) {
  const [place, setPlace] = useState<string>();
  const [use, setUse] = useState<string>();
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [made, setMade] = useState(false);
  const ready = !!place && !!use && name.trim().length > 0 && text.trim().length > 4;
  useDone(made, onDone);
  return (
    <div className="design">
      <Pick label={first} options={where} value={place} onChange={setPlace} />
      <Pick label={trait} options={traits} value={use} onChange={setUse} />
      <label className="field"><span>{thing}</span><input value={name} maxLength={20} placeholder={thingHint} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><span>{why}</span><textarea value={text} maxLength={200} rows={3} placeholder={whyHint} onChange={(e) => setText(e.target.value)} /></label>
      <div className="act"><button type="button" className="main-button" disabled={!ready} onClick={() => setMade(true)}>설계 마치기</button></div>
      <Say>{made ? `“${name.trim()}” 설계를 마쳤어요. 쓴 글은 저장하지 않으니, 친구에게 바로 보여 주거나 종이에 옮겨 적어요.` : ready ? '다 적었어요. 설계를 마쳐요.' : '네 가지를 모두 채워요. 쓴 글은 이 화면에만 있어요.'}</Say>
    </div>
  );
}

export interface Factor { id: string; name: string; yes: string; no: string }
export type Setting = Record<string, boolean>;

/** 조절: 알아볼 조건 하나만 다르게 하고 나머지는 같게 해서 두 가지를 견줘요. 조건을 모두 알아내면 children(물음)이 나와요 */
export function Fair({ factors, things, wait, before, good, tell, art, children }: { factors: Factor[]; things: [string, string]; wait: string; before: string; good: (s: Setting) => boolean; tell: (s: Setting) => string; art: (s: Setting, after: boolean) => ReactNode; children: ReactNode }) {
  const [aim, setAim] = useState<string>();
  const [set, setSet] = useState<Setting[]>(() => [0, 1].map(() => Object.fromEntries(factors.map((f) => [f.id, true]))));
  const [after, setAfter] = useState(false);
  const [rows, setRows] = useState<Record<string, string[]>>({});
  const [say, setSay] = useState('먼저 알아보고 싶은 조건을 골라요.');
  const factor = factors.find((f) => f.id === aim);
  const change = (i: number, id: string, v: boolean) => {
    setSet(set.map((s, k) => (k === i ? { ...s, [id]: v } : s)));
    setAfter(false);
    setSay('조건을 다 맞췄으면 결과를 봐요.');
  };
  const run = () => {
    if (!factor) return;
    const [a, b] = set;
    const other = factors.find((f) => f !== factor && a[f.id] !== b[f.id]);
    if (other) return setSay(`${josa(other.name, '이', '가')} 서로 달라요. ${factor.name}만 다르게 해야 무엇 때문인지 알 수 있어요.`);
    if (a[factor.id] === b[factor.id]) return setSay(`두 가지의 조건이 똑같아요. ${factor.name}만 서로 다르게 해요.`);
    setAfter(true);
    if (good(a) === good(b)) return setSay('둘 다 잘 자라지 않아서 견줄 수 없어요. 같게 한 조건을 알맞게 바꿔 봐요.');
    const [y, n] = a[factor.id] ? [a, b] : [b, a];
    setRows({ ...rows, [factor.id]: [factor.name, `${factor.yes}: ${tell(y)}`, `${factor.no}: ${tell(n)}`] });
    setSay(`${factor.name}만 다르게 했더니 결과가 달라졌어요.`);
  };
  return (
    <>
      <Pick label="알아보고 싶은 조건" options={factors.map((f) => f.id)} value={aim} name={(id) => factors.find((f) => f.id === id)!.name} onChange={(id) => { setAim(id); setAfter(false); setSay(`${factors.find((f) => f.id === id)!.name}만 다르게 하고, 나머지는 같게 해요.`); }} />
      <Stage label={after ? things.map((t, i) => `${t}: ${tell(set[i])}`).join(', ') : before} h={290}>
        {set.map((s, i) => <g key={i}><g transform={`translate(${170 + i * 300} 0)`}>{art(s, after)}</g><text x={170 + i * 300} y="282" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{things[i]}</text></g>)}
      </Stage>
      <div className="controls two">
        {set.map((s, i) => <fieldset key={i}><legend>{things[i]}</legend>{factors.map((f) => <Pick key={f.id} label={f.name} options={[f.yes, f.no]} value={s[f.id] ? f.yes : f.no} onChange={(v) => change(i, f.id, v === f.yes)} />)}</fieldset>)}
      </div>
      <div className="controls"><button type="button" className="main-button" disabled={!aim || after} onClick={run}>{wait}</button></div>
      <Say>{say}</Say>
      {Object.keys(rows).length > 0 && <Log title="기록표" head={['다르게 한 조건', '결과 1', '결과 2']} rows={factors.filter((f) => rows[f.id]).map((f) => rows[f.id])} />}
      {factors.every((f) => rows[f.id]) ? children : Object.keys(rows).length > 0 && <p>이제 다른 조건도 알아봐요.</p>}
    </>
  );
}
