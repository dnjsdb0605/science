import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Say, Slider, Sorter, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps, Spot } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const SEA = '#5DB0DC';
const MUD = '#8C7A64';
const LAND = '#5E9E4B';
const D = Math.PI / 180;

// ── 지구본. 육지 모양은 [경도, 위도]를 어림해 직접 적은 단순한 그림이에요 ──
const SHAPES: number[][][] = [
  [[-17, 15], [-16, 21], [-10, 29], [-6, 35], [10, 37], [11, 33], [20, 31], [32, 31], [35, 27], [43, 12], [51, 12], [48, 5], [40, -4], [40, -15], [35, -22], [32, -29], [26, -34], [18, -34], [15, -27], [12, -17], [13, -6], [9, 1], [8, 4], [-4, 5], [-8, 4], [-13, 9]],
  [[-9, 37], [-9, 43], [-2, 43], [-1, 46], [-4, 48], [2, 51], [8, 54], [14, 54], [21, 55], [24, 59], [30, 60], [24, 65], [18, 61], [17, 57], [13, 56], [6, 58], [6, 62], [14, 68], [26, 71], [40, 67], [45, 68], [55, 69], [68, 69], [70, 73], [80, 73], [104, 77], [113, 74], [130, 71], [140, 73], [160, 70], [180, 69], [178, 64], [170, 60], [163, 59], [157, 51], [156, 58], [163, 62], [155, 59], [142, 59], [135, 55], [141, 53], [140, 48], [132, 43], [128, 40], [129, 36], [126, 34], [126, 38], [122, 40], [118, 39], [122, 37], [119, 35], [122, 31], [120, 26], [114, 22], [108, 21], [106, 18], [109, 12], [105, 9], [101, 13], [99, 9], [103, 2], [101, 3], [98, 9], [98, 16], [94, 17], [91, 22], [87, 21], [80, 15], [80, 10], [77, 8], [73, 17], [70, 21], [66, 25], [57, 26], [50, 30], [48, 30], [52, 24], [56, 24], [59, 22], [55, 17], [44, 13], [39, 21], [35, 28], [34, 31], [36, 36], [30, 36], [27, 38], [29, 41], [41, 41], [37, 46], [31, 46], [28, 43], [26, 40], [23, 37], [19, 42], [13, 45], [18, 40], [16, 38], [12, 42], [8, 44], [3, 43], [0, 39], [-5, 36]],
  [[-5, 50], [1, 51], [0, 53], [-2, 57], [-5, 58], [-5, 54], [-4, 52]],
  [[130, 32], [135, 34], [140, 35], [142, 40], [145, 43], [142, 45], [140, 41], [136, 37], [131, 34]],
  [[95, 5], [106, -6], [102, -4], [98, 1]], [[109, 1], [117, 7], [118, 1], [115, -4], [110, -3]], [[131, -1], [141, -3], [150, -10], [143, -9], [138, -8]], [[120, 18], [122, 14], [126, 7], [122, 7]],
  [[49, -12], [50, -16], [47, -25], [44, -22], [44, -17]],
  [[114, -22], [122, -18], [130, -12], [136, -12], [136, -15], [140, -17], [142, -11], [146, -19], [153, -26], [150, -37], [144, -38], [138, -35], [131, -32], [124, -33], [115, -34]],
  [[173, -35], [178, -38], [174, -41], [170, -46], [167, -46], [172, -41]],
  [[-168, 66], [-156, 71], [-130, 70], [-115, 68], [-95, 68], [-94, 60], [-82, 55], [-79, 52], [-78, 60], [-65, 59], [-56, 52], [-65, 49], [-66, 44], [-74, 40], [-76, 35], [-81, 31], [-80, 25], [-83, 29], [-90, 29], [-97, 27], [-97, 20], [-91, 18], [-87, 21], [-88, 16], [-83, 15], [-83, 9], [-78, 8], [-85, 10], [-95, 16], [-105, 20], [-112, 30], [-114, 31], [-110, 23], [-117, 32], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-160, 56], [-158, 59], [-165, 61]],
  [[-73, 78], [-60, 82], [-30, 83], [-20, 75], [-25, 70], [-40, 65], [-45, 60], [-53, 67], [-58, 75]],
  [[-80, 73], [-62, 66], [-70, 63], [-90, 73]], [[-120, 72], [-105, 72], [-105, 69], [-117, 69]], [[-90, 82], [-65, 82], [-80, 76], [-95, 79]],
  [[-77, 8], [-72, 12], [-60, 9], [-50, 1], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-68, -50], [-66, -55], [-74, -52], [-73, -40], [-70, -20], [-76, -14], [-81, -5], [-79, 1]],
];
export const isLand = (lon: number, lat: number) => lat < (lon > -10 && lon < 160 ? -67 : -73) || SHAPES.some((s) => {
  let inside = false;
  for (let i = 0, j = s.length - 1; i < s.length; j = i++) {
    const [[a, b], [c, d]] = [s[i], s[j]];
    if (b > lat !== d > lat && lon < ((c - a) * (lat - b)) / (d - b) + a) inside = !inside;
  }
  return inside;
});
/** 공 위에 고르게 흩어진 점 n개 [경도, 위도] */
export const evenly = (n: number, turn = 0) => Array.from({ length: n }, (_, i) => {
  const lon = ((i * 137.508 + turn) % 360 + 360) % 360;
  return [lon > 180 ? lon - 360 : lon, Math.asin(1 - (2 * (i + 0.5)) / n) / D];
});
const DOTS = evenly(3000).filter(([a, b]) => isLand(a, b));
/** 짚을 곳 12군데. 어느 쪽도 빠지지 않게 고르게 정하고 차례만 섞었어요 */
export const TOUCH = [5, 0, 8, 3, 10, 6, 1, 11, 4, 9, 2, 7].map((i) => evenly(12, 40)[i]);
const project = (lon: number, lat: number, at: number, tilt: number) => {
  const a = (lon - at) * D;
  const [x, y, z] = [Math.cos(lat * D) * Math.sin(a), Math.sin(lat * D), Math.cos(lat * D) * Math.cos(a)];
  return [x, y * Math.cos(tilt * D) - z * Math.sin(tilt * D), y * Math.sin(tilt * D) + z * Math.cos(tilt * D)];
};
export function Globe({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [at, setAt] = useState(127);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const spot = n ? TOUCH[n - 1] : undefined;
  const tilt = spot && at === spot[0] ? spot[1] * 0.7 : 20;
  const got = TOUCH.slice(0, n).map(([a, b]) => isLand(a, b));
  const land = got.filter(Boolean).length;
  const dots = useMemo(() => DOTS.map(([a, b]) => project(a, b, at, tilt)).filter((p) => p[2] > 0.02), [at, tilt]);
  const pin = spot && project(spot[0], spot[1], at, tilt);
  const R = 138;
  return (
    <>
      <Stage label={spot ? `${n}번째로 짚은 곳은 ${got[n - 1] ? '육지' : '바다'}예요. 지금까지 육지 ${land}번, 바다 ${n - land}번이에요.` : '육지는 초록색, 바다는 파란색으로 나타낸 지구본이에요.'} h={320}>
        <path d="M230 304h100M280 298v-10" {...ink} strokeWidth="9" /><circle cx="280" cy="152" r={R} fill={SEA} {...ink} />
        {dots.map(([x, y, z], i) => <circle key={i} cx={(280 + x * R).toFixed(1)} cy={(152 - y * R).toFixed(1)} r={(3 + z * 3.6).toFixed(1)} fill={LAND} />)}
        <circle cx="280" cy="152" r={R} fill="none" {...ink} />
        {pin && pin[2] > 0 && <><circle cx={280 + pin[0] * R} cy={152 - pin[1] * R} r="12" fill="none" stroke="#fff" strokeWidth="8" /><circle cx={280 + pin[0] * R} cy={152 - pin[1] * R} r="12" fill="none" stroke="#C8322B" strokeWidth="5" /></>}
        <rect x="462" y="60" width="22" height="22" fill={LAND} {...thin} /><text x="494" y="78" fontSize="20" fontWeight="700" fill={INK}>육지 {land}번</text>
        <rect x="462" y="100" width="22" height="22" fill={SEA} {...thin} /><text x="494" y="118" fontSize="20" fontWeight="700" fill={INK}>바다 {n - land}번</text>
        {spot && <text x="462" y="176" fontSize="20" fontWeight="700" fill="#A93214">{n}번째: {got[n - 1] ? '육지' : '바다'}</text>}
      </Stage>
      <div className="controls">
        <Slider label="지구본 돌려 보기" min={-180} max={180} value={Math.round(at)} onChange={setAt} show={at > 60 && at < 150 ? '우리나라 쪽' : `${Math.round(at + 180)}°`} />
        <button type="button" className="main-button" disabled={n === 12} onClick={() => { setAt(TOUCH[n][0]); setN(n + 1); }}>돌려서 한 곳 짚기</button>
      </div>
      <Say>{n === 0 ? '지구본을 돌리다가 멈춰 손가락이 닿은 곳을 세어 봐요. 열두 번 해요.' : n < 12 ? `빨간 동그라미가 ${got[n - 1] ? '육지' : '바다'}에 닿았어요. 계속 짚어 봐요.` : '열두 번 모두 짚었어요. 어느 쪽에 더 많이 닿았나요?'}</Say>
      {n > 0 && <Log title="기록표" head={['닿은 곳', '횟수']} rows={[['육지', `${land}번`], ['바다', `${n - land}번`]]} />}
      {n === 12 && <Ask title="지구의 표면에서 더 넓은 곳은 어디일까요?" options={['육지', '바다', '둘이 똑같아요']} answer="바다" hint="기록표에서 횟수가 더 많은 쪽을 봐요." yes="맞아요. 손가락이 바다에 더 많이 닿았으니 바다가 육지보다 넓다고 할 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 대기 ──
const AIR: Spot[] = [
  { name: '연', text: '움직이는 공기인 바람이 연을 밀어 올려요.', x: 60, y: 60, tx: 134, ty: 92 },
  { name: '새', text: '새는 날갯짓으로 공기를 밀며 날아요.', x: 300, y: 48, tx: 300, ty: 104 },
  { name: '구름', text: '구름은 땅 위의 공기 속에 떠 있어요.', x: 580, y: 50, tx: 500, ty: 82 },
  { name: '숨 쉬는 사람', text: '사람과 동물은 공기로 숨을 쉬어요. 공기는 보이지 않지만 우리 둘레에 있어요.', x: 60, y: 250, tx: 208, ty: 206 },
  { name: '풍력 발전기', text: '바람이 날개를 돌려 전기를 만들어요.', x: 580, y: 250, tx: 450, ty: 180 },
];
export function Airround({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter label="들판에서 연을 날리는 사람, 새, 구름, 풍력 발전기가 있어요." h={310} spots={AIR} seen={seen} onSee={(n) => !seen.includes(n) && setSeen([...seen, n])}
        art={<>
          <rect width="640" height="310" fill="#CFE8F8" /><path d="M0 232q160-34 320 0t320 0v78H0z" fill="#9CC97F" /><path d="M0 232q160-34 320 0t320 0" fill="none" {...ink} />
          <path d="M134 56l26 34-26 40-26-40z" fill="#EA4335" {...ink} /><path d="M134 130q-10 20 6 34M150 116 224 214" fill="none" {...thin} />
          <circle cx="216" cy="190" r="15" fill="#F6CDA6" {...ink} /><path d="M202 208h28l5 42h-38z" fill="#4285F4" {...ink} /><path d="M208 250v26M224 250v26" {...ink} />
          <path d="M268 100q18-20 32 6 14-26 32-6-18-4-32 16-14-20-32-16z" fill="#fff" {...ink} />
          <path d="M452 108a22 22 0 0 1 4-44 32 32 0 0 1 60 4 20 20 0 0 1 8 40z" fill="#fff" {...ink} />
          <path d="M444 270l5-90h6l5 90z" fill="#fff" {...ink} />{[0, 120, 240].map((a) => <path key={a} d="M0 0q9-24 0-54-9 30 0 54z" fill="#fff" {...thin} transform={`translate(452 178) rotate(${a})`} />)}<circle cx="452" cy="178" r="6" fill={INK} />
        </>} />
      {seen.length === AIR.length && <Ask title="지구를 둘러싸고 있는 공기를 무엇이라고 할까요?" options={['대기', '바다', '육지']} answer="대기" hint="다섯 곳에 모두 있었지만 눈에 보이지 않던 것을 떠올려요." yes="맞아요. 지구를 둘러싼 공기를 대기라고 해요. 대기가 있어서 숨을 쉬고, 바람이 불고, 구름이 떠요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 육지와 바다 견주기 ──
const wave = <path d="M4 40q9-8 18 0t18 0 18 0 18 0v30H4z" fill={SEA} {...thin} />;
const hill = <path d="M4 66 28 26l14 20 10-14 24 34z" fill="#9CC97F" {...thin} />;
const SIDES: Item[] = [
  { id: 'a', name: '산과 들이 있어요', bin: 'land', why: '산과 들은 육지에 있어요.', art: art(hill) },
  { id: 'b', name: '강과 호수가 있어요', bin: 'land', why: '강과 호수의 물은 육지의 물이에요.', art: art(<><path d="M4 14h72v56H4z" fill="#9CC97F" {...thin} /><path d="M34 14q22 16 4 28t6 28h20q-14-16 2-28t-10-28z" fill={SEA} {...thin} /></>) },
  { id: 'c', name: '물이 짜요', bin: 'sea', why: '바닷물에는 소금 같은 물질이 녹아 있어 짜요.', art: art(<>{wave}<path d="M32 10h16l3 20H29z" fill="#fff" {...thin} /><path d="M36 16h1M43 16h1M40 21h1" {...ink} /></>) },
  { id: 'd', name: '고래와 산호가 살아요', bin: 'sea', why: '고래와 산호는 바다에 살아요.', art: art(<>{wave}<path d="M16 48q18-20 40-2l12-8-2 18q-28 16-50-8z" fill="#5A6478" {...thin} /><circle cx="26" cy="48" r="2" fill="#fff" /></>) },
  { id: 'e', name: '다람쥐와 소나무가 살아요', bin: 'land', why: '다람쥐와 소나무는 육지에 살아요.', art: art(<><path d="M4 66h72" {...ink} /><path d="M40 6 20 34h10L16 54h48L50 34h10z" fill="#4C8A3F" {...thin} /><path d="M36 54h8v12h-8z" fill="#8B5A33" {...thin} /></>) },
  { id: 'f', name: '표면의 더 넓은 부분을 차지해요', bin: 'sea', why: '지구의 표면에서는 바다가 육지보다 넓어요.', art: art(<><circle cx="40" cy="38" r="30" fill={SEA} {...thin} /><path d="M22 24q14-10 20 2t-10 16-10-18zM48 44q12-4 10 8t-12 4z" fill={LAND} {...thin} /></>) },
];
export const Landsea = ({ onDone }: LabProps) => <Sorter items={SIDES} bins={[{ id: 'land', name: '육지' }, { id: 'sea', name: '바다' }]} check="다 나눴어요" onDone={onDone} />;

// ── 가열해서 남는 것 ──
const HEAT = ['가열하기 전', '물이 끓어요', '물이 많이 줄었어요', '물이 모두 증발했어요'];
export function Saltleft({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const deep = [44, 34, 14, 0][n];
  const dish = (x: number, name: string, sea: boolean) => (
    <g transform={`translate(${x} 0)`}>
      {deep > 0 && <path d={`M${-92 + (44 - deep) * 0.7} ${164 - deep}H${92 - (44 - deep) * 0.7}L64 164H-64z`} fill={sea ? '#A9D8F2' : '#C4E6F6'} />}
      {n === 3 && sea && <>{Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-58 + ((i * 61.8) % 100) * 1.16} cy={161 - ((i * 37) % 9)} r="3.6" fill="#fff" stroke="#7F8DA3" strokeWidth="1" />)}</>}
      <path d="M-96 112-66 166H66L96 112" fill="none" {...ink} strokeWidth="5" />
      {n > 0 && n < 3 && [-34, 0, 34].map((b) => <path key={b} d={`M${b} 104q-12-14 0-28t0-28`} fill="none" stroke="#8FA9BF" strokeWidth="4" strokeLinecap="round" />)}
      <path d="M-110 172h220M-92 172v86M92 172v86" {...ink} />
      <path d="M-30 258v-30h60v30z" fill="#9FB1C8" {...ink} />{n > 0 && n < 3 && <path d="M0 184q-16 18-10 32 10 12 20 0 6-14-10-32z" fill="#FF9F2E" {...thin} />}
      <text y="290" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>{name}</text>
    </g>
  );
  return (
    <>
      <Stage label={`${HEAT[n]}. ${n === 3 ? '육지의 물이 있던 그릇에는 눈에 띄는 것이 거의 없고, 바닷물이 있던 그릇에는 하얀 가루가 남았어요.' : '같은 양의 육지의 물과 바닷물이 두 그릇에 있어요.'}`} h={304}>
        {dish(170, '육지의 물', false)}{dish(470, '바닷물', true)}
      </Stage>
      <div className="controls">{n < 3 && <button type="button" className="main-button" onClick={() => setN(n + 1)}>{n ? '더 가열하기' : '가열하기'}</button>}</div>
      <Say>{['강에서 뜬 물과 바닷물을 같은 양씩 담았어요. 물이 갑자기 끓어 넘치지 않게 끓임쪽도 넣었어요.', '두 그릇 모두 물이 끓고 있어요.', '물이 점점 줄어요. 무엇이 남을까요?', '바닷물이 있던 그릇에만 하얀 가루가 남았어요.'][n]}</Say>
      {n === 3 && <><Log title="기록표" head={['물', '가열한 뒤 남은 것']} rows={[['육지의 물', '눈에 띄는 것이 거의 없음'], ['바닷물', '하얀 가루']]} />
        <Ask title="바닷물을 가열해 얻은 하얀 가루는 무엇일까요?" options={['바닷물에 녹아 있던 소금 같은 물질', '그릇에서 나온 가루', '물이 얼어서 생긴 얼음']} answer="바닷물에 녹아 있던 소금 같은 물질" hint="물은 증발해서 사라졌어요. 바닷물의 맛을 떠올려 봐요." yes="맞아요. 바닷물에는 소금을 비롯한 여러 물질이 녹아 있어요." onRight={() => setFirst(true)} /></>}
      {first && <Ask title="육지의 물과 바닷물의 다른 점은 무엇인가요?" options={['바닷물이 육지의 물보다 짜요', '육지의 물이 바닷물보다 짜요', '두 물의 맛이 똑같아요']} answer="바닷물이 육지의 물보다 짜요" hint="하얀 가루가 어느 쪽에 남았는지 봐요." yes="맞아요. 그래서 바닷물은 그대로 마실 수 없어요. 실험한 물질은 절대 맛보지 않아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 바닷가 지형 ──
const COAST: Spot[] = [
  { name: '절벽', text: '바닷가에 바위가 가파르게 서 있는 곳이에요. 돌이 떨어질 수 있으니 가까이 가지 않아요.', x: 54, y: 44, tx: 120, ty: 118 },
  { name: '동굴', text: '바닷가 바위에 깊게 뚫린 굴이에요.', x: 54, y: 270, tx: 160, ty: 206 },
  { name: '바위기둥', text: '바다 가운데에 바위가 기둥처럼 우뚝 서 있어요.', x: 280, y: 44, tx: 280, ty: 124 },
  { name: '모래사장', text: '모래가 넓게 쌓여 있어요. 여름에 해수욕을 하기 좋아요.', x: 400, y: 298, tx: 450, ty: 244 },
  { name: '갯벌', text: '바닷물이 빠지면 드러나는 넓고 평평한 땅이에요. 고운 흙이나 모래로 되어 있고 여러 생물이 살아요.', x: 590, y: 298, tx: 586, ty: 204 },
];
export function Coast({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter label="절벽, 동굴, 바위기둥, 모래사장, 갯벌이 있는 바닷가예요." h={330} spots={COAST} seen={seen} onSee={(n) => !seen.includes(n) && setSeen([...seen, n])}
        art={<>
          <rect width="640" height="170" fill="#D9EDF8" /><rect y="150" width="640" height="180" fill={SEA} />
          <path d="M0 76h150l26 30 14 60 10 60H0z" fill="#B49A7C" {...ink} /><path d="M0 76h150l12 14q-60 14-162 4z" fill="#7FB565" {...thin} /><path d="M20 120l70 8M40 160l70 4M10 196l80 4" stroke="#8A7256" strokeWidth="4" />
          <path d="M130 226q4-44 30-44t30 44z" fill="#3B3228" {...ink} />
          <path d="M256 210l10-90 16-14 16 20 10 84z" fill="#A98D6E" {...ink} /><path d="M264 160h36M260 186h44" stroke="#8A7256" strokeWidth="3" />
          <path d="M200 330q90-90 200-108t240 14v94z" fill="#F2DDA8" {...ink} /><path d="M448 226q70-52 192-50v56q-90-16-192-6z" fill={MUD} {...ink} />
          <path d="M480 212q20-10 34-2M560 192q20-8 34 0M540 216q14-6 28 0" fill="none" stroke="#5F4F3D" strokeWidth="4" strokeLinecap="round" />
          <path d="M498 270v-40" {...ink} /><path d="M464 236q34-34 68 0z" fill="#EA4335" {...ink} />
        </>} />
      {seen.length === COAST.length && <Ask title="바닷물이 빠졌을 때 드러나고 여러 생물이 사는 곳은 어디인가요?" options={['절벽', '바위기둥', '갯벌']} answer="갯벌" hint="다섯 번째로 살펴본 곳의 설명을 다시 읽어 봐요." yes="맞아요. 우리나라 서쪽과 남쪽 바닷가에는 넓은 갯벌이 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 밀물과 썰물. 하루 높이 변화는 12시간 25분마다 되풀이되게 정했어요 ──
export const level = (h: number) => Math.round(5 + 5 * Math.cos((2 * Math.PI * (h - 3)) / 12.42));
const hour = (h: number) => (h === 0 || h === 24 ? '밤 12시' : h === 12 ? '낮 12시' : h < 12 ? `오전 ${h}시` : `오후 ${h - 12}시`);
export function Tide({ onDone }: LabProps) {
  const [h, setH] = useState(0);
  const [got, setGot] = useState<number[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const v = level(h);
  const y = 214 - v * 9;
  // 바닥은 왼쪽(바다)에서 오른쪽(육지)으로 높아져요
  const ground = (x: number) => 236 - (x / 640) * 132;
  const edge = ((236 - y) / 132) * 640;
  const rising = level(h + 1) > v || (level(h + 1) === v && v < 5);
  const enough = got.length >= 6 && got.some((x) => level(x) >= 9) && got.some((x) => level(x) <= 1);
  const gx = (t: number) => 70 + t * 22.6;
  return (
    <>
      <Stage label={`${hour(h)}. 바닷물의 높이는 ${v}칸이에요. ${v <= 2 ? '갯벌이 넓게 드러났어요.' : v >= 8 ? '갯벌이 거의 물에 잠겼어요.' : ''}`} h={390}>
        <rect width="640" height="250" fill={h < 6 || h > 19 ? '#B9C6E4' : '#D9EDF8'} />
        <path d={`M0 ${y}H${edge}L0 236z`} fill={SEA} /><path d={`M0 ${y}H${edge}`} stroke="#2F7FB0" strokeWidth="4" />
        <path d="M0 236 640 104v146H0z" fill={MUD} {...ink} /><path d="M520 129 640 104v146H520z" fill="#8FBF73" {...ink} />
        <path d={`M${edge + 12} ${ground(edge + 12) - 6}L508 ${ground(508) - 6}`} stroke="#F2DDA8" strokeWidth="5" strokeDasharray="4 9" />
        <path d={`M40 ${y - 4}h84l-14 22H54z`} fill="#EA4335" {...ink} /><path d={`M80 ${y - 6}v-52l30 44H80`} fill="#fff" {...ink} />
        <path d="M176 100v98" stroke={INK} strokeWidth="12" /><path d="M176 102v94" stroke="#fff" strokeWidth="7" strokeDasharray="9 9" />
        <path d="M560 112v-30h44v22M552 84l30-22 30 22z" fill="#fff" {...ink} />
        <text x="16" y="30" fontSize="21" fontWeight="700" fill={INK}>{hour(h)}</text><text x="16" y="58" fontSize="20" fontWeight="700" fill="#14588C">바닷물의 높이 {v}칸</text>
        <rect y="250" width="640" height="140" fill="#fff" /><path d="M70 262v98h544" fill="none" stroke="#A8B3C4" strokeWidth="2.5" />
        {[0, 6, 12, 18, 24].map((t) => <g key={t}><path d={`M${gx(t)} 262v98`} stroke="#DDE3EC" strokeWidth="2" /><text x={gx(t)} y="381" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{t}시</text></g>)}
        <text x="12" y="280" fontSize="16" fontWeight="700" fill={INK}>높아요</text><text x="12" y="358" fontSize="16" fontWeight="700" fill={INK}>낮아요</text>
        <path d={got.map((t, i) => `${i ? 'L' : 'M'}${gx(t)} ${354 - level(t) * 8.6}`).join('')} fill="none" stroke="#1668A8" strokeWidth="4" strokeLinejoin="round" />
        {got.map((t) => <circle key={t} cx={gx(t)} cy={354 - level(t) * 8.6} r="6" fill="#1668A8" stroke="#fff" strokeWidth="2" />)}
        <path d={`M${gx(h)} 262v98`} stroke="#C8322B" strokeWidth="3" strokeDasharray="6 5" />
      </Stage>
      <div className="controls">
        <Slider label="시각" min={0} max={24} value={h} onChange={setH} show={hour(h)} />
        <button type="button" className="main-button" disabled={got.includes(h)} onClick={() => setGot([...got, h].sort((a, b) => a - b))}>높이 적기</button>
      </div>
      <Say>{v >= 9 ? '바닷물이 가장 높이 들어왔어요.' : v <= 1 ? '바닷물이 가장 많이 빠졌어요. 갯벌이 넓게 드러났어요.' : rising ? '밀물이에요. 바닷물이 육지 쪽으로 들어오고 있어요.' : '썰물이에요. 바닷물이 바다 쪽으로 빠지고 있어요.'} {!enough && '가장 높을 때와 가장 낮을 때를 넣어 여섯 번 넘게 적어요.'}</Say>
      {enough && <Ask title="하루 동안 바닷물의 높이는 어떻게 달라지나요?" options={['계속 높아지기만 해요', '높아졌다 낮아지기를 되풀이해요', '하루 내내 같아요']} answer="높아졌다 낮아지기를 되풀이해요" hint="파란 점을 이은 선의 모양을 봐요. 시각을 더 적어도 좋아요." yes="맞아요. 바닷물이 들어오는 밀물과 빠지는 썰물이 하루에 두 번쯤 되풀이돼요." onRight={() => setFirst(true)} />}
      {first && <Ask title="갯벌 체험을 할 수 있는 때는 언제인가요?" options={['바닷물이 가장 높이 들어왔을 때', '바닷물이 빠졌을 때', '아무 때나 괜찮아요']} answer="바닷물이 빠졌을 때" hint="갯벌이 넓게 드러난 때를 찾아봐요." yes="맞아요. 꼭 물때를 확인하고 어른과 함께 가요. 바닷물이 들어오기 전에 나와야 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 갯벌이 주는 도움 ──
const mudBase = <path d="M2 44q38-10 76 0v28H2z" fill={MUD} {...thin} />;
const WORTH = [
  { id: 'home', from: '짱뚱어, 게, 조개', to: '많은 생물이 살아가는 집이 돼요', why: '갯벌에 구멍을 파고 살거나 먹이를 찾는 생물이 많아요.', art: art(<>{mudBase}<ellipse cx="40" cy="42" rx="16" ry="11" fill="#E0685C" {...thin} /><path d="M24 40 12 28l8-4M56 40l12-12-8-4M28 50l-8 10M52 50l8 10" fill="none" {...ink} /><circle cx="35" cy="28" r="3" fill={INK} /><circle cx="45" cy="28" r="3" fill={INK} /></>) },
  { id: 'bird', from: '먼 길을 가는 철새', to: '쉬면서 먹이를 먹는 곳이 돼요', why: '철새는 갯벌에서 조개와 갯지렁이를 먹고 힘을 얻어 다시 날아가요.', art: art(<>{mudBase}<path d="M20 30q14-16 34-4l12 2-12 6q-22 14-34-4z" fill="#fff" {...thin} /><path d="M34 40v18M44 40v18M62 26l12 6" {...ink} /><circle cx="56" cy="27" r="2" fill={INK} /></>) },
  { id: 'clean', from: '육지에서 흘러온 더러운 물질', to: '걸러서 바다를 깨끗하게 해 줘요', why: '갯벌의 흙과 생물이 더러운 물질을 줄여 줘요.', art: art(<>{mudBase}<path d="M24 8v24m-6-8 6 9 6-9" fill="none" stroke="#7A5A36" strokeWidth="5" strokeLinecap="round" /><path d="M54 32V8m-6 8 6-9 6 9" fill="none" stroke="#1668A8" strokeWidth="5" strokeLinecap="round" /></>) },
  { id: 'work', from: '갯벌에서 일하는 어민', to: '조개와 낙지를 잡아 생활해요', why: '갯벌에서 얻은 먹을거리는 우리 밥상에도 올라와요.', art: art(<>{mudBase}<path d="M22 30h36l-6 26H28z" fill="#C98A4B" {...thin} /><path d="M22 30q18-28 36 0" fill="none" {...thin} /><path d="M30 30q4-8 10 0zM42 30q4-8 10 0z" fill="#F2DDA8" {...thin} /></>) },
  { id: 'visit', from: '갯벌을 찾은 사람들', to: '자연을 배우고 체험하는 곳이 돼요', why: '정해진 길로 다니고, 잡은 생물은 살던 곳에 놓아 주면 갯벌을 지킬 수 있어요.', art: art(<>{mudBase}<circle cx="40" cy="16" r="9" fill="#F6CDA6" {...thin} /><path d="M30 27h20l3 22H27z" fill="#34A853" {...thin} /><path d="M35 49v12M45 49v12" {...ink} /></>) },
];
export const Mudflat = ({ onDone }: LabProps) => <Matcher pairs={WORTH} left="갯벌에 있는 것" right="갯벌이 주는 도움" onDone={onDone} />;
