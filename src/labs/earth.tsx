import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const NIGHT = '#16204A';
const SUN = '#F2C230';
const SEA = '#6DB3DC';

// ── 별자리: [적경(시), 적위(도), 밝은 별인지]. 남쪽을 보면 적경이 큰 별이 왼쪽(동쪽)이에요 ──
type Star = [number, number, number?];
const MAPS: Record<string, { name: string; stars: Star[]; lines: number[][] }> = {
  spring: { name: '사자자리', stars: [[10.139, 11.97, 1], [10.122, 16.76], [10.333, 19.84], [10.278, 23.42], [9.879, 26.01], [9.764, 23.77], [11.235, 20.52], [11.237, 15.43], [11.818, 14.57, 1]], lines: [[0, 1, 2, 3, 4, 5], [2, 6, 8, 7, 0], [6, 7]] },
  summer: { name: '독수리자리', stars: [[19.846, 8.87, 1], [19.771, 10.61], [19.922, 6.41], [19.425, 3.11], [19.104, -4.88], [19.09, 13.86], [19.874, 1.01], [20.188, -0.82]], lines: [[1, 0, 2], [0, 3, 4], [3, 5], [3, 6, 7]] },
  autumn: { name: '페가수스자리', stars: [[23.079, 15.21, 1], [23.063, 28.08, 1], [24.22, 15.18, 1], [24.14, 29.09, 1], [22.691, 10.83], [22.17, 6.2], [21.736, 9.88], [22.717, 30.22]], lines: [[0, 1, 3, 2, 0], [0, 4, 5, 6], [1, 7]] },
  winter: { name: '오리온자리', stars: [[5.919, 7.41, 1], [5.418, 6.35], [5.679, -1.94], [5.604, -1.2], [5.533, -0.3], [5.796, -9.67], [5.242, -8.2, 1], [5.585, 9.93]], lines: [[7, 0, 2, 5, 6, 4, 1, 7], [2, 3, 4], [0, 1]] },
};
/** 별자리를 가운데 (0, 0)에 size 크기로 맞춰 그려요 */
function Stars({ id, size, dot = 5 }: { id: string; size: number; dot?: number }) {
  const { stars, lines } = MAPS[id];
  const mid = stars.reduce((n, s) => n + s[1], 0) / stars.length;
  const raw = stars.map(([ra, dec]) => [-ra * 15 * Math.cos((mid * Math.PI) / 180), -dec]);
  const lo = [0, 1].map((k) => Math.min(...raw.map((p) => p[k])));
  const hi = [0, 1].map((k) => Math.max(...raw.map((p) => p[k])));
  const s = size / Math.max(hi[0] - lo[0], hi[1] - lo[1]);
  const at = raw.map((p) => [0, 1].map((k) => (p[k] - (lo[k] + hi[k]) / 2) * s));
  return <g>{lines.map((l, i) => <path key={i} d={`M${l.map((n) => at[n].map((v) => v.toFixed(1)).join(' ')).join('L')}`} fill="none" stroke="#9DB2E8" strokeWidth={dot * 0.4} />)}{at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={stars[i][2] ? dot * 1.4 : dot} fill="#FFF3B8" />)}</g>;
}

// ── 하루 동안의 하늘 ──
const SIDES = ['동쪽', '남동쪽', '남쪽', '남서쪽', '서쪽'];
const SPOTS = [[74, 208], [170, 122], [320, 84], [470, 122], [566, 208]];

