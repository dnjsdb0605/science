import { useState } from 'react';
import type { ReactNode } from 'react';
import { INK, Matcher, fit, Say, Sequencer, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';
import { josa } from '../utils/josa.ts';

/** 늘 같은 모양이 나오는 난수예요 (그림이 다시 그려져도 알갱이가 움직이지 않아요) */
const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const grains = (seed: number, n: number, w: number, h: number, r0: number, r1: number, colors: string[], stroke = false) => {
  const f = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const r = r0 + f() * (r1 - r0);
    return <ellipse key={i} cx={f() * w} cy={f() * h} rx={r} ry={r * (0.7 + f() * 0.3)} fill={colors[Math.floor(f() * colors.length)]} transform="" {...(stroke && { stroke: INK, strokeWidth: 1.5 })} />;
  });
};

// ── 지층 살펴보기 ──
const MARKS = [
  { id: 'line', name: '줄무늬', x: 56, y: 112, text: '여러 층이 쌓여 줄무늬처럼 보여요.' },
  { id: 'thick', name: '두께', x: 158, y: 168, text: '층마다 두께가 달라요. 이 층은 두껍고, 바로 위층은 얇아요.' },
  { id: 'color', name: '색', x: 60, y: 244, text: '층마다 색이 달라요. 알갱이의 종류와 크기가 다르기 때문이에요.' },
  { id: 'bend', name: '휘어진 모양', x: 320, y: 150, text: '평평하지 않고 휘어진 지층도 있어요.' },
  { id: 'cut', name: '끊어진 모양', x: 530, y: 160, text: '층이 끊어져서 서로 어긋난 지층도 있어요.' },
] as const;
const C = ['#D9BE8C', '#8F6440', '#C98A4B', '#E8D7B0', '#7A5A45'];
const T = [30, 22, 50, 26, 52]; // 층의 두께

