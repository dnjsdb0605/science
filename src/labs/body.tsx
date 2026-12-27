import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sequencer, Slider, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { LabProps, Spot } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const BONE = '#FBF6E6';
const SKIN = '#F6D3B5';
const MEAT = '#D9695E';
const LUNG = '#F0A3A8';

/** 뼈 하나: 굵은 테두리 위에 흰 선을 겹쳐 그려요 */
const bone = (d: string, w = 10) => <g key={d}><path d={d} fill="none" stroke={INK} strokeWidth={w + 5} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={BONE} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>;

// ── 우리 몸의 뼈 ──
const BONES: Spot[] = [
  { name: '머리뼈', text: '바가지처럼 둥글어요. 머리 속을 보호해요.', x: 180, y: 46, tx: 300, ty: 40 },
  { name: '갈비뼈', text: '휘어진 뼈가 좌우로 둥글게 이어져 가슴을 둘러싸요. 심장과 폐를 보호해요.', x: 480, y: 80, tx: 352, ty: 124 },
  { name: '척추뼈', text: '짧은 뼈가 길게 이어져 기둥을 이뤄요. 몸을 지지해요.', x: 180, y: 170, tx: 318, ty: 182 },
  { name: '팔뼈', text: '위쪽은 긴뼈 한 개, 아래쪽은 긴뼈 두 개로 이루어져 있어요.', x: 500, y: 190, tx: 404, ty: 178 },
  { name: '다리뼈', text: '팔뼈보다 길고 굵어요. 몸을 지지하고 걷게 해요.', x: 480, y: 300, tx: 350, ty: 286 },
];
export function Bones({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter
        h={380} label="앞에서 본 우리 몸의 뼈예요. 머리뼈, 갈비뼈, 척추뼈, 팔뼈, 다리뼈가 이어져 있어요." spots={BONES} seen={seen} onSee={(n) => setSeen((o) => o.includes(n) ? o : [...o, n])}
        art={<>
          <path d="M320 4q34 0 34 36 0 26-18 36v10q44 4 60 22 14 40 30 112l-20 8-36-90-4 60q14 40 8 74l-4 104h-34l-10-90h-12l-10 90h-34l-4-104q-6-34 8-74l-4-60-36 90-20-8q16-72 30-112 16-18 60-22V76q-18-10-18-36 0-36 34-36z" fill={SKIN} fillOpacity=".7" />
          {bone('M320 84V210', 12)}{[94, 108, 122, 136, 150, 164, 178, 192].map((y) => <path key={y} d={`M313 ${y}h14`} stroke={INK} strokeWidth="2" />)}
          {[100, 114, 128, 142].map((y, i) => bone(`M314 ${y}Q${276 - i * 2} ${y} ${282 - i * 2} ${y + 18}M326 ${y}Q${364 + i * 2} ${y} ${358 + i * 2} ${y + 18}`, 4))}
          {bone('M276 92H364', 6)}{bone('M292 212q28 24 56 0', 14)}
          {[-1, 1].map((s) => <g key={s} transform={`translate(320 0) scale(${s} 1)`}>{bone('M50 96 72 152', 8)}{bone('M74 162 86 208M82 160 94 204', 4)}{bone('M92 214 98 232', 7)}{bone('M24 224 28 290', 11)}{bone('M24 302 26 356M32 302 34 354', 5)}{bone('M28 364H44', 6)}</g>)}
          <path d="M320 10q28 0 28 30 0 14-10 20v12h-36V60q-10-6-10-20 0-30 28-30z" fill={BONE} {...ink} /><circle cx="309" cy="42" r="7" fill={INK} /><circle cx="331" cy="42" r="7" fill={INK} /><path d="M320 50v6M308 65h24" {...thin} />
        </>}
      />
      {seen.length === BONES.length && <Ask title="뼈가 하는 일로 알맞은 것은 무엇인가요?" options={['몸을 지지하고 속의 기관을 보호해요', '음식물을 잘게 나눠요', '스스로 길이가 줄었다 늘어나요']} answer="몸을 지지하고 속의 기관을 보호해요" hint="머리뼈와 갈비뼈가 무엇을 둘러싸고 있는지 떠올려요." yes="맞아요. 뼈는 몸의 모양을 만들고 지지하며, 심장과 폐 같은 기관을 보호해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 팔을 굽히고 펴기 ──
export function Arm({ onDone }: LabProps) {
  const [a, setA] = useState(0);
  const [seen, setSeen] = useState<string[]>(['펴기']);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const move = (v: number) => {
    setA(v);
    const k = v >= 10 ? '굽히기' : v <= 0 ? '펴기' : '';
    if (k && !seen.includes(k)) setSeen([...seen, k]);
  };
  const t = (a * 11 * Math.PI) / 180;
  const at = (d: number, up = 0) => [330 + d * Math.cos(t) - up * Math.sin(t), 210 - d * Math.sin(t) - up * Math.cos(t)];
  const [hx, hy] = at(166);
  const [ix, iy] = at(44, 8);
  const [ox, oy] = at(-14, -10);
  const fat = 26 + a * 4.2;
  const slim = 44 - a * 2;
  const state = a >= 10 ? '굽혔어요' : a <= 0 ? '폈어요' : '굽히는 중이에요';
  return (
    <>
      <Stage label={`팔을 ${state}. 안쪽 근육은 ${a > 5 ? '줄어들어 볼록하고' : '늘어나 있고'} 바깥쪽 근육은 ${a > 5 ? '늘어나 있어요' : '줄어들어 있어요'}.`} h={310}>
        <path d={`M70 210H330L${hx} ${hy}`} fill="none" stroke={SKIN} strokeWidth="92" strokeLinecap="round" strokeLinejoin="round" />
        {bone(`M90 210H318`, 18)}{bone(`M${at(12)[0]} ${at(12)[1]}L${at(148)[0]} ${at(148)[1]}`, 15)}
        <circle cx="330" cy="210" r="13" fill={BONE} {...ink} />
        <path d={`M120 198Q${215} ${198 - fat * 1.7} ${ix} ${iy}Q215 ${206 - fat * 0.1} 120 198z`} fill={MEAT} {...ink} />
        <path d={`M120 222Q215 ${222 + slim * 1.5} ${ox} ${oy}Q215 ${216 + slim * 0.1} 120 222z`} fill="#B9524A" {...ink} />
        <circle cx={hx} cy={hy} r="25" fill={SKIN} {...ink} />
        <text x="150" y="60" fontSize="19" fontWeight="700" fill={INK}>안쪽 근육</text><path d={`M190 68L${200} ${196 - fat * 0.7}`} stroke={INK} strokeWidth="2.5" />
        <text x="130" y="298" fontSize="19" fontWeight="700" fill={INK}>바깥쪽 근육</text><path d={`M190 278L200 ${224 + slim * 0.5}`} stroke={INK} strokeWidth="2.5" />
      </Stage>
      <div className="controls"><Slider label="팔 움직이기" min={0} max={10} value={a} onChange={move} show={state} /></div>
      <Say>{a >= 10 ? '안쪽 근육은 줄어들어 볼록해지고, 바깥쪽 근육은 늘어났어요.' : a <= 0 ? '안쪽 근육은 늘어나고, 바깥쪽 근육은 줄어들었어요.' : '두 근육의 길이가 어떻게 달라지는지 봐요.'}</Say>
      <Log title="기록표" head={['팔', '안쪽 근육', '바깥쪽 근육']} rows={[['폈을 때', '늘어나요', '줄어들어요'], ...(seen.includes('굽히기') ? [['굽혔을 때', '줄어들어요', '늘어나요']] : [])]} />
      {seen.length === 2 && <Ask title="팔이 굽혀지고 펴지는 까닭은 무엇인가요?" options={['뼈가 휘어져요', '뼈에 붙은 근육이 줄어들고 늘어나요', '피부가 뼈를 밀어요']} answer="뼈에 붙은 근육이 줄어들고 늘어나요" hint="움직이는 동안 길이가 달라진 것은 무엇이었나요?" yes="맞아요. 근육이 줄어들거나 늘어나면서 뼈를 움직여요. 뼈의 모양은 그대로예요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 음식물이 지나는 길 ──
const TUBE = '#F2B9A6';
const stomach = art(<path d="M26 4v14Q8 30 14 50q8 22 32 18 24-6 20-34-4-18-20-14-8 4-10-2V4z" fill={TUBE} {...thin} />);
const smallGut = art(<><path d="M14 14h46q10 0 10 9t-10 9H22q-10 0-10 9t10 9h38q10 0 10 9t-10 9H16" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" /><path d="M14 14h46q10 0 10 9t-10 9H22q-10 0-10 9t10 9h38q10 0 10 9t-10 9H16" fill="none" stroke={TUBE} strokeWidth="9" strokeLinecap="round" /></>);
const bigGut = art(<><path d="M18 64V20q0-8 8-8h28q8 0 8 8v36q0 8-10 8H42v8" fill="none" stroke={INK} strokeWidth="19" strokeLinejoin="round" /><path d="M18 64V20q0-8 8-8h28q8 0 8 8v36q0 8-10 8H42v8" fill="none" stroke="#D98E7C" strokeWidth="14" strokeLinejoin="round" /></>);
const PATH = [
  { name: '입', hint: '음식물을 이로 잘게 부수는 곳에서 시작해요.', art: art(<><path d="M6 36q16-20 34-10 18-10 34 10-16 28-34 28T6 36z" fill={MEAT} {...thin} /><path d="M14 37q26-8 52 0-26 8-52 0z" fill="#fff" {...thin} /></>) },
  { name: '식도', hint: '입에서 삼킨 음식물은 긴 관을 지나 위로 가요.', art: art(<><path d="M30 4h20v68H30z" fill={TUBE} {...thin} /><circle cx="40" cy="34" r="7" fill="#9A6432" /><path d="M40 48v14m-5-6 5 6 5-6" fill="none" {...thin} /></>) },
  { name: '위', hint: '식도와 이어진 주머니처럼 생긴 곳이에요.', art: stomach },
  { name: '작은창자', hint: '위 다음에는 꼬불꼬불하고 긴 관이 이어져요. 영양소를 흡수해요.', art: smallGut },
  { name: '큰창자', hint: '작은창자를 둘러싼 굵은 관이에요. 남은 찌꺼기에서 물을 흡수해요.', art: bigGut },
  { name: '항문', hint: '맨 마지막에 찌꺼기가 몸 밖으로 나가요.', art: art(<><path d="M28 4h24v40H28z" fill="#D98E7C" {...thin} /><path d="M20 44h40q-4 14-20 14T20 44z" fill={SKIN} {...thin} /><path d="M40 60v12m-5-6 5 6 5-6" fill="none" {...thin} /></>) },
];
export const Digest = ({ onDone }: LabProps) => <Sequencer steps={PATH} onDone={onDone} ask="밥을 한 숟가락 먹었어요. 음식물이 지나는 차례대로 눌러요." />;

// ── 숨을 들이쉬고 내쉬기 ──
const BREATHS = ['들이쉬기', '내쉬기'] as const;
export function Breath({ onDone }: LabProps) {
  const [b, setB] = useState<(typeof BREATHS)[number]>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const inn = b === BREATHS[0];
  const s = inn ? 1.14 : 0.94;
  return (
    <>
      <Stage label={!b ? '코와 기관, 기관지, 폐가 이어져 있어요.' : inn ? '공기가 코로 들어와 폐가 커졌어요.' : '공기가 코로 나가 폐가 작아졌어요.'} h={340}>
        <path d="M232 330V204q0-46 62-54V116q-34-16-34-60Q262 6 320 6q50 0 54 44l14 26-14 6q0 34-28 36v32q62 8 62 54v126z" fill={SKIN} {...thin} />
        <g className="turn slow" style={{ transform: `scaleX(${inn ? 1.08 : 1})`, transformOrigin: '320px 240px' }}><path d="M238 204q82-38 164 0l3 126H235z" fill="#F9E1CB" stroke="none" /></g>
        <path d="M374 64Q330 62 326 90v96M326 180l-26 30M326 180l26 30" fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" /><path d="M374 64Q330 62 326 90v96M326 180l-26 30M326 180l26 30" fill="none" stroke="#DCEEF7" strokeWidth="11" strokeLinecap="round" />
        {[-1, 1].map((k) => <g key={k} transform="translate(326 250)"><path className="turn slow" d={`M${k * 10}-34Q${k * 18}-64 ${k * 38}-50 ${k * 62}-10 ${k * 56} 48 ${k * 30} 60 ${k * 10} 38z`} fill={LUNG} {...ink} style={{ transform: `scale(${s})` }} /><path d={`M${k * 20}-34l${k * 14} 30M${k * 22}-26l${k * 4} 44`} fill="none" stroke="#DCEEF7" strokeWidth="6" strokeLinecap="round" /></g>)}
        {b && <path d={inn ? 'M470 58h-66m16-14-18 14 18 14' : 'M404 58h66m-16-14 18 14-18 14'} fill="none" stroke="#1668A8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />}
        {[['코', 480, 100, 380, 72], ['기관', 480, 140, 336, 130], ['기관지', 150, 170, 306, 202], ['폐', 150, 260, 280, 258]].map(([n, x, y, tx, ty]) => <g key={n}><path d={`M${x} ${y}L${tx} ${ty}`} stroke={INK} strokeWidth="2.5" /><rect x={+x - (+x < 320 ? 84 : 0)} y={+y - 18} width="84" height="36" fill="#fff" {...thin} /><text x={+x + (+x < 320 ? -42 : 42)} y={+y + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{n}</text></g>)}
      </Stage>
      <div className="controls"><Pick label="숨쉬기" options={BREATHS} value={b} onChange={(v) => { setB(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{!b ? '숨을 들이쉬고 내쉬어 봐요. 가슴에 손을 대고 함께 해도 좋아요.' : inn ? '공기가 코, 기관, 기관지를 지나 폐로 들어왔어요. 폐가 커지고 가슴이 부풀었어요.' : '공기가 폐, 기관지, 기관, 코를 지나 나갔어요. 폐가 작아지고 가슴이 내려갔어요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['숨쉬기', '공기가 지나는 길', '폐와 가슴']} rows={BREATHS.filter((x) => seen.includes(x)).map((x) => x === BREATHS[0] ? [x, '코 → 기관 → 기관지 → 폐', '커져요'] : [x, '폐 → 기관지 → 기관 → 코', '작아져요'])} />}
      {seen.length === 2 && <Ask title="폐가 하는 일은 무엇인가요?" options={['산소를 받아들이고 이산화 탄소를 내보내요', '음식물을 잘게 나눠요', '혈액 속 노폐물을 걸러 오줌을 만들어요']} answer="산소를 받아들이고 이산화 탄소를 내보내요" hint="숨을 쉴 때 드나든 것은 무엇이었나요?" yes="맞아요. 폐에서 몸에 필요한 산소를 받아들이고, 몸에서 생긴 이산화 탄소를 내보내요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 심장 펌프 ──
const BEATS = ['느리게', '빠르게'] as const;
export function Blood({ onDone }: LabProps) {
  const [v, setV] = useState<(typeof BEATS)[number]>();
  const [ran, setRan] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const done = !!v && ran.includes(v);
  const level = !done ? 0 : v === BEATS[0] ? 2 : 6;
  return (
    <>
      <Stage label={done ? `펌프를 ${v} 눌렀더니 붉은 물이 ${level}칸 옮겨졌어요.` : '붉은 물이 든 수조와 빈 수조가 펌프와 관으로 이어져 있어요.'} h={300}>
        <path d="M120 200V90q0-20 20-20h360q20 0 20 20v120" fill="none" stroke={INK} strokeWidth="19" strokeLinejoin="round" /><path d="M120 200V90q0-20 20-20h360q20 0 20 20v120" fill="none" stroke={done ? '#D9324A' : '#EEF3F8'} strokeWidth="13" strokeLinejoin="round" />
        {[[120, 8 - level], [520, level]].map(([x, n]) => <g key={x}><path d={`M${x - 80} ${280 - n * 16}h160v${n * 16}H${x - 80}z`} fill="#D9324A" fillOpacity=".75" /><path d={`M${x - 80} 134v146h160V134`} fill="none" {...ink} />{[1, 2, 3, 4, 5, 6, 7, 8].map((k) => <path key={k} d={`M${x + 62} ${280 - k * 16}h18`} stroke={INK} strokeWidth="2" />)}</g>)}
        <path d="M320 24q-26-22-46 0-18 26 46 78 64-52 46-78-20-22-46 0z" fill="#E77A7A" {...ink} /><text x="320" y="62" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>펌프</text>
        {done && (v === BEATS[0] ? [220] : [180, 220, 420, 460]).map((x) => <path key={x} d={`M${x - 10} 60l12 10-12 10`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />)}
        <text x="320" y="190" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{done ? `옮겨진 물 ${level}칸` : '1분 동안 눌러요'}</text>
      </Stage>
      <div className="controls">
        <Pick label="펌프를 누르는 빠르기" options={BEATS} value={v} onChange={setV} />
        <button type="button" className="main-button" disabled={!v || done} onClick={() => setRan([...ran, v!])}>1분 동안 누르기</button>
      </div>
      <Say>{!v ? '펌프는 심장, 관은 혈관, 붉은 물은 혈액을 나타내요.' : !done ? `펌프를 ${v} 눌러 봐요. 누르는 시간은 똑같이 1분이에요.` : v === BEATS[0] ? '붉은 물이 천천히 흐르고 적게 옮겨졌어요.' : '붉은 물이 빠르게 흐르고 많이 옮겨졌어요.'}</Say>
      {ran.length > 0 && <Log title="기록표" head={['누르는 빠르기', '물이 흐르는 빠르기', '옮겨진 양']} rows={BEATS.filter((x) => ran.includes(x)).map((x) => x === BEATS[0] ? [x, '느려요', '2칸'] : [x, '빨라요', '6칸'])} />}
      {ran.length === 2 && <Ask title="심장이 빨리 뛰면 혈액은 어떻게 될까요?" options={['혈액이 멈춰요', '빨리 흐르고 더 많이 옮겨져요', '혈액이 폐에만 있어요']} answer="빨리 흐르고 더 많이 옮겨져요" hint="펌프를 빠르게 눌렀을 때의 결과를 봐요." yes="맞아요. 심장은 펌프처럼 움직여 혈액을 온몸으로 보내요. 혈액은 영양소와 산소를 나르고 온몸을 돌아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 기관과 하는 일 ──
const lungs = art(<><path d="M40 4v26M40 28l-10 10M40 28l10 10" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" /><path d="M34 32Q24 18 14 34 4 54 10 70q18 2 24-10zM46 32q10-14 20 2 10 20 4 36-18 2-24-10z" fill={LUNG} {...thin} /></>);
const heart = art(<path d="M40 20Q26 0 12 14 0 32 40 72 80 32 68 14 54 0 40 20z" fill="#D9453E" {...thin} />);
const PARTS = [
  { id: 'gut', from: '위와 작은창자', to: '음식물을 잘게 나누고 영양소를 흡수해요', why: '위가 음식물을 잘게 나누고, 작은창자가 더 잘게 나눠 영양소를 흡수해요.', art: stomach },
  { id: 'lung', from: '폐', to: '산소를 받아들이고 이산화 탄소를 내보내요', why: '숨을 들이쉬고 내쉴 때 산소와 이산화 탄소가 드나들어요.', art: lungs },
  { id: 'heart', from: '심장', to: '펌프처럼 움직여 혈액을 온몸으로 보내요', why: '심장이 뛰는 힘으로 혈액이 혈관을 따라 온몸을 돌아요.', art: heart },
  { id: 'kidney', from: '콩팥', to: '혈액 속 노폐물을 걸러 오줌을 만들어요', why: '등허리 양쪽에 하나씩 있고, 강낭콩처럼 생겼어요.', art: art(<><path d="M28 8Q4 10 6 38q4 28 24 26 12-4 4-18-6-10 2-20Q42 8 28 8zM52 8q24 2 22 30-4 28-24 26-12-4-4-18 6-10-2-20-6-18 8-18z" fill="#A8483E" {...thin} /></>) },
  { id: 'bladder', from: '방광', to: '오줌을 모았다가 몸 밖으로 내보내요', why: '콩팥에서 만든 오줌이 관을 지나 방광에 모여요.', art: art(<><path d="M20 4q2 20 10 26M60 4q-2 20-10 26" fill="none" {...ink} /><path d="M40 24q28 0 26 24-4 16-18 18v8H32v-8q-14-2-18-18-2-24 26-24z" fill="#F0D9A0" {...thin} /><path d="M18 48q22 8 44 0-4 14-18 15h-8Q22 62 18 48z" fill="#E9C22E" /></>) },
];
export const Parts = ({ onDone }: LabProps) => <Matcher left="기관" right="하는 일" pairs={PARTS} onDone={onDone} />;

// ── 운동할 때 우리 몸 ──
const MOMENTS = [
  { name: '운동하기 전', beat: 70, heat: '36.6 ℃' },
  { name: '운동한 바로 뒤', beat: 110, heat: '37.0 ℃' },
  { name: '5분 쉰 뒤', beat: 72, heat: '36.6 ℃' },
];
export function Exercise({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const x = MOMENTS[n];
  const run = n === 1;
  return (
    <>
      <Stage label={`${x.name}: 맥박은 1분에 ${x.beat}번, 체온은 ${x.heat}예요.`} h={300}>
        <path d="M0 262h640v38H0z" fill="#C8D9A4" />
        <g transform="translate(150 0)">
          <circle cx="0" cy="66" r="34" fill={run ? '#F3A98E' : SKIN} {...ink} /><path d="M-34 60Q-30 26 2 30q30 2 32 26-32-12-68 4z" fill={INK} /><circle cx="14" cy="68" r="3.5" fill={INK} /><path d={run ? 'M8 82q8 8 14 0z' : 'M8 82q8 5 14-1'} fill={run ? INK : 'none'} {...thin} />
          <path d={run ? 'M0 104v82M0 120l-46 26 20 34M0 120l44 30 30-28M0 186l-50 26-44-10M0 186l44 34-10 42' : 'M0 104v82M0 118l-30 60M0 118l30 60M0 186l-18 74M0 186l18 74'} fill="none" stroke={INK} strokeWidth="25" strokeLinecap="round" strokeLinejoin="round" /><path d="M0 108v76" stroke="#4285F4" strokeWidth="19" strokeLinecap="round" />
          {run && [[-54, 40], [50, 34], [58, 74]].map(([a, b]) => <path key={a} d={`M${a} ${b}q-7 10 0 14 7-4 0-14z`} fill="#BFE4F5" stroke="#1668A8" strokeWidth="2" />)}
        </g>
        <rect x="300" y="30" width="310" height="200" fill="#fff" {...ink} /><text x="455" y="66" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>{x.name}</text>
        <g transform="translate(322 88) scale(.6)"><path d="M40 20Q26 0 12 14 0 32 40 72 80 32 68 14 54 0 40 20z" fill="#D9453E" {...ink} /></g><text x="390" y="118" fontSize="22" fontWeight="700" fill={INK}>맥박 1분에 {x.beat}번</text>
        <path d="M340 158v38a12 12 0 1 0 12 0v-38a6 6 0 0 0-12 0z" fill="#fff" {...thin} /><circle cx="346" cy="206" r="8" fill="#D9453E" /><path d="M346 206v-32" stroke="#D9453E" strokeWidth="5" /><text x="390" y="196" fontSize="22" fontWeight="700" fill={INK}>체온 {x.heat}</text>
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 2} onClick={() => setN(n + 1)}>{n === 0 ? '제자리 달리기 1분 하기' : '5분 쉬기'}</button></div>
      <Say>{['가만히 앉아 쉬고 있을 때예요.', '얼굴이 붉어지고 땀이 나요. 숨도 가빠졌어요.', '쉬었더니 맥박과 체온이 운동하기 전과 비슷해졌어요.'][n]}</Say>
      <Log title="기록표" head={['때', '1분 동안 맥박', '체온']} rows={MOMENTS.slice(0, n + 1).map((m) => [m.name, `${m.beat}번`, m.heat])} />
      {n === 2 && <Ask title="운동할 때 심장이 빨리 뛰는 까닭은 무엇일까요?" options={['산소와 영양소를 온몸에 더 많이 보내려고', '음식물을 더 많이 먹으려고', '뼈를 더 굵게 하려고']} answer="산소와 영양소를 온몸에 더 많이 보내려고" hint="펌프를 빨리 누르면 붉은 물이 어떻게 됐는지 떠올려요." yes="맞아요. 근육이 움직이려면 산소와 영양소가 많이 필요해요. 그래서 숨도 가빠지고 심장도 빨리 뛰어요. 여러 기관이 함께 일해요." onRight={() => setRight(true)} />}
      <p className="warn"><b>꼭 지켜요.</b> 직접 해 볼 때 몸이 불편한 친구는 기록하는 일을 맡아요. 어지럽거나 가슴이 아프면 바로 멈추고 선생님께 말해요.</p>
    </>
  );
}

// ── 건강을 지키는 생활 ──
const CARE = [
  { id: 'gut', from: '변비 (소화와 배출)', to: '채소와 물을 충분히 먹고 몸을 움직여요', why: '채소와 물은 큰창자에 있는 찌꺼기가 잘 나가게 도와요.', art: bigGut },
  { id: 'blood', from: '고혈압 (순환)', to: '짠 음식을 줄이고 꾸준히 운동해요', why: '싱겁게 먹고 운동하는 습관이 심장과 혈관을 건강하게 해요.', art: heart },
  { id: 'cold', from: '감기 (호흡)', to: '손을 깨끗이 씻고 기침할 때 입을 가려요', why: '손 씻기와 기침 예절은 병이 옮는 것을 막아 줘요.', art: lungs },
  { id: 'bladder', from: '방광염 (배설)', to: '오줌을 오래 참지 않아요', why: '물을 알맞게 마시고 오줌을 참지 않는 습관이 방광을 건강하게 해요.', art: PARTS[4].art },
];
export const Care = ({ onDone }: LabProps) => <><Matcher left="질병" right="예방을 돕는 생활" pairs={CARE} onDone={onDone} /><p>몸이 아플 때에는 어른께 말씀드리고 병원에서 진료를 받아요.</p></>;
