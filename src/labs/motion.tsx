import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { LabProps } from './kit.tsx';
import { josa } from '../utils/josa.ts';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const person = (shirt: string, run = false) => <><path d={run ? 'M0-22 12-10 8 0M0-22-10-12-22-14' : 'M0-22 6 0M0-22-6 0'} fill="none" {...ink} strokeWidth="5" /><path d="M-7-44h14v24H-7z" fill={shirt} {...thin} /><path d={run ? 'M6-40 18-32M-6-40-16-30' : 'M7-40 12-26M-7-40-12-26'} fill="none" {...ink} /><circle cy="-54" r="9" fill="#F4D3B0" {...thin} /></>;
const bike = <><circle cx="-17" cy="-11" r="11" fill="#fff" {...ink} /><circle cx="17" cy="-11" r="11" fill="#fff" {...ink} /><path d="M-17-11-6-30H10L17-11M-6-30 2-11H-17M2-11 10-30M-10-34h9M8-36h9" fill="none" stroke="#1668A8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></>;

// ── 위치가 변했나요 ──
const THINGS: { id: string; name: string; from: [number, number]; to: [number, number]; art: ReactNode }[] = [
  { id: 'bike', name: '자전거', from: [1, 1], to: [7, 1], art: bike },
  { id: 'walk', name: '걷는 사람', from: [2, 3], to: [4, 3], art: person('#E0483A') },
  { id: 'tree', name: '나무', from: [5, 2], to: [5, 2], art: <><path d="M-4 0v-22h8V0z" fill="#8F6440" {...thin} /><circle cy="-34" r="19" fill="#69A85B" {...thin} /></> },
  { id: 'lamp', name: '가로등', from: [8, 3], to: [8, 3], art: <><path d="M0 0v-50h14" fill="none" {...ink} strokeWidth="5" /><path d="M6-52h18l-3 10H9z" fill="#FFE27A" {...thin} /></> },
  { id: 'dog', name: '강아지', from: [9, 1], to: [6, 1], art: <><path d="M-12 0v-12M10 0v-12M14-18q8-2 8-10" fill="none" {...ink} strokeWidth="4" /><path d="M-14-24h28v14h-28z" fill="#C98A4B" {...thin} /><path d="M-28-24l6-12 14 2v14h-14z" fill="#C98A4B" {...thin} /></> },
];
const TIMES = ['처음', '10초 뒤'] as const;
const px = ([x, y]: [number, number]) => `translate(${56 + x * 56} ${286 - y * 60})`;
const dot = (p: [number, number]) => `(${p.join(', ')})`;
export function Place({ onDone }: LabProps) {
  const [t, setT] = useState<(typeof TIMES)[number]>('처음');
  const [both, setBoth] = useState(false);
  const late = t !== '처음';
  return (
    <>
      <Stage label={`${t}의 위치예요. ${THINGS.map((x) => `${x.name} ${dot(late ? x.to : x.from)}`).join(', ')}`} h={320}>
        {Array.from({ length: 11 }, (_, i) => <g key={i}><path d={`M${56 + i * 56} 46V286`} stroke="#B9CBDA" strokeWidth="1.5" /><text x={56 + i * 56} y="310" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{i}</text></g>)}
        {Array.from({ length: 5 }, (_, i) => <g key={i}><path d={`M56 ${286 - i * 60}h560`} stroke="#B9CBDA" strokeWidth="1.5" /><text x="40" y={292 - i * 60} textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>{i}</text></g>)}
        <path d="M56 40v246h570" fill="none" {...ink} />
        {THINGS.map((x) => <g key={x.id}>{late && dot(x.from) !== dot(x.to) && <g className="ghost" transform={px(x.from)}><circle r="6" fill="#fff" stroke={INK} strokeWidth="2" strokeDasharray="3 3" /></g>}<g className="slide slow" style={{ transform: px(late ? x.to : x.from).replace(/(\d+) (\d+)/, '$1px, $2px') }}>{x.art}<circle r="5" fill="#E0483A" stroke="#fff" strokeWidth="2" /></g></g>)}
        <text x="616" y="30" textAnchor="end" fontSize="22" fontWeight="700" fill={INK}>{t}</text>
      </Stage>
      <Pick label="언제의 모습인가요" options={TIMES} value={t} onChange={(v) => { setT(v); if (v !== '처음') setBoth(true); }} />
      <p>빨간 점이 물체의 위치예요. 위치는 (가로, 세로)로 적어요. 10초 뒤의 모습에서 점선 동그라미는 처음 자리예요.</p>
      <Log title="위치 기록표" head={['물체', '처음 위치', '10초 뒤 위치']} rows={THINGS.map((x) => [x.name, dot(x.from), both ? dot(x.to) : ''])} />
      {!both ? <Say>10초 뒤의 모습도 살펴봐요.</Say> : (
        <Sorter
          items={THINGS.map((x) => { const still = dot(x.from) === dot(x.to); return { id: x.id, name: x.name, bin: still ? 'no' : 'yes', why: still ? '처음과 나중의 위치가 같아요.' : `위치가 ${dot(x.from)}에서 ${dot(x.to)}로 변했어요.` }; })}
          bins={[{ id: 'yes', name: '운동한 물체' }, { id: 'no', name: '운동하지 않은 물체' }]} check="확인하기" onDone={onDone}
        />
      )}
    </>
  );
}

