import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Designer, INK, Log, Matcher, Pick, Say, Slider, Stage, ink, useDone } from './kit.tsx';
import type { LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const beam = { fill: 'none', stroke: '#E0483A', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
/** 손전등. (0, 0)이 빛이 나오는 곳이에요 */
const torch = (x: number, y: number, turn = 0) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><path d="M-64-12h36l26-12v48L-28 12h-36z" fill="#3C4A63" {...ink} /><path d="M-2-24q10 24 0 48z" fill="#FFE27A" {...ink} /></g>;

// ── 어둠상자 ──
const DOORS = ['꼭 닫기', '조금 열기', '활짝 열기'] as const;
const LOOK = ['보이지 않아요', '흐릿하게 보여요', '잘 보여요'];
export function Darkbox({ onDone }: LabProps) {
  const [door, setDoor] = useState<(typeof DOORS)[number]>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const n = door ? DOORS.indexOf(door) : -1;
  const open = [0, 26, 90][Math.max(n, 0)];
  return (
    <>
      <Stage label={n < 0 ? '문이 달린 상자예요.' : `문을 ${door}. 상자 속 공은 ${LOOK[n]}.`} h={300}>
        <text x="150" y="34" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>상자 밖</text>
        <path d="M50 110h200v150H50z" fill="#8A6A4A" {...ink} /><path d="M50 110l30-40h200l-30 40z" fill="#A98560" {...ink} /><path d="M250 110l30-40v150l-30 40z" fill="#6B4F36" {...ink} />
        <circle cx="150" cy="190" r="13" fill="#0D1016" {...ink} /><text x="150" y="232" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">들여다보는 구멍</text>
        <path d={`M120 100h90l${15 - open / 8}-${22}h-90z`} fill={n > 0 ? '#FFE27A' : '#7A5C3E'} {...ink} />
        {n > 0 && <path d={`M120 100h90l14-${open * 0.6}h-90z`} fill="#A98560" {...ink} />}
        <text x="460" y="34" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>구멍으로 본 모습</text>
        <clipPath id="peep"><circle cx="460" cy="168" r="112" /></clipPath>
        <g clipPath="url(#peep)">
          <rect x="340" y="50" width="240" height="240" fill="#0D1016" />
          <g style={{ opacity: [0, 0.32, 1][Math.max(n, 0)], transition: 'opacity .6s' }}><rect x="340" y="50" width="240" height="240" fill="#D8C09C" /><path d="M340 220h240v70H340z" fill="#B99A70" /><ellipse cx="470" cy="238" rx="50" ry="9" fill="#8A6A4A" /><circle cx="460" cy="190" r="46" fill="#F2C230" {...ink} /><circle cx="444" cy="174" r="10" fill="#FFF3C2" /></g>
        </g>
        <circle cx="460" cy="168" r="112" fill="none" stroke={INK} strokeWidth="8" />
      </Stage>
      <Pick label="빛이 들어오는 문" options={DOORS} value={door} onChange={(d) => { setDoor(d); if (!seen.includes(d)) setSeen([...seen, d]); }} />
      <Say>{n < 0 ? '문을 바꿔 가며 구멍으로 들여다봐요.' : n ? `상자 속으로 빛이 들어와서 노란 공이 ${LOOK[n]}.` : '빛이 전혀 들어오지 않아서, 기다려도 아무것도 보이지 않아요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['문', '노란 공']} rows={seen.map((d) => [d, LOOK[DOORS.indexOf(d as (typeof DOORS)[number])]])} />}
      {seen.length === 3 && <Ask title="상자 속 공을 보려면 무엇이 있어야 하나요?" options={['오래 기다리는 시간', '빛', '더 큰 공']} answer="빛" hint="문을 꼭 닫았을 때와 열었을 때, 무엇이 달랐나요?" yes="맞아요. 공은 그대로였지만, 빛이 들어올 때만 볼 수 있었어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 구멍을 지나는 빛 ──
const SPOTS = ['위', '가운데', '아래'] as const;
const HOLE = { 위: 80, 가운데: 160, 아래: 240 };
type SpotName = (typeof SPOTS)[number];
export function Straight({ onDone }: LabProps) {
  const [at, setAt] = useState<SpotName[]>(['위', '아래', '가운데']);
  const [on, setOn] = useState(false);
  const wall = at.findIndex((s) => s !== '가운데');
  const hit = on && wall < 0;
  useDone(hit, onDone);
  const x = (i: number) => 220 + i * 110;
  return (
    <>
      <Stage label={`판 세 장의 구멍은 ${at.join(', ')}에 있어요. ${on ? (hit ? '빛이 스크린에 닿았어요.' : `빛이 ${wall + 1}번 판에 막혔어요.`) : '손전등이 꺼져 있어요.'}`} h={320}>
        <path d="M20 296h600" {...ink} />
        {on && <path d={`M108 160H${hit ? 572 : x(wall) - 8}`} {...beam} />}
        {torch(104, 160)}
        {at.map((s, i) => <g key={i}><path d={`M${x(i) - 7} 30h14v${HOLE[s] - 44}h-14zM${x(i) - 7} ${HOLE[s] + 14}h14V296h-14z`} fill="#C98A4B" {...ink} /><text x={x(i)} y="22" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{i + 1}번</text></g>)}
        <path d="M576 50h16v246h-16z" fill="#fff" {...ink} /><text x="584" y="40" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>스크린</text>
        {hit && <circle cx="576" cy="160" r="12" fill="#FFE27A" stroke="#E0483A" strokeWidth="4" />}
      </Stage>
      <div className="controls">
        {at.map((s, i) => <Pick key={i} label={`${i + 1}번 판의 구멍`} options={SPOTS} value={s} onChange={(v) => { setAt(at.map((o, j) => j === i ? v : o)); setOn(false); }} />)}
        <button type="button" className="main-button" disabled={on} onClick={() => setOn(true)}>손전등 켜기</button>
      </div>
      <Say>{!on ? '구멍의 자리를 정하고 손전등을 켜요.' : hit ? '구멍이 빛과 한 줄로 놓이자, 빛이 곧게 나아가 스크린에 닿았어요.' : `빛이 ${wall + 1}번 판에 막혔어요. 빛은 구멍을 찾아 휘어 가지 않아요.`}</Say>
    </>
  );
}

// ── 거울로 빛 보내기 ──
const CX = 380, CY = 240;
const turnAt = (k: number, r: number) => { const a = (-(30 + k * 10) * Math.PI) / 180; return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; };
const GOALS = [{ name: '가', k: 2 }, { name: '나', k: 6 }, { name: '다', k: 10 }];
const FAR = 196;
export function Mirror({ onDone }: LabProps) {
  const [k, setK] = useState(4);
  const [got, setGot] = useState<string[]>([]);
  useDone(got.length === GOALS.length, onDone);
  const goal = GOALS.find((g) => g.k === k);
  const [ex, ey] = turnAt(k, goal ? FAR - 16 : 520);
  const tilt = -(30 + k * 10) / 2;
  const turn = (v: number) => {
    setK(v);
    const g = GOALS.find((x) => x.k === v);
    if (g && !got.includes(g.name)) setGot([...got, g.name]);
  };
  const left = GOALS.filter((g) => !got.includes(g.name));
  return (
    <>
      <Stage label={goal ? `반사된 빛이 과녁 ${goal.name}에 맞았어요.` : '반사된 빛이 과녁에 맞지 않았어요.'} h={300}>
        <path d={`M108 ${CY}H${CX}L${ex} ${ey}`} {...beam} />
        <path d={`M214 ${CY - 10}l14 10-14 10`} {...beam} />
        {torch(104, CY)}
        <g transform={`translate(${CX} ${CY}) rotate(${tilt})`}><path d="M-56 0H56v12H-56z" fill="#5A6478" {...ink} /><path d="M-56 0H56" stroke="#9BD4F5" strokeWidth="6" /></g>
        {GOALS.map((g) => { const [x, y] = turnAt(g.k, FAR); return <g key={g.name}><circle cx={x} cy={y} r="23" fill={got.includes(g.name) ? '#CDEBD2' : '#fff'} {...ink} /><circle cx={x} cy={y} r="14" fill="none" stroke="#E0483A" strokeWidth="3" /><text x={x} y={y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{g.name}</text></g>; })}
        <text x={CX + 74} y={CY + 30} fontSize="18" fontWeight="700" fill={INK}>거울</text>
      </Stage>
      <div className="controls"><Slider label="거울 돌리기" min={0} max={12} value={k} onChange={turn} show={`${k}칸`} /></div>
      <Say>{goal ? `과녁 ${goal.name}에 맞았어요. ${left.length ? `이제 ${left.map((g) => g.name).join(', ')}에 맞혀 봐요.` : '세 과녁을 모두 맞혔어요.'}` : '거울을 조금씩 돌려 빛이 가는 방향을 바꿔 봐요.'}</Say>
      <ul className="todo">{GOALS.map((g) => <li key={g.name} className={got.includes(g.name) ? 'ok' : ''}>과녁 {g.name}</li>)}</ul>
      <p className="warn"><b>꼭 지켜요.</b> 진짜로 할 때는 거울로 반사한 빛을 사람 눈에 비추지 않아요. 해를 거울이나 렌즈로 보지 않아요.</p>
    </>
  );
}

// ── 물과 렌즈를 지나는 빛 ──
const WAYS = [
  { id: 'slant', name: '물에 비스듬히', short: '꺾였어요', text: '빛이 공기와 물의 경계에서 꺾여 나아갔어요.', bent: true },
  { id: 'down', name: '물에 똑바로', short: '곧게 나아갔어요', text: '똑바로 아래로 비추면 꺾이지 않고 곧게 나아가요.', bent: false },
  { id: 'top', name: '렌즈 위쪽 가장자리', short: '가운데 쪽으로 꺾였어요', text: '볼록렌즈의 가장자리를 지난 빛은 두꺼운 가운데 쪽으로 꺾였어요.', bent: true },
  { id: 'mid', name: '렌즈 가운데', short: '곧게 나아갔어요', text: '볼록렌즈의 가운데를 지난 빛은 곧게 나아갔어요.', bent: false },
];
export function Bend({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const w = WAYS.find((x) => x.id === id);
  const lens = id === 'top' || id === 'mid';
  return (
    <>
      <Stage label={w ? `${w.name} 비췄어요. ${w.text}` : '빛을 비출 방법을 골라요.'} h={310}>
        {!lens && <><path d="M140 140h360v150H140z" fill="#BFE4F5" /><path d="M130 60v230h380V60" fill="none" {...ink} /><path d="M140 140h360" stroke="#1668A8" strokeWidth="4" /><text x="450" y="126" fontSize="18" fontWeight="700" fill={INK}>공기</text><text x="450" y="172" fontSize="18" fontWeight="700" fill={INK}>물</text></>}
        {lens && <><path d="M320 40q56 110 0 220-56-110 0-220z" fill="#BFE4F5" {...ink} /><text x="320" y="292" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>볼록렌즈</text></>}
        {id === 'slant' && <><path d="M320 140 458 288" stroke="#7B8794" strokeWidth="3" strokeDasharray="8 8" /><path d="M208 20 320 140 408 288" {...beam} />{torch(206, 18, 47)}</>}
        {id === 'down' && <><path d="M320 40V288" {...beam} />{torch(320, 36, 90)}</>}
        {id === 'top' && <><path d="M320 84H610" stroke="#7B8794" strokeWidth="3" strokeDasharray="8 8" /><path d="M108 84H320L600 180" {...beam} />{torch(104, 84)}</>}
        {id === 'mid' && <><path d="M108 150H610" {...beam} />{torch(104, 150)}</>}
        {w?.bent && <><path d="M24 286h40" stroke="#7B8794" strokeWidth="3" strokeDasharray="8 8" /><text x="24" y="274" fontSize="16" fill={INK}>곧게 갔다면</text></>}
      </Stage>
      <Pick label="빛을 비추는 방법" options={WAYS.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} name={(v) => WAYS.find((x) => x.id === v)!.name} />
      <Say>{w ? w.text : '네 가지 방법으로 빛을 비춰 봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['비춘 방법', '빛이 나아간 모습']} rows={seen.map((s) => { const x = WAYS.find((v) => v.id === s)!; return [x.name, x.short]; })} />}
      {seen.length === 4 && <Ask title="빛은 어디에서 꺾였나요?" options={['공기 한가운데에서', '물속 한가운데에서', '서로 다른 두 물질의 경계에서']} answer="서로 다른 두 물질의 경계에서" hint="빛의 길이 꺾인 자리를 다시 봐요." yes="맞아요. 공기와 물, 공기와 렌즈가 만나는 경계에서 꺾였어요. 이것이 빛의 굴절이에요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 거울과 렌즈의 쓰임새 ──
const PAIRS = [
  { id: 'car', from: '자동차 옆 거울', to: '뒤쪽에서 오는 차를 봐요 (빛의 반사)', why: '뒤쪽에서 온 빛을 거울이 반사해서 눈으로 보내요.', art: art(<><path d="M12 24q24-14 54-4 6 20-4 34-26 8-46-2-8-14-4-28z" fill="#3C4A63" {...thin} /><path d="M20 28q20-9 40-3 3 14-3 24-18 5-33-1-6-10-4-20z" fill="#CFE9F7" {...thin} /><path d="M34 48h14l-3-9h-8z" fill="#E0483A" {...thin} /></>) },
  { id: 'peri', from: '잠망경', to: '벽 너머 높은 곳을 봐요 (빛의 반사 두 번)', why: '거울 두 개가 빛을 차례로 반사해서 아래쪽 눈으로 보내요.', art: art(<><path d="M22 8h36v14H40v32h18v14H22z" fill="#C98A4B" {...thin} /><path d="M24 22 38 10M24 54l14 12" stroke="#9BD4F5" strokeWidth="5" strokeLinecap="round" /><path d="M68 15H31v45h37" fill="none" stroke="#E0483A" strokeWidth="2.5" /></>) },
  { id: 'loupe', from: '돋보기', to: '작은 글씨를 크게 봐요 (빛의 굴절)', why: '볼록렌즈가 빛을 굴절시켜 가까운 것이 크게 보여요.', art: art(<><path d="M50 48l20 20" stroke={INK} strokeWidth="10" strokeLinecap="round" /><circle cx="34" cy="32" r="24" fill="#CFE9F7" stroke={INK} strokeWidth="5" /><text x="34" y="43" textAnchor="middle" fontSize="30" fontWeight="700" fill={INK}>가</text></>) },
  { id: 'camera', from: '사진기', to: '빛을 모아 모습을 사진으로 남겨요 (빛의 굴절)', why: '렌즈가 빛을 굴절시켜 한곳에 모아 모습이 맺히게 해요.', art: art(<><path d="M6 24h20l6-10h18l6 10h18v42H6z" fill="#3C4A63" {...thin} /><circle cx="40" cy="44" r="16" fill="#fff" {...thin} /><circle cx="40" cy="44" r="10" fill="#9BD4F5" {...thin} /><path d="M12 30h8" stroke="#FFE27A" strokeWidth="4" /></>) },
];
export const Lenswork = ({ onDone }: LabProps) => <Matcher left="도구" right="하는 일" pairs={PAIRS} onDone={onDone} />;

// ── 장치 설계하기 ──
export const Optic = ({ onDone }: LabProps) => (
  <Designer
    onDone={onDone} where={['우리 집', '교실', '학교 가는 길', '놀이터']}
    trait="2. 무엇을 쓸까요?" traits={['거울로 빛을 반사시켜요', '볼록렌즈로 빛을 굴절시켜요', '거울과 볼록렌즈를 함께 써요']}
    thing="3. 장치 이름" thingHint="예: 모퉁이 지킴이 거울" why="4. 빛이 어떻게 나아가고, 무엇이 편리해질까요?" whyHint="예: 복도 모퉁이에 거울을 달면 옆 복도에서 온 빛이 반사돼서, 뛰어오는 친구를 미리 볼 수 있어요."
  />
);
