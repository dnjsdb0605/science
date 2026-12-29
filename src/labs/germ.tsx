import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sequencer, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const SKIN = '#F6CDA6';
const face = (cheek = false) => <><circle cx="40" cy="38" r="26" fill={SKIN} {...thin} /><path d="M14 34q2-26 26-26t26 26q-12-10-26-10T14 34z" fill={INK} /><circle cx="31" cy="38" r="2.6" fill={INK} /><circle cx="49" cy="38" r="2.6" fill={INK} />{cheek && <><circle cx="24" cy="46" r="5" fill="#EF8A7A" /><circle cx="56" cy="46" r="5" fill="#EF8A7A" /></>}</>;
/** 손바닥. 가운데 아래가 손목이에요 */
const palm = <path d="M26 72V54L10 40q-3-6 4-7l12 8V14q0-5 4.500-5T35 14v18V8q0-5 4.500-5T44 8v24V11q0-5 4.500-5T53 11v23V19q0-4 4-4t4 4v32q0 10-7 21z" fill={SKIN} {...thin} />;

// ── 감염병 찾기 ──
const ILLS: Item[] = [
  { id: 'flu', name: '독감', bin: 'yes', why: '독감은 기침할 때 나온 침방울로 옮을 수 있어요.', art: art(<>{face(true)}<path d="M50 56 70 48" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><path d="M50 56 70 48" {...thin} /></>) },
  { id: 'eye', name: '눈병', bin: 'yes', why: '유행하는 눈병은 손이나 수건으로 옮을 수 있어요.', art: art(<><path d="M8 38q32-34 64 0-32 34-64 0z" fill="#F7C4BC" {...thin} /><circle cx="40" cy="38" r="13" fill={INK} /><circle cx="44" cy="33" r="4" fill="#fff" /></>) },
  { id: 'pox', name: '수두', bin: 'yes', why: '수두는 다른 사람에게 옮는 병이에요. 예방접종으로 막을 수 있어요.', art: art(<>{face()}{[[28, 50], [40, 54], [52, 49], [46, 28], [34, 28]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#D9483B" />)}</>) },
  { id: 'bone', name: '팔이 부러짐', bin: 'no', why: '다쳐서 생긴 것이라 다른 사람에게 옮지 않아요.', art: art(<><path d="M14 58 34 30l30 8" fill="none" stroke={INK} strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 58 34 30l30 8" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 36l14 12M34 24l2 18M46 26l-2 16" {...thin} /></>) },
  { id: 'burn', name: '데인 상처', bin: 'no', why: '뜨거운 것에 닿아 생긴 상처라 옮지 않아요.', art: art(<><path d="M10 40h44v28H10z" fill="#4285F4" {...thin} /><path d="M54 46h10q8 0 8 8t-8 8H54" fill="none" {...ink} />{[20, 32, 44].map((x) => <path key={x} d={`M${x} 32q-6-8 0-14t0-12`} fill="none" stroke="#D9480F" strokeWidth="4" strokeLinecap="round" />)}</>) },
  { id: 'motion', name: '차멀미', bin: 'no', why: '차가 흔들려 속이 울렁거리는 것이라 옮지 않아요.', art: art(<><path d="M6 24q0-8 8-8h48q12 0 12 14v22H6z" fill="#FBBC05" {...thin} /><path d="M14 24h14v12H14zM34 24h14v12H34zM54 24h12v12H54z" fill="#EAF4FB" {...thin} /><circle cx="22" cy="54" r="8" fill={INK} /><circle cx="58" cy="54" r="8" fill={INK} /></>) },
];
export const Germkind = ({ onDone }: LabProps) => <Sorter items={ILLS} bins={[{ id: 'yes', name: '다른 사람에게 옮아요 (감염병)' }, { id: 'no', name: '옮지 않아요' }]} check="다 나눴어요" onDone={onDone} />;

// ── 감염되는 길 ──
const WAYS = [
  { id: 'touch', from: '병에 걸린 사람과 수건을 함께 썼어요', to: '접촉 감염', why: '몸이나 물건이 서로 닿아서 옮는 것이에요.', art: art(<path d="M16 10h48v56H16zM16 24h48M16 54h48" fill="#8CC9A1" {...thin} />) },
  { id: 'drop', from: '앞사람이 기침할 때 침방울이 튀었어요', to: '비말 감염', why: '비말은 튀어 나온 작은 침방울이에요.', art: art(<><path d="M4 12q26 0 28 20l8 10-8 4q0 14-12 14H4z" fill={SKIN} {...thin} />{[[50, 40], [60, 34], [60, 48], [70, 42]].map(([x, y]) => <ellipse key={x + y} cx={x} cy={y} rx="4" ry="3" fill="#7FC4EE" {...thin} />)}</>) },
  { id: 'air', from: '닫힌 방에서 떠다니던 아주 작은 알갱이를 들이마셨어요', to: '공기 감염', why: '아주 작고 가벼운 알갱이는 공기 중에 오래 떠다닐 수 있어요.', art: art(<><path d="M6 8h68v60H6z" fill="#EAF4FB" {...thin} />{[[18, 22], [32, 44], [46, 20], [60, 38], [24, 58], [54, 58], [38, 32]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" fill="#8E6BBF" />)}</>) },
  { id: 'water', from: '깨끗하지 않은 물을 끓이지 않고 마셨어요', to: '수인 감염', why: '수인은 물이 까닭이 된다는 뜻이에요.', art: art(<><path d="M20 8h40l-6 60H26z" fill="#fff" {...thin} /><path d="M23 30h34l-4 36H27z" fill="#C9B98A" {...thin} /></>) },
  { id: 'spit', from: '한 컵의 음료를 둘이서 입을 대고 마셨어요', to: '타액 감염', why: '타액은 침이에요. 침이 입에 닿아 옮는 것이에요.', art: art(<><path d="M22 26h36l-5 44H27z" fill="#EA4335" {...thin} /><path d="M34 26 24 6M46 26 56 6" {...ink} strokeWidth="5" /></>) },
];
export const Germway = ({ onDone }: LabProps) => <Matcher pairs={WAYS} left="있었던 일" right="감염되는 길" onDone={onDone} />;

// ── 반짝이 가루로 알아보기. 자국 수는 정한 값이에요 ──
const WASH = [{ id: '씻지 않기', n: [9, 7, 5, 4] }, { id: '물로만 씻기', n: [5, 3, 2, 1] }, { id: '비누로 30초 씻기', n: [0, 0, 0, 0] }];
const TOUCHED = ['문손잡이', '연필', '책', '친구의 손'];
export function Glitter({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const w = WASH.find((x) => x.id === id);
  const spots = (n: number, x: number, y: number, r: number) => Array.from({ length: n }, (_, i) => <path key={i} d="M0-5 1.500-1.500 5 0 1.500 1.500 0 5-1.500 1.500-5 0-1.500-1.500z" fill="#C23B8F" stroke="#7D1F5B" strokeWidth=".8" transform={`translate(${x + Math.cos(i * 2.4) * r * Math.sqrt((i + 0.5) / 9)} ${y + Math.sin(i * 2.4) * r * Math.sqrt((i + 0.5) / 9)}) scale(1.500)`} />);
  const things = [<><rect x="-34" y="-46" width="68" height="92" fill="#C98A4B" {...ink} /><path d="M-6 0h32" stroke={INK} strokeWidth="14" strokeLinecap="round" /><path d="M-6 0h32" stroke="#F2C230" strokeWidth="8" strokeLinecap="round" /></>, <path d="M-8-50h16v76L0 44l-8-18z" fill="#FBBC05" {...ink} />, <><path d="M-40-32h80v64h-80z" fill="#4285F4" {...ink} /><path d="M-28-32v64" {...ink} /></>, <g transform="translate(-52 -50) scale(1.3)">{palm}</g>];
  return (
    <>
      <Stage label={w ? `${w.id}: ${TOUCHED.slice(0, at).map((x, i) => `${x}에 자국 ${w.n[i]}개`).join(', ') || '아직 만지지 않았어요'}` : '손에 반짝이 가루가 묻어 있어요.'} h={290}>
        <g transform="translate(18 70) scale(1.7)">{palm}</g>{spots(w ? (w.id === WASH[0].id ? 9 : w.id === WASH[1].id ? 6 : 0) : 9, 90, 152, 34)}
        <text x="84" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>내 손</text>
        {things.map((t, i) => <g key={i} transform={`translate(${236 + i * 112} 146)`} opacity={i < at ? 1 : 0.35}>{t}</g>)}
        {TOUCHED.map((t, i) => <g key={t}>{i < at && w && spots(w.n[i], 236 + i * 112, 146, 24)}<text x={236 + i * 112} y="226" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{t}</text>{i < at && w && <text x={236 + i * 112} y="254" textAnchor="middle" fontSize="18" fontWeight="700" fill="#A3246F">{w.n[i]}개</text>}</g>)}
      </Stage>
      <div className="controls">
        <Pick label="손을" options={WASH.map((x) => x.id)} value={id} onChange={(v) => { setId(v); setAt(0); }} />
        {w && at < 4 && <button type="button" className="main-button" onClick={() => { setAt(at + 1); if (at === 3 && !seen.includes(w.id)) setSeen([...seen, w.id]); }}>{TOUCHED[at]} 만지기</button>}
      </div>
      <Say>{!w ? '반짝이 가루를 병을 옮기는 아주 작은 것이라고 생각해요. 손을 어떻게 할까요?' : at < 4 ? `${w.id}로 했어요. 네 가지를 차례로 만져 봐요.` : w.n[0] ? '만진 곳마다 자국이 남았어요.' : '만진 곳에 자국이 남지 않았어요.'}</Say>
      {seen.length > 0 && <Log title="기록표: 묻은 자국" head={['손', ...TOUCHED]} rows={WASH.filter((x) => seen.includes(x.id)).map((x) => [x.id, ...x.n.map((k) => `${k}개`)])} />}
      {seen.length === 3 && <Ask title="병을 옮기는 것을 가장 잘 막은 방법은 무엇인가요?" options={['물로만 씻기', '비누로 30초 씻기', '씻지 않기']} answer="비누로 30초 씻기" hint="자국이 가장 적은 줄을 찾아요." yes="맞아요. 비누로 30초 이상 씻어야 손에 묻은 것이 잘 떨어져요." onRight={() => setFirst(true)} />}
      {first && <Ask title="씻지 않은 손으로 만진 문손잡이를 친구가 만지면 어떻게 될까요?" options={['친구의 손에도 묻을 수 있어요', '문손잡이가 깨끗해져요', '아무 일도 없어요']} answer="친구의 손에도 묻을 수 있어요" hint="자국은 손에서 물건으로 옮겨 갔어요. 그다음은 어디로 갈까요?" yes="맞아요. 그래서 여러 사람이 만지는 물건을 만진 뒤에는 손을 씻어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 기침 예절. 칸 수는 정한 값이에요 ──
const COUGH = [
  { id: '그냥 하기', n: 6, say: '침방울이 앞으로 멀리 튀었어요.' },
  { id: '손으로 가리기', n: 2, say: '멀리 튀지는 않았지만 손에 침방울이 묻었어요. 손으로 만진 물건에도 묻어요.' },
  { id: '옷소매로 가리기', n: 1, say: '침방울이 거의 튀지 않았고, 손도 깨끗해요.' },
  { id: '마스크 쓰기', n: 1, say: '마스크가 침방울을 막아 거의 튀지 않았어요.' },
];
export function Coughway({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const c = COUGH.find((x) => x.id === id);
  const k = COUGH.findIndex((x) => x.id === id);
  return (
    <>
      <Stage label={c ? `기침할 때 ${c.id}: 침방울이 ${c.n}칸까지 갔어요.` : '기침이 나오려고 해요.'} h={290}>
        <path d="M0 262h640v28H0z" fill="#D9E3EE" />
        {Array.from({ length: 7 }, (_, i) => <g key={i}><path d={`M${190 + i * 60} 254v16`} {...ink} />{i > 0 && <text x={160 + i * 60} y="284" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{i}</text>}</g>)}
        <path d="M60 262q0-86 56-86t56 86z" fill="#34A853" {...ink} /><circle cx="122" cy="118" r="52" fill={SKIN} {...ink} /><path d="M72 112q-2-58 54-54 44 4 44 40-24-16-46-12-30 2-52 26z" fill={INK} /><circle cx="146" cy="112" r="5" fill={INK} /><ellipse cx="162" cy="140" rx="8" ry="10" fill="#8B3A3A" {...thin} />
        {k === 1 && <><path d="M120 236q40 0 56-70" fill="none" stroke={INK} strokeWidth="26" strokeLinecap="round" /><path d="M120 236q40 0 56-70" fill="none" stroke="#34A853" strokeWidth="20" strokeLinecap="round" /><ellipse cx="180" cy="146" rx="17" ry="25" fill={SKIN} {...ink} /></>}
        {k === 2 && <><path d="M108 232 190 152 140 92" fill="none" stroke={INK} strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" /><path d="M108 232 190 152 140 92" fill="none" stroke="#34A853" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" /><circle cx="134" cy="84" r="15" fill={SKIN} {...ink} /></>}
        {k === 3 && <path d="M124 124q34-10 54 6v30q-26 18-54-2zM124 128l-46-14M124 156l-40-6" fill="#fff" {...ink} />}
        {c && Array.from({ length: c.n * 6 }, (_, i) => <ellipse key={i} cx={(k === 0 ? 184 : 208) + (((i * 61.8) % 100) / 100) * (c.n * 60 - (k === 0 ? 8 : 30))} cy={142 + (((i * 37) % 100) / 100 - 0.4) * (k === 0 ? 150 : 60)} rx="6" ry="4.500" fill="#7FC4EE" stroke="#1668A8" strokeWidth="1.500" />)}
        {c && <text x="440" y="44" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>침방울이 간 곳: {c.n}칸</text>}
      </Stage>
      <div className="controls"><Pick label="기침할 때" options={COUGH.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{c?.say ?? '네 가지 방법으로 기침하고 침방울이 간 곳을 견줘요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['기침할 때', '침방울이 간 곳', '손에 묻음']} rows={COUGH.filter((x) => seen.includes(x.id)).map((x) => [x.id, `${x.n}칸`, x.id === '손으로 가리기' ? '많이 묻음' : '묻지 않음'])} />}
      {seen.length === 4 && <Ask title="마스크가 없을 때 가장 알맞은 기침 방법은 무엇인가요?" options={['손으로 가리기', '옷소매로 가리기', '그냥 하기']} answer="옷소매로 가리기" hint="침방울이 적게 튀고 손도 깨끗한 방법을 찾아요." yes="맞아요. 휴지나 옷소매로 입과 코를 가려요. 쓴 휴지는 바로 버리고 손을 씻어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 우리 반에서 퍼지는 모습. 정한 값으로 만든 모형이에요 ──
const HABITS = ['손 씻기', '기침 예절', '아플 때 집에서 쉬기'] as const;
const SPREAD = [[1, 3, 7, 13, 18, 20], [1, 2, 5, 9, 13, 16], [1, 2, 3, 5, 7, 9], [1, 1, 2, 2, 3, 3]];
export function Spread({ onDone }: LabProps) {
  const [on, setOn] = useState<string[]>([]);
  const [day, setDay] = useState(0);
  const [rows, setRows] = useState<Record<number, number>>({});
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const n = SPREAD[on.length][day];
  const order = [7, 12, 6, 8, 2, 13, 11, 17, 1, 3, 16, 18, 5, 9, 0, 4, 10, 14, 15, 19];
  const ready = rows[0] !== undefined && rows[3] !== undefined && Object.keys(rows).length >= 3;
  return (
    <>
      <Stage label={`${day}일째: 우리 반 20명 가운데 아픈 친구가 ${n}명이에요. 지키는 습관은 ${on.join(', ') || '없음'}.`} h={300}>
        {Array.from({ length: 20 }, (_, i) => { const sick = order.indexOf(i) < n; return <g key={i} transform={`translate(${70 + (i % 5) * 76} ${46 + Math.floor(i / 5) * 68})`}><path d="M-25 28q0-22 25-22t25 22z" fill={sick ? '#F0A23C' : '#7FB6E6'} {...thin} /><circle cy="-6" r="17" fill={SKIN} {...thin} /><circle cx="-6" cy="-7" r="2" fill={INK} /><circle cx="6" cy="-7" r="2" fill={INK} /><path d={sick ? 'M-6 3q6-6 12 0' : 'M-6 0q6 6 12 0'} fill="none" {...thin} />{sick && <path d="M4 2l16-5" stroke="#C8322B" strokeWidth="3.500" strokeLinecap="round" />}</g>; })}
        <text x="530" y="60" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>{day}일째</text><text x="530" y="116" textAnchor="middle" fontSize="42" fontWeight="700" fill="#A35200">{n}명</text><text x="530" y="146" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>아픈 친구</text>
        <g transform="translate(456 200)"><rect width="22" height="16" fill="#F0A23C" {...thin} /><text x="32" y="15" fontSize="17" fontWeight="700" fill={INK}>아픈 친구</text><rect y="32" width="22" height="16" fill="#7FB6E6" {...thin} /><text x="32" y="47" fontSize="17" fontWeight="700" fill={INK}>건강한 친구</text></g>
      </Stage>
      <div className="controls">
        {HABITS.map((h) => <Pick key={h} label={h} options={['안 지키기', '지키기']} value={on.includes(h) ? '지키기' : '안 지키기'} onChange={(v) => { setOn(v === '지키기' ? HABITS.filter((x) => x === h || on.includes(x)) : on.filter((x) => x !== h)); setDay(0); }} />)}
        {day < 5 && <button type="button" className="main-button" onClick={() => { setDay(day + 1); if (day === 4) setRows({ ...rows, [on.length]: SPREAD[on.length][5] }); }}>하루 뒤</button>}
      </div>
      <Say>{day === 0 ? '감기에 걸린 친구가 한 명 있어요. 지킬 습관을 고르고 5일을 지내 봐요.' : day < 5 ? `${day}일이 지났어요.` : `5일 동안 아픈 친구가 ${n}명이 됐어요. ${ready ? '' : '습관을 바꿔 다시 해 봐요. 하나도 안 지킬 때와 모두 지킬 때를 꼭 해 봐요.'}`}</Say>
      {Object.keys(rows).length > 0 && <Log title="기록표" head={['지킨 습관', '5일 뒤 아픈 친구']} rows={Object.entries(rows).map(([k, v]) => [`${k}가지`, `${v}명`])} />}
      {ready && <Ask title="기록표로 알 수 있는 것은 무엇인가요?" options={['습관을 많이 지킬수록 덜 퍼져요', '습관과 퍼지는 것은 관계가 없어요', '한 명만 지키면 돼요']} answer="습관을 많이 지킬수록 덜 퍼져요" hint="지킨 습관이 늘 때 아픈 친구의 수를 봐요." yes="맞아요. 우리의 생활 습관에 따라 감염병이 퍼지는 정도가 달라져요. 아픈 친구는 놀리지 않고 잘 쉬게 도와요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 손 씻기 순서 (질병관리청의 올바른 손 씻기 6단계) ──
const h2 = (x: ReactNode) => <svg className="mini" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const hand = (t: string, c = SKIN) => <g transform={t}><path d="M0 0h26q8 0 8 9t-8 9H0z" fill={c} {...thin} />{[3, 9, 15].map((y) => <path key={y} d={`M30 ${y}h18`} stroke={INK} strokeWidth="7" strokeLinecap="round" />)}{[3, 9, 15].map((y) => <path key={y} d={`M28 ${y}h20`} stroke={c} strokeWidth="4" strokeLinecap="round" />)}</g>;
const WASHES = [
  { name: '손바닥끼리 문지르기', hint: '가장 먼저 비누 거품을 내며 두 손바닥을 문질러요.', art: h2(<>{hand('translate(8 14)')}{hand('translate(8 42)', '#EFB98A')}</>) },
  { name: '손등과 손바닥 문지르기', hint: '손바닥 다음에는 그 반대쪽인 손등을 씻어요.', art: h2(<>{hand('translate(14 20)')}{hand('translate(66 60) rotate(180)', '#EFB98A')}</>) },
  { name: '손가락 사이 문지르기', hint: '손등을 씻은 다음 깍지를 껴요.', art: h2(<>{hand('translate(2 26)')}{hand('translate(78 52) rotate(180)', '#EFB98A')}</>) },
  { name: '두 손을 모아 문지르기', hint: '깍지를 낀 다음 손가락을 마주 잡아요.', art: h2(<><rect x="8" y="22" width="36" height="34" rx="12" fill={SKIN} {...thin} /><rect x="34" y="22" width="38" height="34" rx="12" fill="#EFB98A" {...thin} /><path d="M44 30h16M44 39h16M44 48h16" {...thin} /></>) },
  { name: '엄지손가락 돌려 닦기', hint: '두 손을 모아 문지른 다음 엄지손가락을 닦아요.', art: h2(<><path d="M34 70V22q0-10 7-10t7 10v48z" fill={SKIN} {...thin} /><rect x="22" y="30" width="38" height="24" rx="10" fill="#EFB98A" {...thin} /><path d="M66 20q8 18 0 40m-6-6 6 7 7-6" fill="none" stroke="#1668A8" strokeWidth="3.500" strokeLinecap="round" /></>) },
  { name: '손톱 밑 깨끗이 하기', hint: '손톱 밑은 가장 마지막에 씻어요.', art: h2(<><rect x="6" y="46" width="68" height="22" rx="10" fill="#EFB98A" {...thin} />{[20, 34, 48].map((x) => <g key={x}><path d={`M${x} 8v32`} stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d={`M${x} 8v32`} stroke={SKIN} strokeWidth="9" strokeLinecap="round" /><ellipse cx={x} cy="40" rx="3" ry="4" fill="#fff" {...thin} /></g>)}</>) },
];
export const Washorder = ({ onDone }: LabProps) => <Sequencer steps={WASHES} ask="비누를 묻힌 다음, 무엇부터 할까요?" onDone={onDone} />;

// ── 예방하는 습관 ──
const RULES: Item[] = [
  { id: 'a', name: '손을 비누로 씻기', bin: 'yes', why: '손으로 옮는 감염을 막아요.', art: art(<>{palm}<circle cx="60" cy="58" r="8" fill="#CFE9F7" {...thin} /><circle cx="70" cy="46" r="5" fill="#CFE9F7" {...thin} /></>) },
  { id: 'b', name: '창문 열어 환기하기', bin: 'yes', why: '바깥 공기가 들어와 떠다니는 알갱이가 줄어요. 환기라고 해요.', art: art(<><rect x="10" y="8" width="60" height="58" fill="#A9D8F2" {...thin} /><path d="M40 8v58" {...ink} /><path d="M18 40h30m-9-8 10 8-10 8" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>) },
  { id: 'c', name: '컵을 함께 쓰기', bin: 'no', why: '침으로 옮을 수 있으니 자기 컵을 써요.', art: art(<><path d="M20 20h36l-5 50H25z" fill="#EA4335" {...thin} /><path d="M30 20 20 4M46 20 56 4" {...ink} strokeWidth="5" /></>) },
  { id: 'd', name: '물을 끓여 마시기', bin: 'yes', why: '깨끗하지 않은 물로 옮는 감염을 막아요.', art: art(<><path d="M20 28h36q8 18 2 36H18q-6-18 2-36z" fill="#8CC9A1" {...thin} /><path d="M30 20q-5-6 0-12M44 20q-5-6 0-12" fill="none" stroke="#6F7A8A" strokeWidth="4" strokeLinecap="round" /></>) },
  { id: 'e', name: '씻지 않은 손으로 눈 비비기', bin: 'no', why: '손에 묻은 것이 눈으로 들어갈 수 있어요.', art: art(<>{face()}<circle cx="50" cy="40" r="11" fill="#EFB98A" {...thin} /></>) },
  { id: 'f', name: '예방접종 받기', bin: 'yes', why: '독감이나 수두 같은 감염병을 미리 막는 데 도움이 돼요.', art: art(<g transform="rotate(35 40 38)"><rect x="24" y="24" width="32" height="26" fill="#CFE9F7" {...thin} /><path d="M56 37h20M24 37H8M8 26v22" {...ink} /></g>) },
  { id: 'g', name: '열이 나도 학원 가기', bin: 'no', why: '아플 때는 집에서 쉬어야 나도 빨리 낫고 다른 사람에게도 옮기지 않아요.', art: art(<>{face(true)}<path d="M20 20h40" stroke="#7FC4EE" strokeWidth="9" /></>) },
];
export const Germrule = ({ onDone }: LabProps) => <Sorter items={RULES} bins={[{ id: 'yes', name: '감염병을 막아요' }, { id: 'no', name: '감염병이 퍼지기 쉬워요' }]} check="다 나눴어요" onDone={onDone} />;
