import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sorter, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps, Spot } from './kit.tsx';
import { josa } from '../utils/josa.ts';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WAX = '#F5EFD8';
const Fire = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M0 0q-20-8-15-28 3-13 15-30 12 17 15 30 5 20-15 28z" fill="#FF9F2E" stroke="#D9480F" strokeWidth="2.5" /><path d="M0-3q-9-5-7-15 2-7 7-13 5 6 7 13 2 10-7 15z" fill="#FFF0A8" /></g>;
/** 바닥 가운데가 0,0인 초 */
const Candle = ({ x, y, h = 90, lit = true }: { x: number; y: number; h?: number; lit?: boolean }) => <g transform={`translate(${x} ${y})`}><rect x="-17" y={-h} width="34" height={h} rx="4" fill={WAX} {...ink} /><path d={`M0 ${-h}v-13`} {...ink} />{lit ? <Fire x={0} y={-h - 8} k={0.85} /> : <path d={`M0 ${-h - 18}q-9-11 0-22t0-20`} fill="none" stroke="#A8B0BD" strokeWidth="4" strokeLinecap="round" />}</g>;

// ── 성질이 달라지는 변화 ──
const cup = (c: string, x?: ReactNode) => <><path d="M18 26h44v43H18z" fill={c} /><path d="M16 10v60h48V10" fill="none" {...thin} />{x}</>;
const CHANGES: Item[] = [
  { id: 'a', name: '식초와 탄산수소 나트륨에서 거품이 나요', bin: 'new', why: '거품은 처음에 없던 기체예요. 새로운 물질이 생겼어요.', art: art(cup('#F4E9C4', [[28, 32], [40, 22], [50, 34], [34, 48], [48, 52], [30, 18]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill="#fff" {...thin} />))) },
  { id: 'b', name: '설탕이 물에 녹아요', bin: 'same', why: '설탕의 단맛이 그대로 있어요. 물을 증발시키면 설탕을 다시 얻어요.', art: art(cup('#CFE9F7', <path d="M30 4h20l-3 12H33z" fill="#fff" {...thin} />)) },
  { id: 'c', name: '석회수가 이산화 탄소를 만나 흐려져요', bin: 'new', why: '물에 잘 녹지 않는 하얀 물질이 새로 생겼어요.', art: art(cup('#E1E5EA', <path d="M40 4v48M34 58h2M44 58h2M40 64h1" {...ink} />)) },
  { id: 'd', name: '모래와 철 가루를 섞어요', bin: 'same', why: '철 가루는 섞은 뒤에도 자석에 붙어요. 성질이 그대로예요.', art: art(<><path d="M8 62Q40 10 72 62z" fill="#DDBB85" {...thin} />{[[30, 50], [40, 38], [50, 52], [42, 54], [34, 42], [54, 44]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill={INK} />)}</>) },
  { id: 'e', name: '종이를 잘게 잘라요', bin: 'same', why: '모양과 크기만 달라졌고 여전히 종이예요.', art: art(<>{[[8, 12, 8], [40, 8, -10], [16, 42, -6], [46, 42, 12]].map(([x, y, r]) => <rect key={`${x}${y}`} x={x} y={y} width="24" height="22" fill="#fff" {...thin} transform={`rotate(${r} ${x + 12} ${y + 11})`} />)}</>) },
  { id: 'f', name: '종이가 타서 재가 돼요', bin: 'new', why: '재는 종이와 색도 다르고 글씨를 쓸 수도 없어요. 다른 물질이 됐어요.', art: art(<><path d="M10 62q8-14 18-10 8-10 18 0 14-4 22 10z" fill="#6B7585" {...thin} /><Fire x={40} y={52} k={0.75} /></>) },
  { id: 'g', name: '얼음이 녹아 물이 돼요', bin: 'same', why: '얼음과 물은 상태만 다른 같은 물질이에요. 얼리면 다시 얼음이 돼요.', art: art(<><path d="M6 60q34-14 68 0-10 12-34 12T6 60z" fill="#7FC4EE" {...thin} /><path d="M26 24h28v32H26z" fill="#E3F3FC" {...thin} /></>) },
  { id: 'h', name: '날달걀을 구워요', bin: 'new', why: '흰자가 하얗고 단단해졌어요. 식혀도 날달걀로 돌아가지 않아요.', art: art(<><path d="M12 42q-4-24 20-22 12-14 26 0 18 8 8 26-10 20-30 14-20 4-24-18z" fill="#fff" {...thin} /><circle cx="40" cy="38" r="11" fill="#F7B52C" {...thin} /></>) },
];
export const Changesort = ({ onDone }: LabProps) => <Sorter items={CHANGES} bins={[{ id: 'new', name: '성질이 달라졌어요' }, { id: 'same', name: '성질이 그대로예요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 탈 때의 공통점 ──
const FLAMES: Spot[] = [
  { name: '초의 불꽃', text: '노란 불꽃이 둘레를 밝게 비춰요. 빛이 나요.', x: 60, y: 60, tx: 176, ty: 108 },
  { name: '알코올램프의 불꽃', text: '푸르스름한 불꽃이 생겨요. 여기에서도 빛이 나요.', x: 580, y: 60, tx: 474, ty: 128 },
  { name: '불꽃의 위쪽', text: '두 불꽃 모두 위쪽이 아주 뜨거워요. 열이 나요. 절대 손을 가까이 대지 않아요.', x: 320, y: 40, tx: 202, ty: 74 },
  { name: '초의 길이', text: '시간이 지나면 초가 짧아져요. 초를 만든 물질이 줄어들어요.', x: 60, y: 240, tx: 170, ty: 214 },
  { name: '알코올의 양', text: '시간이 지나면 알코올이 줄어들어요.', x: 580, y: 240, tx: 494, ty: 230 },
];
export function Flame({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter label="불이 붙은 초와 알코올램프가 나란히 있어요." h={310} spots={FLAMES} seen={seen} onSee={(n) => !seen.includes(n) && setSeen([...seen, n])}
        art={<>
          <rect width="640" height="310" fill="#2B3654" /><path d="M0 268h640v42H0z" fill="#7A5A3E" /><path d="M0 268h640" {...ink} />
          <circle cx="196" cy="112" r="64" fill="#FFE9A0" fillOpacity=".16" /><circle cx="460" cy="124" r="56" fill="#A8D0FF" fillOpacity=".16" />
          <path d="M136 268q0-16 60-16t60 16z" fill="#C5CEDA" {...ink} /><Candle x={196} y={254} h={112} />
          <path d="M424 178h72q38 24 32 90H392q-6-66 32-90z" fill="#E9F1F8" {...ink} /><path d="M400 220h120q8 20 6 46H394q-2-26 6-46z" fill="#B9D9EE" />
          <rect x="440" y="160" width="40" height="20" fill="#C5CEDA" {...ink} /><path d="M460 156q-18-8-14-26 3-12 14-28 11 16 14 28 4 18-14 26z" fill="#7FB2F0" stroke="#DCEBFF" strokeWidth="2.5" />
          <text x="196" y="298" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff">초</text><text x="460" y="298" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff">알코올램프</text>
        </>} />
      {seen.length === FLAMES.length && <Ask title="초와 알코올이 탈 때 함께 나타나는 현상은 무엇인가요?" options={['빛과 열이 나고 타는 물질이 줄어들어요', '둘레가 차가워져요', '타는 물질이 점점 늘어나요']} answer="빛과 열이 나고 타는 물질이 줄어들어요" hint="두 불꽃에서 똑같이 본 것을 모아 봐요." yes="맞아요. 물질이 산소와 만나 빛과 열을 내며 타는 것을 연소라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 병으로 덮기 ──
const COVER = ['모두 타고 있어요', '병 두 개를 덮었어요', '작은 병 속 촛불이 먼저 꺼졌어요', '큰 병 속 촛불도 꺼졌어요'];
export function Candlejar({ onDone }: LabProps) {
  const [guess, setGuess] = useState<string>();
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const jar = (x: number, w: number, h: number) => n > 0 && <path d={`M${x - w} 254V${254 - h + 26}q0-26 26-26h${2 * w - 52}q26 0 26 26v${h - 26}z`} fill="#BFE3F7" fillOpacity=".28" {...ink} />;
  return (
    <>
      <Stage label={`초 세 개가 있어요. ${COVER[n]}. 덮지 않은 촛불은 계속 타요.`} h={310}>
        <path d="M30 256h580" {...ink} strokeWidth="5" />
        <Candle x={118} y={254} h={70} lit={n < 2} /><Candle x={320} y={254} h={70} lit={n < 3} /><Candle x={530} y={254} h={70} />
        {jar(118, 62, 166)}{jar(320, 100, 232)}
        <text x="118" y="288" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>작은 병</text><text x="320" y="288" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>큰 병</text><text x="530" y="288" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>덮지 않음</text>
      </Stage>
      <div className="controls">
        {n === 0 && <Pick label="먼저 꺼질 촛불은?" options={['작은 병', '큰 병', '덮지 않음']} value={guess} onChange={setGuess} />}
        {n < 3 && <button type="button" className="main-button" disabled={!guess} onClick={() => setN(n + 1)}>{n ? '조금 더 기다리기' : '병으로 함께 덮기'}</button>}
      </div>
      <Say>{n === 0 ? '크기가 다른 병으로 촛불을 덮으면 어느 것이 먼저 꺼질까요? 예상을 골라요.' : n === 1 ? '세 촛불이 아직 타고 있어요.' : `${COVER[n]}. ${n === 2 ? (guess === '작은 병' ? '예상이 맞았어요.' : `예상은 ${guess}이었어요. 까닭을 생각해 봐요.`) : '덮지 않은 촛불은 계속 타요.'}`}</Say>
      {n >= 2 && <Log title="기록표" head={['촛불', '결과']} rows={[['작은 병', '가장 먼저 꺼짐'], ['큰 병', n === 3 ? '나중에 꺼짐' : '아직 타고 있음'], ['덮지 않음', '계속 탐']]} />}
      {n === 3 && <Ask title="큰 병 속 촛불이 더 오래 탄 까닭은 무엇일까요?" options={['병 속에 공기가 더 많아서', '초가 더 길어서', '병이 더 무거워서']} answer="병 속에 공기가 더 많아서" hint="세 초의 길이는 같아요. 병의 크기가 다르면 무엇의 양이 다를까요?" yes="맞아요. 큰 병 속에는 공기가 더 많아서 그 속의 산소도 더 많아요." onRight={() => setFirst(true)} />}
      {first && <Ask title="이 실험으로 알 수 있는 연소에 필요한 것은 무엇인가요?" options={['산소', '이산화 탄소', '유리병']} answer="산소" hint="병으로 덮으면 새 공기가 들어오지 못해요." yes="맞아요. 물질이 타려면 산소가 필요해요. 병 속의 산소가 모자라면 촛불이 꺼져요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 불을 직접 붙이지 않고 태우기 ──
const HOT = ['아직 아무 일도 없어요', '조금 뜨거워졌어요', '성냥 머리에 불이 붙었어요', '나무 조각에서 연기가 나요', '나무 조각에도 불이 붙었어요'];
export function Ignite({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Stage label={`철판 가운데를 아래에서 가열해요. ${HOT[n]}.`} h={310}>
        <path d="M150 150h340l-18 14H168z" fill={['#9AA6B8', '#B09A90', '#C98A6E', '#D9704E', '#E0583A'][n]} {...ink} /><path d="M180 164v112M460 164v112" {...ink} strokeWidth="6" /><path d="M110 278h420" {...ink} />
        <rect x="280" y="228" width="80" height="48" rx="6" fill="#C5CEDA" {...ink} />{n > 0 && <Fire x={320} y={226} k={0.95} />}
        <g transform="translate(250 146)"><circle r="12" cy="-8" fill={n >= 2 ? '#4A3A32' : '#C8322B'} {...ink} />{n >= 2 && <Fire x={0} y={-14} k={0.85} />}</g>
        <g transform="translate(392 146)"><rect x="-16" y="-20" width="32" height="20" fill={n >= 4 ? '#6B4A2E' : n === 3 ? '#A9784A' : '#D9A86A'} {...ink} />{n === 3 && <path d="M-6-28q-9-12 0-24t0-20M10-28q-9-12 0-24t0-20" fill="none" stroke="#8894A8" strokeWidth="4" strokeLinecap="round" />}{n >= 4 && <Fire x={0} y={-18} k={0.95} />}</g>
        <text x="152" y="112" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>성냥 머리</text><path d="M196 114l38 18" {...thin} /><text x="508" y="112" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>나무 조각</text><path d="M462 114l-46 16" {...thin} />
        <text x="24" y="36" fontSize="20" fontWeight="700" fill={INK}>철판의 온도</text><rect x="146" y="20" width="200" height="20" fill="#fff" {...thin} /><rect x="147" y="21" width={n * 49.5} height="18" fill="#C8322B" />
      </Stage>
      <div className="controls">{n < 4 && <button type="button" className="main-button" onClick={() => setN(n + 1)}>{n ? '더 가열하기' : '가열하기'}</button>}</div>
      <Say>{n === 0 ? '철판 가운데에서 같은 거리에 성냥 머리와 나무 조각을 놓았어요. 불꽃은 닿지 않아요.' : `${HOT[n]}. ${n === 4 ? '불꽃이 직접 닿지 않았는데도 탔어요.' : '온도를 더 높여 봐요.'}`}</Say>
      {n >= 2 && <Log title="기록표" head={['물질', '불이 붙은 차례', '불꽃이 닿았나요?']} rows={[['성냥 머리', '첫 번째', '닿지 않음'], ...(n === 4 ? [['나무 조각', '두 번째', '닿지 않음']] : [])]} />}
      {n === 4 && <Ask title="성냥 머리와 나무 조각에 불이 붙은 까닭은 무엇인가요?" options={['온도가 충분히 높아져서', '철판이 무거워져서', '산소가 사라져서']} answer="온도가 충분히 높아져서" hint="가열할수록 무엇이 달라졌나요?" yes="맞아요. 물질은 불이 붙기 시작하는 온도가 되면 불꽃이 닿지 않아도 타요. 이 온도를 발화점이라고 해요." onRight={() => setFirst(true)} />}
      {first && <Ask title="성냥 머리가 먼저 탄 것으로 무엇을 알 수 있나요?" options={['모든 물질은 같은 온도에서 타요', '물질마다 불이 붙는 온도가 달라요', '작은 물질은 타지 않아요']} answer="물질마다 불이 붙는 온도가 달라요" hint="같은 철판 위에서 불이 붙은 차례가 달랐어요." yes="맞아요. 성냥 머리는 나무보다 낮은 온도에서 불이 붙어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 불 끄기 ──
const PUT: Item[] = [
  { id: 'a', name: '가스레인지의 밸브를 잠가요', bin: 'fuel', why: '타고 있던 가스가 더 나오지 않아요. 탈 물질을 없앴어요.', art: art(<><path d="M4 40h72v14H4z" fill="#F2C230" {...thin} /><path d="M40 40V22M22 18h36v9H22z" fill="#C8322B" {...thin} /></>) },
  { id: 'b', name: '알코올램프에 뚜껑을 덮어요', bin: 'air', why: '뚜껑이 공기를 막아서 산소가 들어가지 못해요.', art: art(<><path d="M28 36h24q18 10 16 34H12q-2-24 16-34z" fill="#E9F1F8" {...thin} /><path d="M30 36V14q10-10 20 0v22z" fill="#8894A8" {...thin} /></>) },
  { id: 'c', name: '나무에 붙은 불에 물을 뿌려요', bin: 'cool', why: '물이 타는 물질을 식혀서 불이 붙는 온도보다 낮아져요.', art: art(<><path d="M10 62h60v10H10z" fill="#A9784A" {...thin} /><Fire x={28} y={62} k={0.7} /><path d="M70 6 50 40M58 4 42 34M76 18 58 48" stroke="#1668A8" strokeWidth="4" strokeLinecap="round" strokeDasharray="6 6" /></>) },
  { id: 'g', name: '산불 위에 헬리콥터로 물을 뿌려요', bin: 'cool', why: '많은 물이 타는 나무를 식혀서 불이 붙는 온도보다 낮아져요.', art: art(<><path d="M16 22q0-10 18-10 16 0 18 10l22-4v8l-24 4H24q-8 0-8-8z" fill="#4285F4" {...thin} /><path d="M10 6h48M34 6v6" {...ink} /><path d="M26 36v16M36 36v20M46 36v16" stroke="#1668A8" strokeWidth="4" strokeLinecap="round" strokeDasharray="6 6" /><path d="M6 72q10-14 18-6 10-10 20 0 12-10 28 6z" fill="#4C8A3F" {...thin} /></>) },
  { id: 'd', name: '타고 있는 초의 심지를 핀셋으로 집어요', bin: 'fuel', why: '녹은 초가 심지를 타고 올라오지 못해요. 탈 물질을 막았어요.', art: art(<><rect x="26" y="40" width="28" height="32" fill={WAX} {...thin} /><path d="M40 40V26" {...ink} /><path d="M40 28 74 10M40 32 76 26" {...ink} /></>) },
  { id: 'e', name: '작은 불을 두꺼운 담요로 덮어요', bin: 'air', why: '담요가 공기를 막아서 산소가 들어가지 못해요.', art: art(<><path d="M6 64Q10 24 40 22t34 42q-10 6-17 0-9 6-17 0-9 6-17 0-9 6-17 0z" fill="#EA4335" {...thin} /><path d="M20 40h40M16 52h48" stroke="#fff" strokeWidth="3" /></>) },
  { id: 'f', name: '산불이 번질 곳의 나무를 미리 베어 내요', bin: 'fuel', why: '불이 옮겨붙을 나무가 없으면 더 번지지 못해요.', art: art(<><path d="M18 8 6 40h8L4 58h28L22 40h8z" fill="#4C8A3F" {...thin} /><path d="M2 66h76" {...ink} /><path d="M46 54h12v12H46zM64 54h10v12H64z" fill="#C98A4B" {...thin} /></>) },
];
export const Putout = ({ onDone }: LabProps) => <Sorter items={PUT} bins={[{ id: 'fuel', name: '탈 물질을 없애요' }, { id: 'air', name: '산소를 막아요' }, { id: 'cool', name: '불이 붙는 온도보다 낮춰요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 타고 나서 생긴 물질 ──
const TESTS = [
  { id: '푸른 염화 코발트 종이', before: '푸른색', after: '붉은색', means: '물', tell: '푸른 염화 코발트 종이는 물에 닿으면 붉게 변해요.' },
  { id: '석회수', before: '맑음', after: '뿌옇게 흐려짐', means: '이산화 탄소', tell: '석회수는 이산화 탄소를 만나면 뿌옇게 흐려져요.' },
];
export function Afterburn({ onDone }: LabProps) {
  const [id, setId] = useState(TESTS[0].id);
  const [step, setStep] = useState<Record<string, number>>({});
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const t = TESTS.find((x) => x.id === id)!;
  const n = step[id] ?? 0;
  const paper = id === TESTS[0].id;
  const both = TESTS.every((x) => step[x.id] === 2);
  return (
    <>
      <Stage label={`${t.id}로 알아봐요. ${n === 0 ? '촛불이 타고 있어요.' : n === 1 ? '병으로 덮어 촛불이 꺼졌어요.' : `${t.before}에서 ${t.after}으로 변했어요.`}`} h={310}>
        <path d="M30 258h580" {...ink} strokeWidth="5" />
        {paper ? <>
          <Candle x={230} y={256} h={64} lit={n === 0} />
          {n > 0 && <path d="M150 256V70q0-26 26-26h108q26 0 26 26v186z" fill="#BFE3F7" fillOpacity=".28" {...ink} />}
          {n > 0 && [[166, 90], [300, 116], [164, 150], [298, 76], [170, 200], [296, 180]].map(([x, y]) => <ellipse key={y} cx={x} cy={y} rx="4" ry="6" fill="#BFE3F7" stroke="#1668A8" strokeWidth="1.5" />)}
          <rect x="432" y="96" width="64" height="104" fill={n === 2 ? '#E58A9C' : '#4F86D9'} {...ink} /><text x="464" y="232" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{n === 2 ? '붉은색' : '푸른색'}</text>
          {n === 2 && <path d="M424 146h-94m16-12-17 12 17 12" fill="none" {...ink} />}
        </> : <>
          {n === 0 && <Candle x={320} y={256} h={64} />}
          {n > 0 && <><path d="M236 214h168v42H236z" fill={n === 2 ? '#E4E8ED' : '#D5ECF8'} />{n === 2 && Array.from({ length: 24 }, (_, i) => <circle key={i} cx={244 + ((i * 61.8) % 100) * 1.5} cy={220 + ((i * 37) % 32)} r="5" fill="#fff" stroke="#B4BCC8" strokeWidth="1" />)}</>}
          {n > 0 && <path d="M234 256V88q0-26 26-26h120q26 0 26 26v168z" fill="none" {...ink} />}
          {n > 0 && <text x="424" y="240" fontSize="19" fontWeight="700" fill={INK}>석회수{n === 2 ? ' (뿌옇게 흐려짐)' : ' (맑음)'}</text>}
        </>}
        <text x="24" y="34" fontSize="20" fontWeight="700" fill={INK}>{t.id}</text>
      </Stage>
      <div className="controls">
        <Pick label="쓸 것" options={TESTS.map((x) => x.id)} value={id} onChange={setId} />
        {n < 2 && <button type="button" className="main-button" onClick={() => setStep({ ...step, [id]: n + 1 })}>{n === 0 ? '병으로 덮어 끄기' : paper ? '병 안쪽에 종이 대기' : '석회수를 병에 넣어 흔들기'}</button>}
      </div>
      <Say>{n === 0 ? '촛불을 병으로 덮어 꺼질 때까지 기다려요.' : n === 1 ? paper ? '촛불이 꺼지고 병 안쪽에 작은 물방울이 맺혔어요. 무엇인지 종이로 알아봐요.' : '촛불이 꺼진 병에 석회수를 부었어요. 흔들어 봐요.' : t.tell}</Say>
      {Object.values(step).includes(2) && <Log title="기록표" head={['쓴 것', '처음', '나중', '알 수 있는 것']} rows={TESTS.filter((x) => step[x.id] === 2).map((x) => [x.id, x.before, x.after, `${josa(x.means, '이', '가')} 생겼어요`])} />}
      {both && <Ask title="초가 연소한 뒤에 생긴 물질은 무엇인가요?" options={['물과 이산화 탄소', '소금과 설탕', '새로운 초']} answer="물과 이산화 탄소" hint="기록표의 마지막 칸을 봐요." yes="맞아요. 두 물질은 처음의 초와 전혀 다른 물질이에요." onRight={() => setFirst(true)} />}
      {first && <Ask title="초가 타면서 짧아진 까닭은 무엇일까요?" options={['초가 눈에 보이지 않는 곳에 숨어서', '초가 병에 붙어서', '초가 물과 이산화 탄소 같은 다른 물질로 변해서']} answer="초가 물과 이산화 탄소 같은 다른 물질로 변해서" hint="타기 전에는 초였지만 탄 뒤에는 무엇이 생겼나요?" yes="맞아요. 연소하면 물질의 성질이 달라지고 다른 물질이 생겨요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 이산화 탄소와 생태계 ──
const CARE = [
  { id: 'ice', from: '북극의 얼음이 줄어들어요', to: '북극곰이 사냥하고 쉴 곳이 줄어요', why: '북극곰은 바다 얼음 위에서 먹이를 찾아요.', art: art(<><path d="M2 48q19-8 38 0t38 0v24H2z" fill="#5DB0DC" {...thin} /><path d="M10 48l8-14h42l10 14z" fill="#fff" {...thin} /><path d="M26 34q0-14 16-14 14 0 14 14z" fill="#F7F3E8" {...thin} /><circle cx="54" cy="20" r="7" fill="#F7F3E8" {...thin} /></>) },
  { id: 'coral', from: '바닷물이 따뜻해져요', to: '산호가 하얗게 변하고 죽기도 해요', why: '산호가 사라지면 산호에 기대어 사는 물고기도 살 곳을 잃어요.', art: art(<><rect x="2" y="4" width="76" height="68" fill="#8CCBEA" {...thin} /><path d="M40 70V44M40 54 24 36V22M40 54l16-18V20M24 40l-10-8M56 40l10-8M40 44V26" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" /><path d="M40 70V44M40 54 24 36V22M40 54l16-18V20M24 40l-10-8M56 40l10-8M40 44V26" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></>) },
  { id: 'tree', from: '높은 산의 기온이 높아져요', to: '서늘한 곳에 사는 구상나무가 말라 죽어요', why: '우리나라 한라산과 지리산의 구상나무가 줄고 있어요.', art: art(<><path d="M2 70 40 40l38 30z" fill="#A9B98A" {...thin} /><path d="M40 6 26 28h8L22 44h36L46 28h8z" fill="#A98A5E" {...thin} /></>) },
  { id: 'walk', from: '가까운 곳에 갈 때 걸어서 가요', to: '자동차의 연료를 덜 태워요', why: '연료를 덜 태우면 이산화 탄소도 덜 나와요.', art: art(<><circle cx="42" cy="14" r="9" fill="#F6CDA6" {...thin} /><path d="M40 24v24L26 68M40 48l16 20M40 30 24 42M40 30l16 10" fill="none" {...ink} strokeWidth="5" /></>) },
  { id: 'plant', from: '숲을 가꾸고 나무를 심어요', to: '식물이 공기 중의 이산화 탄소를 써요', why: '식물은 이산화 탄소를 써서 양분을 만들어요.', art: art(<><path d="M36 44h8v22h-8z" fill="#8B5A33" {...thin} /><path d="M40 48Q12 44 16 14q24 2 24 34zM40 40q4-26 26-26 0 24-26 26z" fill="#6DBB5E" {...thin} /><path d="M8 68h64" {...ink} /></>) },
];
export const Co2care = ({ onDone }: LabProps) => <Matcher pairs={CARE} left="일어난 일과 우리가 할 일" right="그 결과" onDone={onDone} />;
