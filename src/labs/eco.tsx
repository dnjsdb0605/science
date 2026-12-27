import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sequencer, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const Eye = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="2.4" fill={INK} />;

/** 80×76 칸에 그린 생물 */
const LIVE: Record<string, ReactNode> = {
  벼: <><path d="M40 72V20M40 60Q22 50 20 30M40 60q18-10 20-30" fill="none" stroke="#5E8F35" strokeWidth="4" strokeLinecap="round" />{[[40, 14], [33, 20], [47, 20], [33, 30], [47, 30], [20, 26], [60, 26]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="4.5" ry="6.5" fill="#EBC34A" {...thin} />)}</>,
  메뚜기: <><path d="M14 46q20-18 46-6l8 8q-28 12-54-2z" fill="#8CC152" {...thin} /><path d="M46 42 32 18 24 60M30 52l-4 12M54 50l4 14" fill="none" {...ink} /><path d="M64 40q4-14 12-16" fill="none" {...thin} /><Eye x={63} y={44} /></>,
  들쥐: <><path d="M14 52q4-26 32-24 18 2 26 20-6 10-20 10H24q-10 0-10-6z" fill="#B08B66" {...thin} /><circle cx="50" cy="28" r="8" fill="#E8BFA0" {...thin} /><path d="M16 54Q2 50 6 34" fill="none" stroke="#8B6B4C" strokeWidth="4" strokeLinecap="round" /><Eye x={60} y={42} /><path d="M28 58v6M52 58v6" {...ink} /></>,
  참새: <><path d="M12 34l14 6q4-20 24-18 16 4 14 20-4 18-24 16-16-2-28-24z" fill="#C08A52" {...thin} /><path d="M28 44q14 10 26-4-10-8-26 4z" fill="#8B5A33" {...thin} /><path d="M63 32l12 4-12 5z" fill="#5A6478" {...thin} /><Eye x={55} y={32} /><path d="M38 58v10M46 58v10" {...ink} /></>,
  개구리: <><path d="M12 58q2-30 28-30t28 30q-28 12-56 0z" fill="#6DBB5E" {...thin} /><circle cx="26" cy="26" r="9" fill="#6DBB5E" {...thin} /><circle cx="54" cy="26" r="9" fill="#6DBB5E" {...thin} /><Eye x={26} y={25} /><Eye x={54} y={25} /><path d="M26 46q14 10 28 0M12 58l-6 8h16M68 58l6 8H58" fill="none" {...ink} /></>,
  뱀: <><path d="M10 62q22 8 30-6t-12-16 4-24 28-2" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" /><path d="M10 62q22 8 30-6t-12-16 4-24 28-2" fill="none" stroke="#B7A23C" strokeWidth="9" strokeLinecap="round" /><Eye x={58} y={13} /><path d="M66 15l10 2" stroke="#C8322B" strokeWidth="3" /></>,
  매: <><path d="M40 30Q18 6 2 22q14 2 20 16l18 8 18-8q6-14 20-16Q62 6 40 30z" fill="#8B6B4C" {...thin} /><path d="M30 38q10-18 20 0l-4 20-6 12-6-12z" fill="#D9BE94" {...thin} /><path d="M37 30l3 8 3-8z" fill="#F2C230" {...thin} /><Eye x={35} y={28} /><Eye x={45} y={28} /></>,
};

