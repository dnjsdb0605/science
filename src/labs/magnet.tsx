import { useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { INK, Log, fit, Pick, Say, Slider, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const RED = '#E0483A';
const BLUE = '#2F6FD0';
const mini = (x: ReactNode) => <svg className="mini" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;

const ITEMS: Item[] = [
  { id: 'nail', name: '철 못', bin: 'yes', why: '철로 만들어서 붙어요.', art: mini(<path d="M18 18l10-8 4 6 30 44 2 8-8-4-30-44-6 2z" fill="#B9C4D4" {...ink} strokeWidth="2" />) },
  { id: 'can', name: '알루미늄 캔', bin: 'no', why: '알루미늄은 금속이지만 자석에 붙지 않아요.', art: mini(<><path d="M22 14h36l4 8v38l-4 8H22l-4-8V22z" fill="#6DBB5E" {...ink} strokeWidth="2" /><path d="M18 24h44M18 58h44" stroke={INK} strokeWidth="2" /></>) },
  { id: 'clip', name: '철 클립', bin: 'yes', why: '철로 만들어서 붙어요.', art: mini(<path d="M30 58V24a10 10 0 0 1 20 0v32a14 14 0 0 1-28 0V26" fill="none" stroke="#5B6B82" strokeWidth="5" strokeLinecap="round" />) },
  { id: 'wood', name: '나무 자', bin: 'no', why: '나무는 자석에 붙지 않아요.', art: mini(<><rect x="4" y="28" width="72" height="20" fill="#E0B878" {...ink} strokeWidth="2" /><path d="M14 28v8M26 28v8M38 28v8M50 28v8M62 28v8" stroke={INK} strokeWidth="2" /></>) },
  { id: 'glass', name: '유리구슬', bin: 'no', why: '유리는 자석에 붙지 않아요.', art: mini(<><circle cx="40" cy="38" r="22" fill="#BFE4F5" {...ink} strokeWidth="2" /><path d="M28 34q12-14 24 2-12 14-24-2z" fill="#4FA3E0" /></>) },
  { id: 'food', name: '철 통조림통', bin: 'yes', why: '철로 만든 통이라서 붙어요.', art: mini(<><path d="M14 22v34q0 8 26 8t26-8V22" fill="#D7DEE8" {...ink} strokeWidth="2" /><ellipse cx="40" cy="22" rx="26" ry="8" fill="#fff" {...ink} strokeWidth="2" /><path d="M14 38q26 10 52 0" fill="none" stroke={RED} strokeWidth="7" /></>) },
  { id: 'wire', name: '구리 선', bin: 'no', why: '구리는 금속이지만 자석에 붙지 않아요.', art: mini(<path d="M10 56q0-36 14-36t10 28 12 0 12-28 12 30" fill="none" stroke="#C46A32" strokeWidth="5" strokeLinecap="round" />) },
  { id: 'eraser', name: '지우개', bin: 'no', why: '고무와 플라스틱은 자석에 붙지 않아요.', art: mini(<><path d="M12 42 48 20l20 14-36 24z" fill="#fff" {...ink} strokeWidth="2" /><path d="M12 42l18-11 20 14-18 13z" fill="#4FA3E0" {...ink} strokeWidth="2" /></>) },
];

export const Stick = ({ onDone }: LabProps) => (
  <Sorter items={ITEMS} onDone={onDone} check="자석 대 보기" bins={[{ id: 'yes', name: '붙을 것 같아요' }, { id: 'no', name: '안 붙을 것 같아요' }]} />
);

/** 거리(칸)에 따른 클립의 모습 */
export const reachState = (d: number) => (d <= 3 ? '떠 있어요' : d === 4 ? '조금 들썩여요' : '바닥에 있어요');

const BETWEEN = ['없음', '종이', '플라스틱판', '유리판'] as const;

export function Reach({ onDone }: LabProps) {
  const [d, setD] = useState(7);
  const [mid, setMid] = useState<(typeof BETWEEN)[number]>('없음');
  const [log, setLog] = useState<Record<string, string>>({});
  const state = reachState(d);
  const note = (dd: number, m: string) => setLog((l) => ({ ...l, [`${dd}|${m}`]: reachState(dd) }));
  const keys = Object.keys(log);
  const near = keys.some((k) => k.endsWith('없음') && log[k] === '떠 있어요');
  const far = keys.some((k) => log[k] === '바닥에 있어요');
  const through = keys.some((k) => !k.endsWith('없음') && log[k] === '떠 있어요');
  useDone(near && far && through, onDone);
  const gap = 18 + d * 11;
  const clipY = 172; // 떠 있을 때 클립의 맨 위
  const top = clipY - gap;
  const clip = <path d="M-8 46V10a9 9 0 0 1 18 0v34a13 13 0 0 1-26 0V12" fill="none" stroke="#5B6B82" strokeWidth="5" strokeLinecap="round" />;
  return (
    <>
      <Stage label={`실에 묶인 클립 위에 자석이 ${d}칸 떨어져 있어요. 사이에 끼운 것: ${mid}. 클립은 ${state}.`} h={330}>
        <path d="M0 300h640" {...ink} />
        <g className="slide" style={{ transform: `translateY(${top}px)` }}><rect x="284" y="-60" width="72" height="30" fill={BLUE} {...ink} /><rect x="284" y="-30" width="72" height="30" fill={RED} {...ink} /><text x="320" y="-38" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">S</text><text x="320" y="-8" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">N</text></g>
        {mid !== '없음' && <g className="slide" style={{ transform: `translateY(${clipY - gap / 2}px)` }}><rect x="190" y="-5" width="260" height="10" rx="2" fill={mid === '종이' ? '#fff' : mid === '유리판' ? '#BFE4F5' : '#F29BB4'} {...ink} strokeWidth="2" /><text x="460" y="6" fontSize="18" fontWeight="700" fill={INK}>{mid}</text></g>}
        {d <= 3
          ? <><path d={`M320 ${clipY + 52}V292`} stroke={INK} strokeWidth="2" /><g transform={`translate(319 ${clipY})`}>{clip}</g></>
          : <><path d={d === 4 ? 'M320 292q14-4 20-4' : 'M320 292q6-8 18-6'} fill="none" stroke={INK} strokeWidth="2" /><g transform={`translate(${d === 4 ? '366 262' : '384 284'}) rotate(${d === 4 ? 40 : 90})`}>{clip}</g></>}
        <rect x="306" y="288" width="28" height="12" fill="#FFE27A" {...ink} strokeWidth="2" />
      </Stage>
      <div className="controls">
        <Slider label="자석과 클립 사이" min={1} max={8} value={d} show={`${d}칸`} onChange={(v) => { setD(v); note(v, mid); }} />
        <Pick label="사이에 끼우기" options={BETWEEN} value={mid} onChange={(m) => { setMid(m); note(d, m); }} />
      </div>
      <Say>클립이 {state}.</Say>
      <ul className="todo">
        <li className={near ? 'ok' : ''}>클립을 공중에 띄우기</li>
        <li className={far ? 'ok' : ''}>자석을 멀리해서 클립을 바닥에 두기</li>
        <li className={through ? 'ok' : ''}>사이에 무엇을 끼우고 클립을 띄우기</li>
      </ul>
    </>
  );
}

const Bar = ({ flip }: { flip: boolean }) => (
  <>
    <rect x="-90" y="-24" width="90" height="48" fill={flip ? RED : BLUE} {...ink} /><rect x="0" y="-24" width="90" height="48" fill={flip ? BLUE : RED} {...ink} />
    <text x="-45" y="10" textAnchor="middle" fontSize="28" fontWeight="700" fill="#fff">{flip ? 'N' : 'S'}</text><text x="45" y="10" textAnchor="middle" fontSize="28" fontWeight="700" fill="#fff">{flip ? 'S' : 'N'}</text>
  </>
);
const wheels = <><circle cx="-54" cy="36" r="11" fill="#fff" {...ink} /><circle cx="54" cy="36" r="11" fill="#fff" {...ink} /></>;

export function Poles({ onDone }: LabProps) {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [near, setNear] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const left = a ? 'S' : 'N';
  const right = b ? 'N' : 'S';
  const same = left === right;
  useDone(log.length === 4, onDone);
  const pair = `${left}극과 ${right}극`;
  const turn = (f: () => void) => { setNear(false); f(); };
  const all = [['N', 'N'], ['S', 'S'], ['N', 'S'], ['S', 'N']].map(([x, y]) => `${x}극과 ${y}극`);
  return (
    <>
      <Stage label={`자석 수레 두 대가 ${pair}을 마주 보고 있어요. ${near ? (same ? '서로 밀어 내요.' : '서로 끌어당겨 붙었어요.') : ''}`} h={220}>
        <path d="M0 158h640" {...ink} />
        <g className="slide slow" style={{ transform: `translate(${near ? (same ? 120 : 228) : 130}px,110px)` }}><Bar flip={a} />{wheels}</g>
        <g className="slide slow" style={{ transform: `translate(${near ? (same ? 520 : 411) : 510}px,110px)` }}><Bar flip={b} />{wheels}</g>
        {near && same && <g className="arrow" fill="none" stroke="#C8401C" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"><path d="M296 60h-56m18-16-18 16 18 16M344 60h56m-18-16 18 16-18 16" /></g>}
        {near && !same && <g className="arrow" fill="none" stroke="#2F7336" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"><path d="M240 50h56m-18-16 18 16-18 16M400 50h-56m18-16-18 16 18 16" /></g>}
      </Stage>
      <div className="controls">
        <button type="button" className="sub-button" onClick={() => turn(() => setA(!a))}>왼쪽 자석 돌리기</button>
        <button type="button" className="sub-button" onClick={() => turn(() => setB(!b))}>오른쪽 자석 돌리기</button>
        <button type="button" className="main-button" onClick={() => { if (!near && !log.includes(pair)) setLog([...log, pair]); setNear(!near); }}>{near ? '다시 떼어 놓기' : '가까이 하기'}</button>
      </div>
      <Say>{near ? (same ? `${pair}은 서로 밀어 내요.` : `${pair}은 서로 끌어당겨요.`) : `지금은 ${pair}이 마주 보고 있어요.`}</Say>
      <Log title="마주 보게 한 극" head={['왼쪽과 오른쪽', '결과']} rows={all.map((x) => [x, log.includes(x) ? (x[0] === x[4] ? '밀어 내요' : '끌어당겨요') : ''])} />
    </>
  );
}

/** 막대자석(왼쪽 S, 오른쪽 N) 둘레에서 바늘의 N극이 가리키는 각도. 0은 위(북쪽), 시계 방향 */
export function needle(x: number, y: number, on: boolean): number {
  if (!on) return 0;
  let bx = 0, by = 0;
  for (const [px, q] of [[80, 1], [-80, -1]]) {
    const dx = x - px, r = Math.hypot(dx, y) ** 3 || 1;
    bx += (q * dx) / r;
    by += (q * y) / r;
  }
  return (Math.atan2(bx, -by) * 180) / Math.PI;
}
const SPOTS = { 'N극 옆': [190, 0], 'S극 옆': [-190, 0], '자석 위쪽': [0, -110], '자석 아래쪽': [0, 110] } as const;

export function Compass({ onDone }: LabProps) {
  const [at, setAt] = useState<readonly [number, number]>([0, -110]);
  const [on, setOn] = useState(true);
  const [seen, setSeen] = useState<string[]>([]);
  const see = (x: number, y: number, o: boolean) => {
    const what = !o ? '치움' : Math.abs(y) < 60 && x > 110 ? 'N' : Math.abs(y) < 60 && x < -110 ? 'S' : '';
    if (what) setSeen((s) => (s.includes(what) ? s : [...s, what]));
  };
  useDone(seen.length === 3, onDone);
  const move = (x: number, y: number) => {
    // 자석 위에는 놓을 수 없어요
    if (on && Math.abs(x) < 140 && Math.abs(y) < 70) y = y < 0 ? -78 : 78;
    x = Math.max(-280, Math.min(280, x));
    y = Math.max(-122, Math.min(122, y));
    setAt([x, y]);
    see(x, y, on);
  };
  const drag = (e: PointerEvent<SVGSVGElement>) => {
    if (e.type === 'pointermove' && !e.buttons) return;
    const r = e.currentTarget.getBoundingClientRect();
    move(((e.clientX - r.left) / r.width) * 640 - 320, ((e.clientY - r.top) / r.height) * 340 - 170);
  };
  const deg = needle(at[0], at[1], on);
  const dir = ['위', '오른쪽 위', '오른쪽', '오른쪽 아래', '아래', '왼쪽 아래', '왼쪽', '왼쪽 위'][Math.round(((deg + 360) % 360) / 45) % 8];
  return (
    <>
      <svg className="stage drag" style={fit(340)} viewBox="-320 -170 640 340" role="img" aria-label={`나침반 바늘의 N극이 ${dir} 방향을 가리켜요. ${on ? '가운데에 막대자석이 있어요.' : '자석을 치웠어요.'}`} onPointerDown={drag} onPointerMove={drag}>
        <g transform="translate(-290 -140)"><path d="M0 28V0m-9 11L0 0l9 11" {...ink} fill="none" /><text x="14" y="22" fontSize="18" fontWeight="700" fill={INK}>북쪽</text></g>
        {on && <Bar flip={false} />}
        <g transform={`translate(${at[0]} ${at[1]})`}>
          <circle r="44" fill="#fff" {...ink} /><circle r="37" fill="none" stroke="#C9D3E6" strokeWidth="2" />
          <g transform={`rotate(${deg})`}><path d="M0-34 9 0H-9z" fill={RED} /><path d="M0 34 9 0H-9z" fill={BLUE} /><text y="-10" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">N</text></g><circle r="4" fill={INK} />
        </g>
      </svg>
      <div className="controls">
        <Pick label="나침반 자리" options={Object.keys(SPOTS) as (keyof typeof SPOTS)[]} value={(Object.keys(SPOTS) as (keyof typeof SPOTS)[]).find((k) => SPOTS[k][0] === at[0] && SPOTS[k][1] === at[1])} onChange={(k) => move(SPOTS[k][0], SPOTS[k][1])} />
        <button type="button" className="sub-button" onClick={() => { setOn(!on); see(at[0], at[1], !on); }}>{on ? '자석 치우기' : '자석 다시 놓기'}</button>
      </div>
      <Say>{on ? <>바늘의 N극(빨간색)이 {dir} 방향을 가리켜요. 그림을 눌러 나침반을 옮길 수도 있어요.</> : '자석이 없으면 바늘의 N극이 북쪽을 가리켜요.'}</Say>
      <ul className="todo">
        <li className={seen.includes('N') ? 'ok' : ''}>N극 옆에 놓아 보기</li>
        <li className={seen.includes('S') ? 'ok' : ''}>S극 옆에 놓아 보기</li>
        <li className={seen.includes('치움') ? 'ok' : ''}>자석을 치워 보기</li>
      </ul>
    </>
  );
}

const WHERE = ['우리 집', '교실', '가방 속', '놀이터'] as const;
const USE = ['철로 된 물체를 끌어당겨요', '같은 극끼리 밀어 내요', '다른 극끼리 끌어당겨요'] as const;

export function Device({ onDone }: LabProps) {
  const [where, setWhere] = useState<(typeof WHERE)[number]>();
  const [use, setUse] = useState<(typeof USE)[number]>();
  const [name, setName] = useState('');
  const [why, setWhy] = useState('');
  const ready = !!where && !!use && name.trim().length > 0 && why.trim().length > 4;
  const [made, setMade] = useState(false);
  useDone(made, onDone);
  return (
    <div className="design">
      <Pick label="1. 어디에서 쓸까요?" options={WHERE} value={where} onChange={setWhere} />
      <Pick label="2. 자석의 어떤 성질을 쓸까요?" options={USE} value={use} onChange={setUse} />
      <label className="field"><span>3. 장치 이름</span><input value={name} maxLength={20} placeholder="예: 가위 척척 걸이" onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><span>4. 어떻게 움직이고, 무엇이 편리해질까요?</span><textarea value={why} maxLength={200} rows={3} placeholder="예: 벽에 붙인 자석이 가위를 끌어당겨서, 가위를 쉽게 걸고 찾을 수 있어요." onChange={(e) => setWhy(e.target.value)} /></label>
      <div className="act"><button type="button" className="main-button" disabled={!ready} onClick={() => setMade(true)}>설계 마치기</button></div>
      <Say>{made ? `“${name.trim()}” 설계를 마쳤어요. 쓴 글은 저장하지 않으니, 친구에게 바로 보여 주거나 종이에 옮겨 적어요.` : ready ? '다 적었어요. 설계를 마쳐요.' : '네 가지를 모두 채워요. 쓴 글은 이 화면에만 있어요.'}</Say>
    </div>
  );
}
