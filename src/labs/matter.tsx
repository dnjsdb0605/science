import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Designer, INK, Log, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';
import { josa } from '../utils/josa.ts';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WATER = '#8CCBEE';
const WOOD = '#D2A266';

/** 단단한 차례예요 */
const RODS = [
  { id: 'iron', name: '철', color: '#A3AEBD', bend: 0, floats: false },
  { id: 'plastic', name: '플라스틱', color: '#5B97F5', bend: 10, floats: true },
  { id: 'wood', name: '나무', color: WOOD, bend: 0, floats: true },
  { id: 'rubber', name: '고무', color: '#E58A7C', bend: 95, floats: false },
];
const ids = RODS.map((r) => r.id);
const rod = (id: string) => RODS.find((r) => r.id === id)!;
const rodName = (id: string) => rod(id).name;

// ── 서로 긁어 보기 ──
export function Scratch({ onDone }: LabProps) {
  const [a, setA] = useState('iron');
  const [b, setB] = useState('wood');
  const [after, setAfter] = useState(false);
  const [rows, setRows] = useState<Record<string, string[]>>({});
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const same = a === b;
  const [hard, soft] = [a, b].sort((x, y) => ids.indexOf(x) - ids.indexOf(y));
  const run = () => {
    setAfter(true);
    setRows({ ...rows, [`${hard}-${soft}`]: [`${rodName(hard)}과 ${rodName(soft)}`.replace('나무과', '나무와'), rodName(soft)] });
  };
  const set = (f: (v: string) => void) => (v: string) => { f(v); setAfter(false); };
  const enough = ['plastic', 'wood', 'rubber'].every((x) => rows[`iron-${x}`]);
  return (
    <>
      <Stage label={after ? `${josa(rodName(soft), '이', '가')} 긁혔어요.` : `${rodName(a)} 막대와 ${rodName(b)} 막대가 있어요.`} h={260}>
        {[a, b].map((id, i) => (
          <g key={i} transform={`translate(${190 + i * 260} 125)`}>
            <rect x="-38" y="-92" width="76" height="184" rx="8" fill={rod(id).color} {...ink} />
            {id === 'wood' && <path d="M-18-84v168M2-84q12 80 0 168M20-84v168" fill="none" stroke="#A87940" strokeWidth="3" />}
            {after && id === soft && <path d="M-26-34l50 16M-28-6l54 14M-24 24l46 10" stroke={INK} strokeWidth="5" strokeLinecap="round" />}
            <text y="122" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>{rodName(id)}</text>
          </g>
        ))}
      </Stage>
      <div className="controls">
        <Pick label="왼쪽 막대" options={ids} value={a} name={rodName} onChange={set(setA)} />
        <Pick label="오른쪽 막대" options={ids} value={b} name={rodName} onChange={set(setB)} />
        <button type="button" className="main-button" disabled={same || after} onClick={run}>서로 긁어 보기</button>
      </div>
      <Say>{same ? '서로 다른 막대를 골라요.' : after ? `${josa(rodName(soft), '이', '가')} 긁혔어요. ${josa(rodName(hard), '이', '가')} 더 단단해요.` : '두 막대를 서로 긁으면 덜 단단한 쪽이 긁혀요.'}</Say>
      {Object.keys(rows).length > 0 && <Log title="기록표" head={['긁어 본 두 막대', '긁힌 막대']} rows={Object.values(rows)} />}
      {enough ? <Ask title="네 막대 가운데 가장 단단한 것은 무엇인가요?" options={['나무', '고무', '철', '플라스틱']} answer="철" hint="기록표에서 한 번도 긁히지 않은 막대를 찾아요." yes="맞아요. 철 막대는 다른 세 막대와 긁어도 긁히지 않았어요." onRight={() => setRight(true)} />
        : Object.keys(rows).length > 0 && <p>가장 단단한 막대를 알 수 있을 때까지 짝을 바꿔 봐요.</p>}
    </>
  );
}

