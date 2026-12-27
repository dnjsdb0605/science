import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, Fair, INK, Log, Matcher, Pick, Say, Sorter, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps, Setting, Spot } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const G = '#69A85B';
const BREAD = '#EBCB96';

// ── 맨눈과 현미경으로 보기 ──
interface Thing { id: string; name: string; eye: string; scope: string; eyeArt: ReactNode; scopeArt: ReactNode }
const WAYS = ['맨눈으로 보기', '현미경으로 보기'] as const;

/** 두 생물을 맨눈과 현미경으로 보고, 다 본 뒤 물음에 답해요 */
function Look({ things, ask, onDone }: { things: Thing[]; ask: { title: string; options: string[]; answer: string; hint: string; yes: string }; onDone: () => void }) {
  const [id, setId] = useState(things[0].id);
  const [way, setWay] = useState<(typeof WAYS)[number]>(WAYS[0]);
  const [f, setF] = useState(false);
  const [seen, setSeen] = useState<string[]>([`${things[0].id}0`]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const t = things.find((x) => x.id === id)!;
  const scope = way === WAYS[1];
  const see = (i: string, w: number) => { const k = `${i}${w}`; setSeen((o) => o.includes(k) ? o : [...o, k]); };
  const text = scope ? f ? t.scope : '흐릿하게 보여요. 초점을 맞춰요.' : t.eye;
  return (
    <>
      <Stage label={`${t.name}, ${way}. ${text}`} h={310}>
        {scope ? (
          <>
            <clipPath id="eyepiece"><circle cx="320" cy="155" r="140" /></clipPath>
            <circle cx="320" cy="155" r="140" fill="#F4F8EE" />
            <g clipPath="url(#eyepiece)"><g transform="translate(320 155)" style={{ filter: f ? 'none' : 'blur(9px)' }}>{t.scopeArt}</g></g>
            <circle cx="320" cy="155" r="140" fill="none" stroke={INK} strokeWidth="10" />
          </>
        ) : <g transform="translate(320 155)">{t.eyeArt}</g>}
      </Stage>
      <div className="controls">
        <Pick label="관찰할 것" options={things.map((x) => x.id)} value={id} name={(i) => things.find((x) => x.id === i)!.name} onChange={(i) => { setId(i); setF(false); if (!scope) see(i, 0); }} />
        <Pick label="보는 방법" options={WAYS} value={way} onChange={(w) => { setWay(w); setF(false); if (w === WAYS[0]) see(id, 0); }} />
        {scope && <button type="button" className="main-button" disabled={f} onClick={() => { setF(true); see(id, 1); }}>초점 맞추기</button>}
      </div>
      <Say>{text}</Say>
      <Log title="관찰 기록" head={['생물', '맨눈', '현미경']} rows={things.filter((x) => seen.some((s) => s.startsWith(x.id))).map((x) => [x.name, seen.includes(`${x.id}0`) ? x.eye : '아직 안 봤어요', seen.includes(`${x.id}1`) ? x.scope : '아직 안 봤어요'])} />
      {seen.length === things.length * 2 && <Ask {...ask} onRight={() => setRight(true)} />}
    </>
  );
}

const FUNGI: Thing[] = [
  {
    id: 'mush', name: '버섯', eye: '우산처럼 생긴 윗부분과 기둥이 있어요. 윗부분의 안쪽에는 주름이 많아요.', scope: '가늘고 긴 실 같은 것이 빽빽하게 얽혀 있어요.',
    eyeArt: <><path d="M-34 0q6 60-8 110h84q-14-50-8-110z" fill="#FBF3E4" {...ink} /><path d="M-150 4Q-140-100 0-104T150 4Q80 30 0 30T-150 4z" fill="#B0764A" {...ink} /><path d="M-150 4Q-80 24 0 24T150 4Q90 46 0 46T-150 4z" fill="#F1DFC4" {...ink} />{[-110, -80, -50, -20, 20, 50, 80, 110].map((x) => <path key={x} d={`M${x} ${22 - Math.abs(x) / 12}l${-x * 0.12} ${20 - Math.abs(x) / 14}`} stroke="#9C7A52" strokeWidth="2.5" />)}</>,
    scopeArt: <>{[-120, -84, -48, -12, 24, 60, 96].map((x, i) => <path key={x} d={`M${x - 30} -150q${60 + i * 4} 70 10 150t30 160M${x + 40} -150q-70 90 0 160t-40 150`} fill="none" stroke={i % 2 ? '#C6A77C' : '#A98558'} strokeWidth="7" strokeLinecap="round" />)}</>,
  },
  {
    id: 'mold', name: '빵에 핀 곰팡이', eye: '푸른색과 검은색 얼룩이 있어요. 겉이 솜털처럼 보여요.', scope: '가는 실이 이어져 있고, 끝에 작고 둥근 알갱이가 달려 있어요.',
    eyeArt: <><path d="M-140-70q-20-50 50-50H90q70 0 50 50V110h-280z" fill={BREAD} stroke="#9A6432" strokeWidth="12" strokeLinejoin="round" />{[[-70, -40, 38, '#6E9A8B'], [40, 10, 50, '#5F8F80'], [-50, 60, 26, '#4A4A46'], [90, -60, 22, '#4A4A46']].map(([x, y, r, c]) => <g key={`${x}`}><circle cx={+x} cy={+y} r={+r} fill={`${c}`} stroke="#E9EDE6" strokeWidth="7" strokeDasharray="3 5" /></g>)}</>,
    scopeArt: <><path d="M-150 120Q-60 90 20 116T150 100M-140 60Q-40 110 60 70T150 130" fill="none" stroke="#7D8A78" strokeWidth="6" />{[[-90, 100, -60], [-40, 104, -96], [10, 108, -40], [56, 96, -84], [96, 100, -30]].map(([x, y, t]) => <g key={x}><path d={`M${x} ${y}Q${x + 8} ${(y + t) / 2} ${x} ${t}`} fill="none" stroke="#7D8A78" strokeWidth="6" /><circle cx={x} cy={t} r="22" fill="#4F5A50" {...thin} />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={x + 14 * Math.cos((a * Math.PI) / 180)} cy={t + 14 * Math.sin((a * Math.PI) / 180)} r="4" fill="#C9D3C4" />)}</g>)}</>,
  },
];
export const Fungi = ({ onDone }: LabProps) => <Look things={FUNGI} onDone={onDone} ask={{ title: '버섯과 곰팡이의 같은 점은 무엇인가요?', options: ['가는 실 모양으로 이루어져 있어요', '초록색 잎이 있어요', '스스로 돌아다녀요'], answer: '가는 실 모양으로 이루어져 있어요', hint: '현미경으로 본 모습을 견줘 봐요.', yes: '맞아요. 실처럼 생긴 것을 균사라고 해요. 버섯과 곰팡이 같은 생물을 균류라고 해요.' }} />;

