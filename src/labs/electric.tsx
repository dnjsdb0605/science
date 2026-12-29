import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const RED = '#C8322B';
const wire = { fill: 'none', stroke: RED, strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
/** 가운데가 0,0인 전지. (+)극이 오른쪽이에요 */
const Cell = ({ x, y, flip }: { x: number; y: number; flip?: boolean }) => <g transform={`translate(${x} ${y})`}><g transform={`scale(${flip ? -1 : 1} 1)`}><rect x="-60" y="-22" width="112" height="44" rx="5" fill="#34A853" {...ink} /><path d="M20-22h27q5 0 5 5v34q0 5-5 5H20z" fill="#FBBC05" {...ink} /><rect x="52" y="-9" width="9" height="18" fill="#C5CEDA" {...ink} /></g><text x={flip ? -36 : 36} y="9" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK}>+</text><text x={flip ? 36 : -36} y="8" textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">−</text></g>;
/** 꼭지(맨 아래)가 0,0인 전구. on: 밝기 0~2 */
const Bulb = ({ x, y, on }: { x: number; y: number; on: number }) => <g transform={`translate(${x} ${y})`}>{on > 0 && <circle cy="-72" r={on === 2 ? 74 : 52} fill="#FFE27A" fillOpacity={on === 2 ? 0.75 : 0.5} />}{on === 2 && [0, 45, 90, 270, 315].map((a) => <path key={a} d="M0-50v-20" stroke="#E08A00" strokeWidth="5" strokeLinecap="round" transform={`translate(0 -72) rotate(${a})`} />)}<circle cy="-72" r="36" fill={on ? '#FFF3B0' : '#fff'} {...ink} /><path d="M-9-40v-22l6-14 6 12 6-10v34" fill="none" stroke={on ? '#E08A00' : '#6B7585'} strokeWidth="3" /><path d="M-17-40h34v28h-34z" fill="#A8B0BD" {...ink} /><path d="M-17-30h34M-17-21h34" {...thin} /><path d="M-9-12h18l-4 12h-10z" fill={INK} /></g>;

