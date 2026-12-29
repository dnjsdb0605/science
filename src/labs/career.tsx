import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Designer, INK, Log, Matcher, Pick, Say, Sequencer, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const tiny = (x: ReactNode) => <svg className="mini" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const SKIN = '#F6CDA6';

// ── 65세 이상인 사람의 비율 (통계청 장래인구추계 2022~2072년) ──
const OLD = [{ y: 2022, v: 17.4 }, { y: 2030, v: 25.3 }, { y: 2050, v: 40.1 }, { y: 2072, v: 47.7 }];
export function Popchart({ onDone }: LabProps) {
  const [n, setN] = useState(1);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const o = OLD[n - 1];
  const k = Math.round(o.v);
  return (
    <>
      <Stage label={`${o.y}년에는 100명 가운데 약 ${k}명이 65세 이상이에요.`} h={300}>
        {Array.from({ length: 100 }, (_, i) => <g key={i} transform={`translate(${30 + (i % 20) * 19.500} ${44 + Math.floor(i / 20) * 44})`}><circle r="6" fill={i < k ? '#8E6BBF' : '#A9D8F2'} {...thin} strokeWidth="1.500" /><path d="M-7 24q0-16 7-16t7 16z" fill={i < k ? '#8E6BBF' : '#A9D8F2'} {...thin} strokeWidth="1.500" /></g>)}
        <rect x="30" y="266" width="20" height="16" fill="#8E6BBF" {...thin} /><text x="58" y="281" fontSize="17" fontWeight="700" fill={INK}>65세 이상인 사람</text><rect x="230" y="266" width="20" height="16" fill="#A9D8F2" {...thin} /><text x="258" y="281" fontSize="17" fontWeight="700" fill={INK}>그 밖의 사람</text>
        <text x="530" y="86" textAnchor="middle" fontSize="28" fontWeight="700" fill={INK}>{o.y}년</text><text x="530" y="146" textAnchor="middle" fontSize="42" fontWeight="700" fill="#6A3FA0">{o.v}%</text><text x="530" y="182" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>100명 가운데 약 {k}명</text>
      </Stage>
      <div className="controls">{n < 4 && <button type="button" className="main-button" onClick={() => setN(n + 1)}>{OLD[n].y}년으로 가기</button>}</div>
      <Say>{n === 1 ? '우리나라 사람 100명을 그렸어요. 시간이 지나면 어떻게 달라질까요?' : n < 4 ? '통계청이 지금까지의 자료를 바탕으로 미리 셈한 값이에요.' : '2072년까지 모두 봤어요.'}</Say>
      <Log title="기록표" head={['연도', '65세 이상인 사람의 비율']} rows={OLD.slice(0, n).map((x) => [`${x.y}년`, `${x.v}%`])} />
      {n === 4 && <Ask title="이 자료로 미리 생각해 볼 수 있는 문제는 무엇인가요?" options={['학교가 갑자기 두 배로 늘어요', '돌봄이 필요한 어르신이 늘어요', '모든 사람의 키가 커져요']} answer="돌봄이 필요한 어르신이 늘어요" hint="비율이 어떻게 달라지는지 기록표를 읽어요." yes="맞아요. 이렇게 지금의 자료를 바탕으로 미래의 문제를 짐작해요." onRight={() => setFirst(true)} />}
      {first && <Ask title="미래의 문제를 짐작하는 알맞은 방법은 무엇인가요?" options={['느낌으로 정해요', '재미있는 이야기를 지어요', '여러 자료를 찾아 견줘요']} answer="여러 자료를 찾아 견줘요" hint="우리는 무엇을 보고 짐작했나요?" yes="맞아요. 그래도 미래는 바뀔 수 있어요. 새 자료가 나오면 다시 살펴봐요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 문제와 과학의 도움 ──
const FIX = [
  { id: 'old', from: '혼자 사는 어르신이 늘어요', to: '넘어지면 바로 알려 주는 감지기를 달아요', why: '감지기가 움직임을 살펴 도움을 빨리 부를 수 있어요.', art: art(<><circle cx="40" cy="26" r="17" fill={SKIN} {...thin} /><path d="M22 24q0-18 18-18t18 18q-8-8-18-8t-18 8z" fill="#C5CEDA" {...thin} /><path d="M16 72q0-26 24-26t24 26z" fill="#8E6BBF" {...thin} /></>) },
  { id: 'water', from: '깨끗한 물이 모자라요', to: '바닷물에서 소금을 빼 마실 물을 얻어요', why: '섞인 것을 나누는 방법을 이용해요.', art: art(<path d="M40 6Q16 36 16 48a24 22 0 0 0 48 0Q64 36 40 6z" fill="#6FB4E3" {...thin} />) },
  { id: 'farm', from: '날씨가 달라져 농사가 어려워요', to: '빛과 온도를 맞춘 건물 안에서 채소를 길러요', why: '식물이 자라는 데 필요한 조건을 맞춰 줘요.', art: art(<><path d="M8 70V26L40 8l32 18v44z" fill="#EAF4FB" {...thin} />{[24, 40, 56].map((x) => <path key={x} d={`M${x} 62V42m0 8-7-8m7 8 7-8`} fill="none" stroke="#3B7D3F" strokeWidth="4" />)}</>) },
  { id: 'trash', from: '플라스틱 쓰레기가 늘어요', to: '땅에 묻으면 썩는 재료를 개발해요', why: '생물의 도움으로 썩는 재료를 만들어요.', art: art(<><path d="M30 6h20v12l8 10v40H22V28l8-10z" fill="#CFE6F8" {...thin} /><path d="M22 40h36v14H22z" fill="#4285F4" {...thin} /></>) },
  { id: 'heat', from: '여름이 점점 더워져요', to: '햇빛을 튕겨 내는 지붕 재료를 써요', why: '빛의 성질을 이용해 집이 덜 뜨거워지게 해요.', art: art(<><path d="M12 70V40l28-20 28 20v30z" fill="#fff" {...thin} /><path d="M6 42 40 16l34 26" fill="none" {...ink} strokeWidth="6" /><path d="M58 4 50 20l16-6" fill="none" stroke="#D9480F" strokeWidth="4" strokeLinecap="round" /></>) },
];
export const Futurefix = ({ onDone }: LabProps) => <Matcher pairs={FIX} left="일어날 수 있는 문제" right="과학의 도움" onDone={onDone} />;

// ── 과학으로 할 수 있는 일, 함께 정할 일 ──
const LIM: Item[] = [
  { id: 'a', name: '강물이 얼마나 더러운지 재기', bin: 'sci', why: '재어서 알 수 있는 일이에요.', art: art(<><path d="M24 6h32v8h-6v42q0 12-10 12T30 56V14h-6z" fill="#EAF4FB" {...thin} /><path d="M30 34h20v22q0 12-10 12T30 56z" fill="#C9B98A" {...thin} /></>) },
  { id: 'b', name: '어떤 병을 막는 약 만들기', bin: 'sci', why: '실험으로 알아보고 만들 수 있어요.', art: art(<g transform="rotate(-35 40 38)"><rect x="10" y="26" width="60" height="26" rx="13" fill="#fff" {...thin} /><path d="M40 26h17q13 0 13 13T57 52H40z" fill="#EA4335" {...thin} /></g>) },
  { id: 'c', name: '새 재료가 튼튼한지 시험하기', bin: 'sci', why: '조건을 맞춰 시험하면 알 수 있어요.', art: art(<><path d="M12 62h56M20 62V44M60 62V44" {...ink} /><path d="M10 36h60v8H10z" fill="#FBBC05" {...thin} /><rect x="28" y="12" width="24" height="24" fill="#8894A8" {...thin} /></>) },
  { id: 'd', name: '마을 돈을 어디에 쓸지 정하기', bin: 'us', why: '사람마다 생각이 달라서 함께 의논해 정해야 해요.', art: art(<><circle cx="30" cy="44" r="22" fill="#F2C230" {...thin} /><circle cx="52" cy="30" r="20" fill="#FBE08A" {...thin} /><path d="M44 30h16M52 22v16" {...ink} /></>) },
  { id: 'e', name: '놀이터를 쓰는 차례 정하기', bin: 'us', why: '모두가 고개를 끄덕일 약속을 함께 만들어야 해요.', art: art(<><path d="M12 70 26 12h28l14 58M20 38h40" fill="none" {...ink} strokeWidth="5" /><path d="M34 12v36h12V12M30 50h20" fill="none" {...ink} /></>) },
  { id: 'f', name: '누구를 먼저 도울지 정하기', bin: 'us', why: '과학의 자료는 도움이 되지만, 정하는 것은 사람들이에요.', art: art(<><path d="M40 68Q4 44 12 22q12-16 28 2 16-18 28-2 8 22-28 46z" fill="#EF8A7A" {...thin} /></>) },
];
export const Limits = ({ onDone }: LabProps) => <Sorter items={LIM} bins={[{ id: 'sci', name: '과학으로 알아낼 수 있어요' }, { id: 'us', name: '함께 의논해 정해야 해요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 직업 속 과학 ──
const JOBS = [
  { id: '요리사', c: '#fff', find: ['열의 이동: 냄비가 데워지는 빠르기', '용해: 소금과 설탕 녹이기', '맛과 냄새를 느끼는 감각 기관'], hat: <path d="M-34-28q-14-26 8-34 8-18 26-14 18-4 26 14 22 8 8 34z" fill="#fff" {...ink} />, tool: <><path d="M-40-10h64q0 34-14 34h-36q-14 0-14-34z" fill="#8894A8" {...ink} /><path d="M24-4h34" stroke={INK} strokeWidth="9" strokeLinecap="round" /></> },
  { id: '축구 선수', c: '#EA4335', find: ['물체의 운동: 공의 빠르기', '뼈와 근육의 움직임', '심장과 호흡: 오래 달리기'], hat: <path d="M-37-10q0-36 37-36t37 36q-18-14-37-14t-37 14z" fill={INK} />, tool: <><circle r="34" fill="#fff" {...ink} /><path d="M0-14l14 10-5 16H-9l-5-16zM0-34v20M14-4l19-6M9 12l12 18M-9 12l-12 18M-14-4l-19-6" fill={INK} {...thin} /></> },
  { id: '가수', c: '#8E6BBF', find: ['소리의 세기와 높낮이', '숨을 들이마시고 내쉬는 몸', '무대 조명: 빛의 성질'], hat: <path d="M-37 6q-6-52 37-52t37 52q-8-28-37-30-29 2-37 30z" fill="#7A4A2B" {...ink} />, tool: <g transform="rotate(30)"><path d="M-7 0h14l-4 46h-6z" fill="#5A6478" {...ink} /><circle cy="-12" r="20" fill="#C5CEDA" {...ink} /></g> },
  { id: '미용사', c: '#4285F4', find: ['산과 염기: 파마약과 염색약', '열: 머리 말리는 바람', '거울에 비치는 빛'], hat: <path d="M-37-4q0-42 37-42t37 42l-12-16-50 0z" fill="#C98A4B" {...ink} />, tool: <><path d="M-24 34 22-34M24 34-22-34" stroke={INK} strokeWidth="8" strokeLinecap="round" /><circle cx="-28" cy="38" r="11" fill="none" {...ink} strokeWidth="6" /><circle cx="28" cy="38" r="11" fill="none" {...ink} strokeWidth="6" /></> },
  { id: '게임 만드는 사람', c: '#34A853', find: ['물체의 운동: 뛰고 떨어지는 움직임', '빛과 그림자 나타내기', '소리의 성질: 효과음'], hat: <path d="M-37-6q0-40 37-40t37 40q-14-18-37-18t-37 18z" fill={INK} />, tool: <><path d="M-46-22h92v54h-92z" fill="#5A6478" {...ink} /><path d="M-38-14h76v38h-76z" fill="#A9D8F2" /><circle cx="-12" cy="8" r="8" fill="#EA4335" {...thin} /><path d="M8 18V2h10v16M22 18V-6h10v24" fill="#57A65A" {...thin} /></> },
];
export function Jobsci({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const j = JOBS.find((x) => x.id === id);
  return (
    <>
      <Stage label={j ? `${j.id}의 일 속 과학: ${j.find.join(', ')}` : '알아볼 직업을 골라요.'} h={290}>
        <path d="M0 254h640v36H0z" fill="#D9E3EE" />
        {!j && <text x="320" y="140" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>알아볼 직업을 골라요</text>}
        {j && <><path d="M48 254q0-92 62-92t62 92z" fill={j.c} {...ink} /><g transform="translate(110 118)"><circle r="40" fill={SKIN} {...ink} />{j.hat}<circle cx="-13" cy="4" r="4" fill={INK} /><circle cx="13" cy="4" r="4" fill={INK} /><path d="M-10 19q10 9 20 0" fill="none" {...ink} /></g><g transform="translate(222 202)">{j.tool}</g>
          <text x="300" y="48" fontSize="21" fontWeight="700" fill={INK}>{j.id}의 일 속 과학</text>
          {j.find.map((f, i) => <g key={f} transform={`translate(300 ${72 + i * 56})`}><rect width="318" height="44" rx="6" fill="#fff" {...thin} /><circle cx="24" cy="22" r="13" fill="#FFD23F" {...thin} /><text x="24" y="28" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{i + 1}</text><text x="46" y="28" fontSize="16" fontWeight="700" fill={INK}>{f}</text></g>)}</>}
      </Stage>
      <div className="controls"><Pick label="직업" options={JOBS.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{j ? `${j.id}의 일에서 과학을 세 가지 찾았어요. ${seen.length < 5 ? '다른 직업도 살펴봐요.' : ''}` : '다섯 가지 직업을 모두 살펴봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['직업', '찾은 과학 한 가지']} rows={JOBS.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.find[0]])} />}
      {seen.length === 5 && <Ask title="다섯 가지 직업을 살펴보고 알 수 있는 것은 무엇인가요?" options={['과학자만 과학을 써요', '여러 직업에서 과학을 써요', '과학을 쓰지 않는 직업만 있어요']} answer="여러 직업에서 과학을 써요" hint="다섯 사람은 모두 과학자가 아니에요. 그래도 무엇을 찾았나요?" yes="맞아요. 과학은 여러 가지 일에 도움이 돼요. 내가 바라는 일에서도 찾아봐요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 일할 때 떠올린 물음 ──
const WORK = [
  { id: 'baker', from: '제빵사', to: '왜 따뜻한 곳에서 반죽이 더 잘 부풀까?', why: '반죽 속 효모는 알맞은 온도에서 잘 활동해요.', art: art(<><path d="M10 58V40q0-24 30-24t30 24v18z" fill="#E0A458" {...thin} /><path d="M26 24l6 14M40 20l4 16M54 24l2 14" {...ink} /></>) },
  { id: 'photo', from: '사진작가', to: '해가 어디에 있을 때 얼굴이 밝게 나올까?', why: '빛이 나아가는 방향에 따라 사진이 달라져요.', art: art(<><path d="M8 24h16l6-10h20l6 10h16v42H8z" fill="#5A6478" {...thin} /><circle cx="40" cy="44" r="14" fill="#A9D8F2" {...thin} /></>) },
  { id: 'farmer', from: '농부', to: '올해는 언제 씨를 뿌리면 좋을까?', why: '기온과 강수량을 살펴 때를 정해요.', art: art(<><path d="M4 48h72v22H4z" fill="#A9713F" {...thin} /><path d="M40 48V18m0 14-14-12m14 12 14-12" fill="none" stroke="#3B7D3F" strokeWidth="6" strokeLinecap="round" /></>) },
  { id: 'design', from: '옷 디자이너', to: '어떤 천을 써야 땀이 빨리 마를까?', why: '물질의 성질을 견주어 알맞은 천을 골라요.', art: art(<path d="M24 8h32l18 14-10 14-8-6v40H24V30l-8 6L6 22z" fill="#C23B8F" {...thin} />) },
];
export const Jobask = ({ onDone }: LabProps) => <Matcher pairs={WORK} left="직업" right="일하다 떠올린 물음" onDone={onDone} />;

// ── 문제를 푸는 차례 ──
const SOLVE = [
  { name: '자료를 모아 문제 찾기', hint: '무엇이 문제인지부터 자료로 알아봐요.', art: tiny(<><path d="M12 8h40v60H12z" fill="#fff" {...thin} /><path d="M20 54V40M32 54V28M44 54V18" stroke="#4285F4" strokeWidth="7" /><circle cx="58" cy="52" r="11" fill="none" {...ink} /><path d="M66 60l8 9" {...ink} /></>) },
  { name: '해결할 방법 떠올리기', hint: '문제를 찾은 다음 방법을 여러 가지 떠올려요.', art: tiny(<><circle cx="40" cy="30" r="21" fill="#FFE27A" {...thin} /><path d="M30 50h20v16H30z" fill="#A8B0BD" {...thin} /></>) },
  { name: '작게 만들어 시험하기', hint: '방법을 정한 다음 작은 모형으로 시험해요.', art: tiny(<><path d="M10 70V40l22-16 22 16v30z" fill="#C98A4B" {...thin} /><path d="M62 8v44M56 18h12M56 30h12M56 42h12" {...ink} /></>) },
  { name: '결과를 보고 고치기', hint: '시험한 다음에 고칠 점이 보여요.', art: tiny(<><path d="M18 58 50 26" stroke="#8894A8" strokeWidth="12" strokeLinecap="round" /><path d="M46 14a16 16 0 1 0 20 20l-12 2-8-8z" fill="#8894A8" {...thin} /></>) },
  { name: '여러 사람과 나누기', hint: '고친 다음 많은 사람과 나누고 의견을 들어요.', art: tiny(<>{[16, 40, 64].map((x, i) => <g key={x}><circle cx={x} cy={i === 1 ? 22 : 30} r="10" fill={SKIN} {...thin} /><path d={`M${x - 13} 68q0-26 13-26t13 26z`} fill={['#EA4335', '#34A853', '#4285F4'][i]} {...thin} /></g>)}</>) },
];
export const Solvestep = ({ onDone }: LabProps) => <Sequencer steps={SOLVE} ask="문제를 해결하려면 무엇부터 할까요?" onDone={onDone} />;

export const Mycareer = ({ onDone }: LabProps) => (
  <Designer onDone={onDone} first="1. 나는 어떤 때 즐거운가요?" where={['몸을 움직일 때', '무언가를 만들 때', '사람을 도울 때', '이야기나 그림으로 나타낼 때']} trait="2. 바라는 일과 가장 가까운 과학은 무엇인가요?" traits={['힘과 운동, 열, 빛, 소리', '물질의 성질과 변화', '우리 몸과 동식물', '날씨, 땅, 우주']} thing="3. 해 보고 싶은 일" thingHint="예: 반려견 미용사" why="4. 그 일에 과학이 어떻게 쓰이나요?" whyHint="예: 강아지의 피부에 알맞은 비누를 고르려면 산과 염기를 알아야 해요." />
);
