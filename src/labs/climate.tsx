import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Slider, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const sun = (x: number, y: number, r = 12) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#F2C230" {...thin} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 3}v-5`} {...thin} transform={`rotate(${a})`} />)}</g>;

// ── 평소와 다른 날씨. 기상청 자료 (여름철 전국 폭염일수, 장마철 전국 평균 강수량) ──
const DATA = [
  { id: '더운 날의 수', unit: '일', max: 35, rows: [['평년', 10.6], ['2018년', 31.0], ['2024년', 24.0], ['2025년', 28.1], ['2026년', 21.5]], c: '#D9574A', tell: '하루 가장 높은 기온이 33 ℃를 넘거나 같은 날을 폭염일이라고 해요. 여름 동안의 폭염일을 세었어요.' },
  { id: '장마철 비의 양', unit: 'mm', max: 800, rows: [['평년', 356.7], ['2014년', 146.2], ['2020년', 696], ['2024년', 474.8]], c: '#3E8CC7', tell: '장마철 동안 온 비의 양이에요. 전국의 평균이에요.' },
] as const;
export function Heatlog({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const d = DATA.find((x) => x.id === id);
  const step = d ? 420 / d.rows.length : 0;
  const y = (v: number) => 252 - (v / (d?.max ?? 1)) * 200;
  return (
    <>
      <Stage label={d ? `${d.id}: ${d.rows.map(([a, b]) => `${a} ${b}${d.unit}`).join(', ')}` : '볼 자료를 골라요.'} h={300}>
        {!d && <text x="320" y="150" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>볼 자료를 골라요</text>}
        {d && <><path d="M110 40v212h470" fill="none" {...ink} /><text x="110" y="26" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>({d.unit})</text>
          {d.rows.map(([a, v], i) => <g key={a}><rect x={136 + i * step} y={y(v)} width="52" height={252 - y(v)} fill={i ? d.c : '#A8B3C4'} {...ink} /><text x={162 + i * step} y={y(v) - 8} textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{v}</text><text x={162 + i * step} y="278" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{a}</text></g>)}
          <path d={`M110 ${y(d.rows[0][1])}h470`} stroke={INK} strokeWidth="2" strokeDasharray="8 6" /></>}
      </Stage>
      <div className="controls"><Pick label="자료" options={DATA.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{d ? `${d.tell} 점선은 평년값이에요.` : '평년값은 30년 동안의 평균이에요. 평년값과 견주면 평소와 얼마나 다른지 알 수 있어요.'}</Say>
      {seen.length === 2 && <Ask title="더운 날의 수에서 2018년은 평년과 견주어 어떤가요?" options={['평년보다 적어요', '평년과 같아요', '평년의 거의 세 배예요']} answer="평년의 거의 세 배예요" hint="‘더운 날의 수’를 골라 두 막대의 숫자를 읽어요." yes="맞아요. 평년은 10.6일인데 2018년에는 31일이나 됐어요." onRight={() => setFirst(true)} />}
      {first && <Ask title="장마철 비의 양은 해마다 어땠나요?" options={['해마다 평년과 똑같았어요', '아주 적은 해도, 아주 많은 해도 있었어요', '늘 평년보다 적었어요']} answer="아주 적은 해도, 아주 많은 해도 있었어요" hint="‘장마철 비의 양’에서 2014년과 2020년을 견줘요." yes="맞아요. 오랜 시간에 걸쳐 날씨의 모습이 평소와 달라지는 것을 기후변화라고 해요. 한 해만 보지 않고 여러 해의 자료를 함께 봐요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 평소와 다른 날씨의 이름 ──
const ODD = [
  { id: 'heat', from: '폭염', to: '평소보다 훨씬 더운 날이 이어져요', why: '한낮에는 바깥 활동을 줄이고 물을 자주 마셔요.', art: art(<>{sun(40, 32, 17)}<path d="M16 68h48" stroke="#D9480F" strokeWidth="6" strokeLinecap="round" /></>) },
  { id: 'cold', from: '한파', to: '겨울에 기온이 갑자기 크게 내려가 몹시 추워요', why: '옷을 여러 겹 입고 수도가 얼지 않게 해요.', art: art(<><rect x="32" y="6" width="16" height="46" rx="8" fill="#fff" {...thin} /><path d="M40 40v16" stroke="#1668A8" strokeWidth="6" /><circle cx="40" cy="60" r="11" fill="#1668A8" {...thin} /><path d="M58 14l12 12M70 14 58 26M8 40l12 12M20 40 8 52" stroke="#6FB4E3" strokeWidth="4" strokeLinecap="round" /></>) },
  { id: 'dry', from: '가뭄', to: '오랫동안 비가 오지 않아 땅이 말라요', why: '농사지을 물과 마실 물이 모자라요.', art: art(<><path d="M4 26h72v44H4z" fill="#D9B47A" {...thin} /><path d="M22 26l6 16-10 12 8 16M28 42l24 4 6-20M52 46l-4 24M52 46l24 8" fill="none" {...thin} /></>) },
  { id: 'flood', from: '홍수', to: '비가 많이 와서 강물이 넘쳐요', why: '물이 넘치기 전에 높은 곳으로 가요.', art: art(<><path d="M20 42V26l20-14 20 14v16z" fill="#fff" {...thin} /><path d="M4 42q9-8 18 0t18 0 18 0 18 0v28H4z" fill="#6FB4E3" {...thin} /></>) },
  { id: 'snow', from: '폭설', to: '짧은 시간에 눈이 아주 많이 쌓여요', why: '길이 막히고 지붕이 무너질 수 있어요.', art: art(<><path d="M18 68V36h44v32z" fill="#C98A4B" {...thin} /><path d="M8 38q8-22 32-22t32 22q-32 10-64 0z" fill="#fff" {...thin} /><path d="M2 70q38-14 76 0z" fill="#fff" {...thin} /></>) },
];
export const Oddweather = ({ onDone }: LabProps) => <Matcher pairs={ODD} left="이름" right="날씨의 모습" onDone={onDone} />;

// ── 사람의 활동 ──
const ACTS: Item[] = [
  { id: 'a', name: '석탄을 태워 전기 만들기', bin: 'more', why: '석탄 같은 연료를 많이 태우면 기후변화가 심해져요.', art: art(<><path d="M10 70V42l18 8V42l18 8V20h14v50z" fill="#8894A8" {...thin} /><path d="M54 16q-10-10 4-12 14 2 8 12z" fill="#5A6478" {...thin} /></>) },
  { id: 'b', name: '가까운 곳도 자동차 타기', bin: 'more', why: '자동차는 달릴 때 연료를 태워요.', art: art(<><path d="M6 52V38l12-14h36l18 14v14z" fill="#EA4335" {...thin} /><circle cx="22" cy="54" r="8" fill={INK} /><circle cx="56" cy="54" r="8" fill={INK} /></>) },
  { id: 'c', name: '숲의 나무 마구 베기', bin: 'more', why: '숲이 줄어들면 기후변화가 심해져요.', art: art(<><path d="M26 44h28v26H26z" fill="#C98A4B" {...thin} /><ellipse cx="40" cy="44" rx="14" ry="6" fill="#EBC38C" {...thin} /><path d="M60 8 74 22 54 34z" fill="#C5CEDA" {...thin} /></>) },
  { id: 'd', name: '나무 심고 가꾸기', bin: 'less', why: '숲을 넓히면 기후변화를 줄이는 데 도움이 돼요.', art: art(<><path d="M36 44h8v26h-8z" fill="#8A5A33" {...thin} /><circle cx="40" cy="28" r="22" fill="#57A65A" {...thin} /></>) },
  { id: 'e', name: '햇빛으로 전기 만들기', bin: 'less', why: '연료를 태우지 않고 전기를 만들어요.', art: art(<>{sun(62, 14, 7)}<path d="M8 60 20 28h44L56 60z" fill="#3F6FC4" {...thin} /><path d="M14 44h46M34 28 28 60M48 28l-6 32" {...thin} /></>) },
  { id: 'f', name: '물건을 고쳐 오래 쓰기', bin: 'less', why: '새 물건을 만들 때 드는 연료와 재료를 아껴요.', art: art(<><rect x="12" y="24" width="56" height="42" rx="6" fill="#4285F4" {...thin} /><path d="M28 24q0-14 12-14t12 14" fill="none" {...ink} /><path d="M30 38h20v16H30z" fill="#FBBC05" {...thin} strokeDasharray="4 3" /></>) },
];
export const Humanact = ({ onDone }: LabProps) => <Sorter items={ACTS} bins={[{ id: 'more', name: '기후변화를 심하게 해요' }, { id: 'less', name: '기후변화를 줄여요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 바닷물 높이 모형. 칸은 정한 값이에요 ──
const PLACES = [{ name: '갯벌', at: 2, x: 306 }, { name: '논', at: 4, x: 392 }, { name: '집', at: 6, x: 478 }, { name: '학교', at: 9, x: 566 }];
export function Searise({ onDone }: LabProps) {
  const [v, setV] = useState(0);
  const [wall, setWall] = useState('없음');
  const [top, setTop] = useState(0);
  const [walled, setWalled] = useState(false);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const g = (n: number) => 262 - n * 14;
  const held = wall === '있음' && v <= 7;
  const wet = held ? PLACES.filter((p) => p.at === 2 && v >= 2) : PLACES.filter((p) => v >= p.at);
  return (
    <>
      <Stage label={`바닷물이 ${v}칸 높아졌어요. 물에 잠긴 곳: ${wet.map((p) => p.name).join(', ') || '없음'}`} h={300}>
        <path d={held ? `M0 ${g(v)}H344V231L260 262 200 288H0z` : `M0 ${g(v)}H${260 + v * 38}L260 262 200 288H0z`} fill="#6FB4E3" />
        <path d="M0 300V288H200L260 262 620 129.400h20V300z" fill="#D9B47A" {...ink} />
        <path d="M0 300V116h112l22 184z" fill="#B99A6B" {...ink} />{v < 10 && <path d={`M4 116V${100 - (10 - v) * 7}l26-10 24 9 22-13 20 14 10 ${16 + (10 - v) * 7}z`} fill="#fff" stroke="#8FB9D3" strokeWidth="3" />}<text x="58" y="150" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>땅 위의</text><text x="58" y="172" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>얼음</text>
        {wall === '있음' && <path d="M336 234V152h20v74.600z" fill="#8894A8" {...ink} />}
        <g transform="translate(312 236)"><circle r="8" cx="-8" fill="#C8553D" {...thin} /><path d="M-18-6l-6-6M2-6l6-6" {...thin} /></g>
        <g transform="translate(400 212)">{[-16, -4, 8, 20].map((x) => <path key={x} d={`M${x} ${4 - x * 0.37}v-18m0 6-6-7m6 7 6-7`} stroke="#3B7D3F" strokeWidth="3" fill="none" />)}</g>
        <g transform="translate(486 178)"><path d="M-22 4v-26h44v22z" fill="#fff" {...ink} /><path d="M-28-22 0-44l28 22z" fill="#EA4335" {...ink} /></g>
        <g transform="translate(584 142)"><path d="M-30 6v-46h60v42z" fill="#FBF3DF" {...ink} /><path d="M-18-30h10v10h-10zM8-30h10v10H8zM-6-14H6V4H-6z" fill="#A9D8F2" {...thin} /></g>
        {PLACES.map((p) => <text key={p.name} x={p.x + 14} y={g(p.at) + 40} textAnchor="middle" fontSize="18" fontWeight="700" fill={wet.includes(p) ? '#A93214' : INK}>{p.name}{wet.includes(p) ? ' 잠김' : ''}</text>)}
        <text x="180" y="36" fontSize="20" fontWeight="700" fill={INK}>바닷물: {v}칸 높아짐</text>
      </Stage>
      <div className="controls">
        <Slider label="땅 위의 얼음이 녹은 정도" min={0} max={10} value={v} show={`${v}칸`} onChange={(n) => { setV(n); setTop(Math.max(top, n)); if (wall === '있음' && n >= 6) setWalled(true); }} />
        <Pick label="바닷가의 벽" options={['없음', '있음']} value={wall} onChange={(w) => { setWall(w); if (w === '있음' && v >= 6) setWalled(true); }} />
      </div>
      <Say>{v === 0 ? '얼음이 녹아 바다로 흘러들면 바닷가 마을은 어떻게 될까요? 끝까지 움직여 봐요.' : wall === '있음' ? (v > 7 ? '바닷물이 벽을 넘어왔어요. 벽만으로는 다 막을 수 없어요.' : '벽이 바닷물을 막아 주었어요.') : `물에 잠긴 곳: ${wet.map((p) => p.name).join(', ') || '없음'}`}</Say>
      {top >= 9 && <Log title="기록표: 벽이 없을 때" head={['바닷물의 높이', '새로 잠긴 곳']} rows={PLACES.map((p) => [`${p.at}칸`, p.name])} />}
      {top >= 9 && !walled && <p>바닷가에 벽을 세우고 6칸보다 높여 봐요.</p>}
      {top >= 9 && walled && <Ask title="바닷물이 높아질 때 먼저 피해를 입는 곳은 어디인가요?" options={['높은 곳에 있는 마을', '바닷가의 낮은 곳', '모든 곳이 한꺼번에']} answer="바닷가의 낮은 곳" hint="기록표에서 가장 먼저 잠긴 곳을 봐요." yes="맞아요. 낮은 바닷가에 사는 사람과 생물이 먼저 피해를 입어요." onRight={() => setFirst(true)} />}
      {first && <Ask title="우리나라 바닷물의 높이는 1989년부터 2024년까지 얼마나 높아졌을까요?" options={['전혀 높아지지 않았어요', '약 11.5 cm', '약 10 m']} answer="약 11.5 cm" hint="36년 동안 잰 결과예요. 한 뼘보다 조금 짧아요." yes="맞아요. 국립해양조사원이 잰 결과예요. 천천히 높아지고 있어서 지금부터 함께 대비하고 줄여 갈 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 우리 생활과 환경에 주는 영향 ──
const EFFECT = [
  { id: 'apple', from: '기온이 점점 높아져요', to: '사과를 기르기 좋은 곳이 북쪽으로 옮겨 가요', why: '사과는 서늘한 곳에서 잘 자라요.', art: art(<><path d="M40 24q-26-12-28 14 2 28 20 30 8-4 16 0 18-2 20-30-2-26-28-14z" fill="#D9483B" {...thin} /><path d="M40 24q-2-12 8-18" fill="none" {...ink} /></>) },
  { id: 'fish', from: '바닷물이 따뜻해져요', to: '바다에서 잡히는 물고기의 종류가 달라져요', why: '차가운 물에 사는 물고기는 줄고 따뜻한 물에 사는 물고기는 늘어요.', art: art(<><path d="M8 38q26-30 48 0-22 30-48 0zM56 38l18-16v32z" fill="#4285F4" {...thin} /><circle cx="22" cy="34" r="3" fill="#fff" /></>) },
  { id: 'old', from: '폭염이 이어져요', to: '밖에서 일하는 사람과 어르신이 아프기 쉬워요', why: '더위 때문에 생기는 병을 조심해야 해요. 시원한 곳에서 쉬어요.', art: art(<>{sun(60, 16, 9)}<circle cx="30" cy="38" r="15" fill="#F6CDA6" {...thin} /><path d="M12 32q18-20 36 0z" fill="#EBD08A" {...thin} /><path d="M8 72q0-18 22-18t22 18z" fill="#34A853" {...thin} /></>) },
  { id: 'rain', from: '짧은 시간에 비가 쏟아져요', to: '길과 집이 물에 잠겨요', why: '비 소식을 미리 확인하고 물이 찬 길로 가지 않아요.', art: art(<><path d="M20 30q-16 0-14-12 4-12 18-8 8-10 22-4 6 2 8 8 14 0 14 10-2 8-14 6z" fill="#8894A8" {...thin} /><path d="M18 38l-4 14M32 38l-4 14M46 38l-4 14M60 38l-4 14" stroke="#1668A8" strokeWidth="4" strokeLinecap="round" /><path d="M4 66q9-7 18 0t18 0 18 0 18 0" fill="none" stroke="#1668A8" strokeWidth="4" /></>) },
];
export const Climateeffect = ({ onDone }: LabProps) => <Matcher pairs={EFFECT} left="기후변화" right="우리 생활과 환경" onDone={onDone} />;

// ── 하루 실천 ──
const DAY = [
  { when: '아침, 학교 가기', good: '걸어서 가기', other: '자동차 타고 가기', why: '걸으면 연료를 태우지 않아요.' },
  { when: '점심, 급식 먹기', good: '먹을 만큼 받아 다 먹기', other: '많이 받아 남기기', why: '음식물 쓰레기를 처리하는 데 드는 에너지를 아껴요.' },
  { when: '오후, 교실 비우기', good: '전등과 냉방기 끄기', other: '모두 켜 두기', why: '쓰지 않는 전기를 아껴요.' },
  { when: '저녁, 가게 가기', good: '장바구니 가져가기', other: '비닐봉지 새로 받기', why: '한 번 쓰고 버리는 물건을 줄여요.' },
];
export function Actday({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [got, setGot] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const d = DAY[n];
  const ok = got.filter((x, i) => x === DAY[i].good).length;
  const last = got[got.length - 1];
  return (
    <>
      <Stage label={`실천 나무에 잎이 ${ok}묶음 달렸어요.`} h={290}>
        <path d="M0 256h640v34H0z" fill="#CDB98F" /><path d="M304 258q8-60 4-130h24q-4 70 4 130z" fill="#8A5A33" {...ink} /><path d="M312 176q-50-10-84-40M328 166q50-10 84-40" fill="none" stroke="#8A5A33" strokeWidth="10" strokeLinecap="round" />
        {[[232, 120], [408, 112], [278, 76], [362, 72]].map(([x, y], i) => <g key={x}>{got[i] === DAY[i].good ? <>{[[0, 0], [-26, 12], [26, 12], [-14, -18], [14, -18]].map(([a, b]) => <circle key={`${a}`} cx={x + a} cy={y + b} r="22" fill="#57A65A" {...thin} />)}<text x={x} y={y + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{i + 1}</text></> : <circle cx={x} cy={y} r="24" fill="#fff" stroke="#8B97A8" strokeWidth="3" strokeDasharray="6 6" />}</g>)}
        <text x="24" y="40" fontSize="20" fontWeight="700" fill={INK}>{d ? `${n + 1}. ${d.when}` : '하루가 끝났어요'}</text>
      </Stage>
      <div className="controls">
        {d && <Pick label={d.when} options={n % 2 ? [d.other, d.good] : [d.good, d.other]} value={undefined} onChange={(v) => { setGot([...got, v]); setN(n + 1); }} />}
        {!d && ok < 4 && <button type="button" className="main-button" onClick={() => { setN(0); setGot([]); }}>하루 다시 보내기</button>}
      </div>
      <Say>{!last ? '하루 동안 할 일을 골라요. 기후변화를 줄이는 일을 고르면 나무에 잎이 달려요.' : last === DAY[got.length - 1].good ? `잎이 달렸어요. ${DAY[got.length - 1].why}` : `다른 방법도 있어요: ${DAY[got.length - 1].good}. ${DAY[got.length - 1].why}`}</Say>
      {got.length > 0 && <Log title="오늘 고른 일" head={['때', '고른 일']} rows={got.map((x, i) => [DAY[i].when, x])} />}
      {!d && ok === 4 && <Ask title="기후변화를 줄이는 실천으로 알맞은 생각은 무엇인가요?" options={['어린이는 할 수 있는 일이 없어요', '하루만 하면 충분해요', '작은 일도 여럿이 꾸준히 하면 도움이 돼요']} answer="작은 일도 여럿이 꾸준히 하면 도움이 돼요" hint="우리 반 모두가 날마다 하면 어떻게 될까요?" yes="맞아요. 내가 할 수 있는 일을 하나 정해 꾸준히 해 봐요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 더위에 대비하는 놀이터. 온도는 정한 값이에요 ──
const COOL = [{ id: '나무 심기', cut: 5 }, { id: '그늘막 치기', cut: 4 }, { id: '바닥에 물 뿌리기', cut: 3 }, { id: '검은 고무 바닥 깔기', cut: -4 }] as const;
export function Coolplay({ onDone }: LabProps) {
  const [on, setOn] = useState<string[]>([]);
  const [rows, setRows] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const deg = (l: string[]) => 48 - COOL.reduce((n, c) => n + (l.includes(c.id) ? c.cut : 0), 0);
  const t = deg(on);
  const has = (i: number) => on.includes(COOL[i].id);
  const best = rows.some((r) => deg(r.split('+')) <= 38);
  const tap = (id: string) => setOn(on.includes(id) ? on.filter((x) => x !== id) : COOL.filter((c) => c.id === id || on.includes(c.id)).map((c) => c.id));
  return (
    <>
      <Stage label={`놀이터: ${on.join(', ') || '아무것도 하지 않음'}`} h={300}>
        <path d="M0 220h640v80H0z" fill={has(3) ? '#4A5160' : '#E3C48E'} {...ink} />{sun(70, 54, 24)}
        <path d="M250 220l30-100h60l30 100M280 120h60M262 180l96 0" fill="none" stroke="#EA4335" strokeWidth="8" strokeLinecap="round" /><path d="M340 120q30 60 90 96" fill="none" stroke="#4285F4" strokeWidth="13" strokeLinecap="round" />
        {has(0) && [150, 500].map((x) => <g key={x}><path d={`M${x - 8} 150h16v74h-16z`} fill="#8A5A33" {...ink} /><circle cx={x} cy="116" r="48" fill="#57A65A" {...ink} /></g>)}
        {has(1) && <><path d="M220 224V84M452 224V84" {...ink} strokeWidth="7" /><path d="M200 88 336 44l136 44z" fill="#FBBC05" {...ink} /></>}
        {has(2) && [120, 200, 290, 390, 470, 560].map((x) => <ellipse key={x} cx={x} cy={252 + (x % 3) * 8} rx="30" ry="9" fill="#8CCBEE" fillOpacity=".9" />)}
      </Stage>
      <div className="controls">
        <div className="pick"><span>할 일 (여러 개 고를 수 있어요)</span><div>{COOL.map((c) => <button type="button" key={c.id} aria-pressed={on.includes(c.id)} onClick={() => tap(c.id)}>{c.id}</button>)}</div></div>
        <button type="button" className="main-button" disabled={rows.includes(on.join('+'))} onClick={() => setRows([...rows, on.join('+')])}>바닥 온도 재기</button>
      </div>
      <Say>{rows.includes(on.join('+')) ? `바닥의 온도는 ${t} ℃예요. ${t <= 38 ? '가장 시원하게 바꿨어요.' : '더 시원하게 할 방법을 찾아봐요.'}` : '더운 여름날의 놀이터예요. 할 일을 고르고 바닥의 온도를 재요.'}</Say>
      {rows.length > 0 && <Log title="기록표" head={['한 일', '바닥의 온도']} rows={rows.map((r) => [r ? r.split('+').join(', ') : '아무것도 하지 않음', `${deg(r.split('+'))} ℃`])} />}
      {rows.length < 4 && best && <p>다른 방법도 재어 네 번까지 견줘 봐요.</p>}
      {rows.length >= 4 && best && <Ask title="놀이터를 시원하게 한 방법의 공통점은 무엇인가요?" options={['햇볕을 가리거나 바닥을 식혔어요', '바닥을 검게 바꿨어요', '놀이 기구를 늘렸어요']} answer="햇볕을 가리거나 바닥을 식혔어요" hint="온도가 내려간 줄의 할 일을 읽어 봐요." yes="맞아요. 더 더워진 여름에 대비해 우리 마을을 바꾸는 것도 기후변화에 대응하는 방법이에요." onRight={() => setRight(true)} />}
    </>
  );
}
