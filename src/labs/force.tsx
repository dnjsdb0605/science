import { useState } from 'react';
import { INK, Log, Pick, Say, Sequencer, Slider, Stage, ink, useDone } from './kit.tsx';
import type { LabProps } from './kit.tsx';

/** 수레가 움직이기 시작하는 힘 (눈금) */
export const pushNeed = (boxes: number) => 2 + 2 * boxes;

export function Push({ onDone }: LabProps) {
  const [way, setWay] = useState<'밀기' | '당기기'>('밀기');
  const [boxes, setBoxes] = useState(0);
  const [power, setPower] = useState(0);
  const [log, setLog] = useState<Record<number, number>>({});
  const moved = power >= pushNeed(boxes);
  useDone(Object.keys(log).length === 3, onDone);
  const change = (v: number) => {
    setPower(v);
    if (v >= pushNeed(boxes)) setLog((l) => (l[boxes] ? l : { ...l, [boxes]: pushNeed(boxes) }));
  };
  const x = moved ? 150 : 0;
  return (
    <>
      <Stage label={`상자 ${boxes}개를 실은 수레를 ${way === '밀기' ? '밀고' : '당기고'} 있어요. ${moved ? '수레가 움직였어요.' : '수레가 아직 그대로예요.'}`} h={280}>
        <path d="M0 236h640" {...ink} />
        <g className="slide" style={{ transform: `translateX(${x}px)` }}>
          {Array.from({ length: boxes }, (_, i) => <g key={i}><rect x={222 + i * 62} y={112} width="54" height="54" rx="3" fill="#D9A25F" {...ink} /><path d={`M${222 + i * 62} 130h54`} stroke={INK} strokeWidth="2" /></g>)}
          <path d="M196 168h168" {...ink} strokeWidth="12" stroke="#4FA3E0" />
          <path d={way === '밀기' ? 'M200 164V92h-22' : 'M360 164h56'} {...ink} fill="none" strokeWidth="6" />
          <circle cx="232" cy="206" r="26" fill="#fff" {...ink} /><circle cx="328" cy="206" r="26" fill="#fff" {...ink} /><circle cx="232" cy="206" r="5" fill={INK} /><circle cx="328" cy="206" r="5" fill={INK} />
          {power > 0 && (
            <g className="arrow">
              {way === '밀기'
                ? <><path d={`M${160 - power * 9} 92H156`} stroke="#C8401C" strokeWidth="10" /><path d="M154 74l24 18-24 18z" fill="#C8401C" /></>
                : <><path d={`M424 164h${power * 9 + 6}`} stroke="#C8401C" strokeWidth="10" /><path d={`M${428 + power * 9} 146l24 18-24 18z`} fill="#C8401C" /></>}
            </g>
          )}
        </g>
      </Stage>
      <div className="controls">
        <Pick label="방법" options={['밀기', '당기기'] as const} value={way} onChange={(v) => { setWay(v); setPower(0); }} />
        <Pick label="실은 상자" options={[0, 1, 2]} value={boxes} name={(n) => (n ? `${n}개` : '빈 수레')} onChange={(n) => { setBoxes(n); setPower(0); }} />
        <Slider label={way === '밀기' ? '미는 힘' : '당기는 힘'} min={0} max={8} value={power} show={`${power}칸`} onChange={change} />
      </div>
      <Say>{moved ? `움직였어요! ${way === '밀기' ? '민' : '당긴'} 쪽으로 움직여요.` : power ? '아직 그대로예요. 힘을 조금 더 줘 봐요.' : '힘 막대를 오른쪽으로 조금씩 옮겨요.'}</Say>
      <Log title="움직이기 시작한 힘" head={['실은 상자', '힘']} rows={[0, 1, 2].map((n) => [n ? `${n}개` : '빈 수레', log[n] ? `${log[n]}칸` : ''])} />
    </>
  );
}