export function Cliff({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [at, setAt] = useState<(typeof MARKS)[number]>();
  useDone(seen.length === MARKS.length, onDone);
  const look = (m: (typeof MARKS)[number]) => {
    setAt(m);
    if (!seen.includes(m.id)) setSeen([...seen, m.id]);
  };
  const tops = T.map((_, i) => 90 + T.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <>
      <div className="spotter" style={fit(310)}>
        <Stage label="지층이 보이는 절벽 세 곳. 왼쪽은 평평하고, 가운데는 휘어졌고, 오른쪽은 끊어져 어긋났어요." h={310}>
          <path d="M0 286h640" {...ink} />
          <clipPath id="c1"><path d="M10 286V96l30-8 150 2 10 196z" /></clipPath>
          <g clipPath="url(#c1)">{T.map((h, i) => <rect key={i} y={tops[i]} width="210" height={h + 40} fill={C[i]} />)}{T.slice(1).map((_, i) => <path key={i} d={`M0 ${tops[i + 1]}h210`} stroke={INK} strokeWidth="1.5" />)}</g>
          <path d="M10 286V96l30-8 150 2 10 196" {...ink} fill="none" />
          <clipPath id="c2"><path d="M222 286V130q98-98 196 0v156z" /></clipPath>
          <g clipPath="url(#c2)">{T.map((_, i) => <path key={i} d={`M214 ${tops[i] + 46}q106-112 212 0v300h-212z`} fill={C[i]} stroke={INK} strokeWidth="1.5" />)}</g>
          <path d="M222 286V130q98-98 196 0v156" {...ink} fill="none" />
          <clipPath id="c3"><path d="M440 286V100h100l-34 186z" /></clipPath><clipPath id="c4"><path d="M548 84h82v202H512z" /></clipPath>
          <g clipPath="url(#c3)">{T.map((h, i) => <rect key={i} x="436" y={tops[i] + 26} width="200" height={h + 60} fill={C[i]} stroke={INK} strokeWidth="1.5" />)}</g>
          <g clipPath="url(#c4)">{T.map((h, i) => <rect key={i} x="436" y={tops[i] - 6} width="200" height={h + 60} fill={C[i]} stroke={INK} strokeWidth="1.5" />)}</g>
          <path d="M440 286V116h97M546 84h84v202M548 76l-38 212" {...ink} fill="none" />
        </Stage>
        {MARKS.map((m, i) => (
          <button type="button" key={m.id} className={`lens ${seen.includes(m.id) ? 'seen' : ''}`} style={{ left: `${m.x / 6.4}%`, top: `${m.y / 3.1}%` }} aria-pressed={at === m} aria-label={`${i + 1}번 살펴보기`} onClick={() => look(m)}>{seen.includes(m.id) ? i + 1 : '?'}</button>
        ))}
      </div>
      <Say>{at ? <><b>{at.name}</b> {at.text}</> : '물음표를 눌러 특징을 찾아요.'}</Say>
      <ul className="todo">{MARKS.map((m, i) => <li key={m.id} className={seen.includes(m.id) ? 'ok' : ''}>{i + 1}. {seen.includes(m.id) ? m.name : '아직 찾지 못했어요'}</li>)}</ul>
    </>
  );
}

// ── 지층 만들기 ──
type Mud = '자갈' | '모래' | '진흙';
const FILL: Record<Mud, [string, ReactNode]> = {
  자갈: ['#B9A78C', grains(7, 90, 400, 34, 5, 9, ['#8F8574', '#D6CBB6', '#A5815B', '#77706A'], true)],
  모래: ['#E0C382', grains(11, 260, 400, 34, 1.2, 2.2, ['#B98A3C', '#F3E2B4', '#A5762E'])],
  진흙: ['#7D6B5C', grains(5, 120, 400, 34, 0.5, 0.9, ['#5D4D40', '#97846F'])],
};
const TIME = [
  { go: '오랜 시간 보내기', say: '쌓인 퇴적물이 위에서 눌리고 단단하게 굳어 지층이 됐어요.' },
  { go: '땅 위로 솟아오르게 하기', say: '물속에 있던 지층이 땅 위로 솟아올라 산이 됐어요. 흙과 풀에 덮여서 줄무늬는 아직 보이지 않아요.' },
  { go: '물과 바람에 깎이게 하기', say: '흐르는 물과 바람에 깎여서 줄무늬가 드러났어요. 이제 우리 눈에 보여요.' },
];

export function Layers({ onDone }: LabProps) {
  const [mud, setMud] = useState<Mud[]>([]);
  const [time, setTime] = useState(0);
  const [first, setFirst] = useState<number>();
  const full = mud.length === 4;
  useDone(first === 0, onDone);
  const lift = time >= 2 ? -46 : 0;
  const squash = time >= 1 ? 0.86 : 1;
  return (
    <>
      <Stage label={mud.length ? `아래부터 ${mud.join(', ')} 차례로 쌓였어요. ${time ? TIME[time - 1].say : ''}` : '물이 담긴 넓은 바닥이에요.'} h={300}>
        <rect y="0" width="640" height="280" fill={time >= 2 ? '#DDEFF9' : '#A9D8EF'} />
        {time < 2 && <path d="M0 30q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#fff" strokeWidth="4" />}
        <clipPath id="cut"><path d={time >= 3 ? 'M168 0V112L180 178 162 214 184 252 170 326V400H640V0z' : 'M0 0h640v400H0z'} /></clipPath>
        <rect y="280" width="640" height="20" fill="#6B5545" />
        <g className="slide slow" style={{ transform: `translateY(${lift}px)`, visibility: time === 2 ? 'hidden' : 'visible' }}>
          <g clipPath="url(#cut)">
            <rect x="120" y="250" width="400" height="150" fill="#6B5545" />
            <g className="slide" style={{ transform: `scaleY(${squash})`, transformOrigin: '320px 250px' }}>
              {mud.map((m, i) => (
                <g key={i} className="drop" transform={`translate(120 ${250 - (i + 1) * 40})`}>
                  <rect width="400" height="40" fill={FILL[m][0]} /><g transform="translate(0 3)" clipPath="inset(0)">{FILL[m][1]}</g>
                  <path d="M0 0h400" stroke={INK} strokeWidth="1.5" />
                  <text x="414" y="27" fontSize="18" fontWeight="700" fill={INK}>{m}</text>
                </g>
              ))}
            </g>
          </g>
        </g>
        {time === 2 && <><path d="M20 280Q90 60 320 30T620 280z" fill="#8F6440" /><path d="M20 280Q90 60 320 30T620 280h-34Q520 70 320 56T56 280z" fill="#69A85B" /><path d="M20 280Q90 60 320 30T620 280" fill="none" {...ink} /></>}
        {time === 3 && <><path d="M20 280Q60 150 168 66l12 66-18 36 22 38-14 74z" fill="#8F6440" /><path d="M20 280Q60 150 168 66l3 20Q84 160 52 280z" fill="#69A85B" /></>}
        <path d="M0 280h640" {...ink} />
      </Stage>
      <div className="controls">
        {!full && (Object.keys(FILL) as Mud[]).map((m) => <button type="button" key={m} className="sub-button" disabled={mud.at(-1) === m} onClick={() => setMud([...mud, m])}>{m} 쌓기</button>)}
        {full && time < 3 && <button type="button" className="main-button" onClick={() => setTime(time + 1)}>{TIME[time].go}</button>}
        {mud.length > 0 && <button type="button" className="sub-button" onClick={() => { setMud([]); setTime(0); setFirst(undefined); }}>처음부터</button>}
      </div>
      <Say>{time ? TIME[time - 1].say : full ? '네 층이 쌓였어요. 이제 시간을 보내요.' : mud.length ? `${mud.length}층 쌓았어요. 바로 앞과 다른 것을 골라 네 층까지 쌓아요.` : '물이 옮겨 온 자갈, 모래, 진흙을 바닥에 쌓아요.'}</Say>
      {time === 3 && (
        <div className="ask">
          <h3>가장 먼저 쌓인 층은 어느 것인가요?</h3>
          <div className="pick"><div>{mud.map((m, i) => <button type="button" key={i} aria-pressed={first === i} disabled={first === 0} onClick={() => setFirst(i)}>{['맨 아래', '아래에서 둘째', '아래에서 셋째', '맨 위'][i]} {m}</button>).reverse()}</div></div>
          <Say>{first === undefined ? '' : first === 0 ? `맞아요. 맨 처음 쌓은 ${mud[0]}층이 맨 아래에 있어요.` : '내가 맨 처음 쌓은 것이 무엇이었는지 떠올려 봐요.'}</Say>
        </div>
      )}
    </>
  );
}

// ── 퇴적암 나누기 ──
interface Rock { base: string; colors: string[]; feel: string; seed: number }
const ROCKS: Record<string, Rock> = {
  가: { base: '#C9B79A', colors: ['#A8926F', '#E6D9BF'], feel: '알갱이가 진흙처럼 아주 작아서 눈으로 보기 어려워요. 만지면 부드러워요.', seed: 3 },
  나: { base: '#C98A6B', colors: ['#8F4F36', '#F0C2A5', '#B5694A'], feel: '모래 크기의 알갱이가 보여요. 만지면 까슬까슬해요.', seed: 13 },
  다: { base: '#9A9488', colors: ['#6F6A60', '#D6CBB6', '#A5815B', '#C9C4BA'], feel: '자갈이 보이고, 사이에 모래와 진흙도 있어요. 만지면 울퉁불퉁해요.', seed: 21 },
  라: { base: '#5B5650', colors: ['#3E3A35', '#7D776E'], feel: '알갱이가 진흙처럼 아주 작아서 눈으로 보기 어려워요. 만지면 부드러워요.', seed: 33 },
  마: { base: '#C4B07E', colors: ['#8A7440', '#EFE3BC', '#A8904F'], feel: '모래 크기의 알갱이가 보여요. 만지면 까슬까슬해요.', seed: 44 },
  바: { base: '#B5835F', colors: ['#8A5A3B', '#E0C9A8', '#6F6A60', '#D9A27B'], feel: '자갈이 보이고, 사이에 모래와 진흙도 있어요. 만지면 울퉁불퉁해요.', seed: 58 },
};
const SIZE: Record<string, string> = { 가: 'mud', 라: 'mud', 나: 'sand', 마: 'sand', 다: 'gravel', 바: 'gravel' };
const OUTLINE = 'M14 40 26 16 52 10 70 26 68 54 46 68 20 62z';

const texture = (id: string, w: number, h: number, k: number) => {
  const r = ROCKS[id];
  const size = SIZE[id];
  return (
    <>
      <rect width={w} height={h} fill={r.base} />
      {size !== 'gravel' && grains(r.seed, size === 'mud' ? 120 : 220, w, h, (size === 'mud' ? 0.35 : 1.1) * k, (size === 'mud' ? 0.6 : 2) * k, r.colors)}
      {size === 'gravel' && <>{grains(r.seed + 1, 120, w, h, 0.8 * k, 1.6 * k, r.colors)}{grains(r.seed, 16, w, h, 5 * k, 9 * k, r.colors, true)}</>}
    </>
  );
};
const rockArt = (id: string) => (
  <svg className="mini" viewBox="0 0 80 76" aria-hidden="true"><clipPath id={`rock-${id}`}><path d={OUTLINE} /></clipPath><g clipPath={`url(#rock-${id})`}>{texture(id, 80, 76, 0.6)}</g><path d={OUTLINE} fill="none" {...ink} strokeWidth="2" /></svg>
);
const WHY: Record<string, string> = { mud: '알갱이가 진흙처럼 아주 작아서 이암이에요.', sand: '알갱이가 모래 크기라서 사암이에요.', gravel: '자갈이 보여서 역암이에요.' };
const ITEMS: Item[] = Object.keys(ROCKS).map((id) => ({ id, name: `암석 ${id}`, bin: SIZE[id], why: WHY[SIZE[id]], art: rockArt(id) }));

export const Rocks = ({ onDone }: LabProps) => (
  <Sorter
    items={ITEMS} onDone={onDone} check="확인하기"
    bins={[{ id: 'mud', name: '이암 (진흙 크기)' }, { id: 'sand', name: '사암 (모래 크기)' }, { id: 'gravel', name: '역암 (자갈이 보여요)' }]}
    detail={(x) => (
      <div className="magnify">
        <svg viewBox="0 0 200 200" role="img" aria-label={x ? `${josa(x.name, '을', '를')} 돋보기로 본 모습. ${ROCKS[x.id].feel}` : '돋보기'}>
          <clipPath id="glass"><circle cx="90" cy="90" r="78" /></clipPath>
          <path d="M146 146l42 42" stroke={INK} strokeWidth="16" strokeLinecap="round" />
          <g clipPath="url(#glass)"><rect width="200" height="200" fill="#F2F5FA" />{x && texture(x.id, 180, 180, 2)}</g><circle cx="90" cy="90" r="78" fill="none" stroke={INK} strokeWidth="8" />
        </svg>
        <p>{x ? <><b>{x.name}</b><br />{ROCKS[x.id].feel}</> : '암석을 누르면 돋보기로 크게 볼 수 있어요.'}</p>
      </div>
    )}
  />
);

// ── 화석이 되기까지 ──
const fish = (y: number, bone: boolean) => bone
  ? <g transform={`translate(80 ${y})`} fill="none" stroke="#F5F0DC" strokeWidth="3" strokeLinecap="round"><path d="M-26 0h46M20 0l12-9M20 0l12 9M-14-9v18M-4-11v22M6-9v18" /><circle cx="-30" cy="0" r="7" /></g>
  : <g transform={`translate(80 ${y})`}><path d="M-34 0q20-22 48 0l16-12v24L14 0q-28 22-48 0z" fill="#EF8A4B" {...ink} strokeWidth="2" /><circle cx="-20" cy="-3" r="2.5" fill={INK} /></g>;
const pic = (x: ReactNode) => <svg className="pic" viewBox="0 0 160 100" aria-hidden="true">{x}<rect x="1" y="1" width="158" height="98" rx="6" fill="none" stroke={INK} strokeWidth="2" /></svg>;
const sea = <rect width="160" height="100" rx="6" fill="#A9D8EF" />;
const STEPS = [
  { name: '죽은 물고기가 물 바닥에 가라앉아요', hint: '먼저 물고기가 어디에 있었을지 생각해 봐요.', art: pic(<>{sea}<path d="M0 80h160v20H0z" fill="#8F6440" />{fish(70, false)}</>) },
  { name: '그 위에 진흙과 모래가 쌓여요', hint: '가라앉은 물고기 위로 무엇이 덮일까요?', art: pic(<>{sea}<path d="M0 80h160v20H0z" fill="#8F6440" />{fish(72, false)}<path d="M0 60q40-8 80 2t80-4v24H0z" fill="#D9BE8C" opacity=".85" /></>) },
  { name: '계속 쌓이고 굳어 지층이 되고, 그 속에서 화석이 돼요', hint: '묻힌 다음 오랜 시간이 지나면 어떻게 될까요?', art: pic(<>{sea}<path d="M0 24h160v24H0z" fill="#C98A4B" /><path d="M0 46h160v20H0z" fill="#E0C382" /><path d="M0 64h160v36H0z" fill="#8F6440" />{fish(82, true)}</>) },
  { name: '지층이 솟아오르고 깎여서 화석이 드러나요', hint: '땅속의 화석을 우리가 어떻게 볼 수 있을까요?', art: pic(<><rect width="160" height="100" rx="6" fill="#DDEFF9" /><path d="M30 100V30h130v70z" fill="#C98A4B" /><path d="M24 100V50h136v50z" fill="#E0C382" /><path d="M14 100V64h146v36z" fill="#8F6440" />{fish(82, true)}</>) },
];
export const Fossil = ({ onDone }: LabProps) => <Sequencer steps={STEPS} onDone={onDone} ask="가장 먼저 일어난 일은 무엇일까요?" />;

// ── 옛날 환경 추리하기 ──
const stone = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true"><path d="M8 40 16 12 46 5l26 16-2 34-26 16-28-6z" fill="#C9B79A" {...ink} strokeWidth="2" /><g fill="none" stroke="#5D4D40" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{x}</g></svg>;
const PAIRS = [
  { id: 'coral', from: '산호 화석', to: '따뜻하고 얕은 바다', why: '산호는 따뜻하고 얕은 바다에서 살아요.', art: stone(<path d="M40 62V40M40 48 26 34V22M40 44l14-12V20M26 34l-8-4M54 32l9-3M40 40V18M33 27l-3-9M47 26l4-9" />) },
  { id: 'fern', from: '고사리 화석', to: '따뜻하고 습기가 많은 땅', why: '고사리는 따뜻하고 습기가 많은 곳에서 잘 자라요.', art: stone(<path d="M22 60Q44 44 58 16M30 53l-10-6M30 53l4 9M37 46l-13-8M37 46l6 10M44 38l-12-9M44 38l9 8M50 30l-9-8M50 30l9 5" />) },
  { id: 'foot', from: '공룡 발자국 화석', to: '공룡이 걸어 다닌 물가의 무른 땅', why: '무른 땅에 찍힌 발자국 위로 퇴적물이 쌓여 화석이 됐어요.', art: stone(<path d="M40 60q-12-4-10-18L20 26q8-2 12 8l4-20q8 2 8 20l10-10q6 6-4 20 0 14-10 16z" fill="#9C876A" />) },
];
export const Past = ({ onDone }: LabProps) => <Matcher left="화석" right="옛날 환경" pairs={PAIRS} onDone={onDone} />;
