import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Slider, Stage, ink, useDone } from './kit.tsx';
import type { LabProps } from './kit.tsx';
import { josa } from '../utils/josa.ts';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WATER = '#CBE9F8';
/** 비커: 왼쪽 위 (x, y), 너비 w, 높이 h, 물 높이 fill */
const beaker = (x: number, y: number, w: number, h: number, fill: number, color = WATER) => <><path d={`M${x} ${y + h - fill}h${w}v${fill}h-${w}z`} fill={color} /><path d={`M${x} ${y + h - fill}h${w}`} stroke="#1668A8" strokeWidth="3" /><path d={`M${x - 10} ${y}h10v${h}h${w}v-${h}h10`} fill="none" {...ink} /></>;
const pile = (x: number, y: number, w: number, h: number, color: string) => <path d={`M${x - w / 2} ${y}q${w / 4}-${h} ${w / 2}-${h}t${w / 2} ${h}z`} fill={color} {...thin} />;

// ── 물에 넣고 저어 보기 ──
const POWDERS = ['소금', '설탕', '멸치 가루'] as const;
export function Dissolve({ onDone }: LabProps) {
  const [p, setP] = useState<(typeof POWDERS)[number]>('소금');
  const [n, setN] = useState(0);
  const [ends, setEnds] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const fish = p === '멸치 가루';
  const color = fish ? '#A98560' : '#fff';
  const say = [`${josa(p, '을', '를')} 물에 넣어요.`, `${josa(p, '이', '가')} 바닥에 가라앉았어요. 유리 막대로 저어요.`, fish ? '물이 뿌옇게 흐려졌어요. 10분 동안 그대로 둬요.' : `${josa(p, '이', '가')} 보이지 않고 물이 투명해요. 10분 동안 그대로 둬요.`, fish ? '떠 있는 것도 있고 바닥에 가라앉은 것도 있어요.' : '10분이 지나도 투명하고, 뜨거나 가라앉은 것이 없어요.'][n];
  const go = () => { setN(n + 1); if (n === 2 && !ends.includes(p)) setEnds([...ends, p]); };
  return (
    <>
      <Stage label={say} h={300}>
        {beaker(220, 50, 200, 230, 170, fish && n === 2 ? '#D9CDB8' : WATER)}
        {n === 0 && <><path d="M262 20q40 34 80 0l-6 20q-34 22-68 0z" fill={color} {...ink} /></>}
        {n === 1 && pile(320, 279, 130, 34, color)}
        {n >= 2 && fish && Array.from({ length: 26 }, (_, i) => <circle key={i} cx={232 + (i * 53) % 176} cy={n === 2 ? 124 + (i * 37) % 146 : i % 3 ? 270 + (i * 3) % 8 : 116 + (i * 5) % 8} r="4" fill="#8A6A4A" />)}
        {n === 3 && fish && pile(320, 279, 160, 16, color)}
        {n === 2 && <path d="M390 10 300 250" stroke="#8FA3B5" strokeWidth="9" strokeLinecap="round" />}
        <text x="450" y="150" fontSize="21" fontWeight="700" fill={INK}>{['넣기 전', '넣은 직후', '저은 뒤', '10분 뒤'][n]}</text>
      </Stage>
      <div className="controls">
        <Pick label="물에 넣을 것" options={POWDERS} value={p} onChange={(v) => { setP(v); setN(0); }} />
        <button type="button" className="main-button" disabled={n === 3} onClick={go}>{['물에 넣기', '유리 막대로 젓기', '10분 기다리기', '다 살펴봤어요'][n]}</button>
      </div>
      <Say>{say}</Say>
      {ends.length > 0 && <Log title="기록표" head={['넣은 것', '저은 뒤', '10분 뒤']} rows={ends.map((x) => x === '멸치 가루' ? [x, '뿌옇게 흐려요', '뜨거나 가라앉아요'] : [x, '투명해요', '그대로 투명해요'])} />}
      {ends.length > 0 && ends.length < 3 && <p>다른 것도 10분 뒤까지 살펴봐요.</p>}
      {ends.length === 3 && <Ask title="용액이 된 것은 무엇인가요?" options={['세 가지 모두', '소금물과 설탕물', '멸치 가루를 넣은 물']} answer="소금물과 설탕물" hint="용액은 골고루 섞여 있어서 10분이 지나도 뜨거나 가라앉은 것이 없어요." yes="맞아요. 녹는 소금과 설탕은 용질, 녹이는 물은 용매, 골고루 섞인 소금물과 설탕물은 용액이에요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 녹기 전과 후의 무게 ──
export function Weigh({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const mixed = n >= 2;
  const shown = n === 1 || n === 3;
  const say = ['물이 든 비커와, 종이에 담은 설탕을 함께 저울에 올렸어요. 무게를 재요.', '녹기 전의 무게는 162 g이에요. 이제 설탕을 물에 넣고 저어요.', '설탕이 다 녹아 보이지 않아요. 빈 종이도 저울에 함께 올렸어요. 무게를 재요.', '녹은 뒤의 무게도 162 g이에요.'][n];
  return (
    <>
      <Stage label={say} h={300}>
        <path d="M120 230h400v56H120z" fill="#C5CEDA" {...ink} /><path d="M136 214h368v16H136z" fill="#fff" {...ink} /><path d="M250 240h140v36H250z" fill="#1B2433" /><text x="320" y="267" textAnchor="middle" fontSize="25" fontWeight="700" fill="#FFE27A">{shown ? '162 g' : '– g'}</text>
        {beaker(190, 64, 130, 150, 104)}
        <path d="M366 210q54 12 104 0l-8-10h-88z" fill="#F4F6FA" {...ink} />{!mixed && pile(418, 201, 76, 34, '#fff')}
        <text x="255" y="50" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{mixed ? '설탕물' : '물'}</text><text x="418" y={mixed ? 186 : 154} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{mixed ? '빈 종이' : '설탕'}</text>
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 3} onClick={() => setN(n + 1)}>{['무게 재기', '설탕을 넣고 젓기', '다시 무게 재기', '다 쟀어요'][n]}</button></div>
      <Say>{say}</Say>
      {n > 0 && <Log title="기록표" head={['때', '저울에 올린 것', '전체 무게']} rows={[['녹기 전', '물이 든 비커, 설탕, 종이', '162 g'], ...(n === 3 ? [['녹은 뒤', '설탕물이 든 비커, 빈 종이', '162 g']] : [])]} />}
      {n === 3 && <Ask title="무게가 같다는 것으로 알 수 있는 것은 무엇인가요?" options={['설탕이 없어졌어요', '설탕이 물속에 그대로 있어요', '물이 줄어들었어요']} answer="설탕이 물속에 그대로 있어요" hint="설탕이 없어졌다면 전체 무게는 어떻게 되었을까요?" yes="맞아요. 눈에 보이지 않지만 설탕은 물속에 골고루 섞여 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 용질마다 녹는 양 ──
/** 20 ℃ 물 100 g에 녹는 양(g): 소금 35.9, 설탕 201.9, 베이킹 소다 9.6 (용해 자료표). 물 50 g, 한 숟가락 4 g으로 계산해요 */
const KINDS = ['소금', '설탕', '베이킹 소다'] as const;
const LIMIT = { 소금: 35.9 / 2, 설탕: 201.9 / 2, '베이킹 소다': 9.6 / 2 };
const SPOON = 4;
const MOST = 8;
export function Howmuch({ onDone }: LabProps) {
  const [k, setK] = useState<(typeof KINDS)[number]>('소금');
  const [put, setPut] = useState<Record<string, number>>({});
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const n = put[k] ?? 0;
  const left = (x: (typeof KINDS)[number], c: number) => Math.max(0, c * SPOON - LIMIT[x]);
  const rest = left(k, n);
  const over = (x: (typeof KINDS)[number]) => left(x, put[x] ?? 0) > 0 || put[x] === MOST;
  const end = over(k);
  const all = KINDS.every(over);
  return (
    <>
      <Stage label={`물 50 g에 ${josa(k, '을', '를')} ${n}숟가락 넣었어요. ${n === 0 ? '' : rest ? '다 녹지 않고 바닥에 남았어요.' : '모두 녹았어요.'}`} h={300}>
        {beaker(200, 60, 190, 220, 140)}
        {rest > 0 && pile(295, 279, 70 + rest * 10, 14 + rest * 4, '#fff')}
        <path d="M430 96h74q14 0 14 12v2q0 10-14 10h-74" fill="#C5CEDA" {...ink} /><ellipse cx="426" cy="108" rx="34" ry="18" fill="#fff" {...ink} />
        <text x="430" y="170" fontSize="21" fontWeight="700" fill={INK}>{k}</text><text x="430" y="200" fontSize="20" fill={INK}>{n}숟가락 넣음</text><text x="430" y="230" fontSize="18" fill={rest ? '#C8322B' : '#1668A8'}>{n === 0 ? '' : rest ? '바닥에 남았어요' : '모두 녹았어요'}</text>
        <text x="295" y="46" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>20 ℃ 물 50 g</text>
      </Stage>
      <div className="controls">
        <Pick label="용질" options={KINDS} value={k} onChange={setK} />
        <button type="button" className="main-button" disabled={end} onClick={() => setPut({ ...put, [k]: n + 1 })}>한 숟가락 넣고 젓기</button>
      </div>
      <Say>{n === 0 ? `${josa(k, '을', '를')} 한 숟가락씩 넣어 봐요.` : rest ? `${n}숟가락째는 다 녹지 않고 바닥에 남았어요.` : end ? `${n}숟가락을 넣어도 모두 녹았어요. 여기까지만 넣어 볼게요.` : `${n}숟가락이 모두 녹았어요. 더 넣어 봐요.`}</Say>
      {KINDS.some(over) && <Log title="기록표" head={['용질', '모두 녹은 숟가락 수']} rows={KINDS.filter(over).map((x) => [x, left(x, put[x]) ? `${put[x] - 1}숟가락` : `${put[x]}숟가락 이상`])} />}
      {all && <Ask title="세 용질을 견줘 알 수 있는 것은 무엇인가요?" options={['용질의 종류에 따라 녹는 양이 달라요', '모든 용질이 똑같이 녹아요', '색이 흰 것은 녹지 않아요']} answer="용질의 종류에 따라 녹는 양이 달라요" hint="표에서 숟가락 수를 견줘 봐요. 물의 양과 온도는 모두 같았어요." yes="맞아요. 물의 양과 온도가 같아도 설탕, 소금, 베이킹 소다의 차례로 많이 녹았어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 물의 온도와 녹는 양 ──
/** 백반은 물 100 g에 20 ℃에서 약 11 g, 60 ℃에서 약 45 g 녹아요 (어림값). 물 50 g으로 계산해요 */
const TEMPS = ['20 ℃', '60 ℃'] as const;
const ALUM = { '20 ℃': 5.5, '60 ℃': 22.5 };
export function Warm({ onDone }: LabProps) {
  const [t, setT] = useState<(typeof TEMPS)[number]>('20 ℃');
  const [put, setPut] = useState<Record<string, number>>({});
  const [cooled, setCooled] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const n = put[t] ?? 0;
  const rest = Math.max(0, n * SPOON - ALUM[t]);
  const over = (x: (typeof TEMPS)[number]) => (put[x] ?? 0) * SPOON > ALUM[x];
  const both = TEMPS.every(over);
  const cool = cooled && t === '60 ℃';
  const hot = t === '60 ℃' && !cool;
  const shown = cool ? n * SPOON - ALUM['20 ℃'] : rest;
  return (
    <>
      <Stage label={`${cool ? '식힌' : t} 물에 백반을 ${n}숟가락 넣었어요. ${shown ? '바닥에 백반이 남아 있어요.' : ''}`} h={300}>
        {cool && <><path d="M150 170h290v114H150z" fill="#E3F3FC" {...ink} /><g fill="#fff" {...thin}><path d="M158 180h30v28h-30zM402 190h30v28h-30zM156 226h30v28h-30zM400 236h30v28h-30z" /></g></>}
        {beaker(200, 60, 190, 220, 140)}
        {shown > 0 && pile(295, 279, Math.min(170, 70 + shown * 8), Math.min(74, 14 + shown * 4), '#fff')}
        <path d="M352 30h14v170h-14z" fill="#fff" {...thin} /><path d={`M355 ${hot ? 90 : 150}h8v56h-8z`} fill="#E0483A" /><circle cx="359" cy="208" r="11" fill="#E0483A" {...thin} />
        {hot && [230, 270, 310].map((x) => <path key={x} d={`M${x} 104q-9-9 0-18t0-18`} fill="none" stroke="#8FA3B5" strokeWidth="4" strokeLinecap="round" />)}
        <text x="460" y="130" fontSize="22" fontWeight="700" fill={INK}>{cool ? '20 ℃로 식힘' : t}</text><text x="460" y="162" fontSize="20" fill={INK}>백반 {n}숟가락</text><text x="460" y="192" fontSize="18" fill={shown ? '#C8322B' : '#1668A8'}>{n === 0 ? '' : shown ? '바닥에 있어요' : '모두 녹았어요'}</text>
      </Stage>
      <div className="controls">
        <Pick label="물의 온도 (물의 양은 50 g으로 같아요)" options={TEMPS} value={t} onChange={setT} />
        <button type="button" className="main-button" disabled={over(t)} onClick={() => setPut({ ...put, [t]: n + 1 })}>백반 한 숟가락 넣고 젓기</button>
        {both && t === '60 ℃' && <button type="button" className="sub-button" disabled={cooled} onClick={() => setCooled(true)}>얼음물에 넣어 식히기</button>}
      </div>
      <Say>{cool ? '물이 식자 바닥에 백반이 훨씬 많아졌어요. 녹아 있던 백반이 다시 생긴 거예요.' : n === 0 ? '백반을 한 숟가락씩 넣어 봐요.' : rest ? `${n}숟가락째는 다 녹지 않고 바닥에 남았어요.` : `${n}숟가락이 모두 녹았어요. 더 넣어 봐요.`}</Say>
      {TEMPS.some(over) && <Log title="기록표" head={['물의 온도', '모두 녹은 숟가락 수']} rows={TEMPS.filter(over).map((x) => [x, `${put[x] - 1}숟가락`])} />}
      {both && !cooled && <p>{t === '60 ℃' ? '이제 따뜻한 백반 용액을 식혀 봐요.' : '60 ℃를 다시 골라, 따뜻한 백반 용액을 식혀 봐요.'}</p>}
      {cooled && <Ask title="바닥에 남은 백반을 더 녹이려면 어떻게 할까요?" options={['물을 더 차갑게 해요', '물을 따뜻하게 해요', '백반을 더 넣어요']} answer="물을 따뜻하게 해요" hint="어느 온도에서 더 많이 녹았는지 표를 봐요." yes="맞아요. 백반은 물의 온도가 높을수록 더 많이 녹아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 방울토마토로 진하기 견주기 ──
const tomato = (x: number, y: number) => <g className="slide" style={{ transform: `translate(${x}px, ${y}px)` }}><circle r="17" fill="#E0483A" {...ink} /><path d="M-9-14l9 5 9-5M0-9v-9" fill="none" stroke="#3F7D3A" strokeWidth="4" strokeLinecap="round" /><circle cx="-6" cy="-3" r="3.5" fill="#F7B5AC" /></g>;
/** 설탕 숟가락 수에 따른 높이 (정한 값): 4숟가락까지 바닥, 10숟가락이면 물 위 */
const rise = (n: number) => 262 - Math.min(1, Math.max(0, (n - 4) / 6)) * 150;
const spot = (n: number) => n <= 4 ? '바닥에 있어요' : n >= 9 ? '물 위로 떠올랐어요' : '가운데쯤 떠 있어요';
export function Thick({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [seen, setSeen] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const zones = [seen.some((s) => s <= 4), seen.some((s) => s > 4 && s < 9), seen.some((s) => s >= 9)];
  const all = zones.every(Boolean);
  return (
    <>
      <Stage label={`설탕을 ${n}숟가락 녹인 물이에요. 방울토마토가 ${spot(n)}.`} h={300}>
        {beaker(220, 40, 200, 240, 180)}{tomato(320, rise(n))}
        <text x="456" y="140" fontSize="21" fontWeight="700" fill={INK}>설탕 {n}숟가락</text><text x="456" y="170" fontSize="18" fill={INK}>물의 양은 같아요</text>
      </Stage>
      <div className="controls">
        <Slider label="녹인 설탕의 양" min={0} max={10} value={n} onChange={setN} show={`${n}숟가락`} />
        <button type="button" className="main-button" disabled={seen.includes(n)} onClick={() => setSeen([...seen, n].sort((a, b) => a - b))}>기록하기</button>
      </div>
      <Say>방울토마토가 {spot(n)}.</Say>
      {seen.length > 0 && <Log title="기록표" head={['녹인 설탕', '방울토마토']} rows={seen.map((s) => [`${s}숟가락`, spot(s)])} />}
      {!all && <p>바닥에 있을 때, 가운데쯤 떠 있을 때, 물 위로 떠올랐을 때를 모두 찾아 기록해요.</p>}
      {all && (
        <>
          <Stage label="설탕물 가, 나, 다에 같은 방울토마토를 넣었어요. 가는 가운데, 나는 바닥, 다는 물 위에 있어요." h={230}>
            {[['가', 130], ['나', 216], ['다', 78]].map(([t, y], i) => { const x = 60 + i * 200; return <g key={t}>{beaker(x, 30, 120, 170, 124)}<g transform={`translate(${x + 60} ${+y - (y === 216 ? 34 : 0)})`}><circle r="17" fill="#E0483A" {...ink} /><path d="M-9-14l9 5 9-5M0-9v-9" fill="none" stroke="#3F7D3A" strokeWidth="4" strokeLinecap="round" /></g><text x={x + 60} y="224" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{t}</text></g>; })}
          </Stage>
          <Ask title="설탕물 가, 나, 다 가운데 가장 진한 것은 무엇인가요?" options={['가', '나', '다']} answer="다" hint="설탕을 많이 녹였을 때 방울토마토가 어디에 있었나요?" yes="맞아요. 방울토마토가 가장 높이 떠 있는 ‘다’가 가장 진해요. 맛을 보지 않고도 알 수 있어요." onRight={() => setRight(true)} />
        </>
      )}
    </>
  );
}

// ── 생활 속 용액 ──
const bottle = (body: string, cap: string, mark: ReactNode) => art(<><path d="M32 4h16v10H32z" fill={cap} {...thin} /><path d="M28 14h24q10 8 10 18v36q0 6-6 6H24q-6 0-6-6V32q0-10 10-18z" fill={body} {...thin} /><path d="M20 38h40v24H20z" fill="#fff" {...thin} />{mark}</>);
const LIFE = [
  { id: 'saline', from: '생리 식염수', to: '콘택트렌즈나 상처를 씻어요', why: '깨끗한 물에 소금을 알맞게 녹인 용액이에요.', art: bottle('#D8EEFA', '#1668A8', <path d="M40 42v16M32 50h16" stroke="#1668A8" strokeWidth="5" />) },
  { id: 'glass', from: '유리 세정제', to: '창문의 얼룩을 닦아요', why: '때를 잘 닦는 물질을 물에 녹인 용액이에요.', art: bottle('#9BD4F5', '#5A6478', <path d="M30 44h20v12H30zM40 44v12M30 50h20" fill="none" stroke={INK} strokeWidth="2" />) },
  { id: 'sport', from: '스포츠 음료', to: '땀을 흘린 뒤 물과 소금기를 채워요', why: '물에 설탕과 소금 같은 여러 가지를 녹인 용액이에요.', art: bottle('#F7E08A', '#E0483A', <path d="M44 41l-10 10h6l-4 9 10-11h-6z" fill="#F2A65A" {...thin} strokeWidth="1.5" />) },
  { id: 'syrup', from: '설탕 시럽', to: '차가운 음료를 달게 해요', why: '설탕을 물에 진하게 녹인 용액이라 차가운 음료에도 잘 섞여요.', art: bottle('#E2B36B', '#7A4B2A', <path d="M32 46h16l-2 12H34z" fill="#fff" stroke={INK} strokeWidth="2" />) },
];
export const Life = ({ onDone }: LabProps) => <Matcher left="용액" right="쓰는 일" pairs={LIFE} onDone={onDone} />;