/** 0이면 수평, 0보다 크면 오른쪽으로 기울어요 */
export const seesawLean = (lw: number, lp: number, rw: number, rp: number) => rw * rp - lw * lp;

export function Seesaw({ onDone }: LabProps) {
  const [lw, setLw] = useState(2);
  const [lp, setLp] = useState(3);
  const [rw, setRw] = useState(1);
  const [rp, setRp] = useState(3);
  const [same, setSame] = useState<string>();
  const [diff, setDiff] = useState<string>();
  const lean = seesawLean(lw, lp, rw, rp);
  const words = `왼쪽 ${lw}개 ${lp}번, 오른쪽 ${rw}개 ${rp}번`;
  useDone(lean === 0 && lw === rw && !same, () => setSame(words));
  useDone(lean === 0 && lw !== rw && !diff, () => setDiff(words));
  useDone(!!same && !!diff, onDone);
  const angle = Math.sign(lean) * Math.min(15, 4 + Math.abs(lean) * 1.6);
  const state = lean === 0 ? '수평이에요' : lean > 0 ? '오른쪽으로 기울었어요' : '왼쪽으로 기울었어요';
  const blocks = (n: number, x: number, c: string) => Array.from({ length: n }, (_, i) => <rect key={i} x={x - 20} y={162 - i * 32} width="40" height="32" rx="3" fill={c} {...ink} />);
  return (
    <>
      <Stage label={`시소예요. ${words}. ${state}.`} h={300}>
        <path d="M0 276h640" {...ink} />
        <path d="M320 220l-34 56h68z" fill="#4FA3E0" {...ink} />
        <g className="turn" style={{ transform: `rotate(${angle}deg)`, transformOrigin: '320px 220px' }}>
          {blocks(lw, 320 - lp * 58, '#F0B23C')}{blocks(rw, 320 + rp * 58, '#6DBB5E')}
          <rect x="58" y="194" width="524" height="26" rx="6" fill="#fff" {...ink} />
          {[1, 2, 3, 4].flatMap((p) => [-p, p]).map((p) => <text key={p} x={320 + p * 58} y="213" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{Math.abs(p)}</text>)}
        </g>
      </Stage>
      <div className="controls two">
        <fieldset><legend>왼쪽 (노란색)</legend>
          <Pick label="나무토막" options={[1, 2, 3]} value={lw} name={(n) => `${n}개`} onChange={setLw} />
          <Pick label="자리" options={[1, 2, 3, 4]} value={lp} name={(n) => `${n}번`} onChange={setLp} />
        </fieldset>
        <fieldset><legend>오른쪽 (초록색)</legend>
          <Pick label="나무토막" options={[1, 2, 3]} value={rw} name={(n) => `${n}개`} onChange={setRw} />
          <Pick label="자리" options={[1, 2, 3, 4]} value={rp} name={(n) => `${n}번`} onChange={setRp} />
        </fieldset>
      </div>
      <Say>{state}{lean ? '. 자리나 나무토막 수를 하나씩 바꿔 봐요.' : '!'}</Say>
      <Log title="수평이 된 때" head={['무게', '나무토막 수와 자리']} rows={[['같을 때', same ?? ''], ['다를 때', diff ?? '']]} />
    </>
  );
}

