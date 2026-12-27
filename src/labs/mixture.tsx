import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sorter, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps, Spot } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WATER = '#A9D8F2';
const OIL = '#F4C63D';
const SAND = '#C9A063';

// ── 혼합물 찾기 ──
const bowl = (x: ReactNode) => art(<><path d="M8 34h64q-2 32-32 32T8 34z" fill="#fff" {...thin} />{x}</>);
const jar = (x: ReactNode) => art(<><path d="M20 12h40v54H20z" fill="#fff" />{x}<path d="M18 10h44v56H18z" fill="none" {...thin} /></>);
const dots = (c: string, list: number[][], r = 3) => list.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth="1" />);
const WHAT: Item[] = [
  { id: 'grain', name: '잡곡', bin: 'mix', why: '쌀, 콩, 팥 같은 여러 곡식이 섞여 있어요.', art: bowl(<>{dots('#fff', [[20, 30], [34, 26], [48, 30], [60, 28]], 5)}{dots('#6B8F3A', [[27, 26], [54, 24]], 6)}{dots('#9C3B34', [[41, 32], [64, 33], [14, 33]], 5)}</>) },
  { id: 'bingsu', name: '팥빙수', bin: 'mix', why: '얼음, 팥, 떡이 저마다의 맛을 지닌 채 섞여 있어요.', art: bowl(<><path d="M14 34Q40-10 66 34z" fill="#EAF6FC" {...thin} /><path d="M28 22q12-14 24 0-12 8-24 0z" fill="#8B3A34" {...thin} /></>) },
  { id: 'salty', name: '소금물', bin: 'mix', why: '물과 소금이 섞여 있어요. 짠맛도 그대로 있어요.', art: jar(<><path d="M19 28h42v37H19z" fill={WATER} /><path d="M26 6h28l-3 12H29z" fill="#fff" {...thin} /></>) },
  { id: 'mud', name: '흙탕물', bin: 'mix', why: '물과 흙이 섞여 있어요. 가만히 두면 흙이 가라앉아요.', art: jar(<><path d="M19 28h42v37H19z" fill="#C2A27A" />{dots('#7A5A36', [[28, 60], [38, 62], [50, 59], [44, 50], [30, 44]])}</>) },
  { id: 'salt', name: '소금', bin: 'one', why: '소금 한 가지로 되어 있어요.', art: bowl(<path d="M16 34Q40-2 64 34z" fill="#F7F9FC" {...thin} />) },
  { id: 'sugar', name: '설탕', bin: 'one', why: '설탕 한 가지로 되어 있어요.', art: jar(<><path d="M19 30h42v35H19z" fill="#F6EEDC" />{dots('#fff', [[28, 40], [40, 46], [50, 38], [34, 56], [50, 56]], 2.5)}</>) },
  { id: 'gold', name: '순금 반지', bin: 'one', why: '금 한 가지로 만들었어요.', art: art(<><circle cx="40" cy="44" r="22" fill="none" stroke={INK} strokeWidth="11" /><circle cx="40" cy="44" r="22" fill="none" stroke="#F2C230" strokeWidth="7" /></>) },
];
export const Mixwhat = ({ onDone }: LabProps) => <Sorter items={WHAT} bins={[{ id: 'mix', name: '혼합물이에요' }, { id: 'one', name: '한 가지 물질이에요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 체로 나누기 ──
const GRAINS = [
  { id: 'bean', name: '콩', mm: 8, r: 11, color: '#E8D08A', n: 9 },
  { id: 'redbean', name: '팥', mm: 5, r: 7.5, color: '#A1433B', n: 13 },
  { id: 'millet', name: '좁쌀', mm: 2, r: 3.4, color: '#F2D64B', n: 26 },
];
const HOLES = [1, 3, 6, 10];
const heap = (g: (typeof GRAINS)[number], floor: number, k: number) => Array.from({ length: g.n }, (_, i) => {
  const x = 200 + (((i * 61.8 + k * 41) % 100) / 100) * 240;
  return <circle key={g.id + i} cx={x} cy={floor - g.r} r={g.r} fill={g.color} stroke={INK} strokeWidth="1.5" />;
});
export function Sieve({ onDone }: LabProps) {
  const [hole, setHole] = useState(1);
  const [after, setAfter] = useState(false);
  const [seen, setSeen] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const stay = (h: number) => GRAINS.filter((g) => g.mm > h);
  const fall = (h: number) => GRAINS.filter((g) => g.mm <= h);
  const names = (l: typeof GRAINS) => l.map((g) => g.name).join(', ') || '없어요';
  const run = () => { setAfter(true); if (!seen.includes(hole)) setSeen([...seen, hole]); };
  return (
    <>
      <Stage label={after ? `눈의 크기가 ${hole} mm인 체로 쳤어요. 체 위에 남은 것: ${names(stay(hole))}. 빠져나간 것: ${names(fall(hole))}.` : '콩, 팥, 좁쌀이 섞여 체 위에 있어요.'} h={310}>
        <path d="M180 70v76h280V70" fill="#F4F6F9" {...ink} /><path d="M180 146h280" stroke={INK} strokeWidth="6" strokeDasharray={`${14 - hole} ${3 + hole * 1.6}`} />
        <path d="M150 226h340l-20 62H170z" fill="#fff" {...ink} />
        {GRAINS.map((g, k) => <g key={g.id}>{heap(g, after && g.mm <= hole ? 284 : 143, k)}</g>)}
        <text x="478" y="118" fontSize="18" fontWeight="700" fill={INK}>눈 {hole} mm</text>
      </Stage>
      <div className="controls">
        <Pick label="체의 눈 크기" options={HOLES} value={hole} name={(h) => `${h} mm`} onChange={(h) => { setHole(h); setAfter(false); }} />
        <button type="button" className="main-button" disabled={after} onClick={run}>체로 치기</button>
      </div>
      <Say>{after ? stay(hole).length && fall(hole).length ? '알갱이가 눈보다 크면 체 위에 남고, 작으면 빠져나가요.' : fall(hole).length ? '눈이 너무 커서 모두 빠져나갔어요.' : '눈이 너무 작아서 하나도 빠져나가지 못했어요.' : '알갱이 크기는 콩 8 mm, 팥 5 mm, 좁쌀 2 mm예요. 어느 체를 쓸까요?'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['눈의 크기', '체 위에 남은 것', '빠져나간 것']} rows={HOLES.filter((h) => seen.includes(h)).map((h) => [`${h} mm`, names(stay(h)), names(fall(h))])} />}
      {seen.length === 4 && <Ask title="한 번만 체로 쳐서 콩만 체 위에 남기려면 어느 체를 써야 하나요?" options={['1 mm', '3 mm', '6 mm', '10 mm']} answer="6 mm" hint="기록표에서 체 위에 콩만 남은 줄을 찾아요." yes="맞아요. 눈의 크기가 콩보다 작고 팥보다 커야 해요. 남은 팥과 좁쌀은 3 mm 체로 다시 나눌 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 물과 기름 나누기 ──
const DEEP = [{ id: 'top', name: '위쪽 층', y: 116 }, { id: 'low', name: '아래쪽 층', y: 216 }];
export function Oil({ onDone }: LabProps) {
  const [stage, setStage] = useState<'new' | 'mixed' | 'still'>('new');
  const [deep, setDeep] = useState('top');
  const [oil, setOil] = useState(5);
  const [water, setWater] = useState(0); // 잘못 옮긴 물
  const [say, setSay] = useState('물과 식용유를 한 컵에 넣고 저어 봐요.');
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const surface = 96 + (5 - oil) * 13 + water * 6;
  const border = surface + oil * 13;
  const suck = () => {
    if (deep === 'low') { setWater(1); return setSay('물이 빨려 왔어요. 스포이트로 옮긴 물은 다시 컵에 넣었어요. 식용유가 있는 층을 찾아봐요.'); }
    setWater(0);
    setOil(oil - 1);
    setSay(oil === 1 ? '식용유를 모두 옮겼어요. 컵에는 물만 남았어요.' : '위에 뜬 식용유를 옮겼어요. 계속 옮겨요.');
  };
  const tip = DEEP.find((d) => d.id === deep)!.y;
  return (
    <>
      <Stage label={stage === 'mixed' ? '저은 뒤에 식용유가 방울로 흩어져 있어요.' : `왼쪽 컵에 물이 있고 그 위에 식용유가 ${oil}만큼 떠 있어요. 오른쪽 컵에 옮긴 식용유가 ${5 - oil}만큼 있어요.`} h={300}>
        <path d={`M140 ${border}h160v${264 - border}H140z`} fill={WATER} />
        {stage === 'mixed' ? <><rect x="140" y={surface} width="160" height={264 - surface} fill={WATER} />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={152 + ((i * 53) % 138)} cy={surface + 10 + ((i * 71) % 150)} r={4 + (i % 4) * 2} fill={OIL} stroke="#B98900" strokeWidth="1.5" />)}</>
          : oil > 0 && <rect x="140" y={surface} width="160" height={border - surface} fill={OIL} />}
        <path d="M138 62v204h164V62" fill="none" {...ink} />
        {stage === 'still' && oil > 0 && <g className="slide" style={{ transform: `translate(220px, ${tip}px)` }}><path d="M-5 0v-70h10V0l-5 12z" fill="#fff" {...thin} /><rect x="-10" y="-104" width="20" height="36" rx="9" fill="#E0685C" {...thin} /></g>}
        <rect x="380" y={262 - (5 - oil) * 15} width="120" height={(5 - oil) * 15} fill={OIL} /><path d="M378 130v134h124V130" fill="none" {...ink} />
        <text x="220" y="292" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>물과 식용유</text><text x="440" y="292" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>옮긴 식용유</text>
      </Stage>
      <div className="controls">
        {stage === 'new' && <button type="button" className="main-button" onClick={() => { setStage('mixed'); setSay('식용유가 방울로 흩어졌어요. 가만히 두면 어떻게 될까요?'); }}>유리 막대로 젓기</button>}
        {stage === 'mixed' && <button type="button" className="main-button" onClick={() => { setStage('still'); setSay('두 층으로 나뉘었어요. 스포이트를 어느 층에 넣어야 할까요?'); }}>가만히 기다리기</button>}
        {stage === 'still' && oil > 0 && <><Pick label="스포이트 끝을 둘 곳" options={DEEP.map((d) => d.id)} value={deep} name={(i) => DEEP.find((d) => d.id === i)!.name} onChange={setDeep} /><button type="button" className="main-button" onClick={suck}>빨아들여 옮기기</button></>}
      </div>
      <Say>{say}</Say>
      {oil === 0 && <Ask title="물과 식용유를 스포이트로 나눌 수 있는 까닭은 무엇인가요?" options={['색깔이 같아서', '골고루 섞이지 않고 층이 나뉘어서', '식용유가 물에 녹아서']} answer="골고루 섞이지 않고 층이 나뉘어서" hint="저은 다음 가만히 두었을 때의 모습을 떠올려요." yes="맞아요. 식용유는 물과 골고루 섞이지 않고 물 위에 떠서 층이 나뉘어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 소금과 모래 나누기 ──
const ACTS = ['체로 치기', '물에 녹이기', '거름종이로 거르기', '물을 증발시키기'];
const NEED = ['물에 녹이기', '거름종이로 거르기', '물을 증발시키기'];
const TELL = ['소금은 물에 녹고 모래는 녹지 않았어요.', '모래는 거름종이 위에 남고, 소금물은 빠져나갔어요.', '물이 증발해서 하얀 소금만 남았어요.'];
const MISS: Record<string, string> = {
  '체로 치기0': '이 소금과 모래는 알갱이 크기가 비슷해서 체로 나누기 어려워요. 두 물질의 다른 점을 생각해 봐요.',
  '거름종이로 거르기0': '마른 가루 그대로는 둘 다 거름종이 위에 남아요. 소금만 달라지게 할 방법이 있을까요?',
  '물을 증발시키기0': '아직 증발시킬 물이 없어요.',
  '체로 치기1': '젖은 모래와 소금물은 거름종이를 쓰면 더 깨끗하게 나눌 수 있어요.',
  '물에 녹이기1': '소금은 이미 다 녹았어요. 이제 녹지 않은 모래를 골라내요.',
  '물을 증발시키기1': '지금 증발시키면 소금과 모래가 다시 섞인 채로 남아요.',
  '체로 치기2': '소금은 물에 녹아 있어서 체로 걸러지지 않아요.',
  '물에 녹이기2': '소금은 이미 물에 녹아 있어요. 물을 없애야 소금을 얻을 수 있어요.',
  '거름종이로 거르기2': '물에 녹은 소금은 거름종이를 빠져나가요. 다른 방법이 필요해요.',
};
const speck = (c: string, n: number, x: number, y: number, w: number, h: number, r = 2.6) => Array.from({ length: n }, (_, i) => <circle key={c + i} cx={x + ((i * 61.8) % 100) * (w / 100)} cy={y + ((i * 75.5) % 100) * (h / 100)} r={r} fill={c} stroke="#6B5838" strokeWidth=".7" />);
export function Saltsand({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [say, setSay] = useState('소금과 모래가 섞여 있어요. 어떻게 나눌까요?');
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const act = (a: string) => {
    if (a !== NEED[n]) return setSay(MISS[a + n]);
    setSay(TELL[n]);
    setN(n + 1);
  };
  return (
    <>
      <Stage label={n ? TELL[n - 1] : '접시에 하얀 소금과 모래가 섞여 있어요.'} h={300}>
        {n === 0 && <><ellipse cx="320" cy="210" rx="170" ry="38" fill="#fff" {...ink} /><path d="M200 208Q320 70 440 208z" fill="#DDC79E" />{speck('#fff', 46, 232, 158, 176, 46, 3.4)}{speck(SAND, 46, 226, 152, 186, 52, 3.4)}</>}
        {n === 1 && <><path d="M232 104h176v158H232z" fill={WATER} />{speck(SAND, 60, 240, 238, 160, 20, 3.4)}<path d="M230 50v214h180V50" fill="none" {...ink} /><path d="M352 20 300 236" stroke="#8894A8" strokeWidth="8" strokeLinecap="round" /></>}
        {n === 2 && <><path d="M236 40h168l-70 82v44h-28v-44z" fill="#EEF2F7" {...ink} /><path d="M250 46h140l-70 74z" fill="#fff" stroke="#8894A8" strokeWidth="2.5" />{speck(SAND, 44, 290, 76, 60, 22, 3.2)}<path d="M320 168v20" stroke="#4FA3E0" strokeWidth="5" strokeDasharray="5 6" /><path d="M242 226h156v46H242z" fill={WATER} /><path d="M240 188v86h160v-86" fill="none" {...ink} /><text x="420" y="88" fontSize="19" fontWeight="700" fill={INK}>모래</text><text x="420" y="254" fontSize="19" fontWeight="700" fill={INK}>소금물</text></>}
        {n === 3 && <><path d="M196 190h248q-20 62-124 62T196 190z" fill="#fff" {...ink} /><path d="M236 214Q320 150 404 214q-40 24-84 24t-84-24z" fill="#F3F6FA" stroke="#8894A8" strokeWidth="2.5" />{[270, 320, 370].map((x) => <path key={x} d={`M${x} 150q-12-16 0-32t0-32`} fill="none" stroke="#9FB6C9" strokeWidth="5" strokeLinecap="round" />)}<text x="460" y="226" fontSize="19" fontWeight="700" fill={INK}>소금</text></>}
      </Stage>
      {n < 3 && <div className="controls"><Pick label={`${n + 1}번째로 할 일`} options={ACTS} value={undefined} onChange={act} /></div>}
      <Say>{say}</Say>
      {n > 0 && <Log title="기록표" head={['차례', '한 일', '결과']} rows={NEED.slice(0, n).map((x, i) => [`${i + 1}`, x, TELL[i]])} />}
      {n === 3 && <Ask title="소금과 모래를 나눌 때 이용한 다른 점은 무엇인가요?" options={['물에 녹는 정도', '알갱이의 색깔', '자석에 붙는 정도']} answer="물에 녹는 정도" hint="첫 번째로 한 일에서 소금과 모래가 어떻게 달랐나요?" yes="맞아요. 소금은 물에 녹고 모래는 녹지 않는 점을 이용했어요. 물을 증발시키면 녹았던 소금을 다시 얻을 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 거름 장치 살펴보기 ──
const FILTER: Spot[] = [
  { name: '거름종이', text: '접어서 깔때기 안쪽에 대고 물을 묻혀 꼭 붙여요. 거름종이가 깔때기보다 위로 올라오지 않게 해요.', x: 110, y: 66, tx: 262, ty: 84 },
  { name: '유리 막대', text: '거를 액체는 유리 막대를 타고 천천히 흘러내리게 부어요. 막대 끝은 거름종이의 세 겹인 쪽에 살짝 대요.', x: 530, y: 50, tx: 384, ty: 44 },
  { name: '액체의 높이', text: '액체가 거름종이보다 높아지면 옆으로 새요. 거름종이보다 낮게 부어요.', x: 530, y: 126, tx: 344, ty: 104 },
  { name: '깔때기 끝', text: '깔때기의 긴 쪽 끝을 비커 안쪽 벽에 대요. 그러면 액체가 튀지 않고 흘러내려요.', x: 110, y: 214, tx: 294, ty: 208 },
];
export function Funnel({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter
        label="깔때기에 거름종이를 끼우고 비커 위에 올린 거름 장치예요." h={330} spots={FILTER} seen={seen}
        onSee={(n) => !seen.includes(n) && setSeen([...seen, n])}
        art={<>
          <path d="M288 236h156v70H288z" fill={WATER} /><path d="M286 176v132h160V176" fill="none" {...ink} />
          <path d="M222 58h196l-90 92v56l-32 12v-68z" fill="#EEF2F7" {...ink} /><path d="M240 68h160l-80 80z" fill="#fff" stroke="#8894A8" strokeWidth="3" />
          <path d="M268 96h104l-52 52z" fill="#C9D9DF" />{speck(SAND, 30, 298, 118, 44, 14, 3)}
          <path d="M414 8 350 88" stroke="#7B8AA0" strokeWidth="8" strokeLinecap="round" /><path d="M294 218v18" stroke="#4FA3E0" strokeWidth="5" />
        </>}
      />
      {seen.length === 4 && <Ask title="흙탕물을 거르면 거름종이 위에 남는 것은 무엇인가요?" options={['물', '물에 녹지 않은 흙', '아무것도 남지 않아요']} answer="물에 녹지 않은 흙" hint="거름종이의 아주 작은 구멍으로 물은 빠져나가요." yes="맞아요. 물에 녹지 않은 물질은 거름종이 위에 남고, 물과 물에 녹은 물질은 빠져나가요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 분리를 이용한 장치 ──
const USES = [
  { id: 'straw', from: '휴대용 정수기', to: '흐린 물에서 흙과 찌꺼기를 걸러 내요', why: '깨끗한 물을 얻기 어려운 곳에서 물을 걸러 쓸 수 있게 도와줘요.', art: art(<><rect x="30" y="8" width="20" height="54" rx="6" fill="#4285F4" {...thin} /><path d="M30 24h20M30 38h20" {...thin} /><path d="M6 62h68v10H6z" fill="#C2A27A" /></>) },
  { id: 'salt', from: '염전', to: '바닷물을 햇볕과 바람에 증발시켜 소금을 얻어요', why: '물은 증발하고 소금은 남는 것을 이용해요.', art: art(<><path d="M4 40h72v28H4z" fill={WATER} {...thin} /><path d="M26 40v28M50 40v28" {...thin} /><path d="M30 52l8-12 8 12z" fill="#fff" {...thin} /><circle cx="62" cy="16" r="9" fill="#FFC42E" {...thin} /></>) },
  { id: 'spill', from: '기름막이 울타리', to: '바다 위에 뜬 기름이 퍼지지 않게 모아요', why: '기름이 물과 섞이지 않고 위에 뜨는 것을 이용해요. 모은 기름은 걷어 내요.', art: art(<><path d="M2 38h76v34H2z" fill={WATER} /><ellipse cx="40" cy="44" rx="22" ry="8" fill="#3A3226" /><path d="M12 44q28 34 56 0" fill="none" stroke="#EA4335" strokeWidth="6" strokeDasharray="9 3" /></>) },
  { id: 'magnet', from: '자석 선별기', to: '재활용품에서 철로 만든 캔을 골라내요', why: '철이 자석에 붙는 것을 이용해요. 모은 캔은 다시 쓸 수 있어요.', art: art(<><path d="M16 10h48v14H16z" fill="#EA4335" {...thin} /><rect x="26" y="28" width="14" height="20" fill="#C9D1DB" {...thin} /><rect x="46" y="28" width="14" height="20" fill="#C9D1DB" {...thin} /><path d="M6 66h68" stroke={INK} strokeWidth="6" /></>) },
  { id: 'air', from: '공기 청정기', to: '공기 속의 먼지를 걸러 내요', why: '촘촘한 거르개에 먼지가 남고 공기는 지나가요.', art: art(<><rect x="20" y="8" width="40" height="60" rx="5" fill="#fff" {...thin} /><path d="M28 34h24M28 42h24M28 50h24M28 58h24" {...thin} /><circle cx="40" cy="20" r="5" fill="#34A853" {...thin} /></>) },
];
export const Cleanup = ({ onDone }: LabProps) => <Matcher pairs={USES} left="장치" right="하는 일" onDone={onDone} />;
