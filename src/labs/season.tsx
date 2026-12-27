import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Pick, Say, Slider, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const SUN = '#F2C230';
const NIGHT = '#16204A';
const SEA = '#6DB3DC';
const D = Math.PI / 180;
const Sun = ({ x, y, r = 22 }: { x: number; y: number; r?: number }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={SUN} {...ink} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 7}v-8`} {...ink} transform={`rotate(${a})`} />)}</g>;

// ── 태양 고도 재기 ──
export function Angle({ onDone }: LabProps) {
  const [deg, setDeg] = useState(20);
  const [rows, setRows] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const stick = 70;
  const len = stick / Math.tan(deg * D);
  const [bx, by] = [450, 250];
  const tip = bx - len;
  const far = Math.min((bx - 60) / Math.cos(deg * D), 205 / Math.sin(deg * D), 330);
  const cm = (d: number) => (10 / Math.tan(d * D)).toFixed(1);
  return (
    <>
      <Stage label={`태양 고도가 ${deg}도예요. 길이 10 cm인 막대의 그림자 길이는 ${cm(deg)} cm예요.`} h={300}>
        <rect width="640" height="250" fill="#DCEFFA" /><rect y="250" width="640" height="50" fill="#CDB98F" /><path d="M0 250h640" {...ink} />
        <path d={`M${tip} ${by}H${bx}`} stroke="#4A4536" strokeWidth="9" />
        <path d={`M${tip} ${by}L${(tip + far * Math.cos(deg * D)).toFixed(1)} ${(by - far * Math.sin(deg * D)).toFixed(1)}`} stroke="#E08A00" strokeWidth="3" strokeDasharray="8 6" />
        <path d={`M${tip + 44} ${by}A44 44 0 0 0 ${tip + 44 * Math.cos(deg * D)} ${by - 44 * Math.sin(deg * D)}`} fill="none" stroke="#C8322B" strokeWidth="5" />
        <path d={`M${bx} ${by}v${-stick}`} stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <Sun x={tip + far * Math.cos(deg * D)} y={by - far * Math.sin(deg * D)} r={18} />
        <text x="20" y="34" fontSize="21" fontWeight="700" fill="#A93214">태양 고도 {deg}°</text><text x="20" y="282" fontSize="19" fontWeight="700" fill={INK}>그림자 길이 {cm(deg)} cm (막대 10 cm)</text>
      </Stage>
      <div className="controls">
        <Slider label="태양의 높이" min={20} max={75} value={deg} onChange={setDeg} show={`${deg}°`} />
        <button type="button" className="main-button" disabled={rows.includes(deg)} onClick={() => setRows([...rows, deg].sort((a, b) => a - b).slice(-6))}>재서 적기</button>
      </div>
      <Say>빨간 각이 태양 고도예요. 높이를 바꾸며 세 번 넘게 재 봐요.</Say>
      {rows.length > 0 && <Log title="기록표" head={['태양 고도', '그림자 길이']} rows={rows.map((r) => [`${r}°`, `${cm(r)} cm`])} />}
      {rows.length >= 3 && <Ask title="태양 고도는 무엇을 뜻하나요?" options={['태양과 지표면이 이루는 각', '태양과 지구 사이의 거리', '막대의 길이']} answer="태양과 지표면이 이루는 각" hint="빨간 각이 어디와 어디 사이에 있는지 봐요." yes="맞아요. 막대 끝과 그림자 끝을 이은 선이 지표면과 이루는 각을 재면 태양 고도를 알 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 하루 동안 재기. 고도는 9월 하순 서울에 맞춰 계산하고, 기온은 맑은 날을 본떠 정했어요 ──
const SEOUL = 37.57;
const TIMES = [9.5, 10.5, 11.5, 12.5, 13.5, 14.5, 15.5];
const HOT = [18.4, 20.3, 22.1, 23.6, 24.7, 25.2, 24.8];
const DAY = TIMES.map((t, i) => {
  const h = Math.asin(Math.cos(SEOUL * D) * Math.cos((t - 12.4) * 15 * D)) / D;
  return { t, high: Math.round(h), shadow: 10 / Math.tan(h * D), hot: HOT[i] };
});
const clock = (t: number) => `${t > 13 ? `오후 ${Math.floor(t) - 12}` : t > 12 ? '낮 12' : `오전 ${Math.floor(t)}`}시 30분`;
const ROWS = [
  { name: '태양 고도', unit: '°', lo: 25, hi: 55, color: '#C8322B', get: (d: (typeof DAY)[number]) => d.high },
  { name: '그림자 길이', unit: ' cm', lo: 7, hi: 17, color: '#1668A8', get: (d: (typeof DAY)[number]) => +d.shadow.toFixed(1) },
  { name: '기온', unit: ' ℃', lo: 17, hi: 26, color: '#2B6B30', get: (d: (typeof DAY)[number]) => d.hot },
];
export function Dayheight({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const px = (i: number) => 190 + i * 66;
  const seen = DAY.slice(0, n);
  return (
    <>
      <Stage label={n ? `${clock(DAY[n - 1].t)}까지 재서 태양 고도, 그림자 길이, 기온을 꺾은선그래프로 나타냈어요.` : '태양 고도, 그림자 길이, 기온을 나타낼 빈 그래프예요.'} h={370}>
        {ROWS.map((r, k) => {
          const y = (v: number) => 96 + k * 108 - ((v - r.lo) / (r.hi - r.lo)) * 78;
          return (
            <g key={r.name}>
              <rect x="160" y={14 + k * 108} width="456" height="86" fill="#fff" stroke="#A8B3C4" strokeWidth="2" />
              {TIMES.map((t, i) => <path key={t} d={`M${px(i)} ${14 + k * 108}v86`} stroke="#DDE3EC" strokeWidth="2" />)}
              <text x="14" y={54 + k * 108} fontSize="19" fontWeight="700" fill={r.color}>{r.name}</text>
              {n > 0 && <text x="14" y={80 + k * 108} fontSize="19" fontWeight="700" fill={INK}>{r.get(DAY[n - 1])}{r.unit}</text>}
              <path d={seen.map((d, i) => `${i ? 'L' : 'M'}${px(i)} ${y(r.get(d)).toFixed(1)}`).join('')} fill="none" stroke={r.color} strokeWidth="4" strokeLinejoin="round" />
              {seen.map((d, i) => <circle key={d.t} cx={px(i)} cy={y(r.get(d))} r="6" fill={r.color} stroke="#fff" strokeWidth="2" />)}
            </g>
          );
        })}
        {TIMES.map((t, i) => <text key={t} x={px(i)} y="350" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{Math.floor(t) > 12 ? Math.floor(t) - 12 : Math.floor(t)}:30</text>)}
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 7} onClick={() => setN(n + 1)}>{n ? '1시간 뒤에 다시 재기' : '오전 9시 30분에 재기'}</button></div>
      <Say>{n === 0 ? '하루 동안 한 시간마다 세 가지를 재요.' : n === 7 ? '하루 동안 모두 쟀어요. 세 그래프를 견줘 봐요.' : `${clock(DAY[n - 1].t)}에 재서 그래프에 점을 찍었어요.`}</Say>
      {n > 0 && <Log title="기록표" head={['시각', '태양 고도', '그림자 길이', '기온']} rows={seen.map((d) => [clock(d.t), ...ROWS.map((r) => `${r.get(d)}${r.unit}`)])} />}
      {n === 7 && <Ask title="태양 고도가 높아지면 그림자 길이는 어떻게 되나요?" options={['길어져요', '짧아져요', '그대로예요']} answer="짧아져요" hint="빨간 그래프가 올라갈 때 파란 그래프는 어떻게 되는지 봐요." yes="맞아요. 태양 고도가 높아지면 그림자 길이는 짧아지고 기온은 대체로 높아져요." onRight={() => setFirst(true)} />}
      {first && <Ask title="기온이 가장 높은 때는 태양 고도가 가장 높은 때와 견주어 어떤가요?" options={['더 빨라요', '똑같아요', '더 늦어요']} answer="더 늦어요" hint="기록표에서 가장 큰 태양 고도와 가장 높은 기온의 시각을 찾아요." yes="맞아요. 지표면이 데워지고 그 열로 공기가 데워지는 데 시간이 걸려서, 기온은 조금 늦게 가장 높아져요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 달마다 견주기. 매달 22일쯤 서울에 맞춰 계산했어요 ──
const LEAN = [-19.7, -10.2, 0.4, 12.1, 20.4, 23.4, 20.3, 11.8, 0.3, -11.1, -20.1, -23.4];
const YEAR = LEAN.map((e, i) => ({
  m: i + 1, high: Math.round(90 - SEOUL + e),
  long: (2 * Math.acos((Math.sin(-0.833 * D) - Math.sin(SEOUL * D) * Math.sin(e * D)) / (Math.cos(SEOUL * D) * Math.cos(e * D)))) / D / 15,
}));
export function Yearlong({ onDone }: LabProps) {
  const [seen, setSeen] = useState<number[]>([]);
  const [at, setAt] = useState<number>();
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const go = (m: number) => { setAt(m); if (!seen.includes(m)) setSeen([...seen, m]); };
  const now = YEAR.find((y) => y.m === at);
  const need = [3, 6, 9, 12];
  const px = (m: number) => 126 + m * 40;
  return (
    <>
      <Stage label={now ? `${now.m}월의 남중 고도는 약 ${now.high}도, 낮의 길이는 약 ${now.long.toFixed(1)}시간이에요.` : '달마다 남중 고도와 낮의 길이를 나타낼 그래프예요.'} h={330}>
        {[{ name: '남중 고도', y0: 146, lo: 20, hi: 80, c: '#C8322B', get: (y: (typeof YEAR)[number]) => y.high }, { name: '낮의 길이', y0: 292, lo: 8, hi: 16, c: '#C98A00', get: (y: (typeof YEAR)[number]) => y.long }].map((g) => (
          <g key={g.name}>
            <rect x="140" y={g.y0 - 128} width="484" height="128" fill="#fff" stroke="#A8B3C4" strokeWidth="2" />
            <text x="14" y={g.y0 - 66} fontSize="19" fontWeight="700" fill={INK}>{g.name}</text>
            {YEAR.filter((y) => seen.includes(y.m)).map((y) => { const h = ((g.get(y) - g.lo) / (g.hi - g.lo)) * 104; return <g key={y.m}><rect x={px(y.m) - 14} y={g.y0 - h} width="28" height={h} fill={g.c} fillOpacity={y.m === at ? 1 : 0.55} /><text x={px(y.m)} y={g.y0 - h - 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>{g.name === '남중 고도' ? `${y.high}°` : y.long.toFixed(1)}</text></g>; })}
          </g>
        ))}
        {YEAR.map((y) => <text key={y.m} x={px(y.m)} y="316" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{y.m}월</text>)}
      </Stage>
      <div className="controls"><Pick label="자료를 볼 달" options={YEAR.map((y) => y.m)} value={at} name={(m) => `${m}월`} onChange={go} /></div>
      <Say>{now ? `${now.m}월 22일쯤 서울: 남중 고도 약 ${now.high}°, 낮의 길이 약 ${now.long.toFixed(1)}시간` : '3월, 6월, 9월, 12월을 꼭 넣어서 여섯 달 넘게 살펴봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['달', '남중 고도', '낮의 길이']} rows={YEAR.filter((y) => seen.includes(y.m)).map((y) => [`${y.m}월`, `약 ${y.high}°`, `약 ${y.long.toFixed(1)}시간`])} />}
      {seen.length >= 6 && need.every((m) => seen.includes(m)) && <Ask title="태양의 남중 고도와 낮의 길이는 어떤 관계인가요?" options={['남중 고도가 높을수록 낮이 짧아요', '남중 고도가 높을수록 낮이 길어요', '아무 관계가 없어요']} answer="남중 고도가 높을수록 낮이 길어요" hint="6월과 12월의 막대를 위아래로 견줘요." yes="맞아요. 6월에는 남중 고도가 높고 낮이 길고, 12월에는 남중 고도가 낮고 낮이 짧아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 전등을 기울여 비추기 ──
const LAMPS = [{ id: 'low', name: '낮게 (약 30°)', deg: 30 }, { id: 'mid', name: '중간 (약 50°)', deg: 50 }, { id: 'high', name: '높게 (약 75°)', deg: 75 }];
export function Lamp({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const l = LAMPS.find((x) => x.id === id);
  const deg = l?.deg ?? 50;
  const W = 96;
  const area = (d: number) => W / Math.sin(d * D);
  const got = (d: number) => Math.round(Math.sin(d * D) * 10);
  const wide = area(deg);
  const mid = 300;
  const u = [Math.cos(deg * D), -Math.sin(deg * D)];
  const p = (x: number, k: number) => `${(x + u[0] * k).toFixed(1)} ${(250 + u[1] * k).toFixed(1)}`;
  // 빛줄기의 폭은 늘 같고, 바닥에 닿는 넓이만 달라져요
  const L = mid - wide / 2;
  const R = mid + wide / 2;
  const shift = wide * Math.cos(deg * D);
  return (
    <>
      <Stage label={`전등을 ${deg}도로 비췄어요. 빛이 닿은 넓이는 ${(area(deg) / 24).toFixed(1)}칸이고, 한 칸이 받는 빛은 ${got(deg)}이에요.`} h={300}>
        <rect y="250" width="640" height="50" fill="#D9C49A" />
        {l && <><path d={`M${p(L, 190 + shift)}L${p(R, 190)}L${R} 250H${L}z`} fill="#FFE27A" fillOpacity=".75" />
          {Array.from({ length: 6 }, (_, i) => { const x = L + (wide * (i + 0.5)) / 6; return <path key={i} d={`M${p(x, 176 + (R - x) * Math.cos(deg * D))}L${x.toFixed(1)} 250`} stroke="#E08A00" strokeWidth="2.5" />; })}
          <path d={`M${p(L, 190 + shift)}L${p(R, 190)}`} stroke={INK} strokeWidth="16" strokeLinecap="round" />
          <rect x={L} y="250" width={wide} height="12" fill="#E08A00" /></>}
        {Array.from({ length: 27 }, (_, i) => <path key={i} d={`M${i * 24 + 12} 250v12`} stroke={INK} strokeWidth="1.5" />)}<path d="M0 250h640M0 262h640" stroke={INK} strokeWidth="2" />
        <text x="16" y="34" fontSize="20" fontWeight="700" fill={INK}>{l ? `빛이 닿은 넓이 ${(wide / 24).toFixed(1)}칸` : '전등을 비춰 봐요'}</text>
        {l && <text x="16" y="64" fontSize="20" fontWeight="700" fill="#A93214">한 칸이 받는 빛 {got(deg)}</text>}
      </Stage>
      <div className="controls"><Pick label="전등의 높이" options={LAMPS.map((x) => x.id)} value={id} name={(i) => LAMPS.find((x) => x.id === i)!.name} onChange={(i) => { setId(i); if (!seen.includes(i)) setSeen([...seen, i]); }} /></div>
      <Say>{l ? '전등에서 나오는 빛의 양은 늘 같아요. 빛이 닿는 넓이가 어떻게 달라지는지 봐요.' : '전등은 태양이고 바닥은 지표면이에요. 세 가지 높이로 비춰 봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['전등의 높이', '빛이 닿은 넓이', '한 칸이 받는 빛']} rows={LAMPS.filter((x) => seen.includes(x.id)).map((x) => [x.name, `${(area(x.deg) / 24).toFixed(1)}칸`, `${got(x.deg)}`])} />}
      {seen.length === 3 && <Ask title="여름에 기온이 높은 까닭과 이어지는 결과는 무엇인가요?" options={['낮게 비출수록 한 칸이 받는 빛이 많아요', '높게 비출수록 한 칸이 받는 빛이 많아요', '높이가 달라도 한 칸이 받는 빛은 같아요']} answer="높게 비출수록 한 칸이 받는 빛이 많아요" hint="기록표에서 한 칸이 받는 빛이 가장 많은 줄을 찾아요." yes="맞아요. 남중 고도가 높으면 같은 넓이의 지표면이 받는 태양 에너지가 많아져서 기온이 높아져요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 자전축을 바꾸며 공전시키기 ──
const ROUND = [
  { name: '가', season: '여름', x: 62, y: 178, e: 23.4 },
  { name: '나', season: '가을', x: 224, y: 268, e: 0 },
  { name: '다', season: '겨울', x: 386, y: 178, e: -23.4 },
  { name: '라', season: '봄', x: 224, y: 88, e: 0 },
];
export function Tilt({ onDone }: LabProps) {
  const [lean, setLean] = useState(false);
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState<string[]>(['0-0']);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const go = (l: boolean, i: number) => { setLean(l); setAt(i); const k = `${+l}-${i}`; if (!seen.includes(k)) setSeen([...seen, k]); };
  const high = (l: boolean, i: number) => Math.round(90 - SEOUL + (l ? ROUND[i].e : 0));
  const h = high(lean, at);
  const cell = (l: boolean, i: number) => (seen.includes(`${+l}-${i}`) ? `${high(l, i)}°` : '');
  const [sx, sy] = [560, 262];
  return (
    <>
      <Stage label={`자전축을 ${lean ? '기울였고' : '똑바로 세웠고'}, 지구는 ${ROUND[at].name} 자리에 있어요. 우리나라에서 본 남중 고도는 약 ${h}도예요.`} h={350}>
        <rect width="448" height="350" fill={NIGHT} /><rect x="448" width="192" height="262" fill="#DCEFFA" /><rect x="448" y="262" width="192" height="88" fill="#CDB98F" />
        <ellipse cx="224" cy="178" rx="162" ry="90" fill="none" stroke="#7F92C9" strokeWidth="3" strokeDasharray="9 7" />
        <path d="M-13-10 0 0-13 10" transform="translate(112 243) rotate(28)" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="224" cy="178" r="30" fill={SUN} /><text x="224" y="185" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>태양</text>
        {ROUND.map((o, i) => {
          const a = Math.atan2(178 - o.y, 224 - o.x) / D; // 태양이 있는 쪽
          const side = o.x < 224 ? 1 : -1;
          const up = (SEOUL - (lean ? o.e : 0)) * D;
          return (
            <g key={o.name} transform={`translate(${o.x} ${o.y})`} opacity={i === at ? 1 : 0.5}>
              {i === at && <circle r="41" fill="none" stroke="#FFD23F" strokeWidth="4" />}
              <g transform={`rotate(${lean ? 23.4 : 0})`}><path d="M0-38V38" stroke="#fff" strokeWidth="3.5" /></g>
              <circle r="25" fill={SEA} /><path d="M0-25A25 25 0 0 0 0 25z" fill="#0A1130" fillOpacity=".72" transform={`rotate(${a})`} />
              <g transform={`rotate(${lean ? 23.4 : 0})`}><path d="M-25 0h50" stroke="#fff" strokeWidth="2" /></g>
              {i % 2 === 0 && <circle cx={side * 25 * Math.cos(up)} cy={-25 * Math.sin(up)} r="6" fill="#E0483A" stroke="#fff" strokeWidth="2" />}
              <text x={i % 2 ? 44 : 0} y={i % 2 ? 6 : 62} textAnchor="middle" dx={i % 2 ? 10 : 0} fontSize="19" fontWeight="700" fill="#fff">{o.name}</text>
            </g>
          );
        })}
        <path d="M448 0v350" {...ink} /><path d="M448 262h192" {...ink} />
        <path d={`M${sx} ${sy}L${sx - 78 * Math.cos(h * D)} ${sy - 170 * Math.sin(h * D)}`} stroke="#E08A00" strokeWidth="3" strokeDasharray="7 6" />
        <Sun x={sx - 78 * Math.cos(h * D)} y={sy - 170 * Math.sin(h * D)} r={15} />
        <path d={`M${sx} ${sy}v-34`} stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <text x="544" y="294" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>우리나라의</text><text x="544" y="320" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>남중 고도 약 {h}°</text>
      </Stage>
      <div className="controls">
        <Pick label="지구의 자전축" options={['똑바로 세우기', '기울이기']} value={lean ? '기울이기' : '똑바로 세우기'} onChange={(v) => go(v === '기울이기', at)} />
        <Pick label="지구의 위치" options={[0, 1, 2, 3]} value={at} name={(i) => ROUND[i].name} onChange={(i) => go(lean, i)} />
      </div>
      <Say>{lean ? `자전축을 기울였어요. ${ROUND[at].name} 자리에서 우리나라는 ${ROUND[at].season}이에요.` : '자전축을 똑바로 세웠어요. 네 자리를 모두 살펴봐요.'}</Say>
      <Log title="기록표: 남중 고도" head={['자전축', ...ROUND.map((o) => o.name)]} rows={[false, true].filter((l) => seen.some((s) => s.startsWith(`${+l}`))).map((l) => [l ? '기울였을 때' : '세웠을 때', ...ROUND.map((_, i) => cell(l, i))])} />
      {seen.length === 8 ? <Ask title="계절이 바뀌는 까닭은 무엇인가요?" options={['지구와 태양 사이의 거리가 달라져서', '자전축이 기울어진 채 공전해서', '지구가 하루에 한 바퀴 자전해서']} answer="자전축이 기울어진 채 공전해서" hint="남중 고도가 달라진 줄은 자전축을 어떻게 한 때인가요?" yes="맞아요. 지구의 자전축이 기울어진 채 태양 둘레를 공전해서, 위치에 따라 남중 고도가 달라지고 계절이 바뀌어요." onRight={() => setRight(true)} />
        : <p>자전축 두 가지로 네 자리를 모두 살펴봐요.</p>}
    </>
  );
}

// ── 여름과 겨울 ──
const low = art(<><path d="M4 62h72" {...ink} /><path d="M50 62V40" stroke={INK} strokeWidth="6" /><path d="M10 62h40" stroke="#4A4536" strokeWidth="7" /><circle cx="70" cy="28" r="8" fill={SUN} {...thin} /></>);
const tall = art(<><path d="M4 62h72" {...ink} /><path d="M40 62V40" stroke={INK} strokeWidth="6" /><path d="M32 62h8" stroke="#4A4536" strokeWidth="7" /><circle cx="50" cy="12" r="9" fill={SUN} {...thin} /></>);
const bar = (n: number) => art(<><rect x="8" y="28" width="64" height="22" fill={NIGHT} {...thin} /><rect x={40 - n / 2} y="28" width={n} height="22" fill="#FFE27A" {...thin} /></>);
const SEASONS: Item[] = [
  { id: 'a', name: '남중 고도가 높아요', bin: 'summer', why: '여름에는 한낮에 태양이 높이 떠요.', art: tall },
  { id: 'b', name: '한낮의 그림자가 길어요', bin: 'winter', why: '겨울에는 남중 고도가 낮아서 그림자가 길어요.', art: low },
  { id: 'c', name: '낮이 밤보다 길어요', bin: 'summer', why: '여름에는 낮이 길고 밤이 짧아요.', art: bar(46) },
  { id: 'd', name: '밤이 낮보다 길어요', bin: 'winter', why: '겨울에는 낮이 짧고 밤이 길어요.', art: bar(22) },
  { id: 'e', name: '교실 안쪽까지 햇빛이 깊이 들어와요', bin: 'winter', why: '태양이 낮게 떠서 햇빛이 비스듬히 깊이 들어와요.', art: art(<><path d="M8 8v60h64" {...ink} fill="none" /><path d="M8 18v28" stroke="#6DB3DC" strokeWidth="7" /><path d="M8 18l64 50H36L8 46z" fill="#FFE27A" /></>) },
  { id: 'f', name: '같은 넓이의 땅이 받는 태양 에너지가 많아요', bin: 'summer', why: '남중 고도가 높으면 빛이 좁은 곳에 모여요.', art: art(<><path d="M4 62h72" {...ink} />{[30, 40, 50].map((x) => <path key={x} d={`M${x + 8} 12 ${x} 56m-5-8 5 8 7-6`} fill="none" stroke="#E08A00" strokeWidth="4" strokeLinecap="round" />)}</>) },
];
export const Seasonsort = ({ onDone }: LabProps) => <Sorter items={SEASONS} bins={[{ id: 'summer', name: '여름' }, { id: 'winter', name: '겨울' }]} check="다 나눴어요" onDone={onDone} />;
