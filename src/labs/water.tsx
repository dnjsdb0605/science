import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Designer, INK, Log, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const WATER = '#7FC4EE';
const ICE = '#E3F3FC';
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;

// ── 얼음, 물, 수증기 ──
const up = (x: number, y: number) => <path key={x} d={`M${x} ${y}q-6-6 0-12t0-12M${x - 5} ${y - 19}l5-6 5 6`} fill="none" stroke="#1668A8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />;
const ITEMS: Item[] = [
  { id: 'icicle', name: '처마 끝 고드름', bin: 'ice', why: '물이 얼어서 단단해진 얼음이에요.', art: art(<><path d="M4 8h72v12H4z" fill="#A8634A" {...thin} /><path d="M12 20h14l-6 38zM32 20h16l-7 50zM54 20h13l-6 32z" fill={ICE} {...thin} /></>) },
  { id: 'dry', name: '젖은 빨래에서 날아간 물', bin: 'gas', why: '빨래의 물이 눈에 보이지 않는 수증기로 변해 공기 중으로 갔어요.', art: art(<><path d="M4 30h72" fill="none" {...thin} /><path d="M24 30l-14 8 6 10 6-3v25h36V45l6 3 6-10-14-8q-16 8-32 0z" fill="#F2B8C6" {...thin} />{up(28, 28)}{up(52, 28)}</>) },
  { id: 'stream', name: '흐르는 냇물', bin: 'water', why: '흐르는 액체 상태의 물이에요.', art: art(<><path d="M2 14h76v56H2z" fill="#8CBF72" {...thin} /><path d="M30 14q24 14 6 28t4 28h30q-20-14-4-28t-8-28z" fill={WATER} {...thin} /></>) },
  { id: 'steam', name: '주전자 위 하얀 김', bin: 'water', why: '하얗게 보이는 김은 수증기가 식어서 생긴 작은 물방울이에요. 수증기는 눈에 보이지 않아요.', art: art(<><path d="M22 40h34q8 16 4 30H18q-4-14 4-30z" fill="#D9574A" {...thin} /><path d="M20 46 6 38l-2 5 14 14M28 40q10-16 22 0" fill="none" {...thin} /><g fill="#fff" stroke="#8FA3B5" strokeWidth="2"><circle cx="10" cy="24" r="7" /><circle cx="20" cy="14" r="9" /><circle cx="34" cy="10" r="7" /></g></>) },
  { id: 'cube', name: '얼음틀의 얼음', bin: 'ice', why: '물이 얼어서 일정한 모양이 있는 얼음이 됐어요.', art: art(<><path d="M10 34 40 22l30 12-30 14z" fill="#fff" {...thin} /><path d="M10 34v22l30 14V48zM70 34v22L40 70V48z" fill={ICE} {...thin} /></>) },
  { id: 'tank', name: '어항에서 줄어든 물', bin: 'gas', why: '어항의 물이 수증기로 변해 공기 중으로 날아가서 줄었어요.', art: art(<><path d="M10 26h60v44H10z" fill="#fff" {...thin} /><path d="M11 46h58v23H11z" fill={WATER} /><path d="M10 36h60" stroke="#C8322B" strokeWidth="2" strokeDasharray="5 5" />{up(28, 32)}{up(52, 32)}</>) },
];
export const States = ({ onDone }: LabProps) => (
  <Sorter items={ITEMS} onDone={onDone} check="확인하기" bins={[{ id: 'ice', name: '얼음 (고체)' }, { id: 'water', name: '물 (액체)' }, { id: 'gas', name: '수증기 (기체)' }]} />
);