// ── 생물 요소와 비생물 요소 ──
const PARTS: Item[] = [
  { id: 'a', name: '숲의 참나무', bin: 'bio', why: '참나무는 살아 있는 생물이에요.', art: art(<><path d="M34 44h12v26H34z" fill="#8B5A33" {...thin} /><circle cx="40" cy="28" r="22" fill="#6DBB5E" {...thin} /></>) },
  { id: 'b', name: '숲에 비치는 햇빛', bin: 'non', why: '햇빛은 살아 있지 않지만 생물에게 꼭 필요해요.', art: art(<><circle cx="40" cy="38" r="15" fill="#F2C230" {...thin} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M40 16V6" {...ink} transform={`rotate(${a} 40 38)`} />)}</>) },
  { id: 'c', name: '흙 속의 세균', bin: 'bio', why: '세균은 아주 작아서 보이지 않지만 살아 있는 생물이에요.', art: art(<><circle cx="40" cy="38" r="30" fill="#E9DCC3" {...thin} />{[[28, 30, 20], [48, 26, 80], [36, 48, 130], [54, 48, 40]].map(([x, y, r]) => <rect key={r} x={x - 9} y={y - 4} width="18" height="8" rx="4" fill="#A98CC9" {...thin} transform={`rotate(${r} ${x} ${y})`} />)}</>) },
  { id: 'd', name: '강바닥의 돌', bin: 'non', why: '돌은 살아 있지 않아요.', art: art(<><path d="M10 60q2-26 22-28 14-14 28 2 14 6 10 26z" fill="#A8B0BD" {...thin} /></>) },
  { id: 'e', name: '강에 사는 붕어', bin: 'bio', why: '붕어는 살아 있는 생물이에요.', art: art(<><path d="M10 38q20-26 44-2l16-12v28L54 40q-24 24-44-2z" fill="#D9A24B" {...thin} /><Eye x={22} y={36} /></>) },
  { id: 'f', name: '바닷물', bin: 'non', why: '물은 살아 있지 않아요. 많은 생물이 물에서 살아가요.', art: art(<path d="M4 34q9-9 18 0t18 0 18 0 18 0v34H4z" fill="#5DB0DC" {...thin} />) },
  { id: 'g', name: '바다의 미역', bin: 'bio', why: '미역은 바다에서 자라는 살아 있는 생물이에요.', art: art(<><path d="M40 70Q30 40 40 8M40 60q-20-4-24-22 18 2 24 14M40 44q20-4 22-24-18 4-22 16" fill="#5F8A4A" {...thin} /></>) },
  { id: 'h', name: '공기', bin: 'non', why: '공기는 살아 있지 않지만 생물이 숨 쉬는 데 필요해요.', art: art(<path d="M8 28h40q12 0 12-9t-10-8M8 42h54q12 0 10 10t-12 6M8 56h28" fill="none" stroke="#6B8FB5" strokeWidth="5" strokeLinecap="round" />) },
];
export const Ecosort = ({ onDone }: LabProps) => <Sorter items={PARTS} bins={[{ id: 'bio', name: '생물 요소' }, { id: 'non', name: '비생물 요소' }]} check="다 나눴어요" onDone={onDone} />;

// ── 양분을 얻는 방법 ──
const FEED: Item[] = [
  { id: 'rice', name: '벼', bin: 'make', why: '벼는 햇빛을 이용해 스스로 양분을 만들어요.', art: art(LIVE.벼) },
  { id: 'weed', name: '미역', bin: 'make', why: '미역은 바닷속에서 햇빛을 이용해 스스로 양분을 만들어요.', art: PARTS[6].art },
  { id: 'hopper', name: '메뚜기', bin: 'eat', why: '메뚜기는 벼 같은 식물을 먹어요.', art: art(LIVE.메뚜기) },
  { id: 'hawk', name: '매', bin: 'eat', why: '매는 다른 동물을 잡아먹어요.', art: art(LIVE.매) },
  { id: 'mush', name: '버섯', bin: 'break', why: '버섯은 죽은 나무 같은 것을 분해해서 양분을 얻어요.', art: art(<><path d="M32 38h16l4 32H28z" fill="#F6EEDC" {...thin} /><path d="M10 40q4-30 30-30t30 30z" fill="#C8553D" {...thin} /></>) },
  { id: 'mold', name: '곰팡이', bin: 'break', why: '곰팡이는 죽은 생물이나 배출물을 분해해서 양분을 얻어요.', art: art(<><path d="M8 34q0-16 16-16h32q16 0 16 16-2 6-6 6v26H14V40q-6 0-6-6z" fill="#E8C48A" {...thin} />{[[30, 40, 9], [48, 34, 6], [48, 52, 8]].map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} fill="#5F8A6B" {...thin} />)}</>) },
  { id: 'germ', name: '흙 속의 세균', bin: 'break', why: '흙 속의 세균은 낙엽과 죽은 생물을 분해해요.', art: PARTS[2].art },
];
export const Nutrient = ({ onDone }: LabProps) => <Sorter items={FEED} bins={[{ id: 'make', name: '스스로 양분을 만들어요 (생산자)' }, { id: 'eat', name: '다른 생물을 먹어요 (소비자)' }, { id: 'break', name: '죽은 생물이나 배출물을 분해해요 (분해자)' }]} check="다 나눴어요" onDone={onDone} />;

