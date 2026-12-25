import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sequencer, Sorter, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { LabProps, Spot } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const SOIL = '#B98A5A';
const WATER = '#7FC4EE';
/** 늘 같은 자리에 찍히는 점이에요 (그림이 다시 그려져도 움직이지 않아요) */
const dots = (seed: number, n: number, w: number, h: number) => {
  let s = seed;
  const f = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  return Array.from({ length: n }, () => [f() * w, f() * h, f(), f()]);
};

// ── 흙 언덕에 물 흘려보내기 ──
const FLOWS = ['적게', '많이'] as const;
export function Stream({ onDone }: LabProps) {
  const [flow, setFlow] = useState<(typeof FLOWS)[number]>('적게');
  const [ran, setRan] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const k = !ran ? 0 : flow === '적게' ? 1 : 2.2;
  // 언덕의 옆모습: 위쪽은 깎인 만큼 내려가고 아래쪽은 쌓인 만큼 올라가요
  const top = `M40 272V112Q80 ${84 + k * 4} 130 ${92 + k * 18} 220 ${140 + k * 14} 320 ${200 + k * 2} 420 ${250 - k * 16} 520 ${262 - k * 13} 570 ${268 - k * 4} 600 272`;
  const old = 'M40 112Q80 84 130 92 220 140 320 200 420 250 520 262 570 268 600 272';
  return (
    <>
      <Stage label={ran ? `물을 ${flow} 흘려보냈더니 언덕 위쪽이 깎이고 아래쪽에 흙이 쌓였어요.` : '위쪽에 붉은 색 모래를 뿌린 흙 언덕이에요.'} h={310}>
        <path d={`${top}z`} fill={SOIL} {...ink} />
        {ran && <path d={old} fill="none" stroke={INK} strokeWidth="2.5" strokeDasharray="8 7" />}
        {dots(5, 26, 1, 1).map(([a, b], i) => { const x = ran ? 370 + a * 190 : 90 + a * 70; const y = ran ? 254 - k * 10 + b * 12 + (x - 370) * 0.05 : 94 + b * 10 + a * 6; return <circle key={i} r="4.5" fill="#D9574A" stroke={INK} strokeWidth="1" style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform 1.4s' }} />; })}
        {ran && <path d={`M96 ${88 + k * 14}Q220 ${134 + k * 13} 318 ${192 + k * 2}T560 ${258 - k * 7}`} fill="none" stroke={WATER} strokeWidth={flow === '적게' ? 7 : 15} strokeLinecap="round" opacity=".85" />}
        <g transform="translate(58 18)"><path d="M0 14h50v36H0z" fill="#5F9FCB" {...ink} /><path d="M50 40l26-16M72 16l10 16" fill="none" {...ink} /><path d="M8 14Q24-12 42 14" fill="none" {...ink} /></g>
        {ran && <><text x="200" y="92" fontSize="20" fontWeight="700" fill="#C8322B">깎인 곳</text><path d="M196 96l-24 18" {...ink} /><text x="450" y="206" fontSize="20" fontWeight="700" fill="#1668A8">쌓인 곳</text><path d="M484 212v18" {...ink} /><path d="M420 40h40" stroke={INK} strokeWidth="2.5" strokeDasharray="8 7" /><text x="470" y="46" fontSize="17" fill={INK}>처음 언덕</text></>}
        <text x="52" y="296" fontSize="17" fontWeight="700" fill={INK}>위쪽</text><text x="560" y="296" fontSize="17" fontWeight="700" fill={INK}>아래쪽</text>
      </Stage>
      <div className="controls">
        <Pick label="물의 양" options={FLOWS} value={flow} onChange={(v) => { setFlow(v); setRan(false); }} />
        <button type="button" className="main-button" disabled={ran} onClick={() => { setRan(true); if (!seen.includes(flow)) setSeen([...seen, flow]); }}>물 흘려보내기</button>
      </div>
      <Say>{!ran ? '붉은 색 모래가 어디로 가는지 잘 봐요.' : flow === '적게' ? '위쪽의 색 모래가 물과 함께 내려가 아래쪽에 쌓였어요.' : '물이 많으니 위쪽이 더 깊게 깎이고, 아래쪽에 더 많이 쌓였어요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['물의 양', '위쪽', '아래쪽']} rows={FLOWS.filter((f) => seen.includes(f)).map((f) => f === '적게' ? [f, '조금 깎였어요', '조금 쌓였어요'] : [f, '많이 깎였어요', '많이 쌓였어요'])} />}
      {seen.length === 1 && <p>이번에는 물의 양만 바꿔서 다시 해 봐요. 언덕은 처음과 같아요.</p>}
      {seen.length === 2 && <Ask title="언덕의 모습이 달라진 까닭은 무엇인가요?" options={['흙이 물에 녹아 없어졌어요', '흐르는 물이 흙을 깎고 옮겨서 쌓았어요', '색 모래가 저절로 굴러 내려갔어요']} answer="흐르는 물이 흙을 깎고 옮겨서 쌓았어요" hint="물의 양을 바꿨을 때 무엇이 달라졌나요?" yes="맞아요. 깎는 것을 침식 작용, 옮기는 것을 운반 작용, 쌓는 것을 퇴적 작용이라고 해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 강 상류와 하류 ──
export const River = ({ onDone }: LabProps) => (
  <>
    <Stage label="산에서 바다까지 흐르는 강이에요. 위쪽은 좁고 가파르며 큰 바위가 있고, 아래쪽은 넓고 완만하며 모래가 쌓여 있어요." h={290}>
      <rect width="640" height="290" fill="#DFF1FA" />
      <path d="M0 290V120L70 40l50 50 50-66 90 110q80 60 180 66l200 14v76z" fill="#9CC98A" {...ink} />
      <path d="M150 24l20 0 26 32-14-4-10 12-12-12-16 6zM56 56l14-16 18 18-10-2-8 8z" fill="#fff" {...thin} />
      <path d="M166 70q26 30 20 56 60 34 92 60 70 34 170 34l192 0v58H470Q330 270 250 214 200 180 168 132q4-30-6-58z" fill={WATER} {...ink} />
      <path d="M560 214h80v76H520q10-50 40-76z" fill="#5FA9DA" /><path d="M430 256q40-14 84 0-40 16-84 0zM380 224q26-8 50 4-28 8-50-4z" fill="#EBD7A3" {...thin} />
      <g fill="#A7AFB9" {...thin}><path d="M150 104l12-12 14 6 2 14-16 6zM196 156l14-12 16 8-2 14-20 4zM204 126l10-8 12 8-6 10z" /></g>
      <g fontSize="22" fontWeight="700" fill={INK}><text x="230" y="90">상류</text><text x="440" y="174">하류</text><text x="586" y="268">바다</text></g>
    </Stage>
    <Sorter
      onDone={onDone} check="확인하기" bins={[{ id: 'up', name: '강 상류' }, { id: 'down', name: '강 하류' }]}
      items={[
        { id: 'narrow', name: '강의 폭이 좁아요', bin: 'up', why: '산에 가까운 상류는 폭이 좁아요.' },
        { id: 'sand', name: '모래와 진흙이 많아요', bin: 'down', why: '물이 천천히 흘러 작은 알갱이가 쌓여요.' },
        { id: 'steep', name: '강이 가팔라요', bin: 'up', why: '상류는 산에서 내려오는 곳이라 기울기가 커요.' },
        { id: 'pile', name: '쌓는 작용이 활발해요', bin: 'down', why: '하류는 물이 느리게 흘러 옮겨 온 것이 쌓여요.' },
        { id: 'rock', name: '큰 바위가 많아요', bin: 'up', why: '상류에는 모나고 큰 바위가 많아요.' },
        { id: 'wide', name: '강의 폭이 넓어요', bin: 'down', why: '바다에 가까운 하류는 폭이 넓어요.' },
        { id: 'cut', name: '깎는 작용이 활발해요', bin: 'up', why: '상류는 물이 빠르게 흘러 땅과 바위를 깎아요.' },
      ]}
    />
  </>
);

// ── 화산에서 나오는 것 ──
const VENT: Spot[] = [
  { name: '화산 가스', text: '기체예요. 여러 기체가 섞여 있는데 대부분은 수증기예요.', x: 90, y: 42, tx: 288, ty: 60 },
  { name: '화산재', text: '고체예요. 아주 작은 알갱이라 바람을 타고 멀리까지 날아가요.', x: 500, y: 40, tx: 380, ty: 70 },
  { name: '화산 암석 조각', text: '고체예요. 크기가 여러 가지인 돌 조각이 튀어나와요.', x: 586, y: 140, tx: 424, ty: 118 },
  { name: '용암', text: '액체예요. 마그마가 땅 위로 나와 흐르는 것이에요. 아주 뜨거워요.', x: 66, y: 206, tx: 262, ty: 194 },
  { name: '분화구', text: '화산 꼭대기의 움푹 파인 곳이에요. 물이 고여 호수가 된 곳도 있어요.', x: 176, y: 128, tx: 302, ty: 136 },
  { name: '마그마', text: '땅속 깊은 곳에서 암석이 녹은 것이에요. 이것이 땅 위로 뿜어져 나와 화산이 생겨요.', x: 480, y: 270, tx: 350, ty: 280 },
];
export function Volcano({ onDone }: LabProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Spotter
        h={330} label="잘라 본 화산이에요. 땅속의 마그마가 꼭대기로 올라와 가스와 재, 돌 조각, 용암이 나와요." spots={VENT} seen={seen} onSee={(n) => setSeen((o) => o.includes(n) ? o : [...o, n])}
        art={<><rect width="640" height="330" fill="#DFF1FA" /><g fill="#B9C0CA" stroke={INK} strokeWidth="2.5"><circle cx="280" cy="52" r="30" /><circle cx="320" cy="34" r="34" /><circle cx="366" cy="56" r="30" /><circle cx="324" cy="78" r="26" /></g><path d="M300 130q-8-40 4-60h36q12 24 4 60z" fill="#D9DEE5" />{dots(9, 40, 130, 60).map(([x, y], i) => <circle key={i} cx={330 + x} cy={50 + y} r="2.5" fill="#5A6478" />)}<path d="M416 110l14-6 8 12-10 10-14-6zM446 150l10-8 10 8-8 10zM214 140l12-6 8 10-10 8z" fill="#5F544C" {...thin} /><path d="M70 262 290 136q32 14 62 0L570 262z" fill="#A98560" {...ink} /><path d="M0 262h640v68H0z" fill="#8F6440" {...ink} /><path d="M308 144q14 90 2 124-60 20-46 62h118q12-44-48-62-10-50 2-124z" fill="#E0483A" {...ink} /><path d="M296 138q-10 40-46 62-20 20-38 22 6 16 26 8 34-10 52-40 14-20 14-46z" fill="#F2703A" {...ink} /><path d="M290 136q32 16 62 0" fill="none" {...ink} /></>}
      />
      {seen.length === VENT.length && <Ask title="화산은 어떻게 생긴 지형인가요?" options={['바람에 모래가 쌓여서 생겼어요', '마그마가 땅 위로 뿜어져 나와 생겼어요', '강물이 땅을 깎아서 생겼어요']} answer="마그마가 땅 위로 뿜어져 나와 생겼어요" hint="그림에서 땅속의 붉은 것이 어디로 올라가는지 봐요." yes="맞아요. 그래서 화산이 아닌 산에는 마그마가 나온 흔적이나 분화구가 없어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 화산 모형과 진짜 화산 ──
const MODEL = [
  { id: 'gas', from: '모형에서 나오는 연기', to: '화산 가스', why: '꼭대기에서 피어오르는 연기는 화산 가스를 나타내요.', art: art(<><path d="M8 70 32 38h16l24 32z" fill="#C5CEDA" {...thin} /><path d="M36 32q-10-8 0-14t0-14M46 32q10-8 0-14t0-14" fill="none" stroke="#6E7A88" strokeWidth="4" strokeLinecap="round" /></>) },
  { id: 'lava', from: '흘러나온 붉은 마시멜로', to: '용암', why: '녹아서 흘러내리는 모습이 용암과 닮았어요.', art: art(<><path d="M8 70 32 24h16l24 46z" fill="#C5CEDA" {...thin} /><path d="M30 24q10 8 20 0l4 12q4 14-4 14t-6-10q-2 24-10 22t-4-20q-6 8-8 0z" fill="#E0483A" {...thin} /></>) },
  { id: 'hill', from: '알루미늄 포일로 만든 산', to: '화산의 산 모양', why: '가운데가 뚫린 포일은 화산의 겉모습을 나타내요.', art: art(<><path d="M8 70 32 24h16l24 46z" fill="#DCE2EA" {...thin} /><path d="M32 24q8 7 16 0M20 58l10-14M50 40l8 18M38 40l-4 24" fill="none" {...thin} /></>) },
  { id: 'rock', from: '식어서 굳은 마시멜로', to: '용암이 굳은 암석', why: '흘러나온 용암도 식으면 단단한 암석이 돼요.', art: art(<path d="M6 62q4-20 20-18 8-14 22-6 16-4 18 10 12 4 6 14z" fill="#8E3B33" {...thin} />) },
];
export function Model({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const say = ['포일로 산을 만들고, 가운데에 마시멜로와 붉은 색소를 넣었어요. 알코올램프로 가열해요.', '연기가 피어올라요. 조금 더 가열해요.', '마시멜로가 부풀어 붉게 흘러나와요.', '불을 껐더니 흘러나온 마시멜로가 식어서 굳었어요.'][n];
  return (
    <>
      <Stage label={say} h={280}>
        <path d="M180 212h280v14H180z" fill="#C5CEDA" {...ink} /><path d="M196 226l-20 50M444 226l20 50" {...ink} />
        <path d="M294 276v-22q0-8 26-8t26 8v22z" fill="#D9BE8C" {...ink} />{(n === 1 || n === 2) && <path d="M320 244q-20-12 0-34 20 22 0 34z" fill="#F2A65A" stroke="#E0483A" strokeWidth="3" />}
        <path d="M206 210 292 90h56l86 120z" fill="#DCE2EA" {...ink} /><path d="M244 190l28-40M270 200l20-60M390 190l-26-44M364 200l-14-50" stroke="#A7B2BF" strokeWidth="4" strokeLinecap="round" />
        {n >= 2 && <path className="slow" d="M288 88q32 14 64 0 14 20 14 50 2 20-10 18t-12-28q-4 60-20 58t-12-56q-6 34-18 30t-4-40q-6-10-2-32z" fill={n === 3 ? '#8E3B33' : '#E0483A'} {...ink} />}
        <ellipse cx="320" cy="88" rx="30" ry="8" fill={n >= 2 ? (n === 3 ? '#8E3B33' : '#E0483A') : '#F7D3DC'} {...ink} />
        {(n === 1 || n === 2) && [300, 320, 342].map((x, i) => <path key={x} d={`M${x} 74q-14-14 0-28t0-28`} fill="none" stroke="#8FA3B5" strokeWidth={5 + i} strokeLinecap="round" />)}
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 3} onClick={() => setN(n + 1)}>{['가열하기', '더 가열하기', '불 끄기', '불을 껐어요'][n]}</button></div>
      <Say>{say}</Say>
      <p className="warn"><b>꼭 지켜요.</b> 불과 뜨거운 모형은 위험해요. 진짜 실험은 선생님과 함께하고, 식기 전에는 만지지 않아요.</p>
      {n === 3 && <Matcher left="화산 모형" right="진짜 화산" pairs={MODEL} onDone={onDone} />}
    </>
  );
}

// ── 현무암과 화강암 ──
const ROCKS = ['현무암', '화강암'] as const;
const LOOKS = ['색', '알갱이의 크기', '겉모습'] as const;
const NOTE: Record<string, Record<string, string>> = {
  현무암: { 색: '어두운 회색이나 검은색', '알갱이의 크기': '매우 작아서 잘 안 보여요', 겉모습: '크고 작은 구멍이 있는 것도 있어요' },
  화강암: { 색: '밝은색 바탕에 여러 색이 섞여 있어요', '알갱이의 크기': '커서 눈으로 볼 수 있어요', 겉모습: '반짝이는 알갱이와 검은 알갱이가 있어요' },
};
export function Igneous({ onDone }: LabProps) {
  const [rock, setRock] = useState<(typeof ROCKS)[number]>('현무암');
  const [look, setLook] = useState<(typeof LOOKS)[number]>();
  const [seen, setSeen] = useState<string[]>([]);
  const dark = rock === '현무암';
  const shape = 'M60 190q-14-60 40-110 70-40 140 0 50 40 36 104-40 60-120 56-80 0-96-50z';
  const see = (r: string, l: string) => { const k = r + l; setSeen((o) => o.includes(k) ? o : [...o, k]); };
  return (
    <>
      <Stage label={`${rock}이에요. ${look ? NOTE[rock][look] : ''}`} h={290}>
        <clipPath id="ig-rock"><path d={shape} /></clipPath><clipPath id="ig-lens"><circle cx="470" cy="136" r="104" /></clipPath>
        <g clipPath="url(#ig-rock)"><rect x="40" y="40" width="260" height="220" fill={dark ? '#565B63' : '#E6E0D8'} />{dots(dark ? 21 : 33, dark ? 46 : 210, 250, 200).map(([x, y, r, c], i) => <ellipse key={i} cx={46 + x} cy={52 + y} rx={dark ? 3 + r * 7 : 3 + r * 4} ry={dark ? 2 + r * 5 : 3 + c * 3} fill={dark ? '#2B2F36' : ['#C9B7AE', '#3A3D42', '#fff', '#D8A99A'][Math.floor(c * 4)]} />)}</g>
        <path d={shape} fill="none" {...ink} />
        <path d="M250 170 372 120" stroke={INK} strokeWidth="2.5" strokeDasharray="6 6" />
        <g clipPath="url(#ig-lens)"><rect x="360" y="26" width="220" height="220" fill={dark ? '#5F656E' : '#E6E0D8'} />{dark && dots(4, 260, 220, 220).map(([x, y, , c], i) => <circle key={i} cx={360 + x} cy={26 + y} r="1.6" fill={c > 0.5 ? '#8A9099' : '#3F444C'} />)}{dots(dark ? 15 : 8, dark ? 12 : 120, 220, 220).map(([x, y, r, c], i) => dark ? <ellipse key={`h${i}`} cx={360 + x} cy={26 + y} rx={8 + r * 12} ry={6 + r * 9} fill="#1F2228" /> : <path key={`h${i}`} d="M-12-8 4-14 14-2 8 12-8 12z" transform={`translate(${360 + x} ${26 + y}) rotate(${c * 360}) scale(${0.8 + r * 0.6})`} fill={['#D8A99A', '#33363B', '#FFFFFF', '#C6C2BC'][i % 4]} stroke="#8A8580" strokeWidth="1" />)}</g>
        <circle cx="470" cy="136" r="104" fill="none" stroke={INK} strokeWidth="8" /><path d="M546 212l40 44" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        <text x="164" y="278" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{rock}</text><text x="470" y="278" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>돋보기로 본 모습</text>
      </Stage>
      <div className="controls">
        <Pick label="암석" options={ROCKS} value={rock} onChange={(r) => { setRock(r); setLook(undefined); }} />
        <Pick label="살펴볼 것" options={LOOKS} value={look} onChange={(l) => { setLook(l); see(rock, l); }} />
      </div>
      <Say>{look ? `${rock}의 ${look}: ${NOTE[rock][look]}.` : '색, 알갱이의 크기, 겉모습을 하나씩 살펴봐요.'}</Say>
      <Log title="관찰 기록표" head={['살펴볼 것', ...ROCKS]} rows={LOOKS.map((l) => [l, ...ROCKS.map((r) => seen.includes(r + l) ? NOTE[r][l] : '')])} />
      {seen.length < 6 ? <p>두 암석을 모두 살펴보면 특징을 나눌 수 있어요.</p> : (
        <Sorter
          onDone={onDone} check="확인하기" bins={ROCKS.map((r) => ({ id: r, name: r }))}
          items={[
            { id: 'dark', name: '색이 어두워요', bin: '현무암', why: '현무암은 어두운 회색이나 검은색이에요.' },
            { id: 'big', name: '알갱이가 커서 눈에 보여요', bin: '화강암', why: '화강암은 땅속 깊은 곳에서 천천히 식어 알갱이가 커요.' },
            { id: 'fast', name: '땅 표면 가까이에서 빨리 식었어요', bin: '현무암', why: '빨리 식으면 알갱이가 커질 시간이 없어 매우 작아요.' },
            { id: 'bright', name: '색이 밝아요', bin: '화강암', why: '화강암은 밝은색 바탕에 여러 색의 알갱이가 섞여 있어요.' },
            { id: 'slow', name: '땅속 깊은 곳에서 천천히 식었어요', bin: '화강암', why: '천천히 식으면 알갱이가 크게 자라요.' },
            { id: 'dol', name: '제주도 돌하르방에서 볼 수 있어요', bin: '현무암', why: '돌하르방은 제주도에 많은 현무암으로 만들어요.' },
          ]}
        />
      )}
    </>
  );
}

// ── 화산이 주는 영향 ──
export const Effect = ({ onDone }: LabProps) => (
  <Sorter
    onDone={onDone} check="확인하기" bins={[{ id: 'harm', name: '피해' }, { id: 'good', name: '이로운 점' }]}
    items={[
      { id: 'ash', name: '화산재가 논밭과 집을 덮어요', bin: 'harm', why: '농작물이 자라지 못하고 생활이 어려워져요.' },
      { id: 'spa', name: '따뜻한 온천을 이용해요', bin: 'good', why: '땅속의 열로 데워진 물을 온천으로 써요.' },
      { id: 'plane', name: '비행기가 다니기 어려워요', bin: 'harm', why: '화산재는 비행기를 고장 나게 할 수 있어요.' },
      { id: 'power', name: '땅속의 열로 전기를 만들어요', bin: 'good', why: '화산 근처 땅속의 높은 열로 지열 발전을 해요.' },
      { id: 'fire', name: '용암이 흘러 산불이 나요', bin: 'harm', why: '뜨거운 용암이 나무와 집을 태울 수 있어요.' },
      { id: 'farm', name: '오랜 시간이 지나 땅이 기름져요', bin: 'good', why: '화산재가 쌓인 땅은 오랜 시간이 지나면 농사짓기 좋은 땅이 돼요.' },
      { id: 'tour', name: '독특한 지형을 보러 여행을 와요', bin: 'good', why: '화산 활동으로 생긴 멋진 지형은 관광지로 이용해요.' },
    ]}
  />
);

// ── 교실에서 지진이 나면 ──
const STEPS = [
  { name: '책상 아래로 들어가 몸을 보호해요', hint: '흔들리기 시작하면 무엇보다 먼저 머리와 몸을 보호해요.', art: art(<><path d="M6 24h68v8H6zM12 32v40M68 32v40" fill="#C98A4B" {...ink} /><circle cx="36" cy="48" r="9" fill="#F4D3B0" {...thin} /><path d="M28 60h24l6 12H24z" fill="#1668A8" {...thin} /></>) },
  { name: '흔들림이 멈출 때까지 책상 다리를 잡아요', hint: '몸을 숨긴 다음, 흔들리는 동안 책상이 움직이지 않게 해요.', art: art(<><path d="M6 24h68v8H6zM12 32v40M62 32v40" fill="#C98A4B" {...ink} /><circle cx="36" cy="48" r="9" fill="#F4D3B0" {...thin} /><path d="M28 60h20l4 12H24zM46 62l14-8" fill="#1668A8" {...ink} /><path d="M4 8l6 6-6 6M76 8l-6 6 6 6" fill="none" stroke="#E0483A" strokeWidth="3" /></>) },
  { name: '멈추면 머리를 보호하며 계단으로 나가요', hint: '흔들림이 멈춘 뒤에 움직여요. 승강기는 타지 않아요.', art: art(<><path d="M4 72V56h18V44h18V32h18V20h18v52z" fill="#D5DAE2" {...thin} /><circle cx="32" cy="22" r="7" fill="#F4D3B0" {...thin} /><path d="M20 10h24v8H20z" fill="#E0483A" {...thin} /></>) },
  { name: '운동장에 모여 선생님의 안내를 들어요', hint: '건물 밖으로 나간 다음에 넓은 곳에 모여요.', art: art(<><path d="M2 56h76v16H2z" fill="#E2BE7C" {...thin} />{[16, 34, 52].map((x) => <g key={x}><circle cx={x} cy="38" r="6" fill="#F4D3B0" {...thin} /><path d={`M${x - 6} 46h12v14h-12z`} fill="#1668A8" {...thin} /></g>)}<path d="M66 60V16h10l-4 5 4 5H66" fill="#F2C230" {...thin} /></>) },
];
export const Quake = ({ onDone }: LabProps) => (
  <>
    <Sequencer steps={STEPS} onDone={onDone} ask="교실이 흔들려요. 가장 먼저 할 일은 무엇일까요?" />
    <p className="warn"><b>꼭 기억해요.</b> 창문, 책장, 천장에 달린 물건 가까이는 위험해요. 승강기 안이라면 모든 층의 단추를 눌러 먼저 열리는 층에서 내려요.</p>
  </>
);