// ── 불이 켜질까? ──
const mini = (wires: ReactNode) => art(<><rect x="18" y="54" width="40" height="16" rx="2" fill="#34A853" {...thin} /><path d="M46 54h12v16H46z" fill="#FBBC05" {...thin} /><rect x="58" y="58" width="5" height="8" fill="#C5CEDA" {...thin} /><circle cx="40" cy="16" r="12" fill="#fff" {...thin} /><rect x="33" y="27" width="14" height="10" fill="#A8B0BD" {...thin} /><path d="M37 37h6l-1 5h-4z" fill={INK} /><g fill="none" stroke={RED} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">{wires}</g></>);
const CASES: Item[] = [
  { id: 'a', name: '전선 하나는 꼭지에, 하나는 꼭지쇠에 이었어요', bin: 'on', why: '전지의 두 극과 전구의 두 곳이 끊긴 곳 없이 이어졌어요.', art: mini(<path d="M17 62H8V32h24M64 62h9V44H41" />) },
  { id: 'b', name: '두 전선의 자리를 서로 바꾸었어요', bin: 'on', why: '자리를 바꿔도 꼭지와 꼭지쇠에 하나씩 이어졌으니 불이 켜져요.', art: mini(<path d="M17 62H8V44h31M64 62h9V32H48" />) },
  { id: 'c', name: '전선을 하나만 이었어요', bin: 'off', why: '한쪽이 이어지지 않아서 전기가 흐르지 못해요.', art: mini(<path d="M17 62H8V32h24" />) },
  { id: 'd', name: '전선 하나가 가운데에서 끊어졌어요', bin: 'off', why: '끊긴 곳이 있으면 전기가 흐르지 못해요.', art: mini(<path d="M17 62H8V32h24M64 62h9v-7M73 48v-4H41" />) },
  { id: 'e', name: '두 전선을 모두 꼭지에 이었어요', bin: 'off', why: '꼭지쇠가 이어지지 않아서 전구를 지나 전기가 흐르지 못해요.', art: mini(<path d="M17 62H8V44h30M64 62h9V44H42" />) },
  { id: 'f', name: '두 전선을 모두 (+)극에 이었어요', bin: 'off', why: '전지의 (-)극이 이어지지 않았어요. 두 극을 모두 이어야 해요.', art: mini(<path d="M64 60h6V44H42M64 64h12V32H48" />) },
];
export const Litornot = ({ onDone }: LabProps) => <Sorter items={CASES} bins={[{ id: 'on', name: '불이 켜져요' }, { id: 'off', name: '불이 켜지지 않아요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 회로 만들기 ──
const ENDS = ['(-)극', '(+)극', '꼭지', '꼭지쇠'] as const;
type End = (typeof ENDS)[number];
const SPOT: Record<End, [number, number]> = { '(-)극': [252, 262], '(+)극': [390, 262], 꼭지: [320, 176], 꼭지쇠: [342, 150] };
const ROUTE: Record<string, string> = { '(-)극|꼭지': 'M252 262H180V190H310L320 178', '(-)극|꼭지쇠': 'M252 262H140V148H302', '(+)극|꼭지': 'M390 262H460V190H330L320 178', '(+)극|꼭지쇠': 'M390 262H500V148H338', '(-)극|(+)극': 'M252 262v36H390v-36', '꼭지|꼭지쇠': 'M322 178q44 14 18-26' };
export const lit = (w: string[]) => {
  const has = (a: string) => w.includes(a);
  return !has('(-)극|(+)극') && !has('꼭지|꼭지쇠') && ((has('(-)극|꼭지') && has('(+)극|꼭지쇠') && !has('(-)극|꼭지쇠') && !has('(+)극|꼭지')) || (has('(-)극|꼭지쇠') && has('(+)극|꼭지') && !has('(-)극|꼭지') && !has('(+)극|꼭지쇠')));
};
export function Wirelight({ onDone }: LabProps) {
  const [wires, setWires] = useState<string[]>([]);
  const [held, setHeld] = useState<End>();
  const [say, setSay] = useState('전선을 이을 두 곳을 차례로 눌러요.');
  const [ways, setWays] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const on = lit(wires);
  const tap = (e: End) => {
    if (!held) { setHeld(e); return setSay(`${e}에 전선의 한쪽 끝을 댔어요. 다른 쪽 끝을 이을 곳을 눌러요.`); }
    setHeld(undefined);
    if (held === e) return setSay('같은 곳을 눌러서 전선을 뗐어요.');
    const k = [held, e].sort((a, b) => ENDS.indexOf(a) - ENDS.indexOf(b)).join('|');
    if (wires.includes(k)) return setSay('그 두 곳은 벌써 이었어요.');
    if (k === '(-)극|(+)극') return setSay('전지의 두 극을 전선으로 바로 이으면 전선과 전지가 아주 뜨거워져 위험해요. 이렇게 잇지 않아요.');
    if (wires.length === 2) return setSay('전선은 두 개만 있어요. 모두 떼고 다시 이어 봐요.');
    const next = [...wires, k];
    setWires(next);
    if (lit(next)) { const w = [...next].sort().join(); if (!ways.includes(w)) setWays([...ways, w]); setSay('불이 켜졌어요. 전기가 흐르는 길이 끊긴 곳 없이 이어졌어요.'); } else setSay(next.length === 2 ? '불이 켜지지 않아요. 어느 곳이 이어지지 않았는지 찾아봐요.' : '전선 하나를 이었어요. 하나 더 이어요.');
  };
  return (
    <>
      <Stage label={`이은 전선: ${wires.map((x) => x.replace('|', '과 ')).join(', ') || '없음'}. 전구에 불이 ${on ? '켜졌어요' : '꺼져 있어요'}.`} h={312}>
        <Cell x={320} y={262} /><Bulb x={320} y={176} on={on ? 1 : 0} />
        {wires.map((k) => <path key={k} d={ROUTE[k]} {...wire} />)}
        {ENDS.map((e) => <circle key={e} cx={e === '꼭지쇠' ? 338 : SPOT[e][0]} cy={SPOT[e][1]} r="8" fill={held === e ? '#FFD23F' : '#fff'} {...ink} />)}
        <text x="236" y="304" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>(-)극</text><text x="408" y="304" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>(+)극</text><text x="376" y="128" fontSize="18" fontWeight="700" fill={INK}>꼭지쇠</text><text x="334" y="212" fontSize="18" fontWeight="700" fill={INK}>꼭지</text>
      </Stage>
      <div className="controls"><Pick label="전선을 이을 곳" options={ENDS} value={held} onChange={tap} />{wires.length > 0 && <button type="button" className="main-button" onClick={() => { setWires([]); setHeld(undefined); setSay('전선을 모두 뗐어요. 다시 이어 봐요.'); }}>전선 떼기</button>}</div>
      <Say>{say} {ways.length === 1 && on ? '전선을 떼고 불이 켜지는 다른 방법도 찾아봐요.' : ''}</Say>
      {ways.length > 0 && <Log title="불이 켜진 방법" head={['차례', '첫째 전선', '둘째 전선']} rows={ways.map((w, i) => [`${i + 1}`, ...w.split(',').map((x) => x.replace('|', ' — '))])} />}
      {ways.length === 2 && <Ask title="불이 켜진 전기 회로의 공통점은 무엇인가요?" options={['전선이 하나만 있어요', '전지의 두 극과 전구가 끊긴 곳 없이 이어졌어요', '두 전선이 모두 꼭지에 닿았어요']} answer="전지의 두 극과 전구가 끊긴 곳 없이 이어졌어요" hint="기록한 두 방법에서 전선이 닿은 곳 네 군데를 봐요." yes="맞아요. 전지, 전구, 전선을 이어 전기가 흐르게 한 것을 전기 회로라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 전기가 통하는 물질 ──
const STUFF = [
  { id: '철 클립', on: true, art: <path d="M-44 10h70q18 0 18-13t-18-13h-60q-10 0-10 9t10 9h50" fill="none" stroke="#7B8AA0" strokeWidth="6" strokeLinecap="round" /> },
  { id: '나무젓가락', on: false, art: <path d="M-56-5h112v10H-56z" fill="#D9A86A" {...ink} /> },
  { id: '알루미늄 포일', on: true, art: <path d="M-52-20l20 6 22-8 24 8 20-6 18 6v28l-22 6-20-7-22 8-20-8-20 7z" fill="#D6DCE5" {...ink} /> },
  { id: '지우개', on: false, art: <path d="M-42-16h84v32h-84z" fill="#F2B8C6" {...ink} /> },
  { id: '플라스틱 자', on: false, art: <><path d="M-58-13H58v26H-58z" fill="#CFE6F8" {...ink} /><path d="M-44-13v10M-30-13v7M-16-13v10M-2-13v7M12-13v10M26-13v7M40-13v10" {...thin} /></> },
  { id: '구리 선', on: true, art: <path d="M-56 0q14-20 28 0t28 0 28 0 28 0" fill="none" stroke="#C9743A" strokeWidth="8" strokeLinecap="round" /> },
];
export function Conductor({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const s = STUFF.find((x) => x.id === id);
  return (
    <>
      <Stage label={s ? `${s.id}을(를) 전선 사이에 넣었더니 불이 ${s.on ? '켜졌어요' : '켜지지 않았어요'}.` : '전선 사이가 비어 있어요.'} h={310}>
        <path d="M260 262H100V220M112 194H160V150H254M381 262H550V150H386" {...wire} />
        <Cell x={320} y={262} />
        <g transform="translate(320 150)">{s ? s.art : <text y="7" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>여기에 넣어요</text>}</g>
        <g transform="translate(100 222) scale(.8)"><Bulb x={0} y={0} on={s?.on ? 1 : 0} /></g>
        <circle cx="254" cy="150" r="8" fill="#fff" {...ink} /><circle cx="386" cy="150" r="8" fill="#fff" {...ink} />
      </Stage>
      <div className="controls"><Pick label="전선 사이에 넣을 것" options={STUFF.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{s ? (s.on ? `불이 켜졌어요. ${s.id}에는 전기가 잘 흘러요.` : `불이 켜지지 않아요. ${s.id}에는 전기가 잘 흐르지 않아요.`) : '여섯 가지를 하나씩 넣어 봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['넣은 것', '전구']} rows={STUFF.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.on ? '켜짐' : '켜지지 않음'])} />}
      {seen.length === 6 && <Ask title="전기가 잘 흐르는 물체의 공통점은 무엇인가요?" options={['금속으로 만들었어요', '나무로 만들었어요', '색깔이 밝아요']} answer="금속으로 만들었어요" hint="불이 켜진 세 가지를 만든 물질을 떠올려요." yes="맞아요. 철, 알루미늄, 구리 같은 금속에는 전기가 잘 흘러요. 이런 물질을 도체, 잘 흐르지 않는 물질을 부도체라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 전지 한 개와 두 개 ──
const SETS = [
  { id: '전지 한 개', cells: 1, on: 1, tell: '켜짐', say: '불이 켜졌어요. 밝기를 기억해 둬요.' },
  { id: '두 개를 다른 극끼리', cells: 2, on: 2, tell: '더 밝게 켜짐', say: '한 전지의 (+)극을 다른 전지의 (-)극에 이었더니 더 밝아졌어요.' },
  { id: '두 개를 같은 극끼리', cells: 2, on: 0, tell: '켜지지 않음', say: '(+)극과 (+)극을 마주 이었더니 불이 켜지지 않아요.' },
];
export function Batteries({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const s = SETS.find((x) => x.id === id);
  const two = s?.cells === 2;
  return (
    <>
      <Stage label={s ? `${s.id} 이은 회로: ${s.tell}` : '전지를 이을 방법을 골라요.'} h={312}>
        <path d={`M${two ? 194 : 260} 262H110V176H318`} {...wire} /><path d={`M${two ? 446 : 380} 262H530V150H338`} {...wire} />
        {!s && <text x="320" y="268" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>전지를 이어요</text>}
        {s && !two && <Cell x={320} y={262} />}{two && <><Cell x={256} y={262} /><Cell x={382} y={262} flip={s!.on === 0} /></>}
        <Bulb x={320} y={176} on={s?.on ?? 0} />
      </Stage>
      <div className="controls"><Pick label="전지를 잇는 방법" options={SETS.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{s?.say ?? '전구는 그대로 두고 전지만 바꿔서 밝기를 견줘요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['전지를 이은 방법', '전구']} rows={SETS.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.tell])} />}
      {seen.length === 3 && <Ask title="전구를 더 밝게 하려면 전지 두 개를 어떻게 이어야 하나요?" options={['같은 극끼리', '서로 다른 극끼리', '한 개만 이어요']} answer="서로 다른 극끼리" hint="기록표에서 가장 밝은 줄을 찾아요." yes="맞아요. 전지 두 개 이상을 서로 다른 극끼리 한 줄로 잇는 것을 전지의 직렬연결이라고 해요." onRight={() => setFirst(true)} />}
      {first && <Ask title="전지 두 개를 직렬연결한 회로는 한 개를 이은 회로와 견주어 어떤가요?" options={['전구가 더 밝아요', '전구가 더 어두워요', '밝기가 같아요']} answer="전구가 더 밝아요" hint="전지의 수만 다르고 전구는 같아요." yes="맞아요. 전동기를 이으면 더 빠르게 돌고, 버저를 이으면 더 큰 소리가 나요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 전자석. 클립 수는 정한 값이에요 ──
const DIRS = ['처음 방향', '반대 방향'];
const CLIPS = [0, 4, 9];
export function Emagnet({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [dir, setDir] = useState(DIRS[0]);
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const go = (k: number, d: string) => { setN(k); setDir(d); const x = `${k}|${k ? d : '-'}`; if (!seen.includes(x)) setSeen([...seen, x]); };
  const back = dir === DIRS[1];
  const pole = n ? (back ? 'S극' : 'N극') : '없음';
  const need = ['0|-', `1|${DIRS[0]}`, `2|${DIRS[0]}`];
  const done = need.every((x) => seen.includes(x) || (x !== '0|-' && seen.includes(x.replace(DIRS[0], DIRS[1])))) && seen.some((x) => x.endsWith(DIRS[0])) && seen.some((x) => x.endsWith(DIRS[1]));
  return (
    <>
      <Stage label={`전지 ${n}개, ${n ? dir : '전기가 흐르지 않음'}. 클립이 ${CLIPS[n]}개 붙었고, 오른쪽 끝의 극은 ${pole}이에요.`} h={320}>
        <path d="M170 112V34H70v240h60M400 112V34h196v240h-60" {...wire} />
        {n === 0 && <text x="330" y="280" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>전지를 이어요</text>}{n > 0 && <path d="M130 274h406" {...wire} />}
        {n === 1 && <Cell x={330} y={274} flip={back} />}{n === 2 && <><Cell x={back ? 392 : 268} y={274} flip={back} /><Cell x={back ? 268 : 392} y={274} flip={back} /></>}
        <path d="M120 96h16v36h-16zM136 104h314v20H136z" fill="#A8B0BD" {...ink} />
        {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${172 + i * 16} 128q-9-14 4-28`} fill="none" stroke={RED} strokeWidth="7" strokeLinecap="round" />)}
        {Array.from({ length: CLIPS[n] }, (_, i) => <path key={i} d="M0 0v20q0 6 6 6t6-6V4q0-4-4-4t-4 4v14" fill="none" stroke="#4A5568" strokeWidth="2.6" transform={`translate(${424 + (i % 3) * 13} ${126 + Math.floor(i / 3) * 26})`} />)}
        <g transform="translate(528 114)"><circle r="33" fill="#fff" {...ink} /><g transform={`rotate(${n === 0 ? 0 : back ? 270 : 90})`}><path d="M0-25 8 0h-16z" fill={RED} {...thin} /><path d="M0 25 8 0h-16z" fill="#4285F4" {...thin} /></g><text y="58" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>나침반</text></g>
        <text x="190" y="80" fontSize="19" fontWeight="700" fill={INK}>전선을 감은 못</text><text x="116" y="196" fontSize="19" fontWeight="700" fill={INK}>붙은 클립 {CLIPS[n]}개</text><text x="116" y="226" fontSize="19" fontWeight="700" fill="#A93214">오른쪽 끝: {pole}</text>
      </Stage>
      <div className="controls">
        <Pick label="전지의 수" options={[0, 1, 2]} value={n} name={(k) => (k ? `${k}개` : '없음')} onChange={(k) => go(k, dir)} />
        <Pick label="전지의 방향" options={DIRS} value={dir} onChange={(d) => (n ? go(n, d) : setDir(d))} />
      </div>
      <Say>{!seen.length ? '못에 전선을 감고 전지를 이어 봐요. 나침반의 빨간 바늘은 N극이에요.' : n === 0 ? '전기가 흐르지 않으니 클립이 붙지 않아요.' : `클립이 ${CLIPS[n]}개 붙었어요. 나침반의 ${back ? '빨간 바늘(N극)' : '파란 바늘(S극)'}이 못을 가리키니 못의 끝은 ${pole}이에요.`}</Say>
      {seen.length > 0 && <Log title="기록표" head={['전지의 수', '전지의 방향', '붙은 클립', '오른쪽 끝의 극']} rows={seen.map((x) => { const [k, d] = x.split('|'); return [k === '0' ? '없음' : `${k}개`, d, `${CLIPS[+k]}개`, +k ? (d === DIRS[1] ? 'S극' : 'N극') : '없음']; })} />}
      {!done && seen.length > 0 && <p>전지 없음, 1개, 2개를 모두 해 보고 전지의 방향도 바꿔 봐요.</p>}
      {done && <Ask title="전자석을 더 세게 하려면 어떻게 해야 하나요?" options={['직렬연결한 전지의 수를 늘려요', '전지의 방향을 바꿔요', '전지를 빼요']} answer="직렬연결한 전지의 수를 늘려요" hint="클립이 가장 많이 붙은 때를 찾아요." yes="맞아요. 전기가 흐를 때만 자석이 되는 것을 전자석이라고 해요. 전지의 수에 따라 세기가 달라져요." onRight={() => setFirst(true)} />}
      {first && <Ask title="전자석이 막대자석과 다른 점은 무엇인가요?" options={['철로 만든 물체가 붙어요', 'N극과 S극이 있어요', '극을 바꿀 수 있어요']} answer="극을 바꿀 수 있어요" hint="전지의 방향을 바꾸었을 때 달라진 것을 봐요." yes="맞아요. 막대자석은 극이 정해져 있지만, 전자석은 전지의 방향을 바꾸면 극도 바뀌어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 전자석의 쓰임새 ──
const EUSE = [
  { id: 'crane', from: '전자석 기중기', to: '무거운 철을 붙여 옮기고 원하는 곳에 내려놓아요', why: '전기가 흐를 때만 철이 붙어서, 전기를 끊으면 철이 떨어져요.', art: art(<><path d="M40 4v18" {...ink} /><path d="M16 22h48v14H16z" fill="#EA4335" {...thin} /><path d="M22 40l12 4-6 12-12-4zM46 42h16v12H46zM30 58h18v10H30z" fill="#A8B0BD" {...thin} /></>) },
  { id: 'fan', from: '선풍기', to: '전동기가 돌면서 바람을 일으켜요', why: '전동기 속의 전자석이 다른 자석과 밀고 당기며 돌아요.', art: art(<><circle cx="40" cy="28" r="24" fill="#EAF4FB" {...thin} />{[0, 120, 240].map((a) => <path key={a} d="M0 0q14-6 6-20-14 4-6 20z" fill="#4285F4" {...thin} transform={`translate(40 28) rotate(${a})`} />)}<path d="M40 52v12M24 68h32" {...ink} /></>) },
  { id: 'speaker', from: '스피커', to: '얇은 판을 떨리게 해서 소리를 내요', why: '전자석이 붙은 판이 빠르게 떨려 소리가 나요.', art: art(<><rect x="16" y="6" width="48" height="64" rx="6" fill="#5A6478" {...thin} /><circle cx="40" cy="46" r="17" fill="#C5CEDA" {...thin} /><circle cx="40" cy="46" r="6" fill={INK} /><circle cx="40" cy="18" r="6" fill="#C5CEDA" {...thin} /></>) },
  { id: 'train', from: '자기 부상 열차', to: '열차를 길에서 살짝 띄워 움직여요', why: '전자석의 힘으로 떠서 달리니 덜컹거림이 적어요.', art: art(<><path d="M6 46V28q0-14 16-14h36q14 6 16 32z" fill="#fff" {...thin} /><path d="M20 22h14v12H20zM40 22h14l8 12H40z" fill="#A9D8F2" {...thin} /><path d="M10 52h60" stroke="#EA4335" strokeWidth="4" strokeDasharray="6 5" /><path d="M2 60h76v8H2z" fill="#8894A8" {...thin} /></>) },
];
export const Emuse = ({ onDone }: LabProps) => <Matcher pairs={EUSE} left="전자석을 쓴 물건" right="하는 일" onDone={onDone} />;

// ── 안전하고 알뜰하게 ──
const plug = <><rect x="22" y="22" width="32" height="28" rx="6" fill="#fff" {...thin} /><path d="M54 30h12M54 42h12M22 36H4" {...ink} /></>;
const HABIT: Item[] = [
  { id: 'a', name: '물 묻은 손으로 만지기', bin: 'no', why: '물 묻은 손으로 만지면 감전될 수 있어요. 손을 잘 말리고 만져요.', art: art(<>{plug}<path d="M14 56q-6 10 0 14 6-4 0-14zM32 56q-6 10 0 14 6-4 0-14z" fill="#7FC4EE" {...thin} /></>) },
  { id: 'b', name: '쓰지 않는 플러그 뽑기', bin: 'yes', why: '꺼 두어도 조금씩 쓰는 전기를 아낄 수 있어요.', art: art(<>{plug}<path d="M66 60H44m7-7-9 7 9 7" fill="none" stroke="#2B6B30" strokeWidth="4" strokeLinecap="round" /></>) },
  { id: 'c', name: '콘센트에 여러 개 꽂기', bin: 'no', why: '너무 뜨거워져 불이 날 수 있어요.', art: art(<><rect x="8" y="24" width="64" height="26" rx="6" fill="#fff" {...thin} />{[20, 40, 60].map((x) => <g key={x}><circle cx={x} cy="37" r="8" fill="#5A6478" {...thin} /><path d={`M${x} 37V8`} {...ink} /></g>)}</>) },
  { id: 'd', name: '빈 교실의 전등 끄기', bin: 'yes', why: '쓰지 않는 전등을 끄면 전기를 아낄 수 있어요.', art: art(<><rect x="22" y="10" width="36" height="56" rx="5" fill="#fff" {...thin} /><path d="M32 36h16v20H32z" fill="#34A853" {...thin} /></>) },
  { id: 'e', name: '전선을 당겨 뽑기', bin: 'no', why: '전선이 끊어질 수 있어요. 플러그의 머리를 잡고 뽑아요.', art: art(<>{plug}<path d="M4 58h22m-15-7-9 7 9 7" fill="none" stroke={RED} strokeWidth="4" strokeLinecap="round" /></>) },
  { id: 'f', name: '냉장고 문 덜 여닫기', bin: 'yes', why: '찬 공기가 덜 빠져나가 전기를 적게 써요.', art: art(<><rect x="20" y="4" width="40" height="66" rx="5" fill="#CFE6F8" {...thin} /><path d="M20 28h40M52 14v8M52 36v14" {...ink} /></>) },
  { id: 'g', name: 'LED 전등으로 바꾸기', bin: 'yes', why: '발광 다이오드(LED) 전등은 전기를 적게 쓰고 오래 가요.', art: art(<><circle cx="40" cy="28" r="20" fill="#FFF3B0" {...thin} /><path d="M32 46h16v14H32z" fill="#A8B0BD" {...thin} /></>) },
];
export const Esafe = ({ onDone }: LabProps) => <Sorter items={HABIT} bins={[{ id: 'yes', name: '안전하고 알뜰해요' }, { id: 'no', name: '위험해요' }]} check="다 나눴어요" onDone={onDone} />;
