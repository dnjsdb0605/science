import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Designer, INK, Log, Matcher, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WATER = '#7FC4EE';
const GLASS = '#EAF4FB';

// ── 공기의 무게. 저울 숫자는 정한 값이에요 ──
const BOTTLES = [
  { id: '처음 그대로', g: 52.4, say: '공기가 들어 있는 통의 무게를 쟀어요.' },
  { id: '공기를 더 넣기', g: 52.9, say: '공기를 더 넣었더니 무거워졌어요.' },
  { id: '공기를 빼기', g: 52.1, say: '공기를 뺐더니 가벼워졌어요.' },
];
export function Airweigh({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const b = BOTTLES.find((x) => x.id === id);
  return (
    <>
      <Stage label={b ? `${b.id}: 저울이 ${b.g} g을 가리켜요.` : '단단한 통이 저울 위에 있어요.'} h={310}>
        <path d="M200 226h240l18 60H182z" fill="#C5CEDA" {...ink} /><path d="M216 214h208v12H216z" fill="#fff" {...ink} /><rect x="254" y="240" width="132" height="36" fill={INK} /><text x="320" y="267" textAnchor="middle" fontSize="26" fontWeight="700" fill="#FFE27A">{b ? `${b.g} g` : '– g'}</text>
        <rect x="262" y="96" width="116" height="118" rx="16" fill={GLASS} {...ink} /><rect x="296" y="72" width="48" height="26" fill="#5A6478" {...ink} />
        {id === BOTTLES[1].id && <><path d="M320 14v44m-13-13 13 15 13-15" fill="none" stroke="#1668A8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><text x="350" y="42" fontSize="20" fontWeight="700" fill="#14588C">공기</text></>}
        {id === BOTTLES[2].id && <><path d="M320 60V16m-13 13 13-15 13 15" fill="none" stroke="#C8322B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><text x="350" y="42" fontSize="20" fontWeight="700" fill="#A93214">공기</text></>}
        <text x="320" y="162" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>단단한 통</text>
      </Stage>
      <div className="controls"><Pick label="통을" options={BOTTLES.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{b?.say ?? '크기가 변하지 않는 단단한 통에 공기를 넣거나 빼며 무게를 재요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['통', '무게']} rows={BOTTLES.filter((x) => seen.includes(x.id)).map((x) => [x.id, `${x.g} g`])} />}
      {seen.length === 3 && <Ask title="이 실험으로 알 수 있는 것은 무엇인가요?" options={['공기는 무게가 없어요', '공기도 무게가 있어요', '통의 무게는 늘 같아요']} answer="공기도 무게가 있어요" hint="공기를 더 넣었을 때와 뺐을 때의 무게를 견줘요." yes="맞아요. 공기를 넣으면 무거워지고 빼면 가벼워지니, 공기 같은 기체도 무게가 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 주사기 누르기 ──
const PRESS = ['누르지 않기', '약하게 누르기', '세게 누르기'];
const LEFT = { 공기: [40, 32, 22], 물: [40, 40, 40] };
type Fill = keyof typeof LEFT;
export function Syringe({ onDone }: LabProps) {
  const [fill, setFill] = useState<Fill>('공기');
  const [p, setP] = useState(0);
  const [seen, setSeen] = useState<string[]>(['공기0']);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const go = (f: Fill, k: number) => { setFill(f); setP(k); if (!seen.includes(f + k)) setSeen([...seen, f + k]); };
  const ml = LEFT[fill][p];
  const x = (v: number) => 560 - v * 8;
  return (
    <>
      <Stage label={`주사기에 ${fill}이 들어 있어요. ${PRESS[p]}: 눈금은 ${ml} mL예요.`} h={290}>
        <rect x={x(ml)} y="112" width={560 - x(ml)} height="66" fill={fill === '물' ? WATER : '#F4F9FD'} />
        <path d="M180 110h380v70H180z" fill="none" {...ink} strokeWidth="5" /><path d="M560 130h26v30h-26z" fill="#E0685C" {...ink} />
        <rect x={x(ml) - 14} y="113" width="14" height="64" fill={INK} /><path d={`M${x(ml) - 14} 145H${x(ml) - 176}`} stroke={INK} strokeWidth="16" /><path d={`M${x(ml) - 176} 112v66`} stroke={INK} strokeWidth="12" strokeLinecap="round" />
        {[0, 10, 20, 30, 40].map((v) => <g key={v}><path d={`M${x(v)} 180v14`} {...ink} /><text x={x(v)} y="218" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{v}</text></g>)}<text x="600" y="218" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>mL</text>
        {p > 0 && <path d={`M${x(ml) - 176} 76h${20 + p * 28}m-12-11 14 11-14 11`} fill="none" stroke="#C8322B" strokeWidth={3 + p * 2.5} strokeLinecap="round" strokeLinejoin="round" />}
        <text x="24" y="40" fontSize="21" fontWeight="700" fill={INK}>{fill} {ml} mL</text><text x="600" y="110" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>막음</text>
      </Stage>
      <div className="controls">
        <Pick label="주사기에 넣은 것" options={['공기', '물'] as const} value={fill} onChange={(v) => go(v, p)} />
        <Pick label="피스톤을" options={[0, 1, 2]} value={p} name={(k) => PRESS[k]} onChange={(k) => go(fill, k)} />
      </div>
      <Say>{fill === '공기' ? p ? '공기의 부피가 줄었어요. 손을 떼면 피스톤이 다시 밀려 나와요.' : '주사기의 끝을 막고 피스톤을 눌러 봐요.' : p ? '아무리 눌러도 물의 부피는 거의 그대로예요.' : '이번에는 물을 넣었어요. 피스톤을 눌러 봐요.'}</Say>
      <Log title="기록표: 부피" head={['넣은 것', ...PRESS]} rows={(['공기', '물'] as const).filter((f) => seen.some((s) => s.startsWith(f))).map((f) => [f, ...[0, 1, 2].map((k) => (seen.includes(f + k) ? `${LEFT[f][k]} mL` : ''))])} />
      {seen.length === 6 && <Ask title="공기에 압력을 더 세게 가하면 부피는 어떻게 되나요?" options={['더 커져요', '더 작아져요', '그대로예요']} answer="더 작아져요" hint="기록표에서 공기 줄을 왼쪽부터 읽어 봐요." yes="맞아요. 누르는 힘이 커져 압력이 높아지면 기체의 부피는 작아져요." onRight={() => setFirst(true)} />}
      {first && <Ask title="압력을 가했을 때 공기와 물은 어떻게 다른가요?" options={['공기는 부피가 줄고, 물은 거의 그대로예요', '둘 다 부피가 많이 줄어요', '물만 부피가 줄어요']} answer="공기는 부피가 줄고, 물은 거의 그대로예요" hint="두 줄의 숫자를 견줘요." yes="맞아요. 기체의 부피는 압력에 따라 달라지지만 액체의 부피는 거의 달라지지 않아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 온도와 부피 ──
const BATH = [
  { id: '얼음물', r: 0, say: '풍선이 병 안쪽으로 빨려 들어갔어요.', size: '줄어듦', c: '#CFE9F7' },
  { id: '그냥 두기', r: 1, say: '풍선이 축 늘어져 있어요.', size: '처음 그대로', c: '' },
  { id: '따뜻한 물', r: 2, say: '풍선이 부풀어 올랐어요.', size: '늘어남', c: '#F7C9A8' },
];
export function Bottleheat({ onDone }: LabProps) {
  const [id, setId] = useState(BATH[1].id);
  const [seen, setSeen] = useState<string[]>([BATH[1].id]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const b = BATH.find((x) => x.id === id)!;
  return (
    <>
      <Stage label={`풍선을 씌운 병을 ${b.id === '그냥 두기' ? '그냥 두었어요' : `${b.id}에 넣었어요`}. ${b.say}`} h={320}>
        <path d="M60 296h520" {...ink} />
        {b.c && <><path d="M176 220h288v74H176z" fill={b.c} /><path d="M168 194v102h304V194" fill="none" {...ink} strokeWidth="5" />{b.r === 0 && [[206, 226], [246, 232], [402, 228], [438, 236]].map(([x, y]) => <rect key={x} x={x - 13} y={y - 13} width="26" height="26" rx="4" fill="#fff" stroke="#6B9DBF" strokeWidth="3" />)}{b.r === 2 && [200, 236, 410, 444].map((x) => <path key={x} d={`M${x} 184q-10-12 0-24t0-24`} fill="none" stroke="#D98B62" strokeWidth="4" strokeLinecap="round" />)}</>}
        <path d="M264 290V182q0-22 34-34v-28h44v28q34 12 34 34v108z" fill="#fff" fillOpacity=".75" {...ink} strokeWidth="5" />
        {b.r === 0 && <path d="M296 126q-2-8 6-8h36q8 0 6 8l-6 4q2 60-18 66-20-6-18-66z" fill="#EA4335" {...ink} />}
        {b.r === 1 && <path d="M296 130v-14q-12-34 24-34 44-4 52 30 2 14-12 10-14-20-20-6v14z" fill="#EA4335" {...ink} />}
        {b.r === 2 && <path d="M296 130v-12q-46-22-42-62 8-46 66-46t66 46q4 40-42 62v12z" fill="#EA4335" {...ink} />}
        <text x="24" y="40" fontSize="21" fontWeight="700" fill={INK}>{b.id}</text>
      </Stage>
      <div className="controls"><Pick label="풍선을 씌운 병을" options={BATH.map((x) => x.id)} value={id} name={(v) => (v === '그냥 두기' ? v : `${v}에 넣기`)} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{b.say} {b.r === 1 ? '병 속에는 공기가 들어 있어요.' : '병 속 공기의 부피가 달라졌어요.'}</Say>
      <Log title="기록표" head={['병을 둔 곳', '풍선의 모습', '공기의 부피']} rows={BATH.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.say, x.size])} />
      {seen.length === 3 && <Ask title="온도가 높아지면 기체의 부피는 어떻게 되나요?" options={['커져요', '작아져요', '그대로예요']} answer="커져요" hint="따뜻한 물에 넣었을 때 풍선이 어떻게 되었나요?" yes="맞아요. 온도가 높아지면 기체의 부피가 커지고, 낮아지면 작아져요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 생활 속 부피 변화 ──
const LIFE: Item[] = [
  { id: 'a', name: '찌그러진 탁구공을 뜨거운 물에 넣었더니 펴졌어요', bin: 'temp', why: '탁구공 속 공기가 데워져 부피가 커졌어요.', art: art(<><path d="M8 34h64l-6 36H14z" fill="#F7C9A8" {...thin} /><circle cx="40" cy="36" r="17" fill="#fff" {...thin} /></>) },
  { id: 'b', name: '냉장고에 넣은 빈 페트병이 찌그러졌어요', bin: 'temp', why: '병 속 공기가 차가워져 부피가 작아졌어요.', art: art(<path d="M34 6h12v10q12 6 12 16l-8 10 8 12v16H22V54l8-12-8-10q0-10 12-16z" fill={GLASS} {...thin} />) },
  { id: 'c', name: '햇볕에 둔 풍선이 팽팽해졌어요', bin: 'temp', why: '풍선 속 공기가 데워져 부피가 커졌어요.', art: art(<><path d="M34 50q-18-10-16-24 4-18 22-18t22 18q2 14-16 24l2 6H32z" fill="#EA4335" {...thin} /><path d="M40 56q-8 8 2 16" fill="none" {...thin} /><circle cx="68" cy="14" r="7" fill="#F2C230" {...thin} /></>) },
  { id: 'd', name: '높은 산에 가져간 과자 봉지가 부풀었어요', bin: 'press', why: '높은 산에서는 둘레의 공기가 누르는 압력이 낮아서 봉지 속 기체의 부피가 커져요.', art: art(<><path d="M14 14h52q-8 24 0 48H14q8-24 0-48z" fill="#FBBC05" {...thin} /><path d="M14 22h52M14 54h52" {...thin} /></>) },
  { id: 'e', name: '잠수부가 내뿜은 공기 방울이 위로 갈수록 커져요', bin: 'press', why: '물 위쪽으로 갈수록 물이 누르는 압력이 낮아져 부피가 커져요.', art: art(<><rect x="4" y="4" width="72" height="68" fill={WATER} {...thin} />{[[30, 62, 4], [38, 48, 7], [32, 32, 10], [44, 16, 12]].map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} fill="#fff" {...thin} />)}</>) },
  { id: 'f', name: '운동화의 공기 주머니를 밟으면 납작해져요', bin: 'press', why: '발로 누르는 압력이 커져서 공기의 부피가 작아져요.', art: art(<><path d="M10 26h22l16 16 24 4v12H10z" fill="#4285F4" {...thin} /><path d="M10 58h62v10H10z" fill="#fff" {...thin} /><ellipse cx="24" cy="63" rx="9" ry="3" fill="#F2C230" {...thin} /></>) },
];
export const Gaslife = ({ onDone }: LabProps) => <Sorter items={LIFE} bins={[{ id: 'temp', name: '온도가 달라져서' }, { id: 'press', name: '압력이 달라져서' }]} check="다 나눴어요" onDone={onDone} />;

// ── 산소, 이산화 탄소, 질소 견주기 ──
const TESTS = ['향불 넣기', '석회수 넣고 흔들기'];
const RES: Record<string, [string, string]> = { 산소: ['불꽃이 커짐', '변화 없음'], '이산화 탄소': ['불이 꺼짐', '뿌옇게 흐려짐'], 질소: ['불이 꺼짐', '변화 없음'] };
export function Gastest({ onDone }: LabProps) {
  const [gas, setGas] = useState('산소');
  const [t, setT] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const k = t ? TESTS.indexOf(t) : -1;
  const go = (g: string, test?: string) => { setGas(g); setT(test); if (test && !seen.includes(g + test)) setSeen([...seen, g + test]); };
  const res = k >= 0 ? RES[gas][k] : '';
  return (
    <>
      <Stage label={k >= 0 ? `${gas}가 든 병에 ${t}: ${res}.` : `${gas}를 모은 병이에요. 색깔이 없어 비어 보여요.`} h={310}>
        <path d="M100 288h440" {...ink} />
        {k === 1 && <><path d="M236 214h168v72H236z" fill={gas === '이산화 탄소' ? '#E1E5EA' : '#D5ECF8'} />{gas === '이산화 탄소' && Array.from({ length: 22 }, (_, i) => <circle key={i} cx={246 + ((i * 61.8) % 100) * 1.48} cy={222 + ((i * 37) % 58)} r="6" fill="#fff" stroke="#B4BCC8" strokeWidth="1" />)}</>}
        <path d="M264 60v22q-30 8-30 34v172h172V116q0-26-30-34V60" fill="none" {...ink} strokeWidth="5" />
        {k === 0 && <><path d="M430 8 324 178" stroke="#7B5A3A" strokeWidth="7" strokeLinecap="round" />{gas === '산소' ? <><circle cx="320" cy="174" r="46" fill="#FFE27A" fillOpacity=".5" /><path d="M322 196q-26-10-20-38 4-16 20-34 16 18 20 34 6 28-20 38z" fill="#FF9F2E" stroke="#D9480F" strokeWidth="3" /></> : <><circle cx="323" cy="180" r="6" fill="#4A3A32" /><path d="M318 168q-12-14 0-28t0-24" fill="none" stroke="#A8B0BD" strokeWidth="5" strokeLinecap="round" /></>}</>}
        <text x="440" y="180" fontSize="22" fontWeight="700" fill={INK}>{gas}</text>{res && <text x="440" y="214" fontSize="20" fontWeight="700" fill="#A93214">{res}</text>}
      </Stage>
      <div className="controls">
        <Pick label="병 속의 기체" options={Object.keys(RES)} value={gas} onChange={(g) => go(g)} />
        <Pick label="해 볼 일" options={TESTS} value={t} onChange={(v) => go(gas, v)} />
      </div>
      <Say>{k < 0 ? '세 기체는 모두 색깔과 냄새가 없어요. 어떻게 구별할까요?' : `${gas}: ${res}. ${gas === '산소' && k === 0 ? '산소는 다른 물질이 타는 것을 도와요.' : gas === '이산화 탄소' && k === 1 ? '이산화 탄소는 석회수를 뿌옇게 만들어요.' : ''}`}</Say>
      {seen.length > 0 && <Log title="기록표" head={['기체', ...TESTS]} rows={Object.keys(RES).filter((g) => seen.some((s) => s.startsWith(g))).map((g) => [g, ...TESTS.map((x, i) => (seen.includes(g + x) ? RES[g][i] : ''))])} />}
      {seen.length === 6 && <Ask title="향불을 넣었더니 불꽃이 커졌어요. 어떤 기체일까요?" options={['질소', '산소', '이산화 탄소']} answer="산소" hint="기록표의 첫째 칸 결과를 읽어 봐요." yes="맞아요. 산소는 다른 물질이 잘 타게 도와줘요." onRight={() => setFirst(true)} />}
      {first && <Ask title="이산화 탄소와 질소를 구별하려면 무엇을 하면 될까요?" options={['색깔을 봐요', '향불을 넣어요', '석회수를 넣고 흔들어요']} answer="석회수를 넣고 흔들어요" hint="두 기체의 결과가 서로 다른 칸을 찾아요." yes="맞아요. 석회수를 뿌옇게 만드는 것은 이산화 탄소예요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 기체의 쓰임새 ──
const USES = [
  { id: 'o2', from: '산소', to: '숨쉬기 어려운 환자를 도와요', why: '산소는 사람이 숨을 쉴 때 필요한 기체예요.', art: art(<><circle cx="40" cy="30" r="22" fill="#F6CDA6" {...thin} /><path d="M26 34h28v12q-14 10-28 0z" fill="#A9D8F2" {...thin} /><path d="M40 52v20" {...ink} /></>) },
  { id: 'co2', from: '이산화 탄소', to: '불을 끄는 소화기와 탄산음료에 써요', why: '이산화 탄소는 물질이 타는 것을 막고, 물에 녹으면 톡 쏘는 맛이 나요.', art: art(<><rect x="26" y="22" width="28" height="48" rx="8" fill="#EA4335" {...thin} /><path d="M34 22V10h14v12M48 14q18 2 18 24" fill="none" {...ink} /></>) },
  { id: 'n2', from: '질소', to: '과자 봉지를 채워 과자를 지켜요', why: '질소는 과자가 부서지거나 맛이 변하는 것을 막아 줘요. 공기에 가장 많은 기체예요.', art: art(<><path d="M14 10h52q-8 28 0 56H14q8-28 0-56z" fill="#FBBC05" {...thin} /><path d="M14 18h52M14 58h52" {...thin} /></>) },
  { id: 'he', from: '헬륨', to: '풍선과 비행선을 공중에 띄워요', why: '헬륨은 공기보다 가벼워요.', art: art(<><ellipse cx="40" cy="30" rx="34" ry="18" fill="#4285F4" {...thin} /><path d="M28 48h24v12H28z" fill="#fff" {...thin} /></>) },
  { id: 'h2', from: '수소', to: '수소 자동차의 연료로 써요', why: '수소 자동차는 달릴 때 매연 대신 물이 나와요.', art: art(<><path d="M8 54V42l12-14h34l14 14v12z" fill="#34A853" {...thin} /><circle cx="24" cy="56" r="8" fill={INK} /><circle cx="54" cy="56" r="8" fill={INK} /></>) },
];
export const Gaskind = ({ onDone }: LabProps) => <Matcher pairs={USES} left="기체" right="쓰임새" onDone={onDone} />;

export const Airtoy = ({ onDone }: LabProps) => (
  <Designer onDone={onDone} where={['운동장', '물 위', '책상 위', '무대']} trait="2. 공기의 어떤 성질을 이용할까요?" traits={['누르면 부피가 줄고 놓으면 밀어내요', '데우면 부피가 커져요', '빠져나가며 물체를 밀어요', '공간을 차지해요']} thing="3. 장치의 이름" thingHint="예: 풍선 배" why="4. 어떻게 움직이나요?" whyHint="예: 풍선에서 공기가 뒤로 빠져나가면서 배를 앞으로 밀어요." />
);