const spiral = (y: number) => <g key={y} transform={`rotate(-16) translate(0 ${y})`}><path d="M-190-24h380v48h-380z" fill="#EAF6DC" stroke="#4B7F3C" strokeWidth="4" />{[-140, -20, 100].map((x) => <path key={x} d={`M${x + 58}-24v48`} stroke="#4B7F3C" strokeWidth="4" />)}<path d="M-190 0q15-34 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#3E9A3A" strokeWidth="8" /></g>;
const PROTIST: Thing[] = [
  {
    id: 'alga', name: '해캄', eye: '초록색이고 머리카락처럼 가늘고 길어요. 여러 가닥이 뭉쳐 있어요.', scope: '여러 마디로 나뉘어 있고, 안에 초록색 띠가 돌돌 말려 있어요.',
    eyeArt: <><path d="M-170 0h340q-16 120-90 120H-80Q-154 120-170 0z" fill="#D6ECF6" {...ink} />{[-70, -50, -30, -10, 10, 30, 50, 70].map((x, i) => <path key={x} d={`M${x * 1.6} 20q${i % 2 ? 60 : -60} 30 ${-x} 60t${x * 0.6} 24`} fill="none" stroke={i % 2 ? G : '#4B8F3C'} strokeWidth="4" strokeLinecap="round" />)}<path d="M-170 0h340" {...ink} /><path d="M-20 60Q0-20 40-90" stroke="#8A93A3" strokeWidth="9" strokeLinecap="round" /></>,
    scopeArt: <>{[-88, 0, 88].map(spiral)}</>,
  },
  {
    id: 'slipper', name: '짚신벌레가 든 물', eye: '맨눈으로는 짚신벌레의 생김새를 볼 수 없어요. 맑은 물처럼 보여요.', scope: '길쭉한 짚신 모양이에요. 바깥쪽에 가는 털이 있고, 털로 헤엄쳐 움직여요.',
    eyeArt: <><path d="M-170 0h340q-16 120-90 120H-80Q-154 120-170 0z" fill="#E4F2F8" {...ink} /><path d="M-170 0h340" {...ink} /><path d="M-110 40q30 14 60 0M20 74q30 14 60 0" fill="none" stroke="#9CC6DC" strokeWidth="4" strokeLinecap="round" /></>,
    scopeArt: <>{[[-34, -40, 24, 1], [64, 66, -34, 0.62]].map(([x, y, r, s]) => <g key={x} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{Array.from({ length: 28 }, (_, i) => { const a = (i * Math.PI) / 14; return <path key={i} d={`M${86 * Math.cos(a)} ${36 * Math.sin(a)}L${102 * Math.cos(a)} ${50 * Math.sin(a)}`} stroke="#6D7F92" strokeWidth="3" strokeLinecap="round" />; })}<path d="M-88 0Q-84-40-10-34 90-40 90 2 80 40 0 34-20 12-50 30-86 34-88 0z" fill="#DDE8F2" stroke="#4C6076" strokeWidth="4" /><ellipse cx="10" cy="-4" rx="18" ry="11" fill="#9FB4C8" stroke="#4C6076" strokeWidth="2" /><circle cx="56" cy="2" r="9" fill="#fff" stroke="#4C6076" strokeWidth="2" /><circle cx="-54" cy="-8" r="8" fill="#fff" stroke="#4C6076" strokeWidth="2" /></g>)}</>,
  },
];
export const Protist = ({ onDone }: LabProps) => <Look things={PROTIST} onDone={onDone} ask={{ title: '해캄과 짚신벌레는 주로 어디에서 살까요?', options: ['마른 모래 위', '논이나 연못처럼 물이 있는 곳', '나무줄기 속'], answer: '논이나 연못처럼 물이 있는 곳', hint: '맨눈으로 볼 때 두 가지가 어디에 담겨 있었나요?', yes: '맞아요. 물이 고인 곳이나 물살이 느린 곳에서 살아요. 이런 생물을 원생생물이라고 해요.' }} />;

