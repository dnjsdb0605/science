import { useState } from 'react';
import type { ReactNode } from 'react';
import { Designer, INK, Log, Matcher, Pick, Say, Sorter, Stage, fit, ink, useDone } from './kit.tsx';
import type { LabProps } from './kit.tsx';
import { josa } from '../utils/josa.ts';

const thin = { ...ink, strokeWidth: 2 } as const;
const big = { ...ink, strokeWidth: 3.5 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const eye = (x: number, y: number, r = 2.4) => <circle cx={x} cy={y} r={r} fill={INK} />;
/** 테두리가 있는 굵은 선 (다리, 발가락) */
const limb = (d: string, color: string, w: number, edge = 5) => <><path d={d} fill="none" stroke={INK} strokeWidth={w + edge} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></>;

// ── 기준 세워 나누기 ──
interface Beast { name: string; legs: number; wings: boolean; feelers: boolean; art: ReactNode }
const BEASTS: Beast[] = [
  { name: '일개미', legs: 6, wings: false, feelers: true, art: art(<><path d="M34 42 24 58M40 42l-2 18M45 42l9 16M34 36 26 22M40 36V21M45 36l8-13M18 34 8 22M22 32 16 18" fill="none" {...thin} /><g fill="#5A3A2A" {...thin}><ellipse cx="60" cy="40" rx="14" ry="10" /><ellipse cx="40" cy="39" rx="8" ry="6" /><circle cx="22" cy="39" r="9" /></g><circle cx="18" cy="38" r="2" fill="#fff" /></>) },
  { name: '참새', legs: 2, wings: true, feelers: false, art: art(<><path d="M36 58v12M46 58v12M31 70h9M41 70h10" fill="none" {...thin} /><path d="M60 44 76 36 74 48 60 54z" fill="#7A5136" {...thin} /><path d="M14 30q4-18 20-16 12 2 14 14 16 6 14 20-6 12-24 11-20-2-20-22z" fill="#C99A6B" {...thin} /><path d="M34 36q18-4 28 14-20 6-28-14z" fill="#7A5136" {...thin} /><path d="M15 26 5 30l10 4z" fill="#3E3A35" {...thin} />{eye(24, 25)}</>) },
  { name: '달팽이', legs: 0, wings: false, feelers: true, art: art(<><path d="M12 42 8 24M20 40l2-18" fill="none" {...thin} /><circle cx="8" cy="22" r="2.5" fill={INK} /><circle cx="22" cy="20" r="2.5" fill={INK} /><path d="M6 64q-2-24 10-26 8 0 10 12l50 14z" fill="#E3C9A0" {...thin} /><circle cx="46" cy="40" r="20" fill="#B5774A" {...thin} /><path d="M46 40q6-4 6 3t-10 6-10-12 16-11 14 18" fill="none" {...thin} /></>) },
  { name: '뱀', legs: 0, wings: false, feelers: false, art: art(<g transform="translate(2 0) scale(.9)">{limb('M20 24q26-10 30 8T28 46t14 18 30-8', '#7FA84F', 10, 4)}<path d="M13 27 4 31M8 29l-4-2" fill="none" stroke="#C8322B" strokeWidth="2" strokeLinecap="round" />{eye(19, 22, 2)}</g>) },
  { name: '붕어', legs: 0, wings: false, feelers: false, art: art(<><path d="M32 24q10-14 22-2l2 8zM36 52l6 10 8-10" fill="#8C7A45" {...thin} /><path d="M6 40q22-28 50-4l18-12v32L56 44Q28 66 6 40z" fill="#C2AE66" {...thin} /><path d="M24 28q8 11 0 23" fill="none" {...thin} />{eye(16, 37)}</>) },
  { name: '나비', legs: 6, wings: true, feelers: true, art: art(<><path d="M38 22 28 6M42 22 52 6" fill="none" {...thin} /><path d="M38 34Q22 6 8 18t12 26q-10 14 2 20t16-20zM42 34Q58 6 72 18T60 44q10 14-2 20T42 44z" fill="#F2B632" {...thin} /><path d="M36 44l-7 6M36 48l-6 10M36 40l-8 1M44 44l7 6M44 48l6 10M44 40l8 1" fill="none" {...thin} /><ellipse cx="40" cy="40" rx="4" ry="19" fill="#5A3A2A" {...thin} /></>) },
  { name: '토끼', legs: 4, wings: false, feelers: false, art: art(<><path d="M20 28Q12 4 20 4t8 22M28 26Q28 2 35 5t-1 24" fill="#F4F0EA" {...thin} /><circle cx="71" cy="50" r="6" fill="#fff" {...thin} /><path d="M22 58v12h6V60M32 60v10h6V60M50 60v10h6V60M60 58v12h6V54" fill="#F4F0EA" {...thin} /><path d="M12 38q2-14 16-13 12 2 13 12 26-6 29 14 0 13-14 13H30q-10-2-9-14-9-2-9-12z" fill="#F4F0EA" {...thin} />{eye(22, 35)}</>) },
  { name: '거미', legs: 8, wings: false, feelers: false, art: art(<><path d="M34 36 18 24 8 32M32 40 14 38 5 48M32 44 16 50 10 64M35 48 24 60v12M46 36 62 24 72 32M48 40 66 38 75 48M48 44 64 50 70 64M45 48 56 60v12" fill="none" {...thin} /><ellipse cx="40" cy="52" rx="13" ry="14" fill="#6B5545" {...thin} /><circle cx="40" cy="34" r="9" fill="#8A7060" {...thin} />{eye(37, 30, 1.6)}{eye(43, 30, 1.6)}</>) },
];
interface Rule { id: string; name: string; bad?: string; yes: string; no: string; of: (b: Beast) => boolean; why: (b: Beast) => string }
const none = { yes: '', no: '', of: () => false, why: () => '' };
const RULES: Rule[] = [
  { id: 'cute', name: '귀여운가요?', bad: '귀엽다고 느끼는 동물은 사람마다 달라요. 나누는 사람에 따라 결과가 바뀌어서 알맞은 기준이 아니에요.', ...none },
  { id: 'legs', name: '다리가 있나요?', yes: '다리가 있어요', no: '다리가 없어요', of: (b) => b.legs > 0, why: (b) => b.legs ? `다리가 ${b.legs}개 있어요.` : '다리가 없어요.' },
  { id: 'wings', name: '날개가 있나요?', yes: '날개가 있어요', no: '날개가 없어요', of: (b) => b.wings, why: (b) => b.wings ? '날개가 있어요.' : '날개가 없어요.' },
  { id: 'big', name: '큰가요?', bad: '얼마나 커야 큰 것인지 정하지 않았어요. 나누는 사람에 따라 결과가 바뀔 수 있어요.', ...none },
  { id: 'feelers', name: '더듬이가 있나요?', yes: '더듬이가 있어요', no: '더듬이가 없어요', of: (b) => b.feelers, why: (b) => b.feelers ? '머리에 더듬이가 있어요.' : '더듬이가 없어요.' },
];
const ruleOf = (id?: string) => RULES.find((r) => r.id === id);

export function Group({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [used, setUsed] = useState<string[]>([]);
  useDone(used.length >= 2, onDone);
  const rule = ruleOf(id);
  const names = (r: Rule, yes: boolean) => BEASTS.filter((b) => r.of(b) === yes).map((b) => b.name).join(', ');
  return (
    <>
      <Pick label="나누는 기준" options={RULES.map((r) => r.id)} value={id} onChange={setId} name={(v) => ruleOf(v)!.name} />
      {(!rule || rule.bad) && <ul className="beasts">{BEASTS.map((b) => <li key={b.name}>{b.art}<span>{b.name}</span></li>)}</ul>}
      {!rule && <Say>동물을 살펴보고, 나눌 기준을 하나 골라요.</Say>}
      {rule?.bad && <Say>{rule.bad} 다른 기준을 골라 봐요.</Say>}
      {rule && !rule.bad && (
        <Sorter
          key={rule.id} check="확인하기" bins={[{ id: 'yes', name: rule.yes }, { id: 'no', name: rule.no }]}
          items={BEASTS.map((b) => ({ id: b.name, name: b.name, art: b.art, bin: rule.of(b) ? 'yes' : 'no', why: rule.why(b) }))}
          onDone={() => setUsed((u) => u.includes(rule.id) ? u : [...u, rule.id])}
        />
      )}
      {used.length > 0 && <Log title="나눈 결과" head={['기준', '그렇다', '아니다']} rows={used.map((u) => { const r = ruleOf(u)!; return [r.name, names(r, true), names(r, false)]; })} />}
      {used.length === 1 && <p>한 가지 기준으로 나눴어요. 이번에는 다른 기준을 골라 나눠 봐요.</p>}
    </>
  );
}

// ── 사는 곳과 몸 살피기 ──
/** x, y: 물음표 자리 · tx, ty: 가리키는 곳 */
interface Spot { name: string; text: string; x: number; y: number; tx: number; ty: number }
interface Home { place: string; who: string; label: string; art: ReactNode; spots: Spot[] }
const HOMES: Home[] = [
  {
    place: '숲', who: '다람쥐', label: '나무줄기를 오르는 다람쥐예요. 볼이 불룩하고 발톱이 날카로워요.',
    spots: [
      { name: '발톱', text: '작고 날카로운 발톱이 있어서 나무줄기를 잘 붙잡고 오르내려요.', x: 100, y: 240, tx: 232, ty: 212 },
      { name: '볼주머니', text: '볼 안쪽에 주머니가 있어서 도토리 같은 먹이를 넣어 옮겨요.', x: 490, y: 60, tx: 350, ty: 100 },
    ],
    art: <><rect width="640" height="310" fill="#DCEFD8" /><path d="M0 60q60-60 130-30 40-50 110-20h400V0H0zM470 30q60 40 170 14V0H440z" fill="#69A85B" /><path d="M150 310q24-90 12-310h90q-10 200 16 310z" fill="#8F6440" {...big} /><path d="M184 40q8 60 2 120M214 60q6 50 0 80" fill="none" stroke="#6B4A2E" strokeWidth="4" strokeLinecap="round" /><path d="M0 296h640v14H0z" fill="#8F6440" /><path d="M356 256q100 20 114-62 6-54-42-50 10 30-16 52-22 20-56 24z" fill="#A9713F" {...big} /><path d="M444 166q10 40-58 72" fill="none" stroke="#5A3A2A" strokeWidth="7" strokeLinecap="round" /><path d="M288 124q-14 66 0 114 34 36 80 12 24-60-20-130z" fill="#C98A4B" {...big} /><path d="M336 130q32 46 24 112M314 136q24 50 20 112" fill="none" stroke="#5A3A2A" strokeWidth="6" strokeLinecap="round" />{limb('M300 160q-30 6-54-2M300 222q-30 2-54-12', '#C98A4B', 13)}<path d="M240 151l-13-5M238 158h-14M240 165l-12 6M240 203l-13-5M238 211l-14 1M240 218l-12 7" fill="none" {...ink} /><path d="M326 56q-2-20 11-20t11 26" fill="#C98A4B" {...big} /><path d="M276 98q8-44 52-46 44 4 44 42-4 36-46 38-34 0-50-34z" fill="#C98A4B" {...big} /><ellipse cx="342" cy="102" rx="22" ry="18" fill="#F0D7B0" {...ink} /><circle cx="310" cy="80" r="6" fill={INK} /><circle cx="277" cy="97" r="5" fill={INK} /></>,
  },
  {
    place: '땅속', who: '두더지', label: '땅굴 속의 두더지예요. 앞발이 넓적하고 눈이 아주 작아요.',
    spots: [
      { name: '앞발', text: '앞발이 넓적하고 발톱이 튼튼해서 땅을 잘 파요.', x: 90, y: 272, tx: 216, ty: 246 },
      { name: '눈', text: '눈이 아주 작아요. 어두운 땅속에서는 냄새를 맡고 몸에 닿는 느낌으로 먹이를 찾아요.', x: 130, y: 60, tx: 212, ty: 168 },
    ],
    art: <><rect width="640" height="310" fill="#8F6440" /><path d="M0 0h640v26H0z" fill="#69A85B" /><g fill="#6B4A2E"><circle cx="50" cy="80" r="9" /><circle cx="560" cy="60" r="12" /><circle cx="330" cy="58" r="7" /><circle cx="600" cy="298" r="6" /><circle cx="36" cy="200" r="7" /></g><path d="M80 206q0-110 150-110h410v190H230Q80 286 80 206z" fill="#C9A277" /><path d="M518 196q40-6 52-26" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" /><path d="M518 196q40-6 52-26" fill="none" stroke="#D99A8C" strokeWidth="8" strokeLinecap="round" />{limb('M440 256q10 18 40 12', '#E7AFA3', 12)}<path d="M176 186q30-60 150-66 170-4 196 72 0 70-150 72-150 6-196-78z" fill="#5B5560" {...big} /><path d="M184 170q-36 8-48 22 20 18 62 16z" fill="#D99A8C" {...big} /><circle cx="138" cy="192" r="7" fill="#C8605A" {...ink} /><circle cx="212" cy="168" r="4" fill="#fff" /><circle cx="212" cy="168" r="2.4" fill={INK} />{limb('M196 230l-20-6M192 242l-22 2M196 254l-18 10M208 263l-10 15M224 266l-2 14', '#F5F0DC', 5, 4)}<path d="M226 224q-30-10-36 16 2 26 32 28 36 0 36-24-6-20-32-20z" fill="#E7AFA3" {...big} /></>,
  },
  {
    place: '물속', who: '붕어', label: '물속의 붕어예요. 지느러미와 아가미가 있어요.',
    spots: [
      { name: '지느러미', text: '지느러미를 움직여 앞으로 나아가고 방향을 바꿔요.', x: 540, y: 50, tx: 380, ty: 82 },
      { name: '아가미', text: '아가미가 있어서 물속에서 숨을 쉴 수 있어요.', x: 110, y: 254, tx: 246, ty: 180 },
    ],
    art: <><rect width="640" height="310" fill="#A9D8EF" /><path d="M0 284q160-16 320 0t320-4v30H0z" fill="#C9A878" /><path d="M60 290q-20-50 4-90t0-70M600 290q24-60 0-110t6-70" fill="none" stroke="#3F8A4C" strokeWidth="10" strokeLinecap="round" /><g fill="none" stroke="#fff" strokeWidth="3"><circle cx="126" cy="104" r="8" /><circle cx="142" cy="74" r="6" /><circle cx="128" cy="48" r="9" /></g><path d="M280 96q50-64 150-22l20 54zM300 214l24 46 40-36M410 204l34 34 6-48" fill="#8C7A45" {...big} /><path d="M150 158q120-116 310-20l92-58q-22 74 0 148l-92-58Q270 264 150 158z" fill="#C2AE66" {...big} /><path d="M238 100q38 60-6 116" fill="none" {...big} /><path d="M300 130q14 14 0 28M340 124q14 14 0 28M380 130q14 14 0 28M340 166q14 14 0 28M380 166q14 14 0 28M420 146q12 12 0 26" fill="none" stroke="#8C7A45" strokeWidth="3" strokeLinecap="round" /><path d="M270 176q36 4 40 30-36 2-48-14z" fill="#8C7A45" {...big} /><circle cx="196" cy="146" r="10" fill="#fff" {...ink} /><circle cx="196" cy="146" r="4.5" fill={INK} /></>,
  },
  {
    place: '사막', who: '낙타', label: '사막의 낙타예요. 등에 혹이 있고 발바닥이 넓어요.',
    spots: [
      { name: '혹', text: '혹에는 지방이 들어 있어요. 그래서 먹이가 적은 사막에서도 며칠을 지낼 수 있어요.', x: 510, y: 46, tx: 376, ty: 84 },
      { name: '발바닥', text: '발바닥이 넓어서 모래에 발이 잘 빠지지 않아요.', x: 110, y: 232, tx: 272, ty: 273 },
    ],
    art: <><rect width="640" height="310" fill="#FBE9C4" /><circle cx="70" cy="56" r="28" fill="#F5C542" /><path d="M0 220q140-60 300-10t340-30v130H0z" fill="#E8C98A" /><path d="M0 272q200-26 640-4v42H0z" fill="#D9B26C" /><path d="M462 142q24 20 20 56" fill="none" {...big} />{limb('M290 170l-14 94M328 176l-4 92M426 172l8 94M452 160l20 100', '#C99A5B', 16, 7)}<path d="M192 66q-32-4-40 14 0 16 30 16 14 0 18 12 4 66 66 78 60 24 140 6 58 0 58-46-8-34-46-36-10-54-46-54t-48 50q-40-4-54 26-20 0-24-34-2-34-54-32z" fill="#C99A5B" {...big} /><path d="M206 68l4-16 12 18z" fill="#C99A5B" {...big} /><circle cx="184" cy="78" r="4.5" fill={INK} /><path d="M175 70q9-6 18 0" fill="none" {...ink} /><path d="M154 86q12 4 20 2" fill="none" {...ink} /><g fill="#A87A3F" {...ink}><ellipse cx="272" cy="272" rx="21" ry="8" /><ellipse cx="322" cy="276" rx="21" ry="8" /><ellipse cx="434" cy="274" rx="21" ry="8" /><ellipse cx="478" cy="268" rx="21" ry="8" /></g></>,
  },
  {
    place: '북극', who: '북극곰', label: '얼음 위의 북극곰이에요. 온몸에 털이 촘촘하고 귀가 작아요.',
    spots: [
      { name: '털', text: '촘촘한 털과 두꺼운 지방이 있어서 아주 추운 곳에서도 몸이 따뜻해요.', x: 560, y: 60, tx: 420, ty: 116 },
      { name: '귀', text: '귀가 작아서 몸의 열을 바깥에 덜 빼앗겨요.', x: 90, y: 50, tx: 208, ty: 86 },
    ],
    art: <><rect width="640" height="310" fill="#CFE6F5" /><path d="M0 170 90 110l70 60 90-70 110 80 100-50 180 70v60H0z" fill="#EAF5FC" /><path d="M0 232h640v78H0z" fill="#4F8FC0" /><path d="M20 250l40-22h510l50 24-40 30H70z" fill="#F7FBFE" {...big} /><path d="M194 100q-6-22 12-22t18 18" fill="#F1EDE2" {...big} /><path d="M124 144q20-14 34-32 24-26 62-20 30 6 48 18 60-30 150-20 80 14 82 90v72h-54l-8-54q-50 14-94 4l-6 50h-54l4-58q-24-10-38-24-40 14-76 6-46-6-50-32z" fill="#F1EDE2" {...big} /><path d="M334 236l6-40M442 194q-12-8-14-24" fill="none" {...big} /><path d="M300 120q10 8 22 4M340 108q10 8 22 4M390 114q10 8 22 4M430 130q10 8 22 4M350 142q10 8 22 4M400 150q10 8 22 4M310 156q10 8 22 4M452 160q8 8 18 4M370 172q10 8 22 4" fill="none" stroke="#B9AF97" strokeWidth="3" strokeLinecap="round" /><path d="M128 140q-12 2-12 11t18 7z" fill={INK} /><circle cx="176" cy="122" r="4.5" fill={INK} /><path d="M132 162q16 8 32 2" fill="none" {...ink} /></>,
  },
];

export function Body({ onDone }: LabProps) {
  const [home, setHome] = useState(HOMES[0]);
  const [seen, setSeen] = useState<string[]>([]);
  const [at, setAt] = useState<Spot>();
  const key = (h: Home, s: Spot) => `${h.who} ${s.name}`;
  const full = (h: Home) => h.spots.every((s) => seen.includes(key(h, s)));
  useDone(HOMES.every(full), onDone);
  const look = (s: Spot) => {
    setAt(s);
    if (!seen.includes(key(home, s))) setSeen([...seen, key(home, s)]);
  };
  return (
    <>
      <Pick label="사는 곳" options={HOMES.map((h) => h.place)} value={home.place} onChange={(p) => { setHome(HOMES.find((h) => h.place === p)!); setAt(undefined); }} />
      <div className="spotter" style={fit(310)}>
        <Stage label={home.label} h={310}>
          {home.art}
          {home.spots.map((s) => {
            const d = `M${s.x} ${s.y}L${s.tx} ${s.ty}`;
            return <g key={s.name}><path d={d} stroke="#fff" strokeWidth="8" strokeLinecap="round" /><path d={d} stroke={INK} strokeWidth="3" /><circle cx={s.tx} cy={s.ty} r="6" fill={INK} stroke="#fff" strokeWidth="2.5" /></g>;
          })}
        </Stage>
        {home.spots.map((s, k) => {
          const done = seen.includes(key(home, s));
          return <button type="button" key={key(home, s)} className={`lens ${done ? 'seen' : ''}`} style={{ left: `${s.x / 6.4}%`, top: `${s.y / 3.1}%` }} aria-pressed={at === s} aria-label={done ? key(home, s) : `${home.who} ${k + 1}번 살펴보기`} onClick={() => look(s)}>{done ? k + 1 : '?'}</button>;
        })}
      </div>
      <Say>{at ? <><b>{home.who}의 {at.name}</b> {at.text}</> : `사는 곳은 ${home.place}, 동물은 ${josa(home.who, '이에요', '예요')}. 물음표를 눌러 봐요.`}</Say>
      <ul className="todo">{HOMES.map((h) => <li key={h.who} className={full(h) ? 'ok' : ''}>{h.place}: {full(h) ? `${h.who}의 ${h.spots.map((s) => s.name).join(', ')}` : '아직 다 살펴보지 않았어요'}</li>)}</ul>
    </>
  );
}

// ── 물갈퀴가 있으면 ──
const FEET = ['물갈퀴가 있는 발', '물갈퀴가 없는 발'] as const;
const TIMES = [3, 4, 5] as const;
/** 한 번 저을 때 나아가는 칸 수예요. 견주기 쉽게 정한 값이에요 */
const STEP = [2, 1];
const TOES = 'M0 0v16M0 16-46 72M0 16v62M0 16 46 72';

export function Webfoot({ onDone }: LabProps) {
  const [foot, setFoot] = useState<(typeof FEET)[number]>(FEET[0]);
  const [times, setTimes] = useState<(typeof TIMES)[number]>(4);
  const [far, setFar] = useState(0);
  const [rows, setRows] = useState<{ foot: string; times: number; far: number }[]>([]);
  const tried = (f: string, t?: number) => rows.some((r) => r.foot === f && (!t || r.times === t));
  const fair = TIMES.find((t) => FEET.every((f) => tried(f, t)));
  useDone(!!fair, onDone);
  const web = foot === FEET[0];
  const swim = () => {
    const d = times * STEP[web ? 0 : 1];
    setFar(d);
    if (!tried(foot, times)) setRows([...rows, { foot, times, far: d }]);
  };
  return (
    <>
      <Stage label={`${foot}의 모형 오리예요. ${far ? `${far}칸 나아갔어요.` : '출발선에 있어요.'}`} h={290}>
        <rect width="640" height="290" fill="#A9D8EF" />
        <path d="M0 0h640v96H0z" fill="#F2F5FA" /><path d="M0 96h640" {...ink} />
        <text x="24" y="56" fontSize="20" fontWeight="700" fill={INK}>발 모양</text>
        <g transform="translate(190 8)">
          {web && <path d="M0 16-48 74Q-34 66-22 78-10 68 0 80 10 68 22 78 34 66 48 74z" fill="#F9CE98" {...thin} />}
          {limb(TOES, '#EF8A3B', 8)}
        </g>
        <text x="270" y="56" fontSize="20" fill={INK}>{web ? '발가락 사이에 막이 있어요' : '발가락 사이가 비어 있어요'}</text>
        <path d="M90 250h460" {...ink} />
        {Array.from({ length: 11 }, (_, i) => <g key={i}><path d={`M${90 + i * 46} 242v16`} {...ink} /><text x={90 + i * 46} y="278" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{i}</text></g>)}
        <text x="600" y="278" fontSize="18" fontWeight="700" fill={INK}>칸</text>
        {far > 0 && <path d={`M90 226h${far * 46}`} stroke="#fff" strokeWidth="5" strokeDasharray="4 12" strokeLinecap="round" />}
        <g className="slide slow" style={{ transform: `translateX(${14 + far * 46}px)` }}>
          <path d="M14 180q-10 38 34 40 40 0 40-34 0-8-2-14 8-2 14-8l-14-4q-2-22-22-22-20 2-18 24 2 12-6 16-14 6-26 2z" transform="translate(-26 4)" fill="#fff" {...ink} /><path d="M4 196q18-6 28 6-14 12-28-6z" fill="#DDE5EF" {...thin} /><path d="M58 164l18 2-14 8z" fill="#EF8A3B" {...thin} /><circle cx="46" cy="158" r="3" fill={INK} />
        </g>
      </Stage>
      <div className="controls">
        <Pick label="발 모양" options={FEET} value={foot} onChange={(f) => { setFoot(f); setFar(0); }} />
        <Pick label="젓는 횟수" options={TIMES} value={times} onChange={(t) => { setTimes(t); setFar(0); }} name={(t) => `${t}번`} />
        {far ? <button type="button" className="sub-button" onClick={() => setFar(0)}>출발선으로</button> : <button type="button" className="main-button" onClick={swim}>헤엄치기</button>}
      </div>
      <Say>
        {fair ? `똑같이 ${fair}번 저었는데 물갈퀴가 있는 발은 ${fair * STEP[0]}칸, 없는 발은 ${fair * STEP[1]}칸 나아갔어요.`
          : FEET.every((f) => tried(f)) ? '젓는 횟수가 서로 달라서, 발 모양 때문에 달라졌는지 알 수 없어요. 횟수를 같게 해서 다시 해 봐요.'
            : far ? `${times}번 저어서 ${far}칸 나아갔어요. 이제 발 모양만 바꿔서 해 봐요.` : '발 모양과 젓는 횟수를 고르고 헤엄쳐 봐요.'}
      </Say>
      {rows.length > 0 && <Log title="기록표" head={['발 모양', '저은 횟수', '나아간 거리']} rows={rows.map((r) => [r.foot, `${r.times}번`, `${r.far}칸`])} />}
    </>
  );
}

// ── 동물을 본뜬 물건 ──
const PAIRS = [
  { id: 'octopus', from: '문어의 빨판', to: '벽에 붙이는 흡착판 걸이', why: '빨판처럼 매끈한 곳에 착 달라붙어요.', art: art(<>{limb('M14 64Q8 20 40 14t26 32', '#D9705F', 19, 4)}<g fill="#F7D9CF" {...thin}><circle cx="14" cy="60" r="5" /><circle cx="15" cy="44" r="5" /><circle cx="23" cy="29" r="5" /><circle cx="36" cy="19" r="5" /><circle cx="51" cy="19" r="4.5" /><circle cx="61" cy="29" r="4.5" /><circle cx="65" cy="42" r="4" /></g></>) },
  { id: 'duck', from: '오리 발의 물갈퀴', to: '수영할 때 신는 오리발', why: '넓은 물갈퀴처럼 물을 많이 밀어요.', art: art(<g transform="translate(40 4) scale(.74 .84)"><path d="M0 16-48 74Q-34 66-22 78-10 68 0 80 10 68 22 78 34 66 48 74z" fill="#F9CE98" {...ink} />{limb(TOES, '#EF8A3B', 8)}</g>) },
  { id: 'eagle', from: '수리의 발', to: '물건을 집는 집게', why: '발가락을 오므려 먹이를 꽉 잡는 모습을 닮았어요.', art: art(<>{limb('M40 6v22M40 28Q14 30 16 54M40 28q-3 18 0 32M40 28q26 2 24 26', '#F2B632', 9)}<path d="M10 54q2 14 14 18-5-8-2-18zM35 60q0 12 8 14-1-8 2-14zM70 54q-2 14-14 18 5-8 2-18z" fill={INK} /></>) },
  { id: 'gecko', from: '도마뱀붙이의 발바닥', to: '자국 없이 떼었다 붙이는 테이프', why: '발바닥의 아주 가는 털 덕분에 벽에 붙었다가 쉽게 떨어져요.', art: art(<>{limb('M40 66V44M40 44 14 40M40 44 20 18M40 44V12M40 44 60 18M40 44l26-4', '#A9C47F', 12)}<path d="M12 36v8M18 36v9M17 21l7-5M21 27l7-5M36 12h8M36 19h8M56 16l7 5M52 22l7 5M62 36v9M68 36v8" stroke="#4F6B2C" strokeWidth="2.5" strokeLinecap="round" /></>) },
];
export const Borrow = ({ onDone }: LabProps) => <Matcher left="동물의 특징" right="특징을 이용한 물건" pairs={PAIRS} onDone={onDone} />;

// ── 생활용품 설계하기 ──
export const Gadget = ({ onDone }: LabProps) => (
  <Designer
    onDone={onDone} where={['우리 집', '교실', '비 오는 날 밖에서', '놀이터']}
    trait="2. 동물의 어떤 특징을 쓸까요?" traits={['문어의 빨판', '오리의 물갈퀴', '수리의 발', '거북의 단단한 등딱지', '북극곰의 촘촘한 털']}
    thing="3. 물건 이름" thingHint="예: 거북 등 가방 덮개"
    why="4. 동물의 어떤 점을 닮았고, 무엇이 편리해질까요?" whyHint="예: 거북 등딱지처럼 단단한 덮개가 있어서, 가방이 떨어져도 속에 든 물건이 덜 망가져요."
  />
);