/** 남쪽을 보고 서서 시간마다 어느 쪽에 있는지 적어요 */
function Skywatch({ what, times, skies, draw, extra, onDone }: { what: string; times: string[]; skies: string[]; draw: (i: number) => ReactNode; extra: string; onDone: () => void }) {
  const [n, setN] = useState(0);
  const [rows, setRows] = useState<string[][]>([]);
  const [miss, setMiss] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const noted = rows.length > n;
  const pick = (s: string) => {
    if (s !== SIDES[n]) return setMiss(true);
    setMiss(false);
    setRows([...rows, [times[n], s]]);
  };
  const dark = skies[n] === NIGHT;
  return (
    <>
      <Stage label={`남쪽을 보고 서 있어요. 왼쪽이 동쪽, 오른쪽이 서쪽이에요. ${times[n]}에 ${what} ${noted ? SIDES[n] : '하늘 어딘가'}에 있어요.`} h={310}>
        <rect width="640" height="310" fill={skies[n]} className="tint" />
        {SPOTS.slice(0, n).map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="22" fill="none" stroke={dark ? '#fff' : INK} strokeWidth="2.5" strokeDasharray="5 5" /><text x={x} y={y + 7} textAnchor="middle" fontSize="18" fontWeight="700" fill={dark ? '#fff' : INK}>{i + 1}</text></g>)}
        <g transform={`translate(${SPOTS[n][0]} ${SPOTS[n][1]})`}>{draw(n)}</g>
        <path d="M0 256q90-26 190-8t210-4 240 8v58H0z" fill="#4E7B46" /><path d="M0 256q90-26 190-8t210-4 240 8" fill="none" stroke={INK} strokeWidth="3" />
        <path d="M300 310v-18q0-16 20-16t20 16v18z" fill="#D9695E" {...ink} /><circle cx="320" cy="264" r="14" fill={INK} />
        {[['동', 74, 268], ['남', 320, 212], ['서', 566, 268]].map(([t, x, y]) => <g key={t}><rect x={+x - 20} y={y} width="40" height="34" fill="#fff" {...thin} /><text x={+x} y={+y + 24} textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{t}</text></g>)}
        <rect x="12" y="10" width="172" height="36" fill={INK} /><text x="98" y="35" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff">{times[n]}</text>
      </Stage>
      {!noted && <Pick label="지금 어느 쪽 하늘에 있나요?" options={SIDES} value={undefined} onChange={pick} />}
      <div className="controls"><button type="button" className="main-button" disabled={!noted || n === times.length - 1} onClick={() => { setN(n + 1); setMiss(false); }}>시간 보내기</button></div>
      <Say>{miss ? '땅 위의 방향 표시를 다시 봐요. 남쪽을 보면 왼쪽이 동쪽이에요.' : noted ? n === times.length - 1 ? '하루 기록을 모두 적었어요.' : '적었어요. 시간을 보내 봐요.' : `그림에서 ${what} 있는 쪽을 골라 적어요.`}</Say>
      {rows.length > 0 && <Log title="기록표" head={['때', '보이는 쪽']} rows={rows} />}
      {rows.length === times.length && <Ask title={`${what} 어떻게 움직이는 것처럼 보이나요?`} options={['동쪽 → 남쪽 → 서쪽', '서쪽 → 남쪽 → 동쪽', '늘 같은 자리에 있어요']} answer="동쪽 → 남쪽 → 서쪽" hint="기록표의 보이는 쪽을 위에서부터 차례로 읽어요." yes={extra} onRight={() => setRight(true)} />}
    </>
  );
}

