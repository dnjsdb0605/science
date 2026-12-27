import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Log, Pick, Say, Sequencer, Slider, Sorter, Spotter, Stage, useDone } from './kit.tsx';
import type { Item, LabProps, Spot } from './kit.tsx';

const NIGHT = '#16204A';
const MOON = '#F1E9C6';
const DARK = '#B9B08C';
const night = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true"><rect width="80" height="76" fill={NIGHT} />{x}</svg>;

// ── 달의 모양 ──
/** 음력 날짜에 보이는 달의 밝은 부분. 보름 전에는 오른쪽이, 보름 뒤에는 왼쪽이 밝아요 */
function lit(day: number, r: number) {
  const p = (((day - 1) % 29.5) + 29.5) % 29.5 / 29.5;
  const k = Math.cos(2 * Math.PI * p);
  const m = p < 0.5 ? 1 : -1;
  return <path d={`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(k * r).toFixed(1)} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}z`} fill={MOON} transform={`scale(${m} 1)`} />;
}
const Moon = ({ day, r }: { day: number; r: number }) => <><circle r={r} fill="#26315E" />{lit(day, r)}</>;
const NAMED = [
  { name: '초승달', day: 3, from: 2, to: 4 },
  { name: '상현달', day: 8, from: 7, to: 9 },
  { name: '보름달', day: 15.75, from: 15, to: 16 },
  { name: '하현달', day: 23, from: 22, to: 24 },
  { name: '그믐달', day: 28, from: 26, to: 28 },
];