// ── 속력 구하기 ──
const RACERS = [
  { id: 'walk', name: '걷는 사람', m: 10, s: 10, art: person('#E0483A'), y: 92 },
  { id: 'run', name: '달리는 사람', m: 40, s: 10, art: person('#1668A8', true), y: 172 },
  { id: 'bike', name: '자전거', m: 40, s: 8, art: bike, y: 252 },
];
const GUESS = [1, 4, 5, 8, 10];
export function Speed({ onDone }: LabProps) {
  const [gone, setGone] = useState<string[]>([]);
  const [calc, setCalc] = useState<Record<string, number>>({});
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const ok = (r: (typeof RACERS)[number]) => calc[r.id] === r.m / r.s;
  const next = RACERS.find((r) => gone.includes(r.id) && !ok(r));
  const all = RACERS.every(ok);
  return (
    <>
      <Stage label={RACERS.map((r) => gone.includes(r.id) ? `${josa(r.name, '은', '는')} ${r.s}초 동안 ${r.m} m를 갔어요.` : `${josa(r.name, '은', '는')} 출발선에 있어요.`).join(' ')} h={310}>
        {RACERS.map((r) => (
          <g key={r.id}>
            <path d={`M90 ${r.y + 8}h480`} stroke="#8A94A3" strokeWidth="4" />
            <g className="slide" style={{ transform: `translate(${90 + (gone.includes(r.id) ? r.m * 12 : 0)}px, ${r.y}px)`, transitionDuration: `${r.s / 4}s`, transitionTimingFunction: 'linear' }}>{r.art}</g>
          </g>
        ))}
        {[0, 10, 20, 30, 40].map((m) => <g key={m}><path d={`M${90 + m * 12} 30v246`} stroke={INK} strokeWidth="2" strokeDasharray={m % 40 ? '4 8' : undefined} /><text x={90 + m * 12} y="298" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{m} m</text></g>)}
      </Stage>
      <div className="controls">{RACERS.map((r) => <button type="button" key={r.id} className="sub-button" disabled={gone.includes(r.id)} onClick={() => setGone([...gone, r.id])}>{r.name} 출발</button>)}</div>
      {gone.length > 0 && <Log title="기록표" head={['움직인 것', '이동 거리', '걸린 시간', '속력']} rows={RACERS.filter((r) => gone.includes(r.id)).map((r) => [r.name, `${r.m} m`, `${r.s}초`, ok(r) ? `${r.m / r.s} m/s` : '?'])} />}
      {next && <Pick label={`${next.name}의 속력: ${next.m} ÷ ${next.s} = ?`} options={GUESS} value={calc[next.id]} onChange={(v) => setCalc({ ...calc, [next.id]: v })} name={(v) => `${v} m/s`} />}
      <Say>{next ? (calc[next.id] === undefined ? '이동 거리를 걸린 시간으로 나눠서 속력을 구해요.' : `다시 계산해 봐요. ${next.m} m를 ${next.s}초로 나눠요.`) : all ? '세 속력을 모두 구했어요.' : gone.length ? '속력을 구했어요. 다른 것도 출발시켜요.' : '하나씩 출발시켜서 거리와 시간을 재요.'}</Say>
      {all && <Ask title="가장 빠른 것은 무엇인가요?" options={RACERS.map((r) => r.name)} answer="자전거" hint="속력은 1초 동안 간 거리예요. 속력이 가장 큰 것을 찾아요." yes="맞아요. 자전거는 달리는 사람과 같은 40 m를 갔지만, 시간이 더 짧게 걸려서 속력이 더 커요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 멈출 때까지 ──
const FAST = ['느리게', '2배로', '3배로'] as const;
/** 알아차리는 동안 간 칸, 브레이크를 밟은 뒤 간 칸. 비율만 진짜와 닮게 정한 값이에요 */
const STOP = [[1, 1], [2, 4], [3, 9]];
export function Brake({ onDone }: LabProps) {
  const [f, setF] = useState<(typeof FAST)[number]>('느리게');
  const [gone, setGone] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const [a, b] = STOP[FAST.indexOf(f)];
  const C = 36, X = 104;
  return (
    <>
      <Stage label={gone ? `속력을 ${f} 했을 때 ${a + b}칸 나아가 멈췄어요.` : '자동차가 위험을 본 자리에 있어요.'} h={290}>
        <path d="M0 110h640v90H0z" fill="#5A6478" /><path d="M0 110h640M0 200h640" {...ink} />
        <g fill="#fff">{[116, 132, 148, 164, 180].map((y) => <rect key={y} x={X + 8 * C + 8} y={y} width="52" height="9" />)}</g>
        <text x={X + 8 * C + 34} y="100" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>횡단보도</text>
        <path d={`M${X} 60v150`} stroke="#E0483A" strokeWidth="3" strokeDasharray="7 6" /><text x={X} y="50" textAnchor="middle" fontSize="17" fontWeight="700" fill="#C8322B">위험을 봄</text>
        <g className="slide" style={{ transform: `translateX(${(gone ? (a + b) * C : 0) - 94}px)`, transitionDuration: '1.6s' }}><path d="M12 172v-18l14-4 12-18h36l14 18 14 4v18z" transform="translate(-2 0)" fill="#F2C230" {...ink} /><path d="M42 137h13v13H34zM60 137h12l10 13H60z" fill="#CFE9F7" {...thin} /><circle cx="32" cy="173" r="10" fill="#1B2433" stroke="#fff" strokeWidth="2" /><circle cx="78" cy="173" r="10" fill="#1B2433" stroke="#fff" strokeWidth="2" /></g>
        {gone && <><path d={`M${X} 218h${a * C}v18h-${a * C}z`} fill="#9BD4F5" {...thin} /><path d={`M${X + a * C} 218h${b * C}v18h-${b * C}z`} fill="#F2A65A" {...thin} /></>}
        {Array.from({ length: 14 }, (_, i) => <g key={i}><path d={`M${X + i * C} 236v8`} {...thin} /><text x={X + i * C} y="260" textAnchor="middle" fontSize="15" fill={INK}>{i}</text></g>)}
        <g fontSize="15" fill={INK}><rect x="104" y="270" width="14" height="14" fill="#9BD4F5" {...thin} /><text x="124" y="283">알아차리는 동안</text><rect x="262" y="270" width="14" height="14" fill="#F2A65A" {...thin} /><text x="282" y="283">브레이크를 밟은 뒤</text></g>
      </Stage>
      <div className="controls">
        <Pick label="자동차의 속력" options={FAST} value={f} onChange={(v) => { setF(v); setGone(false); }} />
        <button type="button" className="main-button" disabled={gone} onClick={() => { setGone(true); if (!seen.includes(f)) setSeen([...seen, f]); }}>위험을 보고 멈추기</button>
      </div>
      <Say>{gone ? `${a + b}칸을 나아가서 멈췄어요. ${a + b < 8 ? '횡단보도 앞에서 멈췄어요.' : '횡단보도를 지나서야 멈췄어요.'}` : '속력만 바꿔 가며 세 번 모두 해 봐요. 길과 자동차는 같아요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['속력', '알아차리는 동안', '브레이크를 밟은 뒤', '모두']} rows={FAST.filter((x) => seen.includes(x)).map((x) => { const [p, q] = STOP[FAST.indexOf(x)]; return [x, `${p}칸`, `${q}칸`, `${p + q}칸`]; })} />}
      {seen.length === 3 && <Ask title="속력을 2배로 하면 멈출 때까지 가는 거리는 어떻게 되나요?" options={['똑같아요', '꼭 2배가 돼요', '2배보다 더 길어져요']} answer="2배보다 더 길어져요" hint="느리게 할 때는 2칸이었어요. 2배로 했을 때는 몇 칸인가요?" yes="맞아요. 2칸에서 6칸으로 길어졌어요. 그래서 빨리 달리는 차는 갑자기 멈추기 어려워요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 안전장치 ──
const PAIRS = [
  { id: 'belt', from: '안전띠', to: '몸이 튀어 나가지 않게 잡아 줘요', why: '자동차가 갑자기 멈춰도 몸을 의자에 붙잡아 줘요.', art: art(<><path d="M22 72V34q0-18 18-18t18 18v38z" fill="#5A6478" {...thin} /><path d="M26 24 56 66" stroke="#F2C230" strokeWidth="8" /><path d="M22 60h36" stroke="#F2C230" strokeWidth="8" /><rect x="48" y="54" width="12" height="13" fill="#E0483A" {...thin} /></>) },
  { id: 'bag', from: '에어백', to: '부풀어 올라 부딪치는 충격을 줄여 줘요', why: '부딪치는 순간 부풀어서 몸이 받는 충격을 줄여요.', art: art(<><circle cx="30" cy="44" r="24" fill="none" stroke={INK} strokeWidth="6" /><path d="M30 20q34-10 40 18t-24 34q-24 2-26-24-2-20 10-28z" fill="#F4F6FA" {...thin} /><path d="M44 34q8 8 2 20" fill="none" {...thin} /></>) },
  { id: 'bump', from: '과속 방지 턱', to: '자동차가 속력을 줄이게 해요', why: '볼록한 턱을 지나려면 천천히 가야 해요.', art: art(<><path d="M2 62h76v10H2z" fill="#5A6478" {...thin} /><path d="M12 62q28-26 56 0z" fill="#F2C230" {...thin} /><path d="M26 60l7-9M40 60l7-11M54 60l5-7" stroke={INK} strokeWidth="5" /></>) },
  { id: 'zone', from: '어린이 보호 구역 표지판', to: '학교 둘레라고 운전하는 사람에게 알려 줘요', why: '어린이가 많은 곳이니 천천히 살피며 운전하라고 알려요.', art: art(<><path d="M36 50h8v24h-8z" fill="#8A94A3" {...thin} /><path d="M40 4 72 54H8z" fill="#FFE27A" stroke="#C8322B" strokeWidth="5" strokeLinejoin="round" /><circle cx="33" cy="28" r="4" fill={INK} /><circle cx="47" cy="31" r="4" fill={INK} /><path d="M33 34v14M47 37v11M33 39l14 2" stroke={INK} strokeWidth="4" strokeLinecap="round" /></>) },
];
export const Guard = ({ onDone }: LabProps) => <Matcher left="안전장치" right="하는 일" pairs={PAIRS} onDone={onDone} />;

// ── 안전한 행동 ──
const MORE = [['https://dnjsdb0605.github.io/kick/', '전동킥보드 안전 등교'], ['https://dnjsdb0605.github.io/Game-World/', '라이딩 세이프 3D'], ['https://dnjsdb0605.github.io/safe/', '학교 안전 수호대']];
export const Promise_ = ({ onDone }: LabProps) => (
  <>
    <Sorter
      onDone={onDone} check="확인하기" bins={[{ id: 'safe', name: '안전한 행동' }, { id: 'risk', name: '위험한 행동' }]}
      items={[
        { id: 'look', name: '건너기 전에 멈춰서 양쪽을 살펴요', bin: 'safe', why: '차가 오는지, 멈췄는지 눈으로 확인해야 해요.' },
        { id: 'phone', name: '휴대 전화를 보며 길을 건너요', bin: 'risk', why: '화면을 보면 다가오는 차를 보지 못해요.' },
        { id: 'helmet', name: '자전거를 탈 때 안전모를 써요', bin: 'safe', why: '넘어지거나 부딪쳤을 때 머리를 지켜 줘요.' },
        { id: 'ball', name: '굴러간 공을 따라 찻길로 뛰어가요', bin: 'risk', why: '달리던 차는 바로 멈출 수 없어요.' },
        { id: 'belt', name: '뒷자리에서도 안전띠를 매요', bin: 'safe', why: '뒷자리에서도 갑자기 멈추면 몸이 앞으로 쏠려요.' },
        { id: 'late', name: '초록불이 깜박일 때 뛰어서 건너요', bin: 'risk', why: '다 건너기 전에 불이 바뀔 수 있어요. 다음 초록불을 기다려요.' },
      ]}
    />
    <p>게임으로 더 연습할 수 있어요: {MORE.map(([href, name], i) => <span key={href}>{i > 0 && ' · '}<a href={href} target="_blank" rel="noreferrer">{name}</a></span>)}</p>
  </>
);
