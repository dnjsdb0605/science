import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Designer, INK, Log, Matcher, Pick, Say, Sorter, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps, Spot } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const G = '#69A85B';
const DG = '#3F7D3A';
const SOIL = '#8F6440';
const WATER = '#BFE4F5';
const turns = (n: number, from: number, step: number) => Array.from({ length: n }, (_, i) => from + i * step);

// ── 잎을 나누는 기준 ──
interface Leafy { name: string; long: boolean; tooth: boolean; split: boolean; art: ReactNode }
/** 톱니가 있는 달걀 모양 잎 */
const toothed = 'M40 6l5 6 5-1 2 7 5 1-1 7 5 3-3 6 3 5-5 4 0 6-6 1-3 5-5-1-2 4-2-4-5 1-3-5-6-1 0-6-5-4 3-5-3-6 5-3-1-7 5-1 2-7 5 1z';
const LEAVES: Leafy[] = [
  { name: '소나무', long: true, tooth: false, split: false, art: art(<><path d="M38 64Q28 34 20 6M42 64Q52 34 60 6" fill="none" stroke={DG} strokeWidth="5" strokeLinecap="round" /><path d="M36 58h8v14h-8z" fill={SOIL} {...thin} /></>) },
  { name: '강아지풀', long: true, tooth: false, split: false, art: art(<><path d="M30 72Q22 34 46 4 50 40 40 72z" fill={G} {...thin} /><path d="M35 70Q32 36 45 10" fill="none" stroke={DG} strokeWidth="2" /></>) },
  { name: '은행나무', long: false, tooth: false, split: false, art: art(<><path d="M40 72V48" fill="none" {...ink} /><path d="M40 50Q18 44 6 26q14-18 32-16l2 10 2-10q18-2 32 16-12 18-34 24z" fill="#E9C63B" {...thin} /><path d="M40 48 18 26M40 48 30 18M40 48 50 18M40 48 62 26" fill="none" stroke="#A98A1D" strokeWidth="1.5" /></>) },
  { name: '단풍나무', long: false, tooth: true, split: true, art: art(<><path d="M40 72V48" fill="none" {...ink} /><path d="M40 4l4 7 3 0-1 7 3 9 9-13 2 6 5 0-6 9 0 5 14-1-3 4 2 4-14 3-6 6-12 0-12 0-6-6-14-3 2-4-3-4 14 1 0-5-6-9 5 0 2-6 9 13 3-9-1-7 3 0z" fill="#D9573F" {...thin} /><path d="M40 48V14M40 48 58 24M40 48 22 24M40 48 66 38M40 48 14 38" fill="none" stroke="#8E2F1E" strokeWidth="1.5" /></>) },
  { name: '감나무', long: false, tooth: false, split: false, art: art(<><path d="M40 74V60" fill="none" {...ink} /><path d="M40 4Q66 22 62 42 58 60 40 62 22 60 18 42 14 22 40 4z" fill={G} {...thin} /><path d="M40 60V12M40 50l14-10M40 50 26 40M40 36l12-9M40 36l-12-9" fill="none" stroke={DG} strokeWidth="1.8" /></>) },
  { name: '벚나무', long: false, tooth: true, split: false, art: art(<><path d="M40 74V54" fill="none" {...ink} /><path d={toothed} fill="#7DB765" {...thin} /><path d="M40 54V12M40 44l12-8M40 44l-12-8M40 32l10-7M40 32l-10-7" fill="none" stroke={DG} strokeWidth="1.8" /></>) },
  { name: '팔손이', long: false, tooth: true, split: true, art: art(<><path d="M40 74V46" fill="none" {...ink} />{turns(7, -108, 36).map((a) => <path key={a} d="M40 46q-9-10-7-18l2-3-1-4 3-3 0-5 3-7 3 7 0 5 3 3-1 4 2 3q2 8-7 18z" fill="#4F9150" {...thin} transform={`rotate(${a} 40 46)`} />)}<circle cx="40" cy="46" r="4" fill="#D7E8B5" /></>) },
  { name: '연꽃', long: false, tooth: false, split: false, art: art(<><ellipse cx="40" cy="36" rx="34" ry="28" fill={G} {...thin} />{turns(10, 0, 36).map((a) => <path key={a} d="M40 36V14" stroke={DG} strokeWidth="1.6" transform={`rotate(${a} 40 36)`} />)}<circle cx="40" cy="36" r="4" fill="#D7E8B5" /></>) },
];
interface Rule { id: string; name: string; bad?: string; yes: string; no: string; of: (l: Leafy) => boolean; is: string; not: string }
const none = { yes: '', no: '', of: () => false, is: '', not: '' };
const RULES: Rule[] = [
  { id: 'pretty', name: '예쁜가요?', bad: '예쁘다고 느끼는 잎은 사람마다 달라요. 나누는 사람에 따라 결과가 바뀌어요.', ...none },
  { id: 'long', name: '길쭉한가요?', yes: '길쭉해요', no: '길쭉하지 않아요', of: (l) => l.long, is: '잎이 가늘고 길쭉해요.', not: '잎이 넓적해요.' },
  { id: 'tooth', name: '가장자리가 톱니 모양인가요?', yes: '톱니 모양이에요', no: '톱니 모양이 아니에요', of: (l) => l.tooth, is: '가장자리가 톱니처럼 뾰족뾰족해요.', not: '가장자리가 매끈해요.' },
  { id: 'big', name: '큰가요?', bad: '얼마나 커야 큰 것인지 정하지 않았어요. 나누는 사람에 따라 결과가 바뀔 수 있어요.', ...none },
  { id: 'split', name: '손바닥처럼 갈라졌나요?', yes: '갈라졌어요', no: '갈라지지 않았어요', of: (l) => l.split, is: '손바닥처럼 여러 갈래로 깊게 갈라졌어요.', not: '손바닥처럼 여러 갈래로 갈라지지 않았어요.' },
];
const ruleOf = (id?: string) => RULES.find((r) => r.id === id);
export function Leaf({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [used, setUsed] = useState<string[]>([]);
  useDone(used.length >= 2, onDone);
  const rule = ruleOf(id);
  const names = (r: Rule, yes: boolean) => LEAVES.filter((l) => r.of(l) === yes).map((l) => l.name).join(', ');
  return (
    <>
      <Pick label="나누는 기준" options={RULES.map((r) => r.id)} value={id} onChange={setId} name={(v) => ruleOf(v)!.name} />
      {(!rule || rule.bad) && <ul className="beasts">{LEAVES.map((l) => <li key={l.name}>{l.art}<span>{l.name}</span></li>)}</ul>}
      {!rule && <Say>잎을 살펴보고, 나눌 기준을 하나 골라요.</Say>}
      {rule?.bad && <Say>{rule.bad} 다른 기준을 골라 봐요.</Say>}
      {rule && !rule.bad && (
        <Sorter
          key={rule.id} check="확인하기" bins={[{ id: 'yes', name: rule.yes }, { id: 'no', name: rule.no }]}
          items={LEAVES.map((l) => ({ id: l.name, name: l.name, art: l.art, bin: rule.of(l) ? 'yes' : 'no', why: rule.of(l) ? rule.is : rule.not }))}
          onDone={() => setUsed((u) => u.includes(rule.id) ? u : [...u, rule.id])}
        />
      )}
      {used.length > 0 && <Log title="나눈 결과" head={['기준', '그렇다', '아니다']} rows={used.map((u) => { const r = ruleOf(u)!; return [r.name, names(r, true), names(r, false)]; })} />}
      {used.length === 1 && <p>한 가지 기준으로 나눴어요. 이번에는 다른 기준을 골라 나눠 봐요.</p>}
    </>
  );
}

// ── 사는 곳과 생김새 ──
interface Home { place: string; who: string; label: string; art: ReactNode; spots: Spot[] }
const petal = (n: number, d: string, x: number, y: number, fill: string) => turns(n, 0, 360 / n).map((a) => <path key={a} d={d} fill={fill} {...thin} transform={`translate(${x} ${y}) rotate(${a})`} />);
const HOMES: Home[] = [
  {
    place: '들', who: '민들레', label: '들에 핀 민들레예요. 잎이 땅바닥 가까이에 둥글게 퍼져 있어요.',
    spots: [
      { name: '낮게 퍼진 잎', text: '잎이 땅바닥 가까이에 둥글게 퍼져 있어요. 풀이 낮은 들에서 햇빛을 잘 받아요.', x: 130, y: 150, tx: 210, ty: 226 },
      { name: '솜털이 달린 열매', text: '열매에 솜털이 있어서 바람을 타고 넓은 들로 퍼져요.', x: 520, y: 60, tx: 446, ty: 74 },
    ],
    art: <><rect width="640" height="310" fill="#DFF1FA" /><path d="M0 230q160-30 320-10t320-6v96H0z" fill="#A9D08E" /><path d="M0 266h640v44H0z" fill={SOIL} /><path d="M320 262q-10 26 0 44" fill="none" stroke="#E3C9A0" strokeWidth="10" strokeLinecap="round" />{[-1, 1].map((s) => <g key={s} transform={`translate(320 262) scale(${s} 1)`} fill={G} {...ink}><path d="M0 0q50-54 150-48l-18 10 2 10-20 0-2 10-22-2-6 10-24-2-10 10z" /><path d="M0 0q30-70 92-92l-6 16 6 8-18 6 0 12-18 4-2 12-20 6z" /></g>)}<path d="M316 256Q300 180 292 100M326 256Q360 170 420 96" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" /><path d="M316 256Q300 180 292 100M326 256Q360 170 420 96" fill="none" stroke="#B7D99B" strokeWidth="6" strokeLinecap="round" />{petal(14, 'M-5-6-7-36 0-42 7-36 5-6z', 290, 84, '#F2C230')}<circle cx="290" cy="84" r="14" fill="#E0A21C" {...thin} />{turns(16, 0, 22.5).map((a) => <g key={a} transform={`translate(422 82) rotate(${a})`}><path d="M0 0v-34M0-34l-7-8M0-34v-10M0-34l7-8" stroke="#6E7A88" strokeWidth="2" strokeLinecap="round" fill="none" /></g>)}<circle cx="422" cy="82" r="9" fill="#C9A878" {...thin} /></>,
  },
  {
    place: '산', who: '소나무', label: '산에 사는 소나무예요. 키가 크고 줄기가 굵으며 잎이 바늘 모양이에요.',
    spots: [
      { name: '굵고 긴 줄기', text: '나무는 풀보다 줄기가 굵고 키가 커요. 여러 나무가 자라는 산에서 높이 자라 햇빛을 받아요.', x: 150, y: 200, tx: 300, ty: 210 },
      { name: '바늘 모양 잎', text: '잎이 바늘처럼 가늘고 뾰족해요. 겨울에도 잎이 푸르게 달려 있어요.', x: 540, y: 90, tx: 420, ty: 98 },
    ],
    art: <><rect width="640" height="310" fill="#DFF1FA" /><path d="M0 250 130 120 240 220 380 90 640 260v50H0z" fill="#B8D7A3" /><path d="M0 280q320-30 640 0v30H0z" fill={SOIL} /><path d="M296 294q14-110 4-230h36q-4 120 18 230z" fill="#A8634A" {...ink} /><path d="M308 120l10 12M312 170l14 10M304 220l16 12M314 90l8 8" stroke="#6B3A28" strokeWidth="4" strokeLinecap="round" /><path d="M310 130Q250 120 220 136M330 110q50-12 90 0M314 80Q280 60 262 70" fill="none" stroke="#A8634A" strokeWidth="12" strokeLinecap="round" /><g fill="#4F8A4B" {...ink}><path d="M160 146q-6-34 34-36 20-24 50-6 34 0 28 34-54 22-112 8z" /><path d="M368 118q-4-32 30-34 22-22 48-4 34 2 28 34-50 20-106 4z" /><path d="M226 72q0-36 42-34 20-30 54-20 40-10 52 18 34 6 22 36-80 24-170 0z" /></g><path d="M194 122l-8-14M222 122l2-16M246 124l10-14M398 100l-8-12M424 98l2-16M446 102l10-12M270 58l-8-14M304 52l0-16M338 54l8-14M368 62l12-10" stroke="#2F5E2C" strokeWidth="3" strokeLinecap="round" /></>,
  },
  {
    place: '물', who: '연꽃', label: '연못에 사는 연꽃이에요. 뿌리는 물속 땅에 있고 잎과 꽃이 물 위로 높이 자랐어요.',
    spots: [
      { name: '물 위로 자란 잎', text: '긴 잎자루가 있어서 잎이 물 위로 높이 자라 햇빛을 받아요.', x: 80, y: 60, tx: 176, ty: 84 },
      { name: '물속 땅에 있는 뿌리', text: '뿌리는 물속의 땅에 있어서 물이 흔들려도 떠내려가지 않아요.', x: 540, y: 210, tx: 390, ty: 284 },
    ],
    art: <><rect width="640" height="310" fill="#DFF1FA" /><path d="M0 160h640v110H0z" fill={WATER} /><path d="M0 160h640" stroke="#1668A8" strokeWidth="4" /><path d="M0 264q320-14 640 0v46H0z" fill={SOIL} /><path d="M200 90Q220 200 270 276M320 80q-6 110-10 196M450 110q-20 90-90 168" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" /><path d="M200 90Q220 200 270 276M320 80q-6 110-10 196M450 110q-20 90-90 168" fill="none" stroke={G} strokeWidth="7" strokeLinecap="round" /><path d="M230 288q30-16 60 0 34-16 66 0 36-14 60 2-26 16-60 4-32 14-66 2-30 12-60-8z" fill="#E3C9A0" {...ink} /><ellipse cx="196" cy="88" rx="74" ry="22" fill={G} {...ink} /><ellipse cx="456" cy="108" rx="70" ry="20" fill={G} {...ink} /><path d="M196 88 140 80M196 88l56-8M196 88l-30 16M196 88l34 16M456 108l-52-6M456 108l52-6M456 108l-26 14M456 108l30 14" stroke={DG} strokeWidth="2.5" />{petal(5, 'M0 6q-18-26 0-54 18 28 0 54z', 320, 62, '#F2B8C6')}<path d="M320 78q-24-20-14-48 14-14 14-14 0 0 14 14 10 28-14 48z" fill="#F7D3DC" {...ink} /></>,
  },
  {
    place: '사막', who: '선인장', label: '사막에 사는 선인장이에요. 줄기가 굵고 가시가 많아요.',
    spots: [
      { name: '굵은 줄기', text: '굵은 줄기에 물을 저장해요. 그래서 비가 거의 오지 않는 사막에서도 살 수 있어요.', x: 130, y: 210, tx: 292, ty: 200 },
      { name: '가시', text: '잎이 가시 모양이라 물이 밖으로 적게 빠져나가고, 동물이 먹기 어려워요.', x: 530, y: 60, tx: 362, ty: 90 },
    ],
    art: <><rect width="640" height="310" fill="#FBEBCB" /><circle cx="80" cy="64" r="32" fill="#F2A65A" /><path d="M0 240q140-50 300-10t340-20v100H0z" fill="#E2BE7C" /><path d="M0 284q200-24 640 0v26H0z" fill="#CFA45E" /><g fill={G} {...ink}><path d="M286 160h-40q-22 0-22-24v-22q0-14 14-14t14 14v14h34zM354 190h40q24 0 24-24v-34q0-14-15-14t-15 14v28h-34z" /><path d="M278 292V84q0-46 42-46t42 46v208z" /></g><path d="M300 60v228M320 50v238M340 60v228" stroke={DG} strokeWidth="3" /><g stroke={INK} strokeWidth="2.5" strokeLinecap="round">{[80, 120, 160, 200, 240, 276].map((y) => <path key={y} d={`M300 ${y}l-8-6M300 ${y}l-8 6M320 ${y + 14}l0-11M320 ${y + 14}l8 7M340 ${y}l8-6M340 ${y}l8 6M362 ${y + 10}l11-4M278 ${y + 10}l-11-4`} />)}</g></>,
  },
];
export function Habitat({ onDone }: LabProps) {
  const [place, setPlace] = useState('들');
  const [seen, setSeen] = useState<string[]>([]);
  const all = HOMES.flatMap((h) => h.spots.map((s) => h.place + s.name));
  useDone(all.every((k) => seen.includes(k)), onDone);
  const h = HOMES.find((x) => x.place === place)!;
  const full = (x: Home) => x.spots.every((s) => seen.includes(x.place + s.name));
  return (
    <>
      <Pick label="사는 곳" options={HOMES.map((x) => x.place)} value={place} onChange={setPlace} name={(v) => { const x = HOMES.find((o) => o.place === v)!; return `${v}: ${x.who}${full(x) ? ' ✓' : ''}`; }} />
      <Spotter key={place} label={h.label} art={h.art} spots={h.spots} seen={h.spots.filter((s) => seen.includes(place + s.name)).map((s) => s.name)} onSee={(n) => setSeen((o) => o.includes(place + n) ? o : [...o, place + n])} />
      {seen.length > 0 && <Log title="관찰 기록" head={['사는 곳', '식물', '찾은 특징']} rows={HOMES.filter((x) => x.spots.some((s) => seen.includes(x.place + s.name))).map((x) => [x.place, x.who, x.spots.filter((s) => seen.includes(x.place + s.name)).map((s) => s.name).join(', ')])} />}
    </>
  );
}

// ── 물에 사는 식물 ──
/** 연못을 자른 그림: 물 높이 26, 바닥 66 */
const pond = (x: ReactNode) => art(<><path d="M2 26h76v42H2z" fill={WATER} /><path d="M2 26h76" stroke="#1668A8" strokeWidth="2.5" /><path d="M2 64h76v10H2z" fill={SOIL} />{x}</>);
const stalk = (d: string) => <path d={d} fill="none" stroke={DG} strokeWidth="3" strokeLinecap="round" />;
const POND: Item[] = [
  { id: 'hyacinth', name: '부레옥잠', bin: 'drift', why: '뿌리가 땅에 닿지 않고 물속에 늘어져 물 위를 떠다녀요.', art: pond(<><path d="M34 32l-6 20M40 34v22M46 32l6 20" stroke="#5A3A2A" strokeWidth="2" /><path d="M36 30Q20 26 18 8q18 2 20 20M44 30Q60 26 62 8 44 10 42 28" fill={G} {...thin} /><ellipse cx="33" cy="26" rx="7" ry="8" fill="#A9D08E" {...thin} /><ellipse cx="47" cy="26" rx="7" ry="8" fill="#A9D08E" {...thin} /></>) },
  { id: 'lily', name: '수련', bin: 'float', why: '뿌리는 물속 땅에 있고 잎이 물 표면에 떠 있어요.', art: pond(<>{stalk('M20 27Q24 50 38 64M58 27Q56 50 42 64')}<ellipse cx="20" cy="26" rx="15" ry="4.5" fill={G} {...thin} /><ellipse cx="60" cy="26" rx="15" ry="4.5" fill={G} {...thin} /><path d="M40 26 30 14l6 2 4-8 4 8 6-2z" fill="#F7D3DC" {...thin} /></>) },
  { id: 'cattail', name: '부들', bin: 'tall', why: '뿌리는 물속 땅에 있고 줄기와 잎이 물 위로 높이 자라요.', art: pond(<>{stalk('M28 64Q26 30 14 8M52 64Q54 30 66 8M36 64V4M46 64V10')}<path d="M32 8h8v16h-8zM42 12h8v14h-8z" fill="#7A4B2A" {...thin} /></>) },
  { id: 'hydrilla', name: '검정말', bin: 'under', why: '잎과 줄기가 모두 물속에 잠겨 있어요.', art: pond(<>{stalk('M28 66Q24 50 30 34M50 66Q56 50 50 36')}{[40, 47, 54].map((y) => <path key={y} d={`M27 ${y}l-9-4M28 ${y}l9-4M52 ${y}l-9-4M53 ${y}l9-4`} stroke={G} strokeWidth="3.5" strokeLinecap="round" />)}</>) },
  { id: 'duckweed', name: '개구리밥', bin: 'drift', why: '아주 작은 잎처럼 생긴 몸이 물 위를 떠다니고, 뿌리는 물속에 늘어져 있어요.', art: pond(<>{[14, 32, 50, 66].map((x) => <g key={x}><path d={`M${x} 27v11`} stroke="#5A3A2A" strokeWidth="1.8" /><ellipse cx={x - 3} cy="26" rx="6" ry="3.4" fill={G} {...thin} /><ellipse cx={x + 4} cy="25" rx="5" ry="3" fill="#A9D08E" {...thin} /></g>)}</>) },
  { id: 'lotus', name: '연꽃', bin: 'tall', why: '뿌리는 물속 땅에 있고 잎과 꽃이 물 위로 높이 자라요.', art: pond(<>{stalk('M24 12Q28 40 36 64M56 14Q52 40 42 64')}<ellipse cx="22" cy="11" rx="17" ry="5" fill={G} {...thin} /><path d="M56 18 44 8l6 0 6-6 6 6 6 0z" fill="#F2B8C6" {...thin} /></>) },
  { id: 'eelgrass', name: '나사말', bin: 'under', why: '긴 잎이 모두 물속에 잠겨 있어요.', art: pond(<path d="M36 66Q20 52 26 34M40 66Q36 48 42 32M44 66Q60 52 56 36" fill="none" stroke={G} strokeWidth="5" strokeLinecap="round" />) },
  { id: 'pondweed', name: '가래', bin: 'float', why: '뿌리는 물속 땅에 있고 길쭉한 잎이 물 표면에 떠 있어요.', art: pond(<>{stalk('M18 27Q30 46 38 64M40 27v37M62 27Q50 46 42 64')}{[16, 40, 64].map((x) => <path key={x} d={`M${x - 12} 26q12-9 24 0-12 7-24 0z`} fill="#7DB765" {...thin} />)}</>) },
];
export const Pond = ({ onDone }: LabProps) => (
  <Sorter items={POND} onDone={onDone} check="확인하기" bins={[{ id: 'drift', name: '물에 떠다녀요' }, { id: 'float', name: '잎만 물에 떠 있어요' }, { id: 'tall', name: '잎이 물 위로 높이 자라요' }, { id: 'under', name: '물속에 잠겨 있어요' }]} />
);

// ── 잘라서 속 살펴보기 ──
const TWO = ['부레옥잠의 잎자루', '선인장의 줄기'] as const;
export function Inside({ onDone }: LabProps) {
  const [what, setWhat] = useState<(typeof TWO)[number]>(TWO[0]);
  const [step, setStep] = useState<Record<string, number>>({});
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const n = step[what] ?? 0;
  const go = () => setStep({ ...step, [what]: n + 1 });
  const ends = TWO.filter((t) => step[t] === 2);
  const float = what === TWO[0];
  const say = float
    ? ['부레옥잠의 잎자루는 가운데가 볼록하게 부풀어 있어요. 잘라 봐요.', '속에 작은 구멍이 아주 많아요. 물속에 넣고 눌러 봐요.', '누르니 공기 방울이 나와요. 구멍 속에 공기가 들어 있었어요.'][n]
    : ['선인장의 줄기는 굵고 가시가 많아요. 잘라 봐요.', '자른 면이 촉촉해요. 마른 휴지를 대 봐요.', '휴지가 물에 젖었어요. 줄기 속에 물이 들어 있어요.'][n];
  return (
    <>
      <Pick label="살펴볼 것" options={TWO} value={what} onChange={setWhat} />
      <Stage label={say} h={300}>
        {float && n < 2 && <><path d="M150 292Q148 262 156 240 120 200 122 160 126 104 156 90 160 60 158 30h28q-2 30 2 60 30 14 34 70 2 40-34 80 8 22 6 52z" fill="#A9D08E" {...ink} /><path d="M150 230q-14-70 12-130M190 230q14-70-10-130" fill="none" stroke={G} strokeWidth="4" />{n === 1 && <path d="M96 164h152" stroke="#C8322B" strokeWidth="4" strokeDasharray="9 7" />}</>}
        {float && n === 1 && <><path d="M270 164h70m-14-10 14 10-14 10" fill="none" {...ink} /><circle cx="460" cy="156" r="110" fill="#CDE6B4" {...ink} /><circle cx="460" cy="156" r="98" fill="none" stroke={G} strokeWidth="5" />{[[460, 156], ...turns(6, 0, 60).map((a) => [460 + 40 * Math.cos(a * Math.PI / 180), 156 + 40 * Math.sin(a * Math.PI / 180)]), ...turns(12, 15, 30).map((a) => [460 + 76 * Math.cos(a * Math.PI / 180), 156 + 76 * Math.sin(a * Math.PI / 180)])].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="14" fill="#fff" {...thin} />)}<text x="460" y="292" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>자른 면</text></>}
        {float && n === 2 && <><path d="M140 90h360v190H140z" fill={WATER} /><path d="M130 50v230h380V50" fill="none" {...ink} /><path d="M140 90h360" stroke="#1668A8" strokeWidth="4" /><path d="M250 210q8-40 70-40t70 40-70 36-70-36z" fill="#A9D08E" {...ink} /><path d="M320 20v138M296 20v120q0 24 24 24t24-24V20" fill="#F4D3B0" {...ink} />{[[256, 160, 9], [240, 130, 12], [264, 108, 8], [390, 160, 10], [410, 128, 8], [386, 106, 12], [228, 176, 7], [420, 172, 7]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" stroke="#1668A8" strokeWidth="3" />)}<text x="560" y="140" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>공기 방울</text></>}
        {!float && <><path d="M110 290V110q0-70 80-70t80 70v180z" fill={G} {...ink} /><path d="M150 60v226M190 44v242M230 60v226" stroke={DG} strokeWidth="4" /><g stroke={INK} strokeWidth="3" strokeLinecap="round">{[90, 140, 190, 240].map((y) => <path key={y} d={`M150 ${y}l-10-8M150 ${y}l-10 8M190 ${y + 20}v-14M230 ${y}l10-8M230 ${y}l10 8M110 ${y + 10}l-14-5M270 ${y + 10}l14-5`} />)}</g>{n > 0 && <><path d="M86 164h210" stroke="#C8322B" strokeWidth="4" strokeDasharray="9 7" /><path d="M306 164h50m-14-10 14 10-14 10" fill="none" {...ink} /><circle cx="480" cy="156" r="104" fill={G} {...ink} /><circle cx="480" cy="156" r="90" fill="#D9EDC2" /><circle cx="480" cy="156" r="24" fill="#C4DFA6" stroke={G} strokeWidth="3" />{turns(9, 0, 40).map((a) => <path key={a} d="M480 96q-7 9 0 14 7-5 0-14z" fill="#7FC4EE" stroke="#1668A8" strokeWidth="1.5" transform={`rotate(${a} 480 156)`} />)}<text x="480" y="292" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>자른 면</text></>}{n === 2 && <><path d="M424 100h112v112H424z" fill="#fff" {...ink} transform="rotate(8 480 156)" /><path d="M446 126q30-18 66 2 16 34-6 60-32 14-58-4-18-30-2-58z" fill="#A9D8F2" /></>}</>}
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 2} onClick={go}>{n === 0 ? '잘라 보기' : float ? '물속에서 누르기' : '마른 휴지 대기'}</button></div>
      <Say>{say}</Say>
      {ends.length > 0 && <Log title="기록표" head={['식물', '속의 모습', '사는 곳']} rows={ends.map((t) => t === TWO[0] ? [t, '구멍이 많고 공기가 있어요', '물'] : [t, '촉촉하고 물이 있어요', '사막'])} />}
      {ends.length === 1 && <p>다른 식물도 끝까지 살펴봐요.</p>}
      {ends.length === 2 && <Ask title="선인장의 줄기가 사막에서 살기에 좋은 까닭은 무엇인가요?" options={['공기가 있어 물에 뜰 수 있어요', '비가 적어도 저장한 물을 쓸 수 있어요', '바람에 멀리 날아갈 수 있어요']} answer="비가 적어도 저장한 물을 쓸 수 있어요" hint="휴지가 무엇에 젖었는지, 사막은 어떤 곳인지 생각해 봐요." yes="맞아요. 물이 적은 사막에서는 물을 저장하는 줄기가, 물 위에서는 공기가 든 잎자루가 도움이 돼요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 식물에게 빌린 생각 ──
const MIMIC = [
  { id: 'velcro', from: '도꼬마리 열매의 굽은 가시', to: '붙였다 떼었다 하는 찍찍이', why: '가시 끝이 갈고리처럼 굽어서 옷이나 털에 잘 걸려요.', art: art(<><g stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round">{turns(14, 0, 25.7).map((a) => <path key={a} d="M40 18v-12q0-4 5-3" transform={`rotate(${a} 40 40)`} />)}</g><ellipse cx="40" cy="40" rx="18" ry="22" fill="#A9813F" {...thin} /></>) },
  { id: 'rotor', from: '단풍나무 열매의 날개', to: '돌면서 천천히 내려오는 장난감', why: '날개가 있어서 빙글빙글 돌며 천천히 떨어져요.', art: art(<><path d="M40 6v14" {...thin} /><path d="M38 24Q10 22 4 50q14 10 30-16zM42 24q28-2 34 26-14 10-30-16z" fill="#E6B07A" {...thin} /><circle cx="34" cy="26" r="8" fill="#B5674A" {...thin} /><circle cx="46" cy="26" r="8" fill="#B5674A" {...thin} /></>) },
  { id: 'coat', from: '물이 굴러 떨어지는 연잎', to: '물에 젖지 않는 옷감', why: '연잎은 물이 스며들지 않고 물방울이 되어 굴러 떨어져요.', art: art(<><path d="M4 44q36-26 72 0-10 22-36 22T4 44z" fill={G} {...thin} /><path d="M40 60V38M40 60 18 44M40 60l22-16" stroke={DG} strokeWidth="2" /><circle cx="30" cy="30" r="9" fill="#BFE4F5" stroke="#1668A8" strokeWidth="2" /><circle cx="52" cy="26" r="6" fill="#BFE4F5" stroke="#1668A8" strokeWidth="2" /><circle cx="68" cy="60" r="5" fill="#BFE4F5" stroke="#1668A8" strokeWidth="2" /></>) },
  { id: 'fence', from: '덩굴장미의 뾰족한 가시', to: '함부로 넘지 못하게 하는 가시철조망', why: '뾰족한 가시가 있어서 동물이 함부로 다가오지 못해요.', art: art(<><path d="M14 74Q36 40 30 4" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" /><path d="M14 74Q36 40 30 4" fill="none" stroke={G} strokeWidth="6" strokeLinecap="round" /><path d="M31 20l14-4-13 12zM28 42l15 0-17 9zM30 30 16 24l13 14z" fill="#B5674A" {...thin} /><circle cx="58" cy="26" r="15" fill="#D9574A" {...thin} /><path d="M58 26q6-6 8 1t-9 8-11-10 12-10" fill="none" {...thin} /></>) },
];
export const Mimic = ({ onDone }: LabProps) => <Matcher left="식물의 특징" right="이용한 물건" pairs={MIMIC} onDone={onDone} />;

export const Product = ({ onDone }: LabProps) => (
  <Designer
    onDone={onDone} where={['교실', '우리 집', '비 오는 날 밖', '운동장이나 산']}
    trait="2. 식물의 어떤 특징을 이용할까요?" traits={['잘 걸리는 굽은 가시', '물이 굴러 떨어지는 잎', '돌면서 떨어지는 날개', '공기가 든 잎자루']}
    thing="3. 물건 이름" thingHint="예: 연잎 책가방" why="4. 어떻게 쓰고, 무엇이 편리해질까요?" whyHint="예: 연잎처럼 물이 굴러 떨어지는 천으로 가방을 만들면, 비가 와도 책이 젖지 않아요."
  />
);
