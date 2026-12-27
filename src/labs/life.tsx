import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Fair, INK, Log, Pick, Say, Sequencer, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps, Setting } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const G = '#69A85B';
const DG = '#3F7D3A';
const SOIL = '#8F6440';

// ── 배추흰나비의 한살이 ──
const wings = (s: number) => <g transform={`scale(${s})`}><path d="M0 0Q-52-62-84-40-86-2-10 12zM0 0q52-62 84-40 2 38-74 52z" fill="#FFFDF2" {...ink} /><path d="M-6 10q-56 2-52 38 34 18 54-26zM6 10q56 2 52 38-34 18-54-26z" fill="#FFF6D2" {...ink} /><path d="M-84-40q12-12 32-6-14 10-31 22zM84-40q-12-12-32-6 14 10 31 22z" fill="#4A4A52" /><circle cx="-44" cy="-14" r="6" fill="#4A4A52" /><circle cx="44" cy="-14" r="6" fill="#4A4A52" /><ellipse cy="10" rx="7" ry="30" fill="#5C5A66" {...ink} /><path d="M-3-18q-6-18-18-24M3-18q6-18 18-24" fill="none" {...ink} /></g>;
const worm = (n: number, r: number, fill: string) => <g>{Array.from({ length: n }, (_, i) => <circle key={i} cx={(i - (n - 1) / 2) * r * 1.25} cy={i % 2 ? 0 : -r * 0.12} r={r} fill={fill} {...thin} />)}<circle cx={((n - 1) / 2) * r * 1.25 + r * 0.45} cy={-r * 0.3} r={Math.max(2, r * 0.14)} fill={INK} /></g>;
const LIFE: { day: number; name: string; size: string; see: string; draw: ReactNode }[] = [
  { day: 0, name: '알', size: '약 1 mm', see: '배춧잎에 붙어 있어요. 길쭉하고 세로줄이 있어요. 움직이지 않아요.', draw: <><path d="M-22 40Q-32-20 0-56 32-20 22 40z" fill="#F4DE8C" {...ink} /><path d="M-10 38q-6-50 4-82M10 38Q16-12 6-44" fill="none" stroke="#B08D2C" strokeWidth="3" /></> },
  { day: 4, name: '갓 나온 애벌레', size: '약 2 mm', see: '알에서 나온 애벌레는 연한 노란색이에요. 알껍데기를 먹어요.', draw: worm(7, 13, '#F1DF8B') },
  { day: 11, name: '초록 애벌레', size: '약 15 mm', see: '잎을 먹고 초록색이 됐어요. 허물을 벗으며 자라요.', draw: worm(9, 19, '#8CC46C') },
  { day: 19, name: '다 자란 애벌레', size: '약 30 mm', see: '허물을 네 번 벗고 많이 자랐어요. 이제 번데기가 될 곳을 찾아요.', draw: worm(11, 25, '#6FB04E') },
  { day: 21, name: '번데기', size: '약 25 mm', see: '한곳에 붙어 움직이지 않아요. 먹지도 않고 자라지도 않아요.', draw: <><path d="M-92 12Q-70-12-42-16-24-46 0-42 24-38 34-20 64-14 92 4 60 24 10 26-50 28-92 12z" fill="#B9CF8A" {...ink} /><path d="M-42-14q-8 20-2 38M34-20q-6 24 0 44M54-14q-5 18 0 34M72-6q-4 12-1 20" fill="none" stroke="#6D8545" strokeWidth="3" /><path d="M4-41Q-20-6-6 26" fill="none" stroke="#fff" strokeWidth="3" /></> },
  { day: 29, name: '어른벌레', size: '날개를 펴면 약 50 mm', see: '날개 두 쌍과 다리 세 쌍이 있어요. 짝짓기를 하고 암컷이 알을 낳아요.', draw: wings(1.2) },
];
export function Butterfly({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const x = LIFE[n];
  return (
    <>
      <Stage label={`${x.day}일째, ${x.name}. ${x.see}`} h={300}>
        <path d="M40 190Q90 90 320 96t280 84Q540 282 320 276T40 190z" fill="#BFDDA0" stroke={DG} strokeWidth="4" /><path d="M44 190q270-30 550-10M200 178l-40-50M320 170l-26-68M440 170l30-58M220 180l-30 66M340 176l-20 92M460 176l34 78" fill="none" stroke="#8DB96C" strokeWidth="5" />
        <g transform="translate(320 176)" key={n}>{x.draw}</g>
        <rect x="16" y="14" width="130" height="40" fill={INK} /><text x="81" y="41" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">{x.day ? `${x.day}일째` : '첫날'}</text>
        <text x="624" y="40" textAnchor="end" fontSize="20" fontWeight="700" fill={INK}>{x.name}</text>
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === LIFE.length - 1} onClick={() => setN(n + 1)}>며칠 뒤 보기</button></div>
      <Say>{x.see}</Say>
      <Log title="관찰 기록" head={['날', '모습', '크기']} rows={LIFE.slice(0, n + 1).map((l) => [l.day ? `${l.day}일째` : '첫날', l.name, l.size])} />
      {n === LIFE.length - 1 && <Ask title="기록에서 몸이 눈에 띄게 자란 때는 언제인가요?" options={['알일 때', '애벌레일 때', '번데기일 때']} answer="애벌레일 때" hint="크기를 적은 칸을 차례로 견줘 봐요." yes="맞아요. 애벌레는 먹이를 먹고 허물을 벗으며 자라요. 번데기는 먹지 않고 자라지 않아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 번데기를 거칠까? ──
const bug = (fill: string, more: ReactNode) => art(<><path d="M16 26l12 8M12 44h14M16 62l12-8M64 26l-12 8M68 44H54M64 62l-12-8" fill="none" {...ink} strokeWidth="2.5" /><circle cx="40" cy="18" r="9" fill={INK} /><ellipse cx="40" cy="44" rx="18" ry="24" fill={fill} {...thin} />{more}</>);
const PUPA: Item[] = [
  { id: 'butter', name: '배추흰나비', bin: 'yes', why: '앞 실험에서 본 것처럼 번데기를 거쳐요.', art: art(<g transform="translate(40 36)">{wings(0.42)}</g>) },
  { id: 'rhino', name: '장수풍뎅이', bin: 'yes', why: '땅속에서 번데기로 지낸 뒤 어른벌레가 돼요.', art: bug('#6B3F26', <><path d="M40 22v46" stroke={INK} strokeWidth="2" /><path d="M40 12V2M34 2l6 5 6-5" fill="none" {...ink} strokeWidth="3" /></>) },
  { id: 'lady', name: '무당벌레', bin: 'yes', why: '애벌레가 잎에 붙어 번데기가 돼요.', art: bug('#D8452F', <><path d="M40 20v48" stroke={INK} strokeWidth="2" />{[[31, 34], [49, 34], [30, 50], [50, 50]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill={INK} />)}</>) },
  { id: 'dragon', name: '잠자리', bin: 'no', why: '물속에서 살던 애벌레가 물 밖으로 나와 바로 어른벌레가 돼요.', art: art(<><path d="M40 22Q14 8 4 18q8 12 36 10zM40 22q26-14 36-4-8 12-36 10zM40 32Q14 30 8 42q12 8 32-4zM40 32q26-2 32 10-12 8-32-4z" fill="#DCEEF7" {...thin} /><path d="M40 14v58" stroke={INK} strokeWidth="8" strokeLinecap="round" /><path d="M40 24v46" stroke="#C8501C" strokeWidth="4" strokeLinecap="round" /><circle cx="40" cy="12" r="8" fill="#5B8F3A" {...thin} /></>) },
  { id: 'mantis', name: '사마귀', bin: 'no', why: '알에서 나온 애벌레가 어른벌레와 닮았고, 허물을 벗으며 자라 어른벌레가 돼요.', art: art(<><path d="M24 24 66 66" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d="M24 24 66 66" stroke={G} strokeWidth="8" strokeLinecap="round" /><path d="M12 14l22-4-8 18z" fill={G} {...thin} /><path d="M30 30 14 42l2 16M34 34 26 50l6 14M48 48l-8 24M54 54l16-6 4 14" fill="none" stroke={DG} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" /></>) },
  { id: 'hopper', name: '메뚜기', bin: 'no', why: '애벌레와 어른벌레의 모습이 비슷하고 번데기가 없어요.', art: art(<><path d="M8 40Q12 26 30 30l42 14q-30 14-56 8z" fill="#9DC05A" {...thin} /><path d="M34 46 54 16l14 52M22 52l-6 16M32 54l4 14" fill="none" stroke={DG} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /><circle cx="16" cy="38" r="3" fill={INK} /><path d="M14 30 4 14" {...thin} /></>) },
];
export const Pupa = ({ onDone }: LabProps) => <Sorter items={PUPA} bins={[{ id: 'yes', name: '번데기를 거쳐요' }, { id: 'no', name: '번데기를 거치지 않아요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 닭, 개구리, 개의 한살이 ──
const egg = art(<path d="M40 8q24 26 20 44-6 18-20 18t-20-18Q16 34 40 8z" fill="#F6E3C8" {...thin} />);
const chick = (fill: string, s: number, comb: boolean) => art(<g transform={`translate(${40 - 40 * s} ${74 - 74 * s}) scale(${s})`}><path d="M14 40q0-14 14-14 4-16 18-16 14 0 14 14 0 8-4 12 10 6 8 18-4 14-24 14-26 0-26-28z" fill={fill} {...thin} /><path d="M58 22l12 4-12 5z" fill="#F2A12E" {...thin} /><circle cx="50" cy="20" r="3" fill={INK} /><path d="M34 68v6M46 68v6" {...thin} />{comb && <path d="M38 12q0-10 6-6 4-8 8 0 7-2 5 8z" fill="#D8322B" {...thin} />}</g>);
const frogArt = art(<><path d="M10 58q-4-20 20-28-2-14 8-14 6 0 8 8 12-6 16 4 6 16-6 26l12 14H10z" fill={G} {...thin} /><circle cx="38" cy="22" r="4" fill={INK} /><circle cx="56" cy="26" r="3" fill={INK} /><path d="M46 38q8 4 14-2" fill="none" {...thin} /></>);
const tad = (legs: number) => art(<><path d="M34 38q20-14 42-6-10 12-40 14z" fill="#6D7A55" {...thin} /><ellipse cx="24" cy="38" rx="20" ry="15" fill="#6D7A55" {...thin} /><circle cx="14" cy="33" r="3" fill="#fff" />{legs > 0 && <path d="M40 48l10 10-4 10" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />}{legs > 1 && <path d="M18 52l-8 8 2 8" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />}</>);
const dog = (s: number, eyes: boolean) => art(<g transform={`translate(${40 - 40 * s} ${74 - 74 * s}) scale(${s})`}><path d="M10 70V44q0-10 14-10h20V18q2-12 16-10l14 12-6 8-6 2v40h-8V54H26v16z" fill="#D9A66B" {...thin} /><path d="M46 10q-8 4-6 18 8 0 10-10z" fill="#8F5F32" {...thin} />{eyes ? <circle cx="58" cy="17" r="3" fill={INK} /> : <path d="M54 18h8" {...thin} />}<path d="M10 44Q0 36 4 26" fill="none" {...ink} /></g>);
const BEASTS = {
  닭: [
    { name: '알', hint: '닭은 무엇에서 태어날까요?', art: egg },
    { name: '병아리', hint: '알을 깨고 나온 모습은 솜털로 덮여 있어요.', art: chick('#F8D94E', 0.62, false) },
    { name: '큰 병아리', hint: '솜털이 깃털로 바뀌며 자라요.', art: chick('#EBD7AE', 0.8, false) },
    { name: '다 자란 닭', hint: '맨 마지막에 볏이 커지고 알을 낳을 수 있어요.', art: chick('#fff', 1, true) },
  ],
  개구리: [
    { name: '알', hint: '개구리는 물속에 무엇을 낳을까요?', art: art(<>{[[24, 26], [46, 20], [60, 38], [38, 42], [20, 50], [54, 60], [34, 62]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="12" fill="#DCEEF7" {...thin} /><circle cx={x} cy={y} r="4" fill={INK} /></g>)}</>) },
    { name: '올챙이', hint: '알에서 나오면 꼬리로 헤엄쳐요.', art: tad(0) },
    { name: '뒷다리가 나온 올챙이', hint: '올챙이는 다리가 하나씩 생겨요. 뒷다리가 먼저 나와요.', art: tad(1) },
    { name: '앞다리도 나온 올챙이', hint: '뒷다리 다음에 앞다리가 나와요.', art: tad(2) },
    { name: '다 자란 개구리', hint: '꼬리가 없어지면 땅에서도 살아요.', art: frogArt },
  ],
  개: [
    { name: '갓 태어난 강아지', hint: '개는 알이 아니라 새끼를 낳아요. 갓 태어나면 눈을 뜨지 못해요.', art: dog(0.55, false) },
    { name: '큰 강아지', hint: '젖을 먹다가 이빨이 나면 먹이를 씹어 먹어요.', art: dog(0.78, true) },
    { name: '다 자란 개', hint: '맨 마지막에 짝짓기를 하고 새끼를 낳을 수 있어요.', art: dog(1, true) },
  ],
};
type Beast = keyof typeof BEASTS;
const NAMES = Object.keys(BEASTS) as Beast[];
export function Stages({ onDone }: LabProps) {
  const [who, setWho] = useState<Beast>('닭');
  const [got, setGot] = useState<Beast[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Pick label="동물" options={NAMES} value={who} onChange={setWho} name={(b) => got.includes(b) ? `${b} (했어요)` : b} />
      <Sequencer key={who} steps={BEASTS[who]} ask="태어나서 자라는 차례대로 눌러요. 맨 처음은 무엇일까요?" onDone={() => setGot((o) => o.includes(who) ? o : [...o, who])} />
      {got.length === 3 ? <Ask title="세 동물 가운데 새끼를 낳는 동물은 무엇인가요?" options={NAMES} answer="개" hint="한살이의 맨 처음이 알이 아닌 동물을 찾아요." yes="맞아요. 닭과 개구리는 알을 낳고, 개는 새끼를 낳아요." onRight={() => setRight(true)} /> : got.length > 0 && <p>동물 {3 - got.length}가지가 남았어요. 위에서 다른 동물을 골라요.</p>}
    </>
  );
}

// ── 씨가 싹트는 조건 ──
const FACT_W = { id: 'water', name: '물', yes: '물을 줘요', no: '물을 주지 않아요' };
const seed = (x: number, y: number) => <path key={x} d={`M${x - 15} ${y}q0-14 16-14 18 0 16 14-2 10-14 8-4-4-8 0-10 2-10-8z`} fill="#A3442F" {...thin} />;
export function Sprout({ onDone }: LabProps) {
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const good = (s: Setting) => s.water && s.warm;
  return (
    <Fair
      factors={[FACT_W, { id: 'warm', name: '온도', yes: '따뜻한 곳', no: '냉장고 안' }]} things={['가 접시', '나 접시']} wait="일주일 뒤 보기" before="탈지면을 깐 접시 두 개에 강낭콩 씨가 세 알씩 있어요."
      good={good} tell={(s) => good(s) ? '싹이 텄어요' : '싹이 트지 않았어요'}
      art={(s, after) => <>
        <path d="M-116 206h232q-8 48-46 48H-70q-38 0-46-48z" fill="#fff" {...ink} /><path d="M-104 206q104-26 208 0-6 22-22 24H-82q-18-4-22-24z" fill={s.water ? '#CDE6F3' : '#F4F1EA'} {...thin} />
        {[-56, 0, 56].map((x) => <g key={x}>{after && good(s) && <><path d={`M${x} 196q-4-30 8-62`} fill="none" stroke="#8CC27C" strokeWidth="8" strokeLinecap="round" /><path d={`M${x + 8} 134q-26-4-26-26 22 0 26 26 4-24 26-28 0 26-26 28z`} fill={G} {...thin} /><path d={`M${x} 204q4 14-4 24`} fill="none" stroke="#F0E0BE" strokeWidth="5" strokeLinecap="round" /></>}{seed(x, 204)}</g>)}
        <text y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{s.water ? '물 있음' : '물 없음'} · {s.warm ? '따뜻한 곳' : '냉장고 안'}</text>
      </>}
    >
      <p>냉장고 안은 어두워요. 그래서 따뜻한 곳에 둔 접시도 상자로 덮어 어둡게 했어요. 온도만 다르게 하려는 거예요.</p>
      <Ask title="강낭콩 씨가 싹트는 데 필요한 조건은 무엇인가요?" options={['물만 있으면 돼요', '물과 알맞은 온도', '알맞은 온도만 있으면 돼요']} answer="물과 알맞은 온도" hint="기록표에서 싹이 트지 않은 때를 하나씩 봐요." yes="맞아요. 물과 알맞은 온도가 모두 있어야 싹이 터요." onRight={() => setRight(true)} />
    </Fair>
  );
}

// ── 식물이 자라는 조건 ──
export function Grow({ onDone }: LabProps) {
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const good = (s: Setting) => s.water && s.sun;
  const tell = (s: Setting) => good(s) ? '초록색으로 잘 자랐어요' : s.water ? '줄기가 가늘고 잎이 연한 노란색이에요' : '잎이 시들었어요';
  return (
    <Fair
      factors={[FACT_W, { id: 'sun', name: '햇빛', yes: '햇빛을 받아요', no: '상자로 가려요' }]} things={['가 화분', '나 화분']} wait="열흘 뒤 보기" before="크기가 비슷한 강낭콩 화분이 두 개 있어요."
      good={good} tell={tell}
      art={(s, after) => {
        const dry = after && !s.water;
        const pale = after && s.water && !s.sun;
        const c = dry ? '#A89A55' : pale ? '#E3DF9A' : G;
        const top = after && s.water ? 88 : 112;
        return <>
          {!s.sun && !after && <path d="M-88 58H88v194H-88z" fill="#D8B98A" fillOpacity=".55" stroke={INK} strokeWidth="3" strokeDasharray="8 6" />}
          <path d="M-46 200h92l-10 56h-72z" fill="#C8744A" {...ink} /><path d="M-46 200h92l-3 12h-86z" fill={SOIL} {...thin} />
          {dry ? <path d="M0 200q-2-40 14-62 18-18 34 8" fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" /> : <path d={`M0 200V${top}`} stroke={pale ? '#D5D79A' : '#7DB56A'} strokeWidth={pale ? 5 : 8} strokeLinecap="round" />}
          {(dry ? [[14, 138, 150], [30, 128, 170], [46, 146, 190], [6, 160, 215]] : [[0, 170, -62], [0, 160, 62], [0, 126, -58], [0, 118, 58], ...(after ? [[0, 106, -50], [0, 100, 50]] : []), [0, top + 8, 0]]).map(([x, y, r]) => <path key={`${x}${y}${r}`} d="M0 0q-20-16 0-46 20 30 0 46z" fill={c} {...thin} transform={`translate(${x} ${y}) rotate(${r}) scale(${dry || pale ? 0.75 : 1})`} />)}
          <text y="26" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{s.water ? '물 있음' : '물 없음'} · {s.sun ? '햇빛 받음' : '햇빛 가림'}</text>
        </>;
      }}
    >
      <Ask title="강낭콩이 잘 자라는 데 필요한 조건은 무엇인가요?" options={['물만 있으면 돼요', '햇빛만 있으면 돼요', '물과 햇빛']} answer="물과 햇빛" hint="하나라도 없을 때 어떻게 됐는지 기록표를 봐요." yes="맞아요. 물과 햇빛이 모두 있어야 잘 자라요." onRight={() => setRight(true)} />
    </Fair>
  );
}

// ── 강낭콩의 한살이 ──
const ground = <path d="M0 56h80v20H0z" fill={SOIL} />;
const BEAN = [
  { name: '씨', hint: '심기 전의 모습이 맨 처음이에요.', art: art(<g transform="translate(40 42) scale(1.6)">{seed(0, 0)}</g>) },
  { name: '싹이 터요', hint: '물과 알맞은 온도가 있으면 씨에서 싹이 나와요.', art: art(<>{ground}<path d="M40 60V40" stroke={G} strokeWidth="6" /><path d="M40 42q-18-4-16-18 16 0 16 18 0-18 16-18 2 14-16 18z" fill="#C9D98C" {...thin} /></>) },
  { name: '잎과 줄기가 자라요', hint: '꽃이 피려면 먼저 잎이 많아지고 줄기가 길어져야 해요.', art: art(<>{ground}<path d="M40 60V12" stroke={G} strokeWidth="5" /><path d="M40 48Q22 46 14 32q20-2 26 16zM40 40q18-2 26-16-20-2-26 16zM40 24Q26 22 22 8q16 0 18 16z" fill={G} {...thin} /></>) },
  { name: '꽃이 펴요', hint: '열매가 생기기 전에 피는 것이 있어요.', art: art(<>{ground}<path d="M40 60V14" stroke={G} strokeWidth="5" /><path d="M40 50Q22 48 14 34q20-2 26 16z" fill={G} {...thin} /><path d="M40 20q-14-12-2-18 14-2 12 10 8 10-10 8zM40 40q14-14 22-4 4 12-10 12-8 2-12-8z" fill="#F3D3E2" {...thin} /></>) },
  { name: '꼬투리 속에 씨가 생겨요', hint: '꽃이 진 자리에 열매가 열리고 그 안에 새 씨가 생겨요.', art: art(<><path d="M8 20Q20 58 70 62 72 46 50 40 26 34 18 12z" fill="#A9C56B" {...thin} />{[[24, 32], [38, 44], [54, 52]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#A3442F" {...thin} />)}</>) },
];
export const Bean = ({ onDone }: LabProps) => <Sequencer steps={BEAN} onDone={onDone} ask="강낭콩이 자라는 차례대로 눌러요. 맨 처음은 무엇일까요?" />;

// ── 한해살이와 여러해살이 ──
const tree = (leaf: string, dot?: string) => art(<><path d="M34 74V44h12v30z" fill="#7A5136" {...thin} /><path d="M40 4q22 0 24 20 8 18-10 24-14 6-28 0Q8 42 16 24 18 4 40 4z" fill={leaf} {...thin} />{dot && [[28, 22], [48, 16], [54, 34], [34, 38]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill={dot} {...thin} />)}</>);
const YEARS: Item[] = [
  { id: 'bean', name: '강낭콩', bin: 'one', why: '봄에 싹트고 그해에 씨를 남긴 뒤 죽어요.', art: BEAN[4].art },
  { id: 'rice', name: '벼', bin: 'one', why: '한 해 안에 싹이 터서 이삭을 맺고 죽어요.', art: art(<><path d="M36 74Q40 40 34 16M36 74Q42 40 60 24M36 74Q30 50 12 36" fill="none" stroke="#9BAA4A" strokeWidth="4" strokeLinecap="round" />{[[34, 12], [28, 20], [40, 22], [60, 20], [66, 28], [56, 32], [10, 32], [16, 42]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="4" ry="7" fill="#E5C25A" {...thin} />)}</>) },
  { id: 'corn', name: '옥수수', bin: 'one', why: '한 해 동안 자라 열매를 맺고 죽어요.', art: art(<><path d="M40 6q14 10 14 34-2 24-14 28-12-4-14-28Q26 16 40 6z" fill="#F2C94C" {...thin} /><path d="M33 16v46M40 10v56M47 16v46M28 28h24M27 40h26M29 52h22" stroke="#B98900" strokeWidth="1.8" /><path d="M40 74Q14 66 20 34q18 14 20 40 2-26 20-40 6 32-20 40z" fill={G} {...thin} /></>) },
  { id: 'persim', name: '감나무', bin: 'many', why: '겨울에도 살아 있다가 이듬해에 다시 잎과 열매가 나요.', art: tree(G, '#EE8A2B') },
  { id: 'forsy', name: '개나리', bin: 'many', why: '가지가 겨울을 나고 봄마다 꽃을 피워요.', art: art(<><path d="M30 74Q20 40 6 24M36 74Q36 34 42 10M42 74q6-34 30-46" fill="none" stroke="#7A5136" strokeWidth="4" strokeLinecap="round" />{[[8, 26], [16, 42], [24, 58], [42, 12], [37, 30], [37, 48], [70, 30], [56, 40], [47, 56]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y - 7}l3 4 5 3-5 3-3 4-3-4-5-3 5-3z`} fill="#F7D51D" stroke="#9A7A00" strokeWidth="1.5" />)}</>) },
  { id: 'dande', name: '민들레', bin: 'many', why: '겨울에 뿌리가 살아 있다가 이듬해 봄에 새잎이 나요.', art: art(<><path d="M40 60V24" stroke={G} strokeWidth="5" /><path d="M40 60Q18 62 6 48q20-2 34 12 14-14 34-12-12 14-34 12z" fill={G} {...thin} /><circle cx="40" cy="20" r="14" fill="#F7D51D" {...thin} /><path d="M40 8v24M28 20h24M32 12l16 16M48 12 32 28" stroke="#B98900" strokeWidth="2" /><path d="M40 60v14" stroke="#B08D5C" strokeWidth="5" strokeLinecap="round" /></>) },
];
export const Years = ({ onDone }: LabProps) => <Sorter items={YEARS} bins={[{ id: 'one', name: '한해살이: 한 해 안에 한살이를 마치고 죽어요' }, { id: 'many', name: '여러해살이: 여러 해 동안 살아가요' }]} check="다 나눴어요" onDone={onDone} />;
