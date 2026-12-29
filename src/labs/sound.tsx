import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const tiny = (x: ReactNode) => <svg className="mini" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WOOD = '#C98A4B';

// ── 소리 내기. 단추를 눌렀을 때만 짧고 작게 나요. 소리가 나지 않는 기기에서는 그림만 보여요 ──
let audio: AudioContext | undefined;
function beep(high: number, loud: number, long = 0.7) {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const [o, g] = [audio.createOscillator(), audio.createGain()];
    o.type = 'triangle';
    o.frequency.value = high;
    g.gain.setValueAtTime(0.0001, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(loud, audio.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + long);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + long);
  } catch {
    // 소리를 낼 수 없는 브라우저예요. 그림과 글로도 알 수 있어요.
  }
}
/** 퍼져 나가는 소리 표시 */
const Waves = ({ x, y, n = 3, k = 1, flip }: { x: number; y: number; n?: number; k?: number; flip?: boolean }) => <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>{Array.from({ length: n }, (_, i) => <path key={i} d={`M${8 + i * 15} ${-14 - i * 9}q${12 + i * 5} ${14 + i * 9} 0 ${28 + i * 18}`} fill="none" stroke="#C8322B" strokeWidth="4" strokeLinecap="round" />)}</g>;

// ── 소리굽쇠 ──
const FORK = [
  { id: '가만히 두기', sound: '나지 않음', water: '잔잔함', say: '소리가 나지 않고 물도 잔잔해요.' },
  { id: '고무망치로 치기', sound: '남', water: '물이 튐', say: '소리가 나면서 물이 튀어요. 소리굽쇠가 아주 빠르게 떨려요.' },
  { id: '친 뒤 손으로 잡기', sound: '멈춤', water: '잔잔함', say: '손으로 꼭 잡으니 떨림이 멈추고 소리도 멈췄어요.' },
];
export function Forktouch({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const f = FORK.find((x) => x.id === id);
  const on = id === FORK[1].id;
  const held = id === FORK[2].id;
  const fork = (dx: number, faint?: boolean) => <g opacity={faint ? 0.3 : 1}><path d={`M${270 - dx} 222L270 120q0-28 30-28t30 28L${330 + dx} 222`} fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" /><path d={`M${270 - dx} 222L270 120q0-28 30-28t30 28L${330 + dx} 222`} fill="none" stroke="#B9C3D0" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /></g>;
  return (
    <>
      <Stage label={f ? `소리굽쇠를 ${f.id}: ${f.say}` : '소리굽쇠의 끝이 물에 살짝 닿아 있어요.'} h={310}>
        <path d="M300 92V24" stroke={INK} strokeWidth="17" strokeLinecap="round" /><path d="M300 92V24" stroke="#B9C3D0" strokeWidth="11" strokeLinecap="round" />
        {on && <>{fork(13, true)}{fork(-9, true)}</>}{fork(0)}
        <path d="M172 214h256l-22 76H194z" fill="#A9D8F2" fillOpacity=".8" /><path d="M160 196l28 96h224l28-96" fill="none" {...ink} strokeWidth="5" />
        {on && [[236, 190, -14], [252, 172, -6], [348, 172, 6], [364, 190, 14], [222, 206, -18], [380, 206, 18]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx="5" ry="9" fill="#7FC4EE" stroke="#1668A8" strokeWidth="2" transform={`rotate(${r} ${x} ${y})`} />)}
        {on && <><Waves x={352} y={120} /><Waves x={248} y={120} flip /></>}
        {held && <path d="M392 120q-14-24-34-14l-92 2q-14 4-4 16l24 4-22 6q-8 12 6 16l40-2 52 6q28-6 30-34z" fill="#F6CDA6" {...ink} />}
        {on && <g transform="translate(470 90) rotate(24)"><path d="M0 0h84" stroke={WOOD} strokeWidth="9" strokeLinecap="round" /><rect x="-22" y="-20" width="34" height="40" rx="8" fill="#5A6478" {...ink} /></g>}
        <text x="24" y="40" fontSize="20" fontWeight="700" fill={INK}>소리: {f?.sound ?? '?'}</text><text x="24" y="70" fontSize="20" fontWeight="700" fill={INK}>물: {f?.water ?? '?'}</text>
      </Stage>
      <div className="controls"><Pick label="소리굽쇠를" options={FORK.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (v === FORK[1].id) beep(440, 0.1, 1.2); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{f?.say ?? '소리굽쇠의 끝을 물에 살짝 대었어요. 세 가지를 모두 해 봐요. 소리를 켜지 않아도 그림으로 알 수 있어요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['한 일', '소리', '물의 모습']} rows={FORK.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.sound, x.water])} />}
      {seen.length === 3 && <Ask title="소리가 나는 물체의 공통점은 무엇인가요?" options={['따뜻해요', '떨려요', '물에 젖어 있어요']} answer="떨려요" hint="소리가 날 때만 물이 튀었어요. 소리굽쇠가 어떻게 하고 있었을까요?" yes="맞아요. 소리가 나는 물체는 떨려요. 떨림이 멈추면 소리도 멈춰요. 말할 때 목에 손을 대도 떨림을 느낄 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 소리의 세기 ──
const HIT = [
  { id: '약하게', up: 14, loud: 0.03, sound: '작은 소리', jump: '낮게 튐' },
  { id: '세게', up: 72, loud: 0.16, sound: '큰 소리', jump: '높게 튐' },
];
export function Loudness({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const h = HIT.find((x) => x.id === id);
  return (
    <>
      <Stage label={h ? `북을 ${h.id} 쳤더니 ${h.sound}가 나고 좁쌀이 ${h.jump === '높게 튐' ? '높게' : '낮게'} 튀었어요.` : '북 위에 좁쌀이 놓여 있어요.'} h={300}>
        <path d="M180 160v92q0 30 130 30t130-30v-92" fill="#C8553D" {...ink} /><path d="M180 176l44 92 44-82 42 90 44-90 42 82 44-92" fill="none" stroke="#fff" strokeWidth="4" /><ellipse cx="310" cy="160" rx="130" ry="30" fill="#FBF3DF" {...ink} />
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={222 + ((i * 61.8) % 100) * 1.76} cy={158 + ((i * 37) % 20) - 8 - (h ? h.up * (0.5 + ((i * 53) % 50) / 60) : 0)} r="5" fill="#EBC34A" {...thin} />)}
        {h && <Waves x={446} y={140} n={h.id === '세게' ? 5 : 2} k={h.id === '세게' ? 1.05 : 0.8} />}
        <g transform={`translate(196 ${h?.id === '세게' ? 40 : h ? 100 : 84}) rotate(-24)`}><path d="M0 0h-110" stroke={WOOD} strokeWidth="10" strokeLinecap="round" /><circle r="15" fill="#F2DDA8" {...ink} /></g>
        {h && <text x="520" y="50" textAnchor="middle" fontSize={h.id === '세게' ? 34 : 20} fontWeight="700" fill={INK}>{h.sound}</text>}
      </Stage>
      <div className="controls"><Pick label="북을" options={HIT.map((x) => x.id)} value={id} name={(v) => `${v} 치기`} onChange={(v) => { setId(v); beep(150, HIT.find((x) => x.id === v)!.loud, 0.5); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{h ? `${h.id} 쳤더니 ${h.sound}가 났어요. 좁쌀은 ${h.id === '세게' ? '높게' : '낮게'} 튀었어요.` : '북 위에 좁쌀을 올리고 약하게, 세게 쳐 봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['치는 세기', '소리의 세기', '좁쌀의 모습']} rows={HIT.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.sound, x.jump])} />}
      {seen.length === 2 && <Ask title="북을 세게 치면 무엇이 달라지나요?" options={['북이 더 크게 떨리고 큰 소리가 나요', '북이 떨리지 않아요', '소리가 더 작아져요']} answer="북이 더 크게 떨리고 큰 소리가 나요" hint="좁쌀이 더 높게 튄 때의 소리를 찾아봐요." yes="맞아요. 물체가 크게 떨리면 큰 소리, 작게 떨리면 작은 소리가 나요." onRight={() => setFirst(true)} />}
      {first && <Ask title="소리의 크고 작은 정도를 무엇이라고 하나요?" options={['소리의 높낮이', '소리의 빠르기', '소리의 세기']} answer="소리의 세기" hint="북을 치는 세기를 바꾸었어요." yes="맞아요. 소리의 크고 작은 정도를 소리의 세기라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 관의 길이와 높낮이 ──
const PIPES = [{ no: 1, len: 150, hz: 262 }, { no: 2, len: 134, hz: 294 }, { no: 3, len: 119, hz: 330 }, { no: 4, len: 100, hz: 392 }, { no: 5, len: 75, hz: 523 }];
export function Pitch({ onDone }: LabProps) {
  const [at, setAt] = useState<number>();
  const [seen, setSeen] = useState<number[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const note = (no: number) => 262 - (no - 1) * 44;
  return (
    <>
      <Stage label={at ? `${at}번 관을 불었어요. ${at === 1 ? '가장 긴 관이라 가장 낮은 소리가 나요.' : at === 5 ? '가장 짧은 관이라 가장 높은 소리가 나요.' : ''}` : '길이가 다른 관 다섯 개가 한 줄로 묶여 있어요.'} h={300}>
        {PIPES.map((p, i) => <g key={p.no} transform={`translate(${70 + i * 48} 56)`}><rect width="38" height={p.len * 1.4} fill={p.no === at ? '#FFD23F' : '#8CC9A1'} {...ink} /><ellipse cx="19" cy="0" rx="19" ry="7" fill="#fff" {...ink} /><text x="19" y={p.len * 1.4 - 12} textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>{p.no}</text></g>)}
        <path d="M62 96h246" stroke={WOOD} strokeWidth="14" /><path d="M360 24v256" stroke="#A8B3C4" strokeWidth="2" />
        <text x="376" y="42" fontSize="18" fontWeight="700" fill={INK}>높은 소리</text><text x="376" y="284" fontSize="18" fontWeight="700" fill={INK}>낮은 소리</text>
        {PIPES.map((p, i) => <g key={p.no}><path d={`M462 ${note(p.no)}h164`} stroke="#DDE3EC" strokeWidth="2" />{seen.includes(p.no) && <><circle cx={478 + i * 33} cy={note(p.no)} r="15" fill={p.no === at ? '#FFD23F' : '#fff'} {...ink} /><text x={478 + i * 33} y={note(p.no) + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{p.no}</text></>}</g>)}
      </Stage>
      <div className="controls"><Pick label="불어 볼 관" options={PIPES.map((p) => p.no)} value={at} name={(n) => `${n}번`} onChange={(n) => { setAt(n); beep(PIPES[n - 1].hz, 0.1, 0.9); if (!seen.includes(n)) setSeen([...seen, n]); }} /></div>
      <Say>{!at ? '1번이 가장 길고 5번이 가장 짧아요. 다섯 관을 모두 불어 봐요.' : seen.length < 5 ? `${at}번 관의 소리를 오른쪽에 나타냈어요. 위로 갈수록 높은 소리예요.` : '다섯 관을 모두 불었어요. 길이와 소리를 견줘 봐요.'}</Say>
      {seen.length === 5 && <Ask title="관의 길이가 짧을수록 소리는 어떻게 되나요?" options={['높아져요', '낮아져요', '그대로예요']} answer="높아져요" hint="가장 짧은 5번 관의 자리를 봐요." yes="맞아요. 관이 짧을수록 높은 소리, 길수록 낮은 소리가 나요." onRight={() => setFirst(true)} />}
      {first && <Ask title="실로폰에서 가장 높은 소리가 나는 판은 어느 것일까요?" options={['가장 긴 판', '가장 짧은 판', '가운데 판']} answer="가장 짧은 판" hint="관의 길이와 소리의 높낮이를 떠올려요." yes="맞아요. 실로폰도 판이 짧을수록 높은 소리가 나요. 소리의 높고 낮은 정도를 소리의 높낮이라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 세기와 높낮이 나누기 ──
const KINDS: Item[] = [
  { id: 'a', name: '야구장 응원', bin: 'big', why: '멀리까지 들리게 큰 소리로 응원해요.', art: tiny(<><path d="M14 30l36-18v44L14 40z" fill="#EA4335" {...thin} /><path d="M58 22q10 12 0 24M66 14q16 20 0 40" fill="none" {...ink} /></>) },
  { id: 'b', name: '속삭이기', bin: 'small', why: '도서관에서는 다른 사람에게 방해가 되지 않게 작은 소리로 말해요.', art: tiny(<><circle cx="40" cy="34" r="22" fill="#F6CDA6" {...thin} /><circle cx="32" cy="30" r="2.5" fill={INK} /><circle cx="48" cy="30" r="2.5" fill={INK} /><path d="M40 72V38" stroke="#E8B88C" strokeWidth="9" strokeLinecap="round" /></>) },
  { id: 'c', name: '짧은 실로폰 판', bin: 'high', why: '판이 짧을수록 높은 소리가 나요.', art: tiny(<rect x="32" y="22" width="16" height="32" rx="3" fill="#4285F4" {...thin} />) },
  { id: 'd', name: '긴 실로폰 판', bin: 'low', why: '판이 길수록 낮은 소리가 나요.', art: tiny(<rect x="32" y="4" width="16" height="68" rx="3" fill="#EA4335" {...thin} />) },
  { id: 'e', name: '호루라기', bin: 'high', why: '호루라기는 높은 소리가 나서 멀리서도 잘 알아들어요.', art: tiny(<><path d="M10 24h42v14a18 18 0 1 1-32 4L10 40z" fill="#FBBC05" {...thin} /><circle cx="38" cy="46" r="6" fill="#fff" {...thin} /></>) },
  { id: 'f', name: '뱃고동', bin: 'low', why: '배에서 나는 뱃고동은 아주 낮은 소리예요.', art: tiny(<><path d="M6 46h68L62 66H18z" fill="#4285F4" {...thin} /><path d="M26 46V28h28v18M36 28V10h10v18" fill="#fff" {...thin} /></>) },
];
export const Soundsort = ({ onDone }: LabProps) => <Sorter items={KINDS} bins={[{ id: 'big', name: '큰 소리' }, { id: 'small', name: '작은 소리' }, { id: 'high', name: '높은 소리' }, { id: 'low', name: '낮은 소리' }]} check="다 나눴어요" onDone={onDone} />;

// ── 소리가 지나가는 곳 ──
const PATHS = [
  { id: '운동장에서 친구 부르기', by: '공기', state: '기체', say: '친구 목소리가 공기를 지나 들려요.' },
  { id: '책상에 귀 대고 두드리기', by: '나무 책상', state: '고체', say: '책상을 살짝 두드린 소리가 책상을 지나 또렷이 들려요.' },
  { id: '물속에서 음악 듣기', by: '물', state: '액체', say: '물속에서도 스피커의 음악이 들려요.' },
  { id: '실 전화기로 말하기', by: '실', state: '고체', say: '실을 팽팽하게 당기면 목소리가 실을 지나 들려요.' },
];
const Head = ({ x, y, flip, c = '#4285F4' }: { x: number; y: number; flip?: boolean; c?: string }) => <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}><path d="M-34 96q0-54 34-54t34 54z" fill={c} {...ink} /><circle r="38" cy="6" fill="#F6CDA6" {...ink} /><path d="M-37 0q2-44 40-42 34 2 34 34-16-18-36-16-18 0-38 24z" fill={INK} /><circle cx="17" cy="4" r="4" fill={INK} /><path d="M14 22q8 6 16 0" fill="none" {...ink} /></g>;
export function Through({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const p = PATHS.find((x) => x.id === id);
  const n = PATHS.findIndex((x) => x.id === id);
  return (
    <>
      <Stage label={p ? `${p.id}. ${p.say}` : '소리를 들을 네 가지 방법을 골라요.'} h={300}>
        {n === 2 ? <rect width="640" height="300" fill="#A9D8F2" /> : <rect width="640" height="300" fill="#EAF4FB" />}{n !== 2 && <path d="M0 262h640v38H0z" fill="#CDB98F" />}
        {n < 0 && <text x="320" y="150" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>들어 볼 방법을 골라요</text>}
        {n === 0 && <><Head x={120} y={164} /><Head x={520} y={164} flip c="#34A853" /><Waves x={176} y={186} n={5} k={1.2} /><text x="350" y="100" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>공기</text></>}
        {n === 1 && <><path d="M110 176h420v18H110zM140 194v68M500 194v68" fill={WOOD} {...ink} /><g transform="translate(220 134) rotate(90)"><circle r="38" fill="#F6CDA6" {...ink} /><path d="M-37-6q2-34 40-32 34 2 34 34-16-18-36-16-18 0-38 14z" fill={INK} /></g><path d="M470 100l-22 44 14 30 12-24 26-34z" fill="#F6CDA6" {...ink} /><path d="M430 185H280m16-11-17 11 17 11" fill="none" stroke="#C8322B" strokeWidth="5" strokeLinecap="round" /><text x="360" y="150" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>나무 책상</text></>}
        {n === 2 && <><path d="M0 34q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#fff" strokeWidth="5" /><Head x={500} y={150} flip c="#EA4335" /><rect x="60" y="120" width="86" height="110" rx="8" fill="#5A6478" {...ink} /><circle cx="103" cy="190" r="26" fill="#C5CEDA" {...ink} /><circle cx="103" cy="144" r="11" fill="#C5CEDA" {...ink} /><Waves x={160} y={180} n={5} k={1.3} /><text x="330" y="96" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>물</text></>}
        {n === 3 && <><Head x={96} y={164} /><Head x={544} y={164} flip c="#34A853" /><path d="M138 172l34-10v50l-34-10zM502 172l-34-10v50l34-10z" fill="#fff" {...ink} /><path d="M172 187h296" stroke={INK} strokeWidth="3" /><path d="M250 168h140m-14-10 15 10-15 10" fill="none" stroke="#C8322B" strokeWidth="5" strokeLinecap="round" /><text x="320" y="140" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>실</text></>}
      </Stage>
      <div className="controls"><Pick label="들어 볼 방법" options={PATHS.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{p?.say ?? '소리가 무엇을 지나 귀까지 오는지 살펴봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['방법', '소리를 전달한 물질', '물질의 상태']} rows={PATHS.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.by, x.state])} />}
      {seen.length === 4 && <Ask title="소리는 무엇을 통해 전달되나요?" options={['기체만 통해서', '고체만 통해서', '고체, 액체, 기체를 모두 통해서']} answer="고체, 액체, 기체를 모두 통해서" hint="기록표의 마지막 칸을 모두 읽어 봐요." yes="맞아요. 소리는 공기 같은 기체, 물 같은 액체, 나무와 실 같은 고체를 통해 전달돼요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 소음 줄이기 ──
const WAYS = [
  { id: 'soft', name: '음악 소리 줄이기', off: '크게', on: '작게', cut: 3, why: '소리의 세기를 줄였어요.' },
  { id: 'window', name: '창문', off: '열기', on: '닫기', cut: 2, why: '소리가 전달되는 길을 막았어요.' },
  { id: 'rug', name: '바닥 깔개', off: '없음', on: '깔기', cut: 2, why: '걸을 때 나는 소리가 아래층에 덜 전달돼요.' },
] as const;
export function Quiet({ onDone }: LabProps) {
  const [set, setSet] = useState<Record<string, boolean>>({});
  const [say, setSay] = useState('이웃집에 소리가 8칸만큼 들려요. 한 가지씩 바꿔 봐요.');
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const level = 8 - WAYS.reduce((n, w) => n + (set[w.id] ? w.cut : 0), 0);
  const change = (id: string, v: boolean) => {
    const w = WAYS.find((x) => x.id === id)!;
    if (!!set[id] === v) return;
    setSet({ ...set, [id]: v });
    setSay(v ? w.why : '소리가 다시 커졌어요.');
  };
  return (
    <>
      <Stage label={`우리 집의 소리가 이웃집에 ${level}칸만큼 들려요.`} h={310}>
        <path d="M40 150h330v140H40z" fill="#FFF3DC" {...ink} /><path d="M40 20h330v130H40z" fill="#EAF4FB" {...ink} /><path d="M30 150h350" stroke={INK} strokeWidth="9" />
        <text x="56" y="50" fontSize="19" fontWeight="700" fill={INK}>우리 집</text><text x="56" y="180" fontSize="19" fontWeight="700" fill={INK}>이웃집</text>
        <rect x="290" y="48" width="52" height="60" fill={set.window ? '#A9D8F2' : '#fff'} {...ink} />{set.window ? <path d="M316 48v60M290 78h52" {...ink} /> : <path d="M290 48l-20 10v60l20-10z" fill="#A9D8F2" {...ink} />}
        <rect x="70" y="84" width="58" height="56" rx="5" fill="#5A6478" {...ink} /><circle cx="99" cy="112" r="17" fill="#C5CEDA" {...ink} /><Waves x={134} y={112} n={set.soft ? 1 : 3} k={0.75} />
        <g transform="translate(228 78)"><circle r="15" fill="#F6CDA6" {...ink} /><path d="M-13 20h26l4 26h-34z" fill="#EA4335" {...ink} /><path d="M-8 46v20M8 46v16l12 2" {...ink} /></g>
        {set.rug && <path d="M170 139h150v9H170z" fill="#8E6BBF" {...thin} />}
        {level > 1 && <path d={`M${210 - level * 2} 160v${10 + level * 4}m-9-8 9 10 9-10M${270 + level * 2} 160v${10 + level * 4}m-9-8 9 10 9-10`} fill="none" stroke="#C8322B" strokeWidth="4" strokeLinecap="round" />}
        <g transform="translate(240 240)"><circle r="17" fill="#F6CDA6" {...ink} /><path d="M-19 48q0-28 19-28t19 28z" fill="#34A853" {...ink} /><path d={level > 3 ? 'M-6 7q6-7 12 0' : 'M-6 4q6 7 12 0'} fill="none" {...thin} /><circle cx="-6" cy="-3" r="2" fill={INK} /><circle cx="6" cy="-3" r="2" fill={INK} /></g>
        <text x="420" y="44" fontSize="18" fontWeight="700" fill={INK}>이웃집에 들리는 소리</text>
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x="450" y={252 - i * 26} width="110" height="20" fill={i < level ? (level > 3 ? '#C8553D' : '#57A65A') : '#fff'} {...thin} />)}
        <text x="505" y="297" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{level}칸</text>
      </Stage>
      <div className="controls">{WAYS.map((w) => <Pick key={w.id} label={w.name} options={[w.off, w.on]} value={set[w.id] ? w.on : w.off} onChange={(v) => change(w.id, v === w.on)} />)}</div>
      <Say>{level <= 1 ? '이웃집이 아주 조용해졌어요.' : say}</Say>
      {level <= 1 && <Ask title="소음을 줄이는 방법을 바르게 모은 것은 무엇인가요?" options={['소리의 세기를 줄이고 전달되는 길을 막아요', '소리를 더 높게 만들어요', '창문을 활짝 열어요']} answer="소리의 세기를 줄이고 전달되는 길을 막아요" hint="음악을 작게 한 것과 창문을 닫은 것은 무엇을 바꾼 것일까요?" yes="맞아요. 사람을 불편하게 하는 소리를 소음이라고 해요. 같은 음악도 때와 곳에 따라 즐거운 소리도, 소음도 될 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}