// ── 곰팡이가 잘 자라는 곳 ──
export function Moldy({ onDone }: LabProps) {
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const good = (s: Setting) => s.wet && s.warm;
  return (
    <>
      <Fair
        factors={[{ id: 'wet', name: '물기', yes: '물을 뿌려요', no: '바싹 말려요' }, { id: 'warm', name: '온도', yes: '따뜻한 곳', no: '냉장고 안' }]} things={['가 빵', '나 빵']} wait="닷새 뒤 보기" before="지퍼백에 넣어 닫은 빵이 두 조각 있어요."
        good={good} tell={(s) => good(s) ? '곰팡이가 많이 생겼어요' : '곰팡이가 거의 없어요'}
        art={(s, after) => <>
          <path d="M-82 90q-10-26 26-26H56q36 0 26 26v118H-82z" fill={BREAD} stroke="#9A6432" strokeWidth="8" strokeLinejoin="round" />
          {!after && s.wet && [[-50, 100], [-10, 130], [36, 104], [20, 170], [-40, 176]].map(([x, y]) => <path key={x} d={`M${x} ${y - 10}q-9 12 0 17 9-5 0-17z`} fill="#BFE4F5" stroke="#1668A8" strokeWidth="2" />)}
          {after && (good(s) ? [[-44, 112, 22, '#6E9A8B'], [16, 140, 32, '#5F8F80'], [-34, 178, 18, '#4A4A46'], [54, 96, 14, '#4A4A46'], [48, 186, 12, '#6E9A8B']] : [[20, 176, 4, '#6E9A8B']]).map(([x, y, r, c]) => <circle key={`${x}`} cx={+x} cy={+y} r={+r} fill={`${c}`} stroke="#E9EDE6" strokeWidth="4" strokeDasharray="3 4" />)}
          <path d="M-112 46h224v196h-224z" fill="#DCEBF5" fillOpacity=".3" {...ink} /><path d="M-112 58h224" stroke="#1668A8" strokeWidth="6" />
          <text y="30" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{s.wet ? '물기 있음' : '물기 없음'} · {s.warm ? '따뜻한 곳' : '냉장고 안'}</text>
        </>}
      >
        <Ask title="곰팡이가 잘 자라는 곳은 어디인가요?" options={['따뜻하고 축축한 곳', '차갑고 마른 곳', '햇볕에 바싹 마른 곳']} answer="따뜻하고 축축한 곳" hint="곰팡이가 많이 생긴 빵의 두 조건을 봐요." yes="맞아요. 곰팡이는 따뜻하고 축축한 곳에서 잘 자라요. 스스로 양분을 만들지 못해 빵 같은 것에서 양분을 얻어요." onRight={() => setRight(true)} />
      </Fair>
      <p className="warn"><b>꼭 지켜요.</b> 진짜 곰팡이는 지퍼백을 열지 않고 봐요. 다 보면 열지 않은 채로 선생님께 드려요.</p>
    </>
  );
}