const THINGS = [
  { id: 'ball', name: '작은 쇠공', g: 240, top: 43, art: <circle cx="40" cy="58" r="15" fill="#8894A8" {...ink} /> },
  { id: 'case', name: '필통', g: 160, top: 42, art: <><rect x="8" y="42" width="64" height="30" rx="10" fill="#4FA3E0" {...ink} /><path d="M16 52h48" stroke={INK} strokeWidth="2" /></> },
  { id: 'fruit', name: '귤', g: 90, top: 31, art: <><circle cx="40" cy="52" r="21" fill="#FF9F2E" {...ink} /><path d="M40 32q6-9 14-7-3 9-14 7z" fill="#57B65A" {...ink} strokeWidth="2" /></> },
  { id: 'sponge', name: '큰 스펀지', g: 20, top: 26, art: <><rect x="2" y="26" width="76" height="46" rx="6" fill="#FFE27A" {...ink} />{[[16, 40], [34, 56], [52, 38], [64, 60], [24, 62]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#D9B53C" />)}</> },
];
const art = (id: string) => <svg className="mini" viewBox="0 0 80 76" aria-hidden="true">{THINGS.find((x) => x.id === id)!.art}</svg>;

export function Scale({ onDone }: LabProps) {
  const [kind, setKind] = useState<'전자저울' | '용수철저울'>('전자저울');
  const [on, setOn] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const t = THINGS.find((x) => x.id === on);
  const all = seen.length === THINGS.length;
  return (
    <>
      <Stage label={t ? `${kind}로 ${t.name}의 무게를 쟀어요. ${t.g} g이에요.` : `${kind}이에요. 아직 아무것도 올리지 않았어요.`} h={290}>
        {kind === '전자저울' ? (
          <>
            <path d="M0 264h640" {...ink} />
            <rect x="190" y="186" width="260" height="78" rx="10" fill="#E3E9F2" {...ink} /><rect x="206" y="170" width="228" height="16" rx="5" fill="#B9C4D4" {...ink} />
            <rect x="250" y="204" width="140" height="44" rx="4" fill="#CFE6C8" {...ink} /><text x="376" y="236" textAnchor="end" fontSize="30" fontWeight="700" fill={INK}>{t?.g ?? 0} g</text>
            {t && <g transform="translate(262 40) scale(1.45 1.75)">{t.art}</g>}
          </>
        ) : (
          <>
            <path d="M200 14h240" {...ink} strokeWidth="8" /><path d="M320 14v14" {...ink} />
            <rect x="282" y="28" width="76" height="150" rx="10" fill="#fff" {...ink} />
            {[0, 50, 100, 150, 200, 250].map((g) => <g key={g}><path d={`M296 ${44 + g * 0.48}h16`} stroke={INK} strokeWidth="2" /><text x="350" y={49 + g * 0.48} textAnchor="end" fontSize="14" fontWeight="700" fill={INK}>{g}</text></g>)}
            {[10, 20, 30, 40, 60, 70, 80, 90, 110, 120, 130, 140, 160, 170, 180, 190, 210, 220, 230, 240].map((g) => <path key={g} d={`M296 ${44 + g * 0.48}h8`} stroke={INK} strokeWidth="1" />)}
            <text x="372" y="52" fontSize="14" fontWeight="700" fill={INK}>g</text>
            <g className="slide" style={{ transform: `translateY(${(t?.g ?? 0) * 0.48}px)` }}><path d="M286 44h28" stroke="#C8401C" strokeWidth="5" /></g>
            <path d="M320 178v14q12 4 0 12" {...ink} fill="none" />
            {t && <><path d={`M320 200v${t.top * 1.08 - 8}`} stroke={INK} strokeWidth="2" /><g transform="translate(277 190) scale(1.08)">{t.art}</g></>}
          </>
        )}
      </Stage>
      <div className="controls">
        <Pick label="저울" options={['전자저울', '용수철저울'] as const} value={kind} onChange={setKind} />
        <Pick label="잴 물체" options={THINGS.map((x) => x.id)} value={on} name={(i) => THINGS.find((x) => x.id === i)!.name} onChange={(i) => { setOn(i); if (!seen.includes(i)) setSeen([...seen, i]); }} />
      </div>
      <Log title="잰 무게" head={['물체', '무게']} rows={['sponge', 'fruit', 'case', 'ball'].map((i) => { const x = THINGS.find((y) => y.id === i)!; return [x.name, seen.includes(i) ? `${x.g} g` : '']; })} />
      {all
        ? <Sequencer ask="가장 무거운 것부터 차례대로 눌러요." steps={THINGS.map((x) => ({ name: x.name, art: art(x.id), hint: '표에서 더 큰 숫자를 찾아봐요.' }))} onDone={onDone} />
        : <Say>네 물체를 모두 재면 무거운 차례를 맞힐 수 있어요. 크기만 보고 먼저 예상해 봐요.</Say>}
    </>
  );
}

const WAYS = { '그냥 들기': 8, '빗면으로 밀기': 4, '지레 쓰기': 3 } as const;
type Way = keyof typeof WAYS;

export function Tools({ onDone }: LabProps) {
  const [way, setWay] = useState<Way>('그냥 들기');
  const [up, setUp] = useState(false);
  const [log, setLog] = useState<Way[]>([]);
  useDone(log.length === 3, onDone);
  const n = WAYS[way];
  const box = <><rect x="-34" y="-68" width="68" height="68" rx="4" fill="#D9A25F" {...ink} /><path d="M-34-44h68M0-68v68" stroke={INK} strokeWidth="2" /></>;
  const arrow = (x: number, y: number, r: number) => up && <g className="arrow" transform={`translate(${x} ${y}) rotate(${r})`}><path d={`M${-n * 9 - 6} 0H0`} stroke="#C8401C" strokeWidth="10" /><path d="M-2-18l24 18-24 18z" fill="#C8401C" /></g>;
  return (
    <>
      <Stage label={`${way}. ${up ? `상자를 올렸어요. 힘이 ${n}칸 들었어요.` : '상자가 바닥에 있어요.'}`} h={310}>
        <path d="M0 276h640" {...ink} />
        {way === '그냥 들기' && (
          <><rect x="400" y="156" width="190" height="120" fill="#E3E9F2" {...ink} /><g className="slide slow" style={{ transform: up ? 'translate(330px,156px)' : 'translate(330px,276px)' }}>{box}</g>{arrow(270, 150, -90)}</>
        )}
        {way === '빗면으로 밀기' && (
          <><rect x="450" y="156" width="150" height="120" fill="#E3E9F2" {...ink} /><path d="M110 276 450 156v120z" fill="#C9D3E6" {...ink} /><g className="slide slow" style={{ transform: up ? 'translate(400px,173px) rotate(-19.4deg)' : 'translate(190px,247px) rotate(-19.4deg)' }}>{box}</g>{arrow(320, 160, -19.4)}</>
        )}
        {way === '지레 쓰기' && (
          <>
            <path d="M230 214l-36 62h72z" fill="#4FA3E0" {...ink} />
            <g className="turn slow" style={{ transform: `rotate(${up ? 9 : -17}deg)`, transformOrigin: '230px 210px' }}><path d="M110 208h440" {...ink} strokeWidth="12" stroke="#8A5A3B" /><g transform="translate(150 202)">{box}</g></g>
            {arrow(520, 214, 90)}
          </>
        )}
      </Stage>
      <div className="controls">
        <Pick label="방법" options={Object.keys(WAYS) as Way[]} value={way} onChange={(w) => { setWay(w); setUp(false); }} />
        <button type="button" className="main-button" onClick={() => { setUp(!up); if (!up && !log.includes(way)) setLog([...log, way]); }}>{up ? '내려놓기' : '들어 올리기'}</button>
      </div>
      <Say>{up ? `같은 상자예요. 이번에는 힘이 ${n}칸 들었어요.` : '방법을 고르고 상자를 올려요. 상자는 늘 똑같아요.'}</Say>
      <div className="bars" aria-label="드는 힘 견주기">
        {(Object.keys(WAYS) as Way[]).map((w) => <p key={w}><span>{w}</span>{log.includes(w) ? <><i style={{ width: `${WAYS[w] * 9}%` }} /><b>{WAYS[w]}칸</b></> : <small>아직 해 보지 않았어요</small>}</p>)}
      </div>
    </>
  );
}