// ── 먹이 사슬 ──
const LINE = [
  { name: '벼', art: art(LIVE.벼), hint: '스스로 양분을 만드는 생물부터 시작해요.' },
  { name: '메뚜기', art: art(LIVE.메뚜기), hint: '벼를 먹는 생물을 찾아요.' },
  { name: '개구리', art: art(LIVE.개구리), hint: '메뚜기를 잡아먹는 생물을 찾아요.' },
  { name: '뱀', art: art(LIVE.뱀), hint: '개구리를 잡아먹는 생물을 찾아요.' },
  { name: '매', art: art(LIVE.매), hint: '뱀을 잡아먹는 생물이에요.' },
];
export const Foodchain = ({ onDone }: LabProps) => <Sequencer steps={LINE} ask="먹히는 생물부터 먹는 생물 차례로 눌러요. 처음은 무엇일까요?" onDone={onDone} />;

// ── 먹이그물 ──
const AT: Record<string, [number, number]> = { 벼: [320, 316], 메뚜기: [150, 238], 들쥐: [490, 238], 개구리: [82, 130], 참새: [320, 196], 뱀: [226, 62], 매: [480, 62] };
export const EATS: Record<string, string[]> = { 메뚜기: ['벼'], 들쥐: ['벼'], 참새: ['벼', '메뚜기'], 개구리: ['메뚜기'], 뱀: ['개구리', '들쥐'], 매: ['뱀', '참새', '들쥐'] };
const NODES = Object.keys(AT);
/** 화살표는 먹히는 생물에서 먹는 생물 쪽으로 그려요 */
const Arrow = ({ from, to, off, hot }: { from: string; to: string; off?: boolean; hot?: boolean }) => {
  const [[a, b], [c, d]] = [AT[from], AT[to]];
  const len = Math.hypot(c - a, d - b);
  const [ux, uy] = [(c - a) / len, (d - b) / len];
  const [x1, y1, x2, y2] = [a + ux * 39, b + uy * 39, c - ux * 44, d - uy * 44];
  const color = off ? '#B8C0CC' : hot ? '#C8322B' : '#2B6B30';
  return <g><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={color} strokeWidth="5" strokeDasharray={off ? '7 8' : undefined} /><path d="M-13-9 2 0-13 9" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x2} ${y2}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`} /></g>;
};
const Node = ({ name, state = 'ok', hot }: { name: string; state?: 'ok' | 'gone' | 'hungry'; hot?: boolean }) => (
  <g transform={`translate(${AT[name][0]} ${AT[name][1]})`}>
    <circle r="37" fill={state === 'hungry' ? '#FBE3DE' : '#fff'} stroke={hot || state === 'hungry' ? '#C8322B' : INK} strokeWidth={hot ? 5 : 3} strokeDasharray={state === 'gone' ? '6 6' : undefined} />
    {state !== 'gone' && <g transform="translate(-26 -31) scale(.65)">{LIVE[name]}</g>}
    {state === 'gone' && <path d="M-14-14 14 14M14-14-14 14" stroke="#8894A8" strokeWidth="6" strokeLinecap="round" />}
    <text y="33" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} stroke="#fff" strokeWidth="5" paintOrder="stroke">{name}</text>
  </g>
);
const LINKS = Object.entries(EATS).flatMap(([who, list]) => list.map((food) => `${food}>${who}`));
export function Foodweb({ onDone }: LabProps) {
  const [who, setWho] = useState('메뚜기');
  const [links, setLinks] = useState<string[]>([]);
  const [say, setSay] = useState('메뚜기가 먹는 것은 무엇일까요? 먹이를 눌러요.');
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const left = (w: string) => EATS[w].filter((f) => !links.includes(`${f}>${w}`)).length;
  const join = (food: string) => {
    const k = `${food}>${who}`;
    if (links.includes(k)) return setSay('벌써 이은 먹이예요.');
    if (!EATS[who].includes(food)) return setSay(food === who ? '자기 자신은 먹지 않아요.' : `이 먹이그물에서는 ${who}의 먹이가 아니에요. 다른 것을 골라요.`);
    setLinks([...links, k]);
    const more = left(who) - 1;
    setSay(`맞아요. 화살표는 먹히는 ${food}에서 먹는 ${who} 쪽으로 그려요. ${more ? `${who}의 먹이가 ${more}가지 더 있어요.` : '이제 다른 동물을 골라요.'}`);
  };
  const all = links.length === LINKS.length;
  return (
    <>
      <Stage label={`먹이 관계 ${LINKS.length}가지 가운데 ${links.length}가지를 이었어요. ${links.map((l) => l.replace('>', '에서 ')).join(', ')}`} h={362}>
        {links.map((l) => { const [a, b] = l.split('>'); return <Arrow key={l} from={a} to={b} hot={b === who && !all} />; })}
        {NODES.map((n) => <Node key={n} name={n} hot={n === who && !all} />)}
      </Stage>
      {!all && <div className="controls">
        <Pick label="먹는 동물" options={Object.keys(EATS)} value={who} name={(w) => (left(w) ? w : `${w} (다 이음)`)} onChange={(w) => { setWho(w); setSay(left(w) ? `${w}의 먹이를 눌러요. ${left(w)}가지가 남았어요.` : `${w}의 먹이는 모두 이었어요.`); }} />
        <Pick label="먹이" options={NODES} value={undefined} onChange={join} />
      </div>}
      <Say>{all ? '먹이 관계를 모두 이었어요. 그물처럼 얽혀 있어요.' : say}</Say>
      {all && <Ask title="여러 먹이 사슬이 얽혀 그물처럼 보이는 것을 무엇이라고 하나요?" options={['먹이그물', '거미그물', '생산자']} answer="먹이그물" hint="먹고 먹히는 관계가 그물처럼 이어져 있어요." yes="맞아요. 한 생물이 여러 생물을 먹고, 여러 생물에게 먹히기 때문에 먹이 관계는 그물처럼 얽혀요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 단순한 관계와 복잡한 관계 ──
const SIMPLE: Record<string, string[]> = { 메뚜기: ['벼'], 개구리: ['메뚜기'], 뱀: ['개구리'] };
/** 사라진 생물이 있을 때 먹이가 없어지는 동물 */
export const hungry = (web: Record<string, string[]>, gone: string) => {
  const out: string[] = [];
  for (let more = true; more;) {
    more = false;
    for (const [w, list] of Object.entries(web)) if (w !== gone && !out.includes(w) && list.every((f) => f === gone || out.includes(f))) { out.push(w); more = true; }
  }
  return out;
};
const KINDS = [{ id: '단순한 먹이 관계', web: SIMPLE }, { id: '복잡한 먹이 관계', web: EATS }];
const GONE = ['메뚜기', '개구리'];
export function Webloss({ onDone }: LabProps) {
  const [kind, setKind] = useState(KINDS[0].id);
  const [gone, setGone] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const web = KINDS.find((k) => k.id === kind)!.web;
  const lost = gone ? hungry(web, gone) : [];
  const names = Object.keys(web);
  const look = (k: string, g: string) => { const id = `${k}|${g}`; if (!seen.includes(id)) setSeen([...seen, id]); };
  const tell = (w: Record<string, string[]>, g: string) => { const l = hungry(w, g); const live = Object.keys(w).filter((x) => x !== g && !l.includes(x)); return [l.join(', ') || '없음', live.join(', ') || '없음']; };
  return (
    <>
      <Stage label={`${kind}. ${gone ? `${gone}가 사라졌어요. 먹이가 없어진 동물: ${lost.join(', ') || '없음'}.` : '아직 사라진 생물이 없어요.'}`} h={362}>
        {names.flatMap((w) => web[w].map((f) => <Arrow key={f + w} from={f} to={w} off={w === gone || f === gone || lost.includes(f)} />))}
        {['벼', ...names].map((n) => <Node key={n} name={n} state={n === gone ? 'gone' : lost.includes(n) ? 'hungry' : 'ok'} />)}
        {kind === KINDS[0].id && <text x="400" y="120" fontSize="20" fontWeight="700" fill={INK}>먹이가 한 가지씩이에요</text>}
      </Stage>
      <div className="controls">
        <Pick label="먹이 관계" options={KINDS.map((k) => k.id)} value={kind} name={(k) => k.split(' ')[0]} onChange={(k) => { setKind(k); if (gone) look(k, gone); }} />
        <Pick label="사라진 생물" options={GONE} value={gone} onChange={(g) => { setGone(g); look(kind, g); }} />
      </div>
      <Say>{!gone ? '한 생물이 갑자기 사라지면 어떻게 될까요? 두 먹이 관계에서 하나씩 없애 봐요.' : lost.length ? `빨간 테두리인 ${lost.join(', ')}의 먹이가 없어졌어요.` : '먹이가 없어진 동물이 없어요. 다른 먹이를 먹을 수 있어요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['먹이 관계', '사라진 생물', '먹이가 없어진 동물', '먹이가 남은 동물']} rows={KINDS.flatMap((k) => GONE.filter((g) => seen.includes(`${k.id}|${g}`)).map((g) => [k.id.split(' ')[0], g, ...tell(k.web, g)]))} />}
      {seen.length === 4 && <Ask title="생물이 살아남기에 더 유리한 먹이 관계는 어느 것인가요?" options={['단순한 먹이 관계', '복잡한 먹이 관계', '차이가 없어요']} answer="복잡한 먹이 관계" hint="기록표에서 먹이가 남은 동물이 더 많은 쪽을 찾아요." yes="맞아요. 먹이 관계가 복잡하면 한 먹이가 사라져도 다른 먹이를 먹을 수 있어 살아남기에 유리해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 환경오염 ──
const HARM = [
  { id: 'air', from: '자동차와 공장의 매연', to: '공기가 더러워져 생물이 숨 쉬기 힘들어요', why: '공기가 더러워지는 것을 대기 오염이라고 해요.', art: art(<><path d="M6 68V38h20V22h12v16h12V22h12v46z" fill="#A8B0BD" {...thin} /><g fill="#6B7585" {...thin}><circle cx="34" cy="12" r="7" /><circle cx="46" cy="8" r="6" /><circle cx="60" cy="12" r="8" /></g></>) },
  { id: 'oil', from: '바다에 새어 나온 기름', to: '새의 깃털과 물고기의 아가미에 묻어요', why: '물이 더러워지는 것을 수질 오염이라고 해요. 기름이 묻은 새는 날기 어려워요.', art: art(<><path d="M2 40q19-10 38 0t38 0v30H2z" fill="#5DB0DC" {...thin} /><ellipse cx="42" cy="50" rx="28" ry="9" fill="#3A3226" /><path d="M18 34h42l-8 12H26z" fill="#C8553D" {...thin} /></>) },
  { id: 'sewage', from: '집에서 그냥 버린 더러운 물', to: '강이 더러워져 물고기가 살기 힘들어요', why: '더러운 물은 깨끗하게 처리한 뒤에 강으로 보내야 해요.', art: art(<><path d="M2 48h76v24H2z" fill="#8FA98A" {...thin} /><path d="M2 16h36v18H2z" fill="#8894A8" {...thin} /><path d="M38 20q18 2 18 30H44q0-14-6-16z" fill="#7A6B4A" {...thin} /></>) },
  { id: 'trash', from: '땅에 함부로 묻은 쓰레기', to: '흙이 더러워져 식물이 잘 자라지 못해요', why: '흙이 더러워지는 것을 토양 오염이라고 해요.', art: art(<><path d="M2 36h76v36H2z" fill="#A9825A" {...thin} /><path d="M18 46h14v18H18zM42 44l16 6-6 16-14-6z" fill="#E3E8EF" {...thin} /><path d="M58 36V20q-10-2-12-10M58 24q8-2 10-10" fill="none" stroke="#9A8A4A" strokeWidth="3" /></>) },
  { id: 'cut', from: '숲을 없애고 만든 넓은 도로', to: '동물이 살 곳을 잃거나 오가기 힘들어요', why: '길 위에 생태 통로를 만들면 동물이 안전하게 건널 수 있어요.', art: art(<><path d="M2 10h76v60H2z" fill="#9CC97F" {...thin} /><path d="M24 70 34 10h12l10 60z" fill="#5A6478" {...thin} /><path d="M40 18v8M40 34v10M40 52v12" stroke="#fff" strokeWidth="3" /></>) },
];
export const Pollute = ({ onDone }: LabProps) => <Matcher pairs={HARM} left="사람의 활동" right="생태계에 주는 영향" onDone={onDone} />;

// ── 생태계를 지키는 행동 ──
const DEEDS: Item[] = [
  { id: 'a', name: '가까운 곳은 걷거나 자전거 타기', bin: 'help', why: '자동차 매연을 줄일 수 있어요.', art: art(<><circle cx="20" cy="50" r="15" fill="none" {...ink} /><circle cx="60" cy="50" r="15" fill="none" {...ink} /><path d="M20 50 32 28h20l8 22M32 28l8 22h-20M28 24h9M50 28l-2-8h8" fill="none" {...ink} /></>) },
  { id: 'b', name: '일회용품을 많이 쓰기', bin: 'hurt', why: '쓰레기가 늘어나요. 여러 번 쓰는 컵과 그릇을 써요.', art: art(<><path d="M22 16h36l-5 54H27z" fill="#fff" {...thin} /><path d="M18 10h44v8H18z" fill="#C98A4B" {...thin} /></>) },
  { id: 'c', name: '세제를 알맞은 양만 쓰기', bin: 'help', why: '더러운 물을 줄여 강과 바다를 지켜요.', art: art(<><path d="M26 28h28v42H26z" fill="#4285F4" {...thin} /><path d="M34 28V16h12v12" fill="#fff" {...thin} /></>) },
  { id: 'd', name: '음식을 많이 남기기', bin: 'hurt', why: '음식물 쓰레기가 물과 흙을 더럽혀요. 먹을 만큼만 담아요.', art: art(<><ellipse cx="40" cy="48" rx="34" ry="16" fill="#fff" {...thin} /><path d="M18 46q12-24 24-6 10-16 20 6-20 10-44 0z" fill="#E8A55A" {...thin} /></>) },
  { id: 'e', name: '쓰레기를 나누어 버리기', bin: 'help', why: '다시 쓸 수 있는 것을 모아 쓰레기를 줄여요.', art: art(<>{[['#4285F4', 6], ['#34A853', 30], ['#FBBC05', 54]].map(([c, x]) => <path key={x} d={`M${x} 28h20v40H${x}zM${(x as number) - 2} 20h24v8h-24z`} fill={c as string} {...thin} />)}</>) },
  { id: 'f', name: '산에서 정해진 길로 다니기', bin: 'help', why: '식물을 밟지 않고 동물이 사는 곳을 지킬 수 있어요.', art: art(<><path d="M4 70 30 16l14 24 8-10 24 40z" fill="#8FBF73" {...thin} /><path d="M34 70q18-14 4-26" fill="none" stroke="#F2DDA8" strokeWidth="6" /></>) },
  { id: 'g', name: '키우던 동물을 강에 놓아주기', bin: 'hurt', why: '살던 곳이 아닌 데 놓아주면 그곳의 먹이 관계가 깨질 수 있어요.', art: art(<><path d="M2 48q19-10 38 0t38 0v24H2z" fill="#5DB0DC" {...thin} /><path d="M16 40q4-22 26-20t22 20z" fill="#6B8F3A" {...thin} /><circle cx="68" cy="34" r="7" fill="#9BBF5E" {...thin} /></>) },
];
export const Protect = ({ onDone }: LabProps) => <Sorter items={DEEDS} bins={[{ id: 'help', name: '생태계를 지켜요' }, { id: 'hurt', name: '생태계를 해쳐요' }]} check="다 나눴어요" onDone={onDone} />;
