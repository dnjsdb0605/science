import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sequencer, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const tiny = (x: ReactNode) => <svg className="mini" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const sun = (x: number, y: number, r = 12) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#F2C230" {...thin} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 3}v-5`} {...thin} transform={`rotate(${a})`} />)}</g>;
const mill = (x: number, y: number, k = 1, turn = 0) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-3 0-6 70H6L3 0z" fill="#fff" {...thin} /><g transform={`rotate(${turn})`}>{[0, 120, 240].map((a) => <path key={a} d="M0 0q8-14 0-36-8 14 0 36z" fill="#fff" {...thin} transform={`rotate(${a})`} />)}</g><circle r="4" fill={INK} /></g>;
const panel = (x: number, y: number, k = 1) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M0 34 14 0h52L54 34z" fill="#3F6FC4" {...thin} /><path d="M7 17h53M31 0 18 34M49 0 36 34" {...thin} stroke="#DCE8F8" /><path d="M28 34v14" {...ink} /></g>;

// ── 우리가 쓰는 자원 ──
const RES: Item[] = [
  { id: 'a', name: '수돗물', bin: 'water', why: '강과 호수의 물을 깨끗하게 해서 써요.', art: tiny(<><path d="M10 22h40q14 0 14 14v8H50v-6H10z" fill="#C5CEDA" {...thin} /><path d="M57 50q-8 12 0 18 8-6 0-18z" fill="#6FB4E3" {...thin} /></>) },
  { id: 'b', name: '논에 대는 물', bin: 'water', why: '농사를 지을 때도 많은 물이 필요해요.', art: tiny(<><path d="M4 44h72v24H4z" fill="#6FB4E3" {...thin} />{[18, 38, 58].map((x) => <path key={x} d={`M${x} 52V18m0 14-9-10m9 10 9-10`} fill="none" stroke="#3B7D3F" strokeWidth="4" />)}</>) },
  { id: 'c', name: '공책 종이', bin: 'wood', why: '종이는 나무로 만들어요.', art: tiny(<path d="M18 8h44v60H18zM26 22h28M26 34h28M26 46h28" fill="#fff" {...thin} />) },
  { id: 'd', name: '나무 책상', bin: 'wood', why: '숲에서 얻은 나무로 만들어요.', art: tiny(<path d="M6 22h68v12H6zM14 34v36M66 34v36" fill="#C98A4B" {...ink} />) },
  { id: 'e', name: '알루미늄 캔', bin: 'metal', why: '땅속에서 캐낸 광물에서 알루미늄을 얻어요.', art: tiny(<><rect x="22" y="12" width="36" height="54" rx="6" fill="#C5CEDA" {...thin} /><path d="M22 26h36v24H22z" fill="#EA4335" {...thin} /></>) },
  { id: 'f', name: '쇠못', bin: 'metal', why: '철이 들어 있는 광물에서 철을 얻어요.', art: tiny(<path d="M28 8h24v8h-8v44l-4 10-4-10V16h-8z" fill="#8894A8" {...thin} />) },
  { id: 'g', name: '석유', bin: 'fuel', why: '석유로 자동차를 움직이고 전기도 만들어요.', art: tiny(<><rect x="16" y="10" width="48" height="58" rx="6" fill="#5A6478" {...thin} /><path d="M16 26h48M16 52h48" {...thin} /><path d="M40 30q-9 11 0 18 9-7 0-18z" fill="#FBBC05" {...thin} /></>) },
  { id: 'h', name: '석탄', bin: 'fuel', why: '석탄을 태워 전기를 만들어요.', art: tiny(<><path d="M8 62 20 36l18-6 12 14 14-4 10 22z" fill="#3A4150" {...thin} /><path d="M20 36l12 12 18-4" fill="none" stroke="#8894A8" strokeWidth="2" /></>) },
];
export const Ressort = ({ onDone }: LabProps) => <Sorter items={RES} bins={[{ id: 'water', name: '물 자원' }, { id: 'wood', name: '산림 자원' }, { id: 'metal', name: '광물 자원' }, { id: 'fuel', name: '에너지 자원' }]} check="다 나눴어요" onDone={onDone} />;