const FACE: Spot[] = [
  { name: '달의 바다', text: '달에서 어둡게 보이는 곳이에요. 바다라고 부르지만 물은 없어요.', x: 120, y: 80, tx: 262, ty: 118 },
  { name: '밝은 곳', text: '어두운 곳보다 울퉁불퉁하고 높은 땅이 많아요.', x: 530, y: 84, tx: 366, ty: 204 },
  { name: '충돌 구덩이', text: '우주를 떠돌던 돌덩이가 부딪혀서 움푹 파였어요. 크기가 여러 가지예요.', x: 530, y: 236, tx: 338, ty: 262 },
  { name: '표면', text: '돌과 흙이 있고, 물과 공기가 없어요.', x: 120, y: 236, tx: 250, ty: 212 },
];
export function Moonface({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter
        label="보름달의 표면이에요. 어두운 곳과 밝은 곳, 움푹 파인 구덩이가 보여요." h={330} spots={FACE} seen={seen}
        onSee={(n) => !seen.includes(n) && setSeen([...seen, n])}
        art={<>
          <rect width="640" height="330" fill={NIGHT} />
          <circle cx="320" cy="165" r="140" fill={MOON} stroke="#fff" strokeWidth="3" />
          <g fill={DARK}>
            <ellipse cx="262" cy="110" rx="46" ry="34" transform="rotate(-20 262 110)" /><ellipse cx="342" cy="98" rx="29" ry="24" /><ellipse cx="376" cy="128" rx="32" ry="24" />
            <ellipse cx="214" cy="168" rx="28" ry="46" /><ellipse cx="412" cy="166" rx="21" ry="28" /><ellipse cx="272" cy="196" rx="27" ry="18" /><ellipse cx="428" cy="106" rx="12" ry="15" />
          </g>
          {[[338, 262, 15], [290, 252, 9], [366, 236, 8], [320, 222, 7], [390, 226, 11], [306, 148, 8], [254, 238, 8], [410, 212, 6], [350, 180, 6], [312, 286, 7]].map(([x, y, r]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r={r} fill="#D6CCA2" stroke="#8D845F" strokeWidth="2.5" /><path d={`M${x - r * 0.6} ${y - r * 0.4}a${r * 0.8} ${r * 0.8} 0 0 1 ${r} ${-r * 0.2}`} fill="none" stroke="#8D845F" strokeWidth="2.5" /></g>)}
        </>}
      />
      {seen.length === 4 && <Ask title="‘달의 바다’에는 무엇이 있을까요?" options={['바닷물', '물이 없는 어두운 땅', '물고기']} answer="물이 없는 어두운 땅" hint="달의 바다 물음표를 다시 눌러 읽어 봐요." yes="맞아요. 이름은 바다지만 물은 없고, 주변보다 어둡게 보이는 땅이에요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 여러 날 동안 보기 ──
export function Moondays({ onDone }: LabProps) {
  const [d, setD] = useState(2);
  const [rows, setRows] = useState<{ d: number; name: string }[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const lunar = d > 30 ? d - 30 : d;
  const when = `${d > 30 ? '다음 달 ' : ''}음력 ${lunar}일`;
  const kind = NAMED.find((x) => lunar >= x.from && lunar <= x.to);
  const again = rows.some((r) => r.name === '보름달' && r.d < 30) && rows.some((r) => r.name === '보름달' && r.d > 30);
  const key = (x: { d: number; name: string }) => x.name + (x.d > 30);
  const write = () => kind && setRows([...rows.filter((r) => key(r) !== key({ d, name: kind.name })), { d, name: kind.name }].sort((a, b) => a.d - b.d));
  const all = NAMED.every((x) => rows.some((r) => r.name === x.name)) && again;
  return (
    <>
      <Stage label={`${when}에 보이는 달이에요. ${kind ? kind.name : lunar === 1 || lunar === 30 ? '거의 보이지 않아요' : '이름 붙은 모양 사이의 달'}.`} h={280}>
        <rect width="640" height="280" fill={NIGHT} />
        {[[60, 50], [130, 190], [520, 60], [580, 170], [470, 230], [200, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fff" />)}
        <g transform="translate(320 134)"><Moon day={d > 30 ? d - 30 + 0.75 : d >= 15 && d <= 16 ? 15.75 : d} r={96} /></g>
        <text x="320" y="266" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{when}</text>
      </Stage>
      <div className="controls">
        <Slider label="날짜" min={1} max={46} value={d} onChange={setD} show={when} />
        <button type="button" className="main-button" disabled={!kind} onClick={write}>관찰한 달 적기</button>
      </div>
      <Say>{kind ? `이 모양의 달을 ${kind.name}이라고 불러요. 기록표에 적어요.` : '날짜를 하루씩 바꾸며 달의 모양을 살펴봐요.'}</Say>
      {rows.length > 0 && <Log title="기록표" head={['날짜', '달의 이름']} rows={rows.map((r) => [r.d > 30 ? `다음 달 음력 ${r.d - 30}일` : `음력 ${r.d}일`, r.name])} />}
      {all ? <Ask title="보름달을 본 뒤 며칠쯤 지나야 다시 보름달을 볼 수 있나요?" options={['약 7일', '약 15일', '약 30일']} answer="약 30일" hint="기록표에서 두 보름달의 날짜를 견줘요. 음력 한 달은 29일이나 30일이에요." yes="맞아요. 달의 모양은 약 30일마다 되풀이해서 바뀌어요." onRight={() => setRight(true)} />
        : rows.length > 0 && <p>다섯 가지 달을 모두 적고, 다음 달 보름달까지 찾아봐요.</p>}
    </>
  );
}

const HINT: Record<string, string> = { 초승달: '눈썹처럼 가늘고 오른쪽이 밝은 달부터 시작해요.', 상현달: '오른쪽 반이 밝은 달이 다음이에요.', 보름달: '점점 커져서 둥근 달이 돼요.', 하현달: '둥근 달 다음에는 왼쪽 반이 밝은 달이에요.', 그믐달: '왼쪽이 가늘게 밝은 달이 마지막이에요.' };
export const Moonorder = ({ onDone }: LabProps) => (
  <Sequencer
    ask="음력 한 달 동안 가장 먼저 보이는 달을 눌러요." onDone={onDone}
    steps={NAMED.map((x) => ({ name: x.name, hint: HINT[x.name], art: night(<g transform="translate(40 38)"><Moon day={x.day} r={27} /></g>) }))}
  />
);

// ── 태양과 행성 ──
interface World { id: string; name: string; color: string; look: string; ring: string; art: ReactNode; land?: boolean }
const Ball = ({ c, r = 27, children }: { c: string; r?: number; children?: ReactNode }) => <><circle r={r} fill={c} />{children}<circle r={r} fill="none" stroke="#fff" strokeWidth="2" /></>;
const WORLDS: World[] = [
  { id: 'sun', name: '태양', color: '노란색, 주황색', look: '매우 뜨겁고 스스로 빛을 내요', ring: '없어요', art: <>{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0-31v-5" stroke="#FFC42E" strokeWidth="4" strokeLinecap="round" transform={`rotate(${a})`} />)}<Ball c="#FFB02E"><circle cx="8" cy="-6" r="4" fill="#D9741A" /><circle cx="-9" cy="8" r="3" fill="#D9741A" /></Ball></> },
  { id: 'mercury', name: '수성', color: '어두운 회색', look: '달처럼 충돌 구덩이가 많아요', ring: '없어요', land: true, art: <Ball c="#9A958D">{[[-9, -8, 6], [8, 4, 7], [-6, 13, 4], [12, -12, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#77726A" />)}</Ball> },
  { id: 'venus', name: '금성', color: '노란색', look: '두꺼운 구름으로 덮여 있어요', ring: '없어요', land: true, art: <Ball c="#EBCB7C"><path d="M-25-8q14-8 26 0t24-2M-26 6q16 8 28 0t24 2M-18 18q12-5 32 0" fill="none" stroke="#C99A45" strokeWidth="4" /></Ball> },
  { id: 'earth', name: '지구', color: '파란색, 초록색, 하얀색', look: '물과 땅이 있고 생물이 살아요', ring: '없어요', land: true, art: <Ball c="#4A9BD9"><path d="M-16-14q10-9 18-3t-4 12-8 14-10-8zM8 4q12-4 14 3t-10 14-8-8z" fill="#5FB35A" /><path d="M-14-20q14-6 26 0M-10 22q12 4 20 0" stroke="#fff" strokeWidth="4" fill="none" /></Ball> },
  { id: 'mars', name: '화성', color: '붉은색', look: '붉은 흙과 돌로 덮여 있어요', ring: '없어요', land: true, art: <Ball c="#C9603B"><path d="M-22-4q10-6 20 2t22-3M-12 14q12-5 22 0" fill="none" stroke="#96401F" strokeWidth="5" /><path d="M-9-24q9-5 18 0-8 6-18 0z" fill="#fff" /></Ball> },
  { id: 'jupiter', name: '목성', color: '옅은 갈색', look: '가로줄 무늬와 크고 붉은 점이 있어요', ring: '희미하게 있어요', art: <Ball c="#E5C9A2"><path d="M-24-12h48M-27-1h54M-24 11h48" stroke="#B98055" strokeWidth="5" /><ellipse cx="10" cy="6" rx="7" ry="5" fill="#C8472B" /></Ball> },
  { id: 'saturn', name: '토성', color: '옅은 노란색', look: '가로줄 무늬가 있고 고리가 뚜렷해요', ring: '뚜렷하게 있어요', art: <g transform="rotate(-14)"><Ball c="#E9D49B" r={21}><path d="M-19-8h38M-20 6h40" stroke="#C5A660" strokeWidth="4" /></Ball><path d="M-20-3Q-38 1-36 6q6 8 36 7t36-7q2-5-16-9" fill="none" stroke="#D9BE7C" strokeWidth="5" /></g> },
  { id: 'uranus', name: '천왕성', color: '청록색', look: '무늬가 거의 없이 매끈해 보여요', ring: '희미하게 있어요', art: <><ellipse rx="7" ry="36" fill="none" stroke="#B8DDE4" strokeWidth="2" transform="rotate(12)" /><Ball c="#9ADBDD" r={24} /></> },
  { id: 'neptune', name: '해왕성', color: '파란색', look: '하얀 구름과 어두운 무늬가 보이기도 해요', ring: '희미하게 있어요', art: <Ball c="#4F83DC"><ellipse cx="-7" cy="3" rx="8" ry="5" fill="#2F57A8" /><path d="M2-12h14M-4 16h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></Ball> },
];
export function Planets({ onDone }: LabProps) {
  const [at, setAt] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const w = WORLDS.find((x) => x.id === at);
  return (
    <>
      <Stage label={w ? `${w.name}의 모습이에요. ${w.look}.` : '태양과 여덟 행성이 차례로 있어요.'} h={300}>
        <rect width="640" height="300" fill={NIGHT} />
        {w ? <><g transform="translate(190 150) scale(3.6)">{w.art}</g><text x="340" y="120" fontSize="34" fontWeight="700" fill="#fff">{w.name}</text><text x="340" y="164" fontSize="20" fill="#fff">색: {w.color}</text><text x="340" y="198" fontSize="20" fill="#fff">고리: {w.ring}</text></>
          : WORLDS.map((x, i) => <g key={x.id} transform={`translate(${70 + (i % 5) * 125 + (i > 4 ? 62 : 0)} ${i > 4 ? 206 : 78})`}>{x.art}<text y="56" textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff">{x.name}</text></g>)}
      </Stage>
      <div className="controls"><Pick label="가까이 볼 것" options={WORLDS.map((x) => x.id)} value={at} name={(id) => WORLDS.find((x) => x.id === id)!.name} onChange={(id) => { setAt(id); if (!seen.includes(id)) setSeen([...seen, id]); }} /></div>
      <Say>{w ? `${w.name}: ${w.look}.` : '태양과 행성을 하나씩 눌러 가까이 봐요.'}</Say>
      {seen.length > 0 && <Log title="조사표" head={['이름', '색깔', '표면의 특징', '고리']} rows={WORLDS.filter((x) => seen.includes(x.id)).map((x) => [x.name, x.color, x.look, x.ring])} />}
      {seen.length === 9 && <Ask title="태양계에서 스스로 빛을 내는 것은 무엇인가요?" options={['지구', '태양', '토성']} answer="태양" hint="조사표의 ‘표면의 특징’ 칸을 읽어요." yes="맞아요. 태양은 태양계의 중심에 있고 스스로 빛을 내요. 태양 둘레에는 여덟 행성이 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

const small = (x: ReactNode) => night(<g transform="translate(40 38) scale(.98)">{x}</g>);
const LAND: Item[] = WORLDS.filter((w) => w.id !== 'sun').map((w) => ({
  id: w.id, name: w.name, art: small(w.art), bin: w.land ? 'land' : 'gas',
  why: w.land ? `${w.name}의 표면에는 단단한 땅이 있어요.` : `${w.name}에는 디디고 설 단단한 땅이 없어요.`,
}));
export const Planetsort = ({ onDone }: LabProps) => <Sorter items={LAND} bins={[{ id: 'land', name: '단단한 땅이 있어요' }, { id: 'gas', name: '단단한 땅이 없어요' }]} check="다 나눴어요" onDone={onDone} />;

const dot = (c: string, r = 9) => night(<><circle cx="40" cy="38" r={r} fill={c} /><path d="M40 14v10M40 52v10M16 38h10M54 38h10" stroke={c} strokeWidth="3" strokeLinecap="round" /></>);
const pic = (id: string) => small(WORLDS.find((w) => w.id === id)!.art);
const GLOW: Item[] = [
  { id: 'sun2', name: '태양', bin: 'star', why: '태양은 스스로 빛을 내는 별이에요.', art: pic('sun') },
  { id: 'polar', name: '북극성', bin: 'star', why: '북극성은 멀리 있지만 스스로 빛을 내요.', art: dot('#FFF3C2') },
  { id: 'dipper', name: '북두칠성의 별', bin: 'star', why: '별자리를 이루는 별은 모두 스스로 빛을 내요.', art: dot('#CFE0FF', 7) },
  { id: 'venus2', name: '금성', bin: 'planet', why: '금성은 아주 밝게 보이지만 태양 빛을 받아서 빛나 보여요.', art: pic('venus') },
  { id: 'mars2', name: '화성', bin: 'planet', why: '화성은 태양 빛을 받아서 밝게 보여요.', art: pic('mars') },
  { id: 'jupiter2', name: '목성', bin: 'planet', why: '목성은 태양 빛을 받아서 밝게 보여요.', art: pic('jupiter') },
];
export const Starplanet = ({ onDone }: LabProps) => <Sorter items={GLOW} bins={[{ id: 'star', name: '스스로 빛을 내는 별' }, { id: 'planet', name: '태양 빛을 받아 빛나 보이는 행성' }]} check="다 나눴어요" onDone={onDone} />;

// ── 북극성 찾기: [적경(시), 적위(도)]. 북쪽 하늘을 볼 때 적경은 시계 방향으로 커져요 ──
type P = [number, number];
const sky = (h: number, dec: number): P => {
  const a = ((h - 18) * 15 * Math.PI) / 180;
  const r = (90 - dec) * 5.2;
  return [330 + r * Math.sin(a), 178 - r * Math.cos(a)];
};
const DIPPER = ([[13.792, 49.31], [13.399, 54.93], [12.9, 55.96], [12.257, 57.03], [11.897, 53.69], [11.031, 56.38], [11.062, 61.75]] as P[]).map((s) => sky(...s));
const QUEEN = ([[0.153, 59.15], [0.675, 56.54], [0.945, 60.72], [1.43, 60.24], [1.907, 63.67]] as P[]).map((s) => sky(...s));
const NORTH = sky(2.53, 89.26);
const cross = (a: P, b: P, c: P, d: P): P => {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  const m = a[0] * b[1] - a[1] * b[0];
  const n = c[0] * d[1] - c[1] * d[0];
  return [(m * (c[0] - d[0]) - (a[0] - b[0]) * n) / den, (m * (c[1] - d[1]) - (a[1] - b[1]) * n) / den];
};
const OUT = cross(QUEEN[0], QUEEN[1], QUEEN[4], QUEEN[3]); // 바깥쪽 두 선을 늘려 만나는 점
const WAYS = [
  { id: 'dipper', name: '북두칠성', a: DIPPER[5], b: DIPPER[6], what: '국자 모양 끝의 두 별을 이은 거리' },
  { id: 'queen', name: '카시오페이아자리', a: OUT, b: QUEEN[2], what: '바깥쪽 두 선을 늘려 만난 점과 가운데 별 사이의 거리' },
];
const line = (ps: P[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
export function Polaris({ onDone }: LabProps) {
  const [way, setWay] = useState('dipper');
  const [n, setN] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [say, setSay] = useState('두 별을 이은 선을 몇 배 늘리면 북극성에 닿을까요?');
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const w = WAYS.find((x) => x.id === way)!;
  const end: P = [w.b[0] + (w.b[0] - w.a[0]) * n, w.b[1] + (w.b[1] - w.a[1]) * n];
  const check = () => {
    if (n !== 5) return setSay(n < 5 ? '아직 북극성에 닿지 않았어요. 더 늘려 봐요.' : '북극성을 지나쳤어요. 조금 줄여 봐요.');
    if (!found.includes(way)) setFound([...found, way]);
    setSay(`찾았어요. ${josaWay(way)} 이용해 북극성을 찾았어요.`);
  };
  const star = (p: P, i: number, r = 5) => <circle key={i} cx={p[0]} cy={p[1]} r={r} fill="#fff" />;
  return (
    <>
      <Stage label={`북쪽 하늘이에요. 왼쪽에 북두칠성, 오른쪽에 카시오페이아자리가 있어요. ${w.name}의 선을 ${n}배 늘렸어요.`} h={340}>
        <rect width="640" height="340" fill={NIGHT} /><path d="M0 340v-18q90-22 180-6t220-4 240 0v28z" fill="#0B1230" />
        <path d={line(DIPPER) + `L${DIPPER[3][0]} ${DIPPER[3][1]}`} fill="none" stroke="#8FA6E8" strokeWidth="2.5" /><path d={line(QUEEN)} fill="none" stroke="#8FA6E8" strokeWidth="2.5" />
        {way === 'queen' && <path d={`${line([QUEEN[1], OUT])}${line([QUEEN[3], OUT])}`} stroke="#fff" strokeWidth="2" strokeDasharray="5 5" />}
        <path d={line([w.a, w.b])} stroke="#FFD23F" strokeWidth="5" />
        {n > 0 && <><path d={line([w.b, end])} stroke="#FFD23F" strokeWidth="3" strokeDasharray="8 6" />{Array.from({ length: n }, (_, i) => <circle key={i} cx={w.b[0] + (w.b[0] - w.a[0]) * (i + 1)} cy={w.b[1] + (w.b[1] - w.a[1]) * (i + 1)} r="3.5" fill="#FFD23F" />)}</>}
        {DIPPER.map((p, i) => star(p, i))}{QUEEN.map((p, i) => star(p, i))}
        <g transform={`translate(${NORTH[0]} ${NORTH[1]})`}><circle r="6.5" fill="#fff" />{found.length > 0 && <><circle r="15" fill="none" stroke="#FFD23F" strokeWidth="3" /><text y="-24" textAnchor="middle" fontSize="19" fontWeight="700" fill="#FFD23F">북극성</text></>}</g>
        <text x="96" y="40" textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff">북두칠성</text><text x="546" y="124" textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff">카시오페이아자리</text>
      </Stage>
      <div className="controls">
        <Pick label="길잡이" options={WAYS.map((x) => x.id)} value={way} name={(id) => WAYS.find((x) => x.id === id)!.name} onChange={(v) => { setWay(v); setN(0); setSay('노란 선을 몇 배 늘리면 북극성에 닿을까요?'); }} />
        <Slider label="노란 선을 늘린 정도" min={0} max={7} value={n} onChange={setN} show={`${n}배`} />
        <button type="button" className="main-button" onClick={check}>여기에 북극성이 있어요</button>
      </div>
      <Say>{say}</Say>
      {found.length > 0 && <Log title="기록표" head={['길잡이', '노란 선', '늘린 정도']} rows={WAYS.filter((x) => found.includes(x.id)).map((x) => [x.name, x.what, '약 5배'])} />}
      {found.length === 2 && <Ask title="북극성을 찾으면 무엇을 알 수 있나요?" options={['북쪽이 어디인지', '오늘이 며칠인지', '내일 비가 오는지']} answer="북쪽이 어디인지" hint="북극성의 이름에서 첫 글자를 떠올려 봐요." yes="맞아요. 북극성은 늘 북쪽 하늘에 있어서 나침반이 없을 때 방향을 알려 줘요." onRight={() => setRight(true)} />}
    </>
  );
}
const josaWay = (id: string) => (id === 'dipper' ? '북두칠성을' : '카시오페이아자리를');