// ── 얼 때와 녹을 때 ──
const TUBE = [
  { name: '처음의 물', go: '물 얼리기', h: 50, ice: false },
  { name: '언 얼음', go: '얼음 녹이기', h: 54, ice: true },
  { name: '녹은 물', go: '', h: 50, ice: false },
];
export function Freeze({ onDone }: LabProps) {
  const [at, setAt] = useState(0);
  const [got, setGot] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const t = TUBE[at];
  const measured = got > at;
  const y = (mm: number) => 270 - mm * 3.6;
  return (
    <>
      <Stage label={`시험관 속은 ${t.name}이에요. ${measured ? `무게 20 g, 높이 ${t.h} mm예요.` : ''}`} h={310}>
        {Array.from({ length: 7 }, (_, i) => <g key={i}><path d={`M112 ${y(i * 10)}h16`} {...ink} /><text x="104" y={y(i * 10) + 6} textAnchor="end" fontSize="17" fill={INK}>{i * 10}</text></g>)}
        <text x="60" y="30" fontSize="17" fontWeight="700" fill={INK}>mm</text>
        <path d="M128 40v230" {...ink} />
        <path d={`M156 ${y(t.h)}h56v${t.h * 3.6 - 24}q-2 24-28 24t-28-24z`} fill={t.ice ? ICE : WATER} />
        {t.ice && <path d="M168 120l12 18M194 150l-10 22M170 200l16 14M198 226l-10 14" stroke="#9CCBE6" strokeWidth="4" strokeLinecap="round" />}
        <path d="M150 36h68M156 36v210q2 24 28 24t28-24V36" fill="none" {...ink} />
        <path d={`M128 ${y(50)}h120`} stroke="#C8322B" strokeWidth="3" strokeDasharray="8 7" /><text x="254" y={y(50) + 6} fontSize="17" fontWeight="700" fill="#C8322B">처음 높이</text>
        <text x="400" y="80" fontSize="22" fontWeight="700" fill={INK}>{t.name}</text>
        <path d="M400 226h200v44H400z" fill="#C5CEDA" {...ink} /><path d="M420 214h160v12H420z" fill="#fff" {...ink} /><path d="M446 234h108v28H446z" fill="#1B2433" /><text x="500" y="256" textAnchor="middle" fontSize="21" fontWeight="700" fill="#FFE27A">{measured ? '20 g' : '– g'}</text>
        <path d="M486 122v80q2 12 14 12t14-12v-80" fill="#fff" {...ink} /><path d={`M487 ${t.ice ? 144 : 148}h26v54q-2 10-13 10t-13-10z`} fill={t.ice ? ICE : WATER} />
        <text x="400" y="106" fontSize="17" fill={INK}>{measured ? `높이 ${t.h} mm` : '무게와 높이를 재 봐요'}</text>
      </Stage>
      <div className="controls">
        {!measured && <button type="button" className="main-button" onClick={() => setGot(at + 1)}>무게와 높이 재기</button>}
        {measured && at < 2 && <button type="button" className="main-button" onClick={() => setAt(at + 1)}>{t.go}</button>}
      </div>
      <Say>{!measured ? `${t.name}이에요. 무게와 높이를 재요.` : at < 2 ? '표에 적었어요. 다음으로 넘어가요.' : '세 번 모두 쟀어요. 표를 견줘 봐요.'}</Say>
      {got > 0 && <Log title="기록표" head={['상태', '무게', '물기둥의 높이']} rows={TUBE.slice(0, got).map((x) => [x.name, '20 g', `${x.h} mm`])} />}
      {got === 3 && <Ask title="물이 얼 때 달라진 것은 무엇인가요?" options={['무게만 늘어났어요', '부피만 늘어났어요', '무게와 부피가 모두 늘어났어요']} answer="부피만 늘어났어요" hint="표에서 무게와 높이를 하나씩 견줘 봐요." yes="맞아요. 무게는 20 g 그대로이고, 높이가 높아졌으니 부피가 늘어난 거예요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 증발과 끓음 ──
const WAYS = ['그냥 두기', '가열하기'] as const;
const LEVEL = { '그냥 두기': [10, 9, 8, 7], 가열하기: [10, 8, 6, 4] };
const PAST = { '그냥 두기': ['처음', '1일 뒤', '2일 뒤', '3일 뒤'], 가열하기: ['처음', '끓기 시작', '5분 더', '10분 더'] };
export function Dryboil({ onDone }: LabProps) {
  const [way, setWay] = useState<(typeof WAYS)[number]>(WAYS[0]);
  const [n, setN] = useState(0);
  const [ends, setEnds] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const hot = way === '가열하기';
  const boil = hot && n > 0;
  const y = 250 - LEVEL[way][n] * 17;
  const go = () => {
    setN(n + 1);
    if (n === 2 && !ends.includes(way)) setEnds([...ends, way]);
  };
  return (
    <>
      <Stage label={`${way}, ${PAST[way][n]}. 물의 높이는 ${LEVEL[way][n]}칸이에요. ${boil ? '물속에서 기포가 올라와요.' : ''}`} h={310}>
        <path d="M110 250h280v18H110z" fill={hot ? '#5A6478' : '#C9A878'} {...ink} />{hot && <path d="M130 259h240" stroke="#EF5A3B" strokeWidth="6" strokeLinecap="round" />}
        <path d="M110 268v30M390 268v30" {...ink} />
        <path d={`M170 ${y}h160v${250 - y}H170z`} fill={WATER} />
        <path d="M160 50h10v200h160V50h10" fill="none" {...ink} />
        <path d="M170 80h160" stroke="#C8322B" strokeWidth="3" strokeDasharray="8 7" /><text x="350" y="86" fontSize="17" fontWeight="700" fill="#C8322B">처음 높이</text>
        {boil && [[196, 232, 6], [224, 210, 9], [250, 236, 7], [276, 206, 10], [304, 230, 7], [240, 192, 8], [300, 194, 9]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill="#fff" stroke={INK} strokeWidth="2" />)}
        {n > 0 && [200, 250, 300].map((x) => <path key={x} d={`M${x} ${y - 6}q-9-9 0-18t0-18M${x - 7} ${y - 33}l7-9 7 9`} fill="none" stroke="#1668A8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />)}
        <text x="430" y="150" fontSize="24" fontWeight="700" fill={INK}>{PAST[way][n]}</text><text x="430" y="182" fontSize="20" fill={INK}>물의 높이 {LEVEL[way][n]}칸</text>
        {n > 0 && <text x="430" y="212" fontSize="17" fill="#1668A8">↑ 보이지 않는 수증기</text>}
      </Stage>
      <div className="controls">
        <Pick label="물을 두는 방법" options={WAYS} value={way} onChange={(w) => { setWay(w); setN(0); }} />
        <button type="button" className="main-button" disabled={n === 3} onClick={go}>시간 보내기</button>
        <button type="button" className="sub-button" disabled={!n} onClick={() => setN(0)}>처음부터</button>
      </div>
      <Say>{!n ? '시간을 보내며 물의 높이와 물속을 살펴봐요.' : hot ? '물속에서 기포가 올라오고, 물이 빠르게 줄어요.' : '물 표면에서 물이 천천히 줄어요. 물속은 잔잔해요.'}</Say>
      {ends.length > 0 && <Log title="기록표" head={['방법', '물의 높이', '걸린 시간', '물속의 모습']} rows={ends.map((w) => w === '가열하기' ? [w, '10칸 → 4칸', '몇십 분', '기포가 올라와요'] : [w, '10칸 → 7칸', '3일', '잔잔해요'])} />}
      {ends.length === 1 && <p>이제 다른 방법도 끝까지 살펴봐요.</p>}
      {ends.length === 2 && <Ask title="증발과 끓음의 같은 점은 무엇인가요?" options={['물속에서 기포가 올라와요', '물이 수증기로 변해요', '아주 빠르게 일어나요']} answer="물이 수증기로 변해요" hint="두 방법에서 모두 일어난 일을 찾아봐요." yes="맞아요. 두 경우 모두 물이 수증기로 변해 공기 중으로 갔기 때문에 물이 줄었어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 차가운 컵의 바깥면 ──
const CUPS = ['얼음 넣은 주스', '미지근한 주스'] as const;
const DROPS = [[196, 120], [190, 160], [202, 196], [194, 226], [354, 110], [362, 150], [350, 186], [358, 220], [230, 140], [262, 176], [300, 134], [324, 200], [240, 214], [286, 222]];
export function Dew({ onDone }: LabProps) {
  const [cup, setCup] = useState<(typeof CUPS)[number]>(CUPS[0]);
  const [waited, setWaited] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const cold = cup === CUPS[0];
  const wet = cold && waited;
  return (
    <>
      <Stage label={`${cup} 컵이에요. ${waited ? (cold ? '바깥면에 색이 없는 물방울이 맺혔고 무게가 302 g이에요.' : '바깥면은 그대로이고 무게는 300 g이에요.') : '무게는 300 g이에요.'}`} h={320}>
        <path d="M150 262h260v40H150z" fill="#C5CEDA" {...ink} /><path d="M166 250h228v12H166z" fill="#fff" {...ink} /><path d="M220 268h120v28H220z" fill="#1B2433" /><text x="280" y="290" textAnchor="middle" fontSize="21" fontWeight="700" fill="#FFE27A">{wet ? 302 : 300} g</text>
        <path d="M184 90h192l-14 160H198z" fill="#F29B4B" /><path d="M176 40h208l-22 210H198z" fill="none" {...ink} />
        {cold && <g fill={ICE} {...thin}><path d="M210 84l34-8 8 34-34 8zM266 78h36v36h-36zM318 84l34 8-8 34-34-8z" /></g>}
        {wet && DROPS.map(([x, y]) => <path key={x} d={`M${x} ${y - 11}q-9 11 0 17 9-6 0-17z`} fill="#fff" stroke="#1668A8" strokeWidth="2.5" />)}
        <text x="430" y="120" fontSize="20" fontWeight="700" fill={INK}>{waited ? '10분 뒤' : '처음'}</text>
        {wet && <><text x="430" y="150" fontSize="17" fill={INK}>바깥면의 물방울은</text><text x="430" y="174" fontSize="17" fill={INK}>색이 없어요</text></>}
        {waited && !cold && <text x="430" y="150" fontSize="17" fill={INK}>바깥면이 그대로예요</text>}
      </Stage>
      <div className="controls">
        <Pick label="컵 고르기" options={CUPS} value={cup} onChange={(c) => { setCup(c); setWaited(false); }} />
        <button type="button" className="main-button" disabled={waited} onClick={() => { setWaited(true); if (!seen.includes(cup)) setSeen([...seen, cup]); }}>10분 기다리기</button>
      </div>
      <Say>{!waited ? '컵 바깥면을 잘 봐요. 겉은 마른 휴지로 닦아 두었어요.' : cold ? '물방울이 맺혔고, 무게가 2 g 늘었어요.' : '물방울이 맺히지 않았고, 무게도 그대로예요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['컵', '바깥면', '무게']} rows={seen.map((c) => c === CUPS[0] ? [c, '색이 없는 물방울', '300 g → 302 g'] : [c, '그대로예요', '300 g → 300 g'])} />}
      {seen.length === 1 && <p>다른 컵도 살펴보고 견줘 봐요.</p>}
      {seen.length === 2 && <Ask title="컵 바깥면의 물방울은 어디에서 왔을까요?" options={['컵 속의 주스가 새어 나왔어요', '공기 중의 수증기가 물로 변했어요', '얼음이 녹아 넘쳤어요']} answer="공기 중의 수증기가 물로 변했어요" hint="물방울의 색과, 늘어난 무게를 떠올려 봐요." yes="맞아요. 주스가 새었다면 색이 있고 무게도 늘지 않았을 거예요. 컵 밖에서 온 물이라 무게가 늘었어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 물 얻는 장치 ──
export const Catcher = ({ onDone }: LabProps) => (
  <Designer
    onDone={onDone} where={['비가 적은 사막', '바닷가 마을', '안개가 자주 끼는 산', '눈 덮인 산']}
    trait="2. 어떤 상태 변화를 이용할까요?" traits={['공기 중의 수증기를 응결시켜요', '물을 증발시킨 뒤 응결시켜요', '얼음이나 눈을 녹여요']}
    thing="3. 장치 이름" thingHint="예: 바닷물 햇볕 지붕" why="4. 무엇으로 만들고, 물을 어떻게 모을까요?" whyHint="예: 바닷물 그릇 위에 비스듬한 비닐 지붕을 덮어요. 햇볕에 증발한 물이 비닐에 맺혀 아래 컵으로 흘러요."
  />
);