// ── 줄어드는 자원. 칸 수는 정한 값이에요 ──
const USE = [{ id: '많이 쓰기', n: 10 }, { id: '아껴 쓰기', n: 5 }];
export function Shrink({ onDone }: LabProps) {
  const [id, setId] = useState(USE[0].id);
  const [t, setT] = useState(0);
  const [rows, setRows] = useState<Record<string, number>>({});
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const u = USE.find((x) => x.id === id)!;
  const left = Math.max(0, 40 - t * u.n);
  const both = Object.keys(rows).length === 2;
  return (
    <>
      <Stage label={`${id}: ${t}번째 해, 남은 석유 ${left}칸`} h={290}>
        <path d="M0 74h640v216H0z" fill="#D9B47A" /><path d="M0 74h640" {...ink} /><path d="M120 108h400q30 80-20 156H140q-50-76-20-156z" fill="#F3E3C2" {...ink} />
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={146 + (i % 10) * 35} y={222 - Math.floor(i / 10) * 32} width="31" height="28" fill={i < left ? '#3A4150' : '#fff'} fillOpacity={i < left ? 1 : 0.6} {...thin} />)}
        <path d="M60 74 78 20l18 54M66 54h24M78 20h50v18" fill="none" {...ink} strokeWidth="5" />
        <text x="600" y="34" textAnchor="end" fontSize="20" fontWeight="700" fill={INK}>{t}번째 해</text><text x="600" y="62" textAnchor="end" fontSize="20" fontWeight="700" fill="#A93214">남은 석유 {left}칸</text>
      </Stage>
      <div className="controls">
        <Pick label="석유를" options={USE.map((x) => x.id)} value={id} onChange={(v) => { setId(v); setT(0); }} />
        {left > 0 && <button type="button" className="main-button" onClick={() => { setT(t + 1); if (40 - (t + 1) * u.n <= 0) setRows({ ...rows, [id]: t + 1 }); }}>한 해 지내기</button>}
      </div>
      <Say>{left === 0 ? `${t}번째 해에 석유가 모두 없어졌어요. ${both ? '' : '이번에는 다르게 써 봐요.'}` : `한 해에 ${u.n}칸씩 써요. 석유는 아주 오랜 시간에 걸쳐 만들어져서 새로 채워지지 않아요.`}</Say>
      {Object.keys(rows).length > 0 && <Log title="기록표" head={['쓰는 방법', '한 해에 쓴 양', '모두 없어진 해']} rows={USE.filter((x) => rows[x.id]).map((x) => [x.id, `${x.n}칸`, `${rows[x.id]}번째 해`])} />}
      {both && <Ask title="아껴 쓰면 어떻게 되나요?" options={['석유가 다시 늘어나요', '더 오래 쓸 수 있지만 언젠가는 없어져요', '영원히 쓸 수 있어요']} answer="더 오래 쓸 수 있지만 언젠가는 없어져요" hint="아껴 썼을 때도 마지막에 몇 칸이 남았는지 봐요." yes="맞아요. 자원의 양은 정해져 있어요. 이것을 자원이 유한하다고 해요." onRight={() => setFirst(true)} />}
      {first && <Ask title="석유가 줄어드는 것에 대비하려면 무엇을 하면 좋을까요?" options={['석유를 더 빨리 써요', '아무것도 하지 않아요', '아껴 쓰고 다른 에너지도 함께 써요']} answer="아껴 쓰고 다른 에너지도 함께 써요" hint="석유를 덜 써도 되는 방법을 생각해요." yes="맞아요. 햇빛이나 바람처럼 계속 다시 얻을 수 있는 에너지를 재생에너지라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 재생에너지의 종류 ──
const RENEW = [
  { id: 'sun', from: '태양 에너지', to: '햇빛을 받아 전기를 만들거나 물을 데워요', why: '지붕의 태양 전지판이 햇빛으로 전기를 만들어요.', art: art(<>{sun(62, 14, 7)}{panel(6, 24, 0.95)}</>) },
  { id: 'wind', from: '풍력', to: '바람으로 날개를 돌려 전기를 만들어요', why: '바람이 많이 부는 언덕이나 바다에 세워요.', art: art(mill(40, 36, 0.52)) },
  { id: 'water', from: '수력', to: '높은 곳에서 떨어지는 강물로 전기를 만들어요', why: '댐에 모은 물이 떨어지며 큰 바퀴를 돌려요.', art: art(<><path d="M4 14h34v56H4z" fill="#6FB4E3" {...thin} /><path d="M38 8h14l10 62H38z" fill="#C5CEDA" {...thin} /><path d="M54 30q14 8 16 40" fill="none" stroke="#1668A8" strokeWidth="6" /></>) },
  { id: 'sea', from: '해양 에너지', to: '밀물과 썰물, 파도로 전기를 만들어요', why: '우리나라 시화호에는 밀물을 쓰는 발전소가 있어요.', art: art(<path d="M4 44q9-26 24-20 12 6 6 16-4-6-10-2 4 14 20 6 10-20 24-14 10 6 6 14v26H4z" fill="#6FB4E3" {...thin} />) },
  { id: 'earth', from: '지열 에너지', to: '땅속의 열로 건물을 데우거나 전기를 만들어요', why: '땅속은 겨울에도 바깥보다 따뜻해요.', art: art(<><path d="M4 40h72v30H4z" fill="#C98A4B" {...thin} /><path d="M26 40V20l14-12 14 12v20z" fill="#fff" {...thin} /><path d="M34 64V46m-5 6 5-6 5 6M48 64V46m-5 6 5-6 5 6" fill="none" stroke="#D9480F" strokeWidth="3.500" /></>) },
  { id: 'bio', from: '바이오 에너지', to: '식물이나 음식물 쓰레기로 연료를 만들어요', why: '생물에서 얻은 것으로 연료를 만들어요.', art: art(<><path d="M16 70V34h30v36z" fill="#57A65A" {...thin} /><path d="M22 34V24h18v10M46 44h12q8 0 8-10V22" fill="none" {...ink} /><path d="M31 44q-10 10 0 18 10-8 0-18z" fill="#FFE27A" {...thin} /></>) },
];
export const Renew = ({ onDone }: LabProps) => <Matcher pairs={RENEW} left="재생에너지" right="이용하는 방법" onDone={onDone} />;

// ── 햇빛과 바람. 칸 수는 정한 값이에요 ──
const SKY = [{ id: '맑고 바람이 약한 낮', s: 5, w: 1 }, { id: '흐리고 바람이 센 낮', s: 1, w: 5 }, { id: '바람이 부는 밤', s: 0, w: 4 }];
export function Sunwind({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const k = SKY.findIndex((x) => x.id === id);
  const d = SKY[k];
  const bars = (n: number, x: number, c: string, t: string) => <>{Array.from({ length: 5 }, (_, i) => <rect key={i} x={x} y={222 - i * 30} width="56" height="24" fill={i < n ? c : '#fff'} {...thin} />)}<text x={x + 28} y="272" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{t}</text><text x={x + 28} y="84" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{n}칸</text></>;
  return (
    <>
      <Stage label={d ? `${d.id}: 햇빛으로 만든 전기 ${d.s}칸, 바람으로 만든 전기 ${d.w}칸` : '날씨를 골라요.'} h={300}>
        <path d="M0 0h400v230H0z" fill={k === 2 ? '#2B3A5C' : k === 1 ? '#C5CEDA' : '#BFE3F7'} /><path d="M0 230h400v70H0z" fill="#8CC9A1" /><path d="M0 230h400M400 0v300" {...ink} />
        {k === 0 && sun(70, 54, 24)}{k === 1 && <path d="M40 78q-24-4-16-24 8-14 26-8 12-22 36-10 24-8 28 14 20 4 12 20-6 12-22 8z" fill="#8894A8" {...ink} />}{k === 2 && <><path d="M80 26a30 30 0 1 0 22 48 26 26 0 1 1-22-48z" fill="#FFE9A8" {...ink} />{[[160, 36], [216, 66], [360, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fff" />)}</>}
        {k > 0 && [90, 124, 158].map((y) => <path key={y} d={`M${150 + (y % 4) * 10} ${y}h70q14 0 14-10t-12-8`} fill="none" stroke={k === 2 ? '#DCE8F8' : '#5A6478'} strokeWidth="4" strokeLinecap="round" />)}
        {panel(50, 176, 1.5)}{mill(300, 116, 1.8, k > 0 ? 34 : 0)}
        {d && <>{bars(d.s, 440, '#F2B62F', '햇빛')}{bars(d.w, 544, '#6FB4E3', '바람')}<text x="520" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>만든 전기</text></>}
      </Stage>
      <div className="controls"><Pick label="날씨와 때" options={SKY.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{d ? (k === 0 ? '햇빛이 강해서 태양 전지판이 전기를 많이 만들어요.' : k === 1 ? '구름이 햇빛을 가렸지만 바람이 세서 풍력 발전기가 잘 돌아요.' : '밤에는 햇빛이 없어서 태양 전지판이 전기를 만들지 못해요.') : '세 가지 때를 모두 보고 만든 전기의 양을 견줘요.'}</Say>
      {seen.length > 0 && <Log title="기록표: 만든 전기" head={['때', '햇빛', '바람']} rows={SKY.filter((x) => seen.includes(x.id)).map((x) => [x.id, `${x.s}칸`, `${x.w}칸`])} />}
      {seen.length === 3 && <Ask title="햇빛으로 전기를 만들 때 불편한 점은 무엇인가요?" options={['연료를 계속 사야 해요', '연기가 많이 나요', '밤이나 흐린 날에는 적게 만들어요']} answer="밤이나 흐린 날에는 적게 만들어요" hint="기록표에서 햇빛 칸이 가장 적은 때를 찾아요." yes="맞아요. 재생에너지는 날씨와 장소에 따라 얻는 양이 달라져요." onRight={() => setFirst(true)} />}
      {first && <Ask title="전기를 고르게 얻으려면 어떻게 하면 좋을까요?" options={['태양 전지판만 늘려요', '햇빛과 바람을 함께 이용해요', '밤에는 전기를 만들지 않아요']} answer="햇빛과 바람을 함께 이용해요" hint="햇빛이 적은 때 바람은 어땠나요?" yes="맞아요. 여러 에너지를 함께 쓰고 남은 전기는 모아 두면 더 고르게 쓸 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 에너지를 아끼는 집. 칸 수는 정한 값이에요 ──
const HOUSE = [
  { id: 'win', name: '창문', off: '한 겹 유리', on: '이중창', cut: 3 },
  { id: 'wall', name: '벽', off: '그대로', on: '단열재 넣기', cut: 3 },
  { id: 'lamp', name: '전등', off: '옛 전등', on: 'LED 전등', cut: 2 },
  { id: 'roof', name: '지붕', off: '그대로', on: '태양 전지판', cut: 2 },
] as const;
export function Ecohome({ onDone }: LabProps) {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const n = 12 - HOUSE.reduce((a, h) => a + (on[h.id] ? h.cut : 0), 0);
  const last = HOUSE.find((h) => h.id === seen[seen.length - 1]);
  return (
    <>
      <Stage label={`밖에서 가져온 에너지는 ${n}칸이에요.`} h={310}>
        <path d="M0 280h640v30H0z" fill="#8CC9A1" {...ink} />
        <path d="M80 130h280v150H80z" fill={on.wall ? '#F2B62F' : '#C98A4B'} {...ink} /><path d={on.wall ? 'M100 148h240v132H100z' : 'M86 136h268v144H86z'} fill={on.lamp ? '#FFF8D8' : '#F3E3C2'} {...ink} />
        <path d="M56 132 220 34l164 98z" fill="#C8553D" {...ink} />{on.roof && <g transform="translate(240 56) rotate(31)"><path d="M0 0h110v34H0z" fill="#3F6FC4" {...ink} /><path d="M0 17h110M37 0v34M74 0v34" stroke="#DCE8F8" strokeWidth="2" /></g>}
        <rect x="120" y="176" width="70" height="62" fill="#A9D8F2" {...ink} strokeWidth={on.win ? 7 : 3} />{on.win && <rect x="130" y="186" width="50" height="42" fill="#CFEAF8" {...ink} />}<path d="M155 176v62" {...ink} />
        <path d="M270 200h52v80h-52z" fill="#8A5A33" {...ink} /><path d="M220 148v14" {...ink} /><circle cx="220" cy="172" r="11" fill="#FFE27A" {...ink} />
        {!on.win && <path d="M112 196H60m10-9-11 9 11 9M112 220H60m10-9-11 9 11 9" fill="none" stroke="#D9480F" strokeWidth="5" strokeLinecap="round" />}
        {!on.wall && <path d="M366 190h44m-10-9 11 9-11 9M366 224h44m-10-9 11 9-11 9" fill="none" stroke="#D9480F" strokeWidth="5" strokeLinecap="round" />}
        <text x="530" y="38" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>밖에서 가져온 에너지</text>
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x="485" y={232 - i * 16} width="90" height="12" fill={i < n ? (n > 6 ? '#D9574A' : '#57A65A') : '#fff'} {...thin} />)}
        <text x="530" y="270" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>{n}칸</text>
      </Stage>
      <div className="controls">{HOUSE.map((h) => <Pick key={h.id} label={h.name} options={[h.off, h.on]} value={on[h.id] ? h.on : h.off} onChange={(v) => { setOn({ ...on, [h.id]: v === h.on }); if (v === h.on) setSeen([...seen.filter((x) => x !== h.id), h.id]); }} />)}</div>
      <Say>{!last ? '집에서 열이 새어 나가고 있어요. 네 곳을 바꿔 에너지를 적게 쓰는 집을 만들어요.' : last.id === 'roof' ? '지붕에서 만든 전기를 써서 밖에서 가져오는 에너지가 줄었어요.' : last.id === 'lamp' ? 'LED 전등은 같은 밝기라도 전기를 적게 써요.' : '새어 나가는 열이 줄어 난방을 덜 해도 돼요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['바꾼 곳', '바꾼 것', '줄어든 에너지']} rows={HOUSE.filter((h) => seen.includes(h.id)).map((h) => [h.name, h.on, `${h.cut}칸`])} />}
      {n === 2 && <Ask title="집에서 에너지를 효율적으로 쓰는 방법을 바르게 모은 것은 무엇인가요?" options={['열이 새지 않게 하고 전기를 적게 쓰는 물건을 써요', '창문을 열어 두고 난방을 해요', '전등을 하루 종일 켜 둬요']} answer="열이 새지 않게 하고 전기를 적게 쓰는 물건을 써요" hint="이중창과 단열재, LED 전등이 한 일을 떠올려요." yes="맞아요. 같은 일을 하면서 에너지를 덜 쓰는 것을 효율적으로 쓴다고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 자원을 아끼는 방법 ──
const SAVE: Item[] = [
  { id: 'a', name: '양치할 때 컵 쓰기', bin: 'water', why: '물을 틀어 놓지 않고 컵에 받아 쓰면 물을 아껴요.', art: art(<><path d="M20 24h34l-4 44H24z" fill="#A9D8F2" {...thin} /><path d="M46 40 62 6" stroke={INK} strokeWidth="9" strokeLinecap="round" /><path d="M46 40 62 6" stroke="#FBBC05" strokeWidth="5" strokeLinecap="round" /></>) },
  { id: 'b', name: '빗물 모아 화단에 주기', bin: 'water', why: '빗물을 쓰면 수돗물을 아낄 수 있어요.', art: art(<><path d="M14 34h52l-6 36H20z" fill="#6FB4E3" {...thin} /><path d="M26 6l-4 14M42 6l-4 14M58 6l-4 14" stroke="#1668A8" strokeWidth="4" strokeLinecap="round" /></>) },
  { id: 'c', name: '종이 양쪽 면 쓰기', bin: 'wood', why: '종이를 덜 쓰면 베는 나무가 줄어요.', art: art(<><path d="M12 8h38v56H12z" fill="#fff" {...thin} /><path d="M50 8q22 10 18 30-4 20-18 26z" fill="#DCE8F8" {...thin} /><path d="M20 22h22M20 34h22M20 46h22" {...thin} /></>) },
  { id: 'd', name: '우유갑 모아 휴지 만들기', bin: 'wood', why: '우유갑은 좋은 종이라서 휴지로 다시 만들 수 있어요.', art: art(<><path d="M20 28 28 12h24l8 16v40H20z" fill="#fff" {...thin} /><path d="M20 28h40M20 44h40" {...thin} /><path d="M20 44h40v14H20z" fill="#4285F4" {...thin} /></>) },
  { id: 'e', name: '캔 따로 모으기', bin: 'metal', why: '모은 캔을 녹여 다시 쓰면 땅에서 캐는 광물을 아껴요.', art: art(<>{[14, 34, 54].map((x) => <g key={x}><rect x={x - 6} y="30" width="18" height="38" rx="3" fill="#C5CEDA" {...thin} /><path d={`M${x - 6} 40h18v14h-18z`} fill="#EA4335" {...thin} /></g>)}</>) },
  { id: 'f', name: '휴대 전화 오래 쓰기', bin: 'metal', why: '휴대 전화에는 구리와 금 같은 광물이 들어 있어요.', art: art(<><rect x="22" y="4" width="36" height="66" rx="7" fill={INK} /><path d="M27 13h26v44H27z" fill="#A9D8F2" /></>) },
];
export const Savesort = ({ onDone }: LabProps) => <Sorter items={SAVE} bins={[{ id: 'water', name: '물 자원' }, { id: 'wood', name: '산림 자원' }, { id: 'metal', name: '광물 자원' }]} check="다 나눴어요" onDone={onDone} />;

// ── 캔이 다시 캔이 되기까지 ──
const CAN = [
  { name: '캔을 헹구고 따로 모으기', hint: '먼저 다른 쓰레기와 섞이지 않게 모아야 해요.', art: tiny(<><path d="M10 26h60l-6 44H16z" fill="#34A853" {...thin} /><rect x="24" y="8" width="14" height="24" rx="2" fill="#C5CEDA" {...thin} /><rect x="44" y="4" width="14" height="26" rx="2" fill="#EA4335" {...thin} /></>) },
  { name: '눌러서 덩어리로 만들기', hint: '모은 다음에는 옮기기 쉽게 꾹 눌러요.', art: tiny(<><rect x="14" y="30" width="52" height="38" fill="#C5CEDA" {...thin} /><path d="M20 40l12 6 10-8 14 10M20 56l14-4 10 8 14-6" fill="none" {...thin} /><path d="M40 4v18m-8-7 8 8 8-8" fill="none" stroke="#C8322B" strokeWidth="4" strokeLinecap="round" /></>) },
  { name: '뜨겁게 녹이기', hint: '덩어리로 만든 다음 아주 뜨거운 곳에서 녹여요.', art: tiny(<><path d="M12 26h56l-8 28H20z" fill="#8894A8" {...thin} /><ellipse cx="40" cy="26" rx="28" ry="7" fill="#FF9F2E" {...thin} /><path d="M28 74q-8-8 4-16M46 74q-8-8 4-16" fill="none" stroke="#D9480F" strokeWidth="5" strokeLinecap="round" /></>) },
  { name: '얇은 판으로 펴기', hint: '녹인 다음 식히면서 얇게 펴요.', art: tiny(<><circle cx="24" cy="38" r="20" fill="#C5CEDA" {...thin} /><circle cx="24" cy="38" r="7" fill="#fff" {...thin} /><path d="M24 58h52" stroke={INK} strokeWidth="6" /></>) },
  { name: '새 캔 만들기', hint: '새 캔은 가장 마지막에 만들어져요.', art: tiny(<><rect x="24" y="10" width="32" height="56" rx="6" fill="#C5CEDA" {...thin} /><path d="M24 26h32v24H24z" fill="#4285F4" {...thin} /><path d="M66 10l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FBBC05" {...thin} /></>) },
];
export const Canloop = ({ onDone }: LabProps) => <Sequencer steps={CAN} ask="다 마신 캔을 어떻게 할까요?" onDone={onDone} />;