// ── 구부리고 물에 넣기 ──
const TESTS = [{ id: 'bend', name: '구부려 보기' }, { id: 'float', name: '물에 넣어 보기' }];
const bendSay = (id: string) => (rod(id).bend > 50 ? '잘 구부러져요' : '잘 구부러지지 않아요');
const floatSay = (id: string) => (rod(id).floats ? '물에 떠요' : '가라앉아요');
export function Bendfloat({ onDone }: LabProps) {
  const [id, setId] = useState('iron');
  const [test, setTest] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const r = rod(id);
  const run = (t: string) => { setTest(t); if (!seen.includes(id + t)) setSeen([...seen, id + t]); };
  const y = test === 'float' ? (r.floats ? 122 : 226) : 60;
  return (
    <>
      <Stage label={`${r.name} 막대. ${test === 'bend' ? bendSay(id) : test === 'float' ? floatSay(id) : '아직 해 보지 않았어요'}.`} h={270}>
        {test === 'bend' ? (
          <>
            <path d={`M150 110Q320 ${110 + r.bend * 2} 490 110`} fill="none" stroke={INK} strokeWidth="36" strokeLinecap="round" />
            <path d={`M150 110Q320 ${110 + r.bend * 2} 490 110`} fill="none" stroke={r.color} strokeWidth="30" strokeLinecap="round" />
            {[150, 490].map((x) => <path key={x} d={`M${x} 36v38m-9-12 9 12 9-12`} fill="none" stroke="#1668A8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />)}
          </>
        ) : (
          <>
            <path d="M120 126h400v116H120z" fill={WATER} /><path d="M120 80v162h400V80" fill="none" {...ink} />
            <rect className="slide" x="220" width="200" height="30" rx="6" fill={r.color} {...ink} style={{ transform: `translateY(${y - 15}px)` }} />
          </>
        )}
      </Stage>
      <div className="controls">
        <Pick label="막대" options={ids} value={id} name={rodName} onChange={(v) => { setId(v); setTest(undefined); }} />
        <Pick label="해 볼 것" options={TESTS.map((t) => t.id)} value={test} name={(t) => TESTS.find((x) => x.id === t)!.name} onChange={run} />
      </div>
      <Say>{test ? `${r.name} 막대는 ${test === 'bend' ? bendSay(id) : floatSay(id)}.` : '막대를 고르고 구부리거나 물에 넣어 봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['막대', '구부리기', '물에 넣기']} rows={RODS.filter((x) => seen.some((s) => s.startsWith(x.id))).map((x) => [x.name, seen.includes(`${x.id}bend`) ? bendSay(x.id) : '', seen.includes(`${x.id}float`) ? floatSay(x.id) : ''])} />}
      {seen.length === 8 && <Ask title="물에 뜬 막대끼리 묶은 것은 무엇인가요?" options={['철과 고무', '나무와 플라스틱', '고무와 나무']} answer="나무와 플라스틱" hint="기록표의 ‘물에 넣기’ 칸을 읽어요." yes="맞아요. 물질마다 단단한 정도, 구부러지는 정도, 물에 뜨는 정도가 달라요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 물질로 나누기 ──
const THINGS: Item[] = [
  { id: 'log', name: '통나무 의자', bin: 'wood', why: '나무의 결과 나이테가 보여요.', art: art(<><path d="M14 26v34q0 10 26 10t26-10V26z" fill="#A87940" {...thin} /><ellipse cx="40" cy="26" rx="26" ry="12" fill={WOOD} {...thin} /><ellipse cx="40" cy="26" rx="14" ry="6" fill="none" stroke="#A87940" strokeWidth="2.5" /></>) },
  { id: 'pick', name: '이쑤시개', bin: 'wood', why: '나무를 가늘게 깎아서 만들었어요.', art: art([14, 32, 50].map((x) => <path key={x} d={`M${x} 68l6-60 5 1-6 60z`} fill={WOOD} {...thin} />)) },
  { id: 'nail', name: '못', bin: 'iron', why: '단단하고 반짝이는 철로 만들어요.', art: art(<path d="M28 8h24v8h-8v44l-4 12-4-12V16h-8z" fill="#A3AEBD" {...thin} />) },
  { id: 'clip', name: '클립', bin: 'iron', why: '가는 철사를 구부려서 만들었어요.', art: art(<path d="M52 24v32a12 12 0 0 1-24 0V20a9 9 0 0 1 18 0v34a5 5 0 0 1-10 0V26" fill="none" stroke="#6F7B8C" strokeWidth="4" strokeLinecap="round" />) },
  { id: 'window', name: '창문의 투명한 판', bin: 'glass', why: '투명하고 단단하지만 부딪히면 깨져요.', art: art(<><rect x="12" y="10" width="56" height="56" fill="#D9F0FA" {...thin} /><path d="M22 34l16-16M24 50l30-30" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>) },
  { id: 'marble', name: '투명한 구슬', bin: 'glass', why: '투명하고 매끈하고 단단해요. 떨어뜨리면 깨질 수 있어요.', art: art(<><circle cx="40" cy="40" r="26" fill="#D3F0E6" {...thin} /><path d="M24 48q16-26 32-14-10 16-32 14z" fill="#34A853" /><path d="M28 28q4-7 11-8" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></>) },
  { id: 'block', name: '장난감 블록', bin: 'plastic', why: '가볍고 색이 여러 가지예요. 모양을 똑같이 많이 만들 수 있어요.', art: art(<><path d="M10 30h60v36H10zM18 30V18h16v12M46 30V18h16v12" fill="#EA4335" {...thin} /></>) },
  { id: 'bottle', name: '페트병', bin: 'plastic', why: '투명하지만 가볍고, 누르면 찌그러지고 잘 깨지지 않아요.', art: art(<><path d="M33 14h14v10l9 12v32q0 4-5 4H29q-5 0-5-4V36l9-12z" fill="#DDEFFA" {...thin} /><rect x="31" y="5" width="18" height="10" fill="#4285F4" {...thin} /><path d="M24 44h32v14H24z" fill="#9CCBF0" /></>) },
];
export const Sortmat = ({ onDone }: LabProps) => <Sorter items={THINGS} bins={[{ id: 'wood', name: '나무' }, { id: 'iron', name: '철' }, { id: 'glass', name: '유리' }, { id: 'plastic', name: '플라스틱' }]} check="다 나눴어요" onDone={onDone} />;

// ── 그릇 바꾸기 ──
const BOWLS = [{ id: 'cup', name: '처음 컵', w: 110 }, { id: 'wide', name: '넓은 그릇', w: 260 }, { id: 'tall', name: '좁고 긴 컵', w: 76 }];
const POUR = ['나무 도막', '물'] as const;
export function Pour({ onDone }: LabProps) {
  const [what, setWhat] = useState<(typeof POUR)[number]>('나무 도막');
  const [at, setAt] = useState('cup');
  const [seen, setSeen] = useState<string[]>(['나무 도막cup']);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const go = (w: (typeof POUR)[number], b: string) => { setWhat(w); setAt(b); if (!seen.includes(w + b)) setSeen([...seen, w + b]); };
  const bowl = BOWLS.find((b) => b.id === at)!;
  const wet = what === '물';
  const high = (110 * 110) / bowl.w; // 넓이가 늘 같아서 부피도 같아 보여요
  const shape = (w: string) => (w === '물' ? '그릇에 따라 바뀌어요' : '그대로예요');
  return (
    <>
      <Stage label={`${bowl.name}에 ${josa(what, '을', '를')} 담았어요.`} h={290}>
        {wet && <rect x={320 - bowl.w / 2} y={250 - high} width={bowl.w} height={high} fill={WATER} />}
        <path d={`M${320 - bowl.w / 2} 54v196h${bowl.w}V54`} fill="none" {...ink} />
        {!wet && <g><rect x="292" y="194" width="56" height="56" fill={WOOD} {...ink} /><path d="M300 208h40M300 222h40M300 236h40" stroke="#A87940" strokeWidth="3" /></g>}
        {wet && at === 'cup' && <><path d="M238 140h26M376 140h26" stroke="#C8322B" strokeWidth="5" /><text x="412" y="147" fontSize="18" fontWeight="700" fill="#A93214">처음 물의 높이</text></>}
        <text x="320" y="280" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{bowl.name}</text>
      </Stage>
      <div className="controls">
        <Pick label="담을 것" options={POUR} value={what} onChange={(v) => go(v, at)} />
        <Pick label="그릇" options={BOWLS.map((b) => b.id)} value={at} name={(i) => BOWLS.find((b) => b.id === i)!.name} onChange={(v) => go(what, v)} />
      </div>
      <Say>{wet ? '물은 담은 그릇의 모양이 돼요. 물의 양은 그대로예요.' : '나무 도막은 어느 그릇에 넣어도 모양과 크기가 그대로예요.'}</Say>
      <Log title="기록표" head={['담은 것', '담아 본 그릇', '모양', '부피']} rows={POUR.filter((w) => seen.some((s) => s.startsWith(w))).map((w) => [w, `${BOWLS.filter((b) => seen.includes(w + b.id)).length}가지`, shape(w), '그대로예요'])} />
      {seen.length === 6 && <Ask title="여러 그릇에 옮긴 물을 처음 컵에 다시 담으면 물의 높이는 어떻게 되나요?" options={['처음보다 높아져요', '처음보다 낮아져요', '처음과 같아요']} answer="처음과 같아요" hint="물을 처음 컵에 다시 담고 빨간 표시와 견줘 봐요." yes="맞아요. 물의 모양은 바뀌어도 부피는 바뀌지 않아요. 이런 물질의 상태를 액체라고 해요. 나무 도막처럼 모양과 부피가 모두 그대로인 상태는 고체라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 컵 뒤집어 넣기 ──
export function Cupair({ onDone }: LabProps) {
  const [hole, setHole] = useState(false);
  const [down, setDown] = useState(false);
  const [seen, setSeen] = useState<boolean[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const push = () => { setDown(!down); if (!down && !seen.includes(hole)) setSeen([...seen, hole]); };
  const level = down && !hole ? 122 : 138;
  const top = down ? 96 : 8;
  const inside = down && !hole;
  const cap = inside ? 248 : level - 7;
  const tell = (h: boolean) => (h ? ['그대로 물 위에 떠 있어요', '들어와요'] : ['바닥까지 내려가요', '거의 들어오지 못해요']);
  return (
    <>
      <Stage label={down ? `컵을 바닥까지 눌렀어요. 병뚜껑이 ${tell(hole)[0]}.` : '물 위에 병뚜껑이 떠 있고, 그 위에 컵을 뒤집어 들고 있어요.'} h={304}>
        <path d={`M110 ${level}h420V264H110z`} fill={WATER} /><path d={`M110 ${level}h420`} stroke="#3C93C7" strokeWidth="3" />
        <path d="M110 60v204h420V60" fill="none" {...ink} />
        <g className="slide" style={{ transform: `translateY(${top}px)` }}>
          {inside && <path d="M252 4h136l14 160H238z" fill="#fff" />}
          <path d={hole ? 'M238 164 252 4h58M330 4h58l14 160' : 'M238 164 252 4h136l14 160'} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {hole && down && [0, 1].map((i) => <path key={i} d={`M${312 + i * 16}-8q-8-10 0-20 8-10 0-20`} fill="none" stroke="#1668A8" strokeWidth="4" strokeLinecap="round" />)}
        </g>
        <g className="slide" style={{ transform: `translate(320px, ${cap}px)` }}><rect x="-22" y="-9" width="44" height="18" rx="3" fill="#EA4335" {...ink} /></g>
        <text x="112" y="292" fontSize="17" fontWeight="700" fill={INK}>{hole ? '바닥에 구멍이 있는 컵' : '바닥에 구멍이 없는 컵'}</text>
      </Stage>
      <div className="controls">
        <Pick label="컵 바닥의 구멍" options={['없어요', '있어요']} value={hole ? '있어요' : '없어요'} onChange={(v) => { setHole(v === '있어요'); setDown(false); }} />
        <button type="button" className="main-button" onClick={push}>{down ? '컵 들어 올리기' : '컵을 바닥까지 누르기'}</button>
      </div>
      <Say>{down ? `병뚜껑이 ${tell(hole)[0]}. ${hole ? '컵 속 공기가 구멍으로 빠져나갔어요.' : '수조의 물 높이도 조금 높아졌어요.'}` : '컵을 누르면 병뚜껑이 어떻게 될지 먼저 예상해 봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['컵', '병뚜껑', '컵 속으로 물이']} rows={[false, true].filter((h) => seen.includes(h)).map((h) => [h ? '구멍이 있는 컵' : '구멍이 없는 컵', ...tell(h)])} />}
      {seen.length === 2 && <Ask title="구멍이 없는 컵 속에 물이 들어오지 못한 까닭은 무엇인가요?" options={['컵 속 공기가 공간을 차지해서', '병뚜껑이 물을 막아서', '컵이 물보다 무거워서']} answer="컵 속 공기가 공간을 차지해서" hint="구멍이 있는 컵에서는 무엇이 빠져나갔나요?" yes="맞아요. 공기는 눈에 보이지 않지만 공간을 차지해요. 담는 그릇에 따라 모양이 바뀌고 그 공간을 가득 채우는 상태를 기체라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 고체, 액체, 기체로 나누기 ──
const STATES: Item[] = [
  { id: 'scissors', name: '가위', bin: 'solid', why: '손으로 잡을 수 있고 모양이 그대로예요.', art: art(<><path d="M30 46 56 8M50 46 24 8" {...thin} strokeWidth="5" stroke="#8894A8" /><circle cx="24" cy="56" r="10" fill="none" stroke="#EA4335" strokeWidth="6" /><circle cx="56" cy="56" r="10" fill="none" stroke="#EA4335" strokeWidth="6" /></>) },
  { id: 'eraser', name: '지우개', bin: 'solid', why: '어디에 놓아도 모양과 부피가 그대로예요.', art: art(<><path d="M12 28h56v26H12z" fill="#fff" {...thin} /><path d="M30 28h38v26H30z" fill="#4285F4" {...thin} /></>) },
  { id: 'stone', name: '돌멩이', bin: 'solid', why: '그릇을 바꿔도 모양이 그대로예요.', art: art(<path d="M10 52q2-28 28-32 28 2 32 28-4 16-32 16T10 52z" fill="#A9B1BC" {...thin} />) },
  { id: 'milk', name: '우유', bin: 'liquid', why: '컵에 따르면 컵의 모양이 되고, 부피는 그대로예요.', art: art(<><path d="M20 32h40l-4 36H24z" fill="#fff" {...thin} /><path d="M17 10h46l-7 58H24z" fill="none" {...thin} /></>) },
  { id: 'soy', name: '간장', bin: 'liquid', why: '흘러내리고, 담는 그릇에 따라 모양이 바뀌어요.', art: art(<><path d="M32 10h16v14l9 10v34H23V34l9-10z" fill="#fff" {...thin} /><path d="M24 42h32v25H24z" fill="#4B2A1C" /></>) },
  { id: 'juice', name: '주스', bin: 'liquid', why: '컵을 기울이면 흘러요. 부피는 그대로예요.', art: art(<><path d="M20 28h40l-4 40H24z" fill="#FFB23F" /><path d="M17 14h46l-7 54H24zM48 14l8-10" fill="none" {...thin} /></>) },
  { id: 'balloon', name: '풍선 속 공기', bin: 'gas', why: '눈에 보이지 않지만 풍선 속을 가득 채워요.', art: art(<><path d="M40 60Q14 46 14 28a26 24 0 0 1 52 0Q66 46 40 60z" fill="#F7A8C0" {...thin} /><path d="M40 60v14" {...thin} /></>) },
  { id: 'tire', name: '타이어 속 공기', bin: 'gas', why: '타이어 안을 가득 채워서 바퀴가 팽팽해요.', art: art(<><circle cx="40" cy="38" r="28" fill="none" stroke={INK} strokeWidth="11" /><circle cx="40" cy="38" r="16" fill="#fff" {...thin} /><path d="M40 22v32M24 38h32" {...thin} /></>) },
];
export const Sortstate = ({ onDone }: LabProps) => <Sorter items={STATES} bins={[{ id: 'solid', name: '고체' }, { id: 'liquid', name: '액체' }, { id: 'gas', name: '기체' }]} check="다 나눴어요" onDone={onDone} />;

// ── 쓰임새 있는 물체 설계하기 ──
export const Useful = ({ onDone }: LabProps) => (
  <Designer
    where={['교실', '비 오는 날', '놀이터', '부엌']}
    trait="2. 어떤 성질을 가진 물질을 쓸까요?" traits={['단단해요', '잘 구부러져요', '물에 떠요', '투명해요', '가벼워요']}
    thing="3. 물체의 이름" thingHint="예: 미끄러지지 않는 필통"
    why="4. 부분마다 어떤 물질을 쓰고, 왜 그 물질을 골랐나요?" whyHint="예: 바닥은 고무로 만들어서 책상에서 미끄러지지 않게 해요."
    onDone={onDone}
  />
);