// ── 세균의 생김새 ──
const GERMS: Spot[] = [
  { name: '공 모양', text: '둥근 세균이에요. 하나씩 있거나 여러 개가 이어져 있어요.', x: 70, y: 70, tx: 128, ty: 118 },
  { name: '막대 모양', text: '길쭉한 막대처럼 생긴 세균이에요.', x: 330, y: 46, tx: 330, ty: 108 },
  { name: '나선 모양', text: '용수철처럼 꼬불꼬불한 세균이에요.', x: 570, y: 70, tx: 520, ty: 128 },
  { name: '꼬리가 있는 세균', text: '긴 꼬리로 움직이는 세균도 있어요.', x: 420, y: 264, tx: 356, ty: 226 },
];
export function Bacteria({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter
        label="아주 크게 그린 세균들이에요. 둥근 것, 막대처럼 긴 것, 꼬불꼬불한 것, 꼬리가 있는 것이 있어요." spots={GERMS} seen={seen} onSee={(n) => setSeen((o) => o.includes(n) ? o : [...o, n])}
        art={<>
          <rect width="640" height="310" fill="#F3EEF7" />
          {[[128, 128], [156, 146], [140, 176], [172, 178], [104, 160], [190, 150]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="17" fill="#C79AD0" {...thin} />)}
          {[[320, 116, -14], [382, 140, 30], [292, 158, 24]].map(([x, y, r]) => <rect key={x} x={-34} y={-14} width="68" height="28" rx="14" fill="#8FBBD9" {...thin} transform={`translate(${x} ${y}) rotate(${r})`} />)}
          <path d="M476 104q14 30 28 6t28 6 28 6 26 8" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" /><path d="M476 104q14 30 28 6t28 6 28 6 26 8" fill="none" stroke="#E0A15E" strokeWidth="11" strokeLinecap="round" />
          <path d="M214 244q-22-20-44 0t-44 0-44 0M216 252q-20 24-44 14t-50 14" fill="none" stroke="#5A6B45" strokeWidth="4" strokeLinecap="round" /><rect x="212" y="222" width="150" height="50" rx="25" fill="#A9C97F" {...thin} />
        </>}
      />
      {seen.length === GERMS.length && <Ask title="세균은 어떻게 볼 수 있을까요?" options={['맨눈으로도 잘 보여요', '돋보기만 있으면 돼요', '배율이 아주 높은 현미경이 필요해요']} answer="배율이 아주 높은 현미경이 필요해요" hint="세균은 곰팡이나 짚신벌레보다도 훨씬 작아요." yes="맞아요. 세균은 아주 작고, 땅, 물, 공기, 다른 생물의 몸, 물건처럼 여러 곳에 살아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 어느 무리일까? ──
const mushArt = art(<><path d="M32 40q2 20-4 32h24q-6-12-4-32z" fill="#FBF3E4" {...thin} /><path d="M6 42Q8 8 40 6t34 36q-34 12-68 0z" fill="#B0764A" {...thin} /></>);
const moldArt = art(<><path d="M10 20q-4-14 12-14h36q16 0 12 14v50H10z" fill={BREAD} stroke="#9A6432" strokeWidth="4" /><circle cx="30" cy="30" r="10" fill="#6E9A8B" /><circle cx="50" cy="48" r="12" fill="#5F8F80" /><circle cx="26" cy="54" r="6" fill="#4A4A46" /></>);
const algaArt = art(<path d="M8 20q18-14 32 0t34 0M6 38q20 14 34 0t34 0M8 56q16-12 32 0t32 0" fill="none" stroke="#4B8F3C" strokeWidth="6" strokeLinecap="round" />);
const slipArt = art(<><path d="M6 38Q8 16 40 20q36-2 34 20-4 18-34 16-10-8-20-2Q6 56 6 38z" fill="#DDE8F2" {...thin} /><path d="M14 20l-4-6M28 18l-2-8M44 18v-8M60 20l4-7M14 58l-4 6M38 60v7M56 58l3 7" {...thin} /><ellipse cx="42" cy="38" rx="8" ry="5" fill="#9FB4C8" /></>);
const ballArt = art(<>{[[24, 26], [42, 20], [58, 32], [34, 42], [52, 50], [28, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="10" fill="#C79AD0" {...thin} />)}</>);
const rodArt = art(<>{[[26, 22, 20], [52, 38, -30], [28, 54, 10]].map(([x, y, r]) => <rect key={x} x="-18" y="-8" width="36" height="16" rx="8" fill="#8FBBD9" {...thin} transform={`translate(${x} ${y}) rotate(${r})`} />)}</>);
const KINDS: Item[] = [
  { id: 'mush', name: '버섯', bin: 'fungi', why: '가는 실 모양의 균사로 이루어져 있어요.', art: mushArt },
  { id: 'mold', name: '곰팡이', bin: 'fungi', why: '가는 실 모양의 균사로 이루어져 있고, 다른 것에서 양분을 얻어요.', art: moldArt },
  { id: 'alga', name: '해캄', bin: 'protist', why: '물에 살고 동물, 식물, 균류 어디에도 들지 않아요.', art: algaArt },
  { id: 'slip', name: '짚신벌레', bin: 'protist', why: '물에 살고 생김새가 단순해요. 동물이 아니에요.', art: slipArt },
  { id: 'ball', name: '충치를 일으키는 공 모양 생물', bin: 'bacteria', why: '아주 작아 배율이 높은 현미경으로만 보여요.', art: ballArt },
  { id: 'rod', name: '젖산을 만드는 막대 모양 생물', bin: 'bacteria', why: '아주 작고 모양이 단순해요. 요구르트를 만들 때 써요.', art: rodArt },
];
export const Kinds = ({ onDone }: LabProps) => <Sorter items={KINDS} bins={[{ id: 'fungi', name: '균류' }, { id: 'protist', name: '원생생물' }, { id: 'bacteria', name: '세균' }]} check="다 나눴어요" onDone={onDone} />;

// ── 이로울까, 해로울까? ──
const IMPACT: Item[] = [
  { id: 'soy', name: '된장과 김치를 만들어요', bin: 'good', why: '균류와 세균이 음식을 맛있게 익혀 줘요.', art: art(<><path d="M16 24h48q14 26-4 48H20Q2 50 16 24z" fill="#7A4A30" {...thin} /><path d="M12 14h56v10H12z" fill="#9A6442" {...thin} /></>) },
  { id: 'leaf', name: '죽은 생물을 잘게 나눠 없애요', bin: 'good', why: '낙엽이나 죽은 동물이 쌓이지 않게 해 줘요.', art: art(<><path d="M0 56h80v20H0z" fill="#8F6440" /><path d="M12 54Q8 26 42 20q4 32-30 34z" fill="#C07A35" {...thin} /><path d="M44 58q2-22 28-22-2 24-28 22z" fill="#A8642E" {...thin} /></>) },
  { id: 'air', name: '물속에서 산소를 만들어요', bin: 'good', why: '해캄 같은 원생생물이 산소를 만들어 다른 생물이 숨 쉬게 도와요.', art: algaArt },
  { id: 'rot', name: '음식을 상하게 해요', bin: 'bad', why: '상한 음식을 먹으면 배탈이 날 수 있어요.', art: moldArt },
  { id: 'sick', name: '충치나 배탈을 일으켜요', bin: 'bad', why: '몇몇 세균은 우리 몸에 병을 일으켜요.', art: ballArt },
  { id: 'red', name: '너무 많아져 바닷물을 붉게 만들어요', bin: 'bad', why: '적조라고 해요. 물고기와 조개가 숨쉬기 어려워져요.', art: art(<><path d="M0 26q14-12 28 0t28 0 24 0v50H0z" fill="#C4574A" {...thin} /><path d="M20 54q14-12 30 0l10-8v18l-10-8q-16 10-30-2z" fill="#DCE2EA" {...thin} /></>) },
];
export const Impact = ({ onDone }: LabProps) => <Sorter items={IMPACT} bins={[{ id: 'good', name: '이로운 영향' }, { id: 'bad', name: '해로운 영향' }]} check="다 나눴어요" onDone={onDone} />;

// ── 생명과학이 쓰이는 곳 ──
const USES = [
  { id: 'cure', from: '세균을 자라지 못하게 하는 곰팡이', to: '병을 치료하는 약', why: '푸른곰팡이에서 세균 때문에 생긴 병을 치료하는 약을 얻었어요.', art: moldArt },
  { id: 'clean', from: '더러운 것을 잘게 나누는 세균', to: '하수를 깨끗하게 하는 일', why: '하수 처리장에서 물속의 더러운 물질을 없애는 데 써요.', art: rodArt },
  { id: 'food', from: '영양소가 많은 원생생물', to: '건강식품', why: '클로렐라 같은 원생생물로 건강식품을 만들어요.', art: art(<>{[[22, 24], [50, 20], [36, 44], [60, 48], [20, 58]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="12" fill="#8CC46C" {...thin} /><circle cx={x} cy={y} r="5" fill="#4B8F3C" /></g>)}</>) },
  { id: 'pest', from: '해충에게만 병을 일으키는 곰팡이', to: '생물 농약', why: '농작물과 사람에게 피해를 덜 주면서 해충을 막아요.', art: art(<><path d="M12 22l14 10M10 42h16M14 62l12-8M68 22 54 32M70 42H54M66 62l-12-8" {...thin} /><ellipse cx="40" cy="44" rx="17" ry="24" fill="#A98558" {...thin} /><circle cx="40" cy="16" r="9" fill={INK} /><circle cx="34" cy="36" r="6" fill="#E9EDE6" /><circle cx="46" cy="48" r="7" fill="#E9EDE6" /><circle cx="34" cy="58" r="5" fill="#E9EDE6" /></>) },
];
export const Biotech = ({ onDone }: LabProps) => <Matcher left="생물의 특징" right="쓰이는 곳" pairs={USES} onDone={onDone} />;