export const Sunpath = ({ onDone }: LabProps) => (
  <Skywatch
    what="태양이" times={['아침 7시', '오전 10시', '낮 12시 30분', '오후 3시', '저녁 6시']} skies={['#F9DDB8', '#BFE1F5', '#A8D6F2', '#BFE1F5', '#F6C6A2']}
    draw={() => <><circle r="25" fill={SUN} {...ink} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0-32v-9" {...ink} transform={`rotate(${a})`} />)}</>}
    extra="맞아요. 태양은 하루 동안 동쪽에서 떠서 남쪽 하늘을 지나 서쪽으로 지는 것처럼 보여요." onDone={onDone}
  />
);
export const Starpath = ({ onDone }: LabProps) => (
  <Skywatch
    what="별자리가" times={['저녁 6시 30분', '밤 9시 30분', '밤 12시 30분', '새벽 3시 30분', '아침 6시 30분']} skies={[NIGHT, NIGHT, NIGHT, NIGHT, NIGHT]}
    draw={(i) => <g transform={`rotate(${[-52, -36, 0, 36, 52][i]})`}><Stars id="winter" size={92} dot={3.6} /></g>}
    extra="맞아요. 별자리도 태양처럼 하룻밤 동안 동쪽에서 남쪽을 지나 서쪽으로 움직이는 것처럼 보여요. 별자리의 모양은 그대로예요." onDone={onDone}
  />
);

// ── 돌면서 전등 보기 ──
export function Chair({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const d = n * 25;
  const rel = d - 50;
  const side = rel < 0 ? '왼쪽' : rel > 0 ? '오른쪽' : '가운데';
  return (
    <>
      <Stage label={`의자를 시계 반대 방향으로 ${d}도 돌렸어요. 내 눈에는 전등이 ${side}에 보여요.`} h={310}>
        <rect x="14" y="44" width="292" height="252" fill="#F3EADF" {...ink} /><rect x="334" y="44" width="292" height="252" fill="#E9F0F8" {...ink} />
        <text x="160" y="32" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>위에서 내려다본 모습</text><text x="480" y="32" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>내 눈에 보이는 모습</text>
        <g transform="translate(236 226)"><circle r="17" fill={SUN} {...ink} />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0-22v-8" {...ink} transform={`rotate(${a})`} />)}</g>
        <g className="turn" style={{ transform: `translate(134px, 140px) rotate(${-d}deg)` }}><path d="M0 0L-88 104H88z" fill="#4285F4" fillOpacity=".16" /><circle r="42" fill="#C9D3E0" {...ink} /><ellipse rx="33" ry="17" fill="#D9695E" {...ink} /><circle r="17" fill={INK} /><path d="M-6 15L0 27 6 15z" fill="#F6D3B5" {...thin} /></g>
        <path d="M66 176A78 78 0 0 0 176 206M176 206l-18-4M176 206l-10 15" fill="none" stroke="#1668A8" strokeWidth="5" strokeLinecap="round" />
        <path d="M334 226h292" {...ink} /><g className="slide" style={{ transform: `translate(${480 + rel * 2.1}px, 0)` }}><path d="M0 252V170" stroke={INK} strokeWidth="8" /><path d="M-24 254h48" stroke={INK} strokeWidth="8" strokeLinecap="round" /><circle cy="136" r="34" fill={SUN} {...ink} /></g>
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 4} onClick={() => setN(n + 1)}>의자를 조금 돌리기</button></div>
      <Say>{n === 0 ? '전등은 방에 가만히 서 있어요. 의자를 서쪽에서 동쪽으로 돌려 봐요.' : `전등이 내 눈의 ${side}에 보여요.`}</Say>
      {n === 4 && <Ask title="가만히 있는 전등이 움직이는 것처럼 보인 까닭은 무엇인가요?" options={['전등이 스스로 움직여서', '내가 돌았기 때문에', '방이 작아져서']} answer="내가 돌았기 때문에" hint="위에서 내려다본 그림에서 자리가 그대로인 것을 찾아요." yes="맞아요. 나는 왼쪽으로 도는데 전등은 오른쪽으로 가는 것처럼 보여요. 지구가 서쪽에서 동쪽으로 돌기 때문에 태양과 별은 동쪽에서 서쪽으로 움직이는 것처럼 보여요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 낮과 밤 만들기 ──
const TILT = (23.5 * Math.PI) / 180;
const R = 112;
/** 위도와 돌린 각(도)을 화면 자리로 바꿔요. z가 0보다 크면 앞쪽, x가 0보다 크면 태양 쪽이에요 */
const onGlobe = (lat: number, lon: number) => {
  const p = (lat * Math.PI) / 180;
  const l = (lon * Math.PI) / 180;
  const [x, y, z] = [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
  return { x: R * (x * Math.cos(TILT) + y * Math.sin(TILT)), y: -R * (-x * Math.sin(TILT) + y * Math.cos(TILT)), z };
};
const arc = (pts: { x: number; y: number; z: number }[]) => pts.map((p, i) => (p.z < 0 ? '' : `${i && pts[i - 1].z >= 0 ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)).join('');
const steps = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by);
export function Daynight({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const lonAt = (i: number) => 22.5 + i * 45;
  const dayAt = (i: number) => onGlobe(37, lonAt(i)).x > 0;
  const lon = lonAt(n);
  const me = onGlobe(37, lon);
  const day = me.x > 0;
  const back = me.z < 0;
  return (
    <>
      <Stage label={`지구를 ${n * 45}도 돌렸어요. 우리나라는 ${day ? '태양 빛을 받아 낮' : '태양 빛을 받지 못해 밤'}이에요.`} h={310}>
        <rect width="640" height="310" fill={NIGHT} />
        <circle cx="640" cy="155" r="70" fill={SUN} />{[75, 155, 235].map((y) => <path key={y} d={`M550 ${y}H400m14-9-14 9 14 9`} fill="none" stroke={SUN} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />)}
        <text x="600" y="162" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>태양</text>
        <g transform="translate(240 155)">
          <path d={`M${-148 * Math.sin(TILT)} ${148 * Math.cos(TILT)}L${148 * Math.sin(TILT)} ${-148 * Math.cos(TILT)}`} stroke="#fff" strokeWidth="4" strokeDasharray="9 6" />
          <circle r={R} fill={SEA} />
          <path d={arc(steps(0, 360, 6).map((l) => onGlobe(0, l)))} fill="none" stroke="#fff" strokeWidth="3" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((k) => <path key={k} d={arc(steps(-90, 90, 6).map((p) => onGlobe(p, lon + k)))} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />)}
          <path d={`M0 ${-R}A${R} ${R} 0 0 0 0 ${R}z`} fill="#0A1130" fillOpacity=".62" />
          <circle r={R} fill="none" stroke="#fff" strokeWidth="3" />
          <circle cx={me.x} cy={me.y} r="11" fill={back ? 'none' : '#E0483A'} stroke={back ? '#FFB3A8' : '#fff'} strokeWidth="3.5" strokeDasharray={back ? '5 4' : undefined} />
          <path d={`M${me.x} ${me.y}L-120 ${-120}`} stroke="#fff" strokeWidth="2" /><rect x="-226" y="-142" width="126" height="36" fill="#fff" /><text x="-163" y="-117" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{back ? '우리나라(뒤쪽)' : '우리나라'}</text>
          <text x={70} y={-136} fontSize="17" fontWeight="700" fill="#fff">자전축</text>
        </g>
        <rect x="16" y="254" width="104" height="42" fill={day ? '#FFE9A8' : '#0A1130'} stroke="#fff" strokeWidth="3" /><text x="68" y="282" textAnchor="middle" fontSize="21" fontWeight="700" fill={day ? INK : '#fff'}>{day ? '낮' : '밤'}</text>
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 8} onClick={() => setN(n + 1)}>지구를 3시간만큼 돌리기</button></div>
      <Say>{n === 0 ? '빨간 점이 우리나라예요. 지구를 서쪽에서 동쪽으로 돌려요.' : n === 8 ? '24시간이 지나 처음 자리로 돌아왔어요. 지구가 한 바퀴 돌았어요.' : `${n * 3}시간이 지났어요. 우리나라는 ${day ? '태양 빛을 받는 쪽에 있어서 낮이에요.' : '태양 빛을 받지 못하는 쪽에 있어서 밤이에요.'}`}</Say>
      {n > 0 && <Log title="기록표" head={['돌린 시간', '우리나라']} rows={steps(0, n, 1).map((i) => [i ? `${i * 3}시간` : '처음', dayAt(i) ? '낮' : '밤'])} />}
      {n === 8 && <Ask title="낮과 밤이 생기는 까닭은 무엇인가요?" options={['태양이 켜졌다 꺼져서', '지구가 자전해서', '구름이 태양을 가려서']} answer="지구가 자전해서" hint="낮이 밤으로 바뀔 때 무엇이 움직였나요?" yes="맞아요. 지구가 자전축을 중심으로 하루에 한 바퀴 돌아서 태양 빛을 받는 곳이 달라져요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 계절마다 보이는 별자리 ──
const YEAR = [
  { id: 'spring', name: '봄', x: 460, y: 200, sx: 572, sy: 200 },
  { id: 'summer', name: '여름', x: 320, y: 112, sx: 320, sy: 42 },
  { id: 'autumn', name: '가을', x: 180, y: 200, sx: 68, sy: 200 },
  { id: 'winter', name: '겨울', x: 320, y: 288, sx: 320, sy: 358 },
];
export function Orbit({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const e = YEAR[n];
  const hid = YEAR[(n + 2) % 4];
  const go = (i: number) => { setN(i); if (!seen.includes(i)) setSeen([...seen, i]); };
  const turn = [0, -90, 180, 90][n]; // 태양 반대쪽(밤)이 향하는 방향
  return (
    <>
      <Stage label={`지구가 ${e.name} 자리에 있어요. 한밤에는 태양 반대쪽에 있는 ${MAPS[e.id].name}가 잘 보이고, 태양 쪽에 있는 ${MAPS[hid.id].name}는 보기 어려워요.`} h={400}>
        <rect width="640" height="400" fill={NIGHT} />
        <ellipse cx="320" cy="200" rx="140" ry="88" fill="none" stroke="#7F92C9" strokeWidth="3" strokeDasharray="9 7" />
        <path d="M428 130l-12-13 18-1M212 270l12 13-18 1" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="320" cy="200" r="34" fill={SUN} /><text x="320" y="207" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>태양</text>
        {YEAR.map((y, i) => <g key={y.id}><g transform={`translate(${y.sx} ${y.sy})`} opacity={i === (n + 2) % 4 ? 0.4 : 1}>{i === n && <circle r={i % 2 ? 41 : 58} fill="#2F4391" stroke="#FFD23F" strokeWidth="3" />}<Stars id={y.id} size={i % 2 ? 58 : 84} dot={2.6} /></g>{i !== n && <circle cx={y.x} cy={y.y} r="13" fill={NIGHT} stroke="#7F92C9" strokeWidth="3" />}</g>)}
        <g transform={`translate(${e.x} ${e.y})`}><circle r="24" fill={SEA} /><path d="M0-24A24 24 0 0 1 0 24z" fill="#0A1130" fillOpacity=".75" transform={`rotate(${turn})`} /><circle r="24" fill="none" stroke="#fff" strokeWidth="2.5" /><path d="M0 0v10" stroke="#fff" strokeWidth="3" /><circle cy="10" r="4" fill="#fff" stroke={INK} strokeWidth="1.5" /><circle cx="21" r="6" fill="#E0483A" stroke="#fff" strokeWidth="2" transform={`rotate(${turn})`} /></g>
        <text x="14" y="386" fontSize="16" fontWeight="700" fill="#fff">빨간 점: 한밤의 우리나라</text>
      </Stage>
      <div className="controls"><Pick label="지구의 위치" options={YEAR.map((_, i) => i)} value={n} name={(i) => YEAR[i].name} onChange={go} /></div>
      <Say>{e.name}에는 한밤에 {MAPS[e.id].name}가 잘 보여요. {MAPS[hid.id].name}는 태양과 같은 쪽에 있어서 보기 어려워요.</Say>
      <Log title="기록표" head={['계절', '한밤에 잘 보이는 별자리', '태양과 같은 쪽 별자리']} rows={YEAR.map((y, i) => [y.name, MAPS[y.id].name, MAPS[YEAR[(i + 2) % 4].id].name]).filter((_, i) => seen.includes(i))} />
      {seen.length === 4 && <Ask title="계절마다 밤에 잘 보이는 별자리가 다른 까닭은 무엇인가요?" options={['별자리가 해마다 새로 생겨서', '지구가 공전해서 위치가 달라져서', '별이 지구 둘레를 돌아서']} answer="지구가 공전해서 위치가 달라져서" hint="계절을 바꿀 때 그림에서 자리가 달라진 것을 찾아요." yes="맞아요. 지구가 태양 둘레를 일 년에 한 바퀴 돌아서, 밤에 바라보는 쪽의 별자리가 달라져요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 자전 때문일까, 공전 때문일까? ──
const spin = art(<><circle cx="40" cy="38" r="22" fill={SEA} {...thin} /><path d="M29 66 51 10" stroke={INK} strokeWidth="3" strokeDasharray="5 3" /><path d="M10 44q30 24 60 0m-3 12 3-12-12 1" fill="none" stroke="#C8322B" strokeWidth="4" strokeLinecap="round" /></>);
const round = art(<><ellipse cx="40" cy="38" rx="34" ry="24" fill="none" stroke="#7F92C9" strokeWidth="3" strokeDasharray="6 4" /><circle cx="40" cy="38" r="11" fill={SUN} {...thin} /><circle cx="70" cy="28" r="9" fill={SEA} {...thin} /></>);
const CAUSE: Item[] = [
  { id: 'day', name: '낮과 밤이 생겨요', bin: 'spin', why: '지구가 하루에 한 바퀴 돌면서 태양 빛을 받는 곳이 달라져요.', art: art(<><path d="M40 6a32 32 0 0 1 0 64z" fill="#FFE9A8" /><path d="M40 6a32 32 0 0 0 0 64z" fill={NIGHT} /><circle cx="40" cy="38" r="32" fill="none" {...thin} /></>) },
  { id: 'sun', name: '태양이 하루 동안 동쪽에서 서쪽으로 움직여 보여요', bin: 'spin', why: '지구가 서쪽에서 동쪽으로 돌기 때문이에요.', art: art(<><path d="M8 62Q40-20 72 62" fill="none" stroke={INK} strokeWidth="2.5" strokeDasharray="5 4" /><circle cx="40" cy="22" r="12" fill={SUN} {...thin} /><path d="M2 64h76" {...ink} /></>) },
  { id: 'star', name: '하룻밤 사이에 별자리의 위치가 달라져요', bin: 'spin', why: '하룻밤 동안 생기는 변화는 하루에 한 바퀴 도는 움직임 때문이에요.', art: art(<><rect x="4" y="4" width="72" height="68" fill={NIGHT} /><g transform="translate(40 38)"><Stars id="winter" size={54} dot={2.6} /></g></>) },
  { id: 'axis', name: '지구가 자전축을 중심으로 하루에 한 바퀴 돌아요', bin: 'spin', why: '제자리에서 도는 움직임을 말해요.', art: spin },
  { id: 'season', name: '계절마다 밤에 잘 보이는 별자리가 달라요', bin: 'round', why: '지구가 태양 둘레를 돌면서 위치가 달라지기 때문이에요.', art: art(<><rect x="4" y="4" width="72" height="68" fill={NIGHT} /><g transform="translate(40 38)"><Stars id="spring" size={60} dot={2.6} /></g></>) },
  { id: 'year', name: '지구가 태양 둘레를 일 년에 한 바퀴 돌아요', bin: 'round', why: '태양을 중심으로 도는 움직임을 말해요.', art: round },
];
export const Cause = ({ onDone }: LabProps) => <Sorter items={CAUSE} bins={[{ id: 'spin', name: '지구의 자전' }, { id: 'round', name: '지구의 공전' }]} check="다 나눴어요" onDone={onDone} />;
