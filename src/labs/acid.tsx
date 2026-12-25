import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { INK, Log, Matcher, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';
import { josa } from '../utils/josa.ts';

type Kind = 'acid' | 'base';
export const LIQUIDS: { id: string; name: string; kind: Kind; cabbage: [string, string] }[] = [
  { id: 'vinegar', name: '식초', kind: 'acid', cabbage: ['붉은색', '#D93A5E'] },
  { id: 'lemon', name: '레몬즙', kind: 'acid', cabbage: ['붉은색', '#D5335A'] },
  { id: 'hcl', name: '묽은 염산', kind: 'acid', cabbage: ['붉은색', '#CF1F45'] },
  { id: 'glass', name: '유리 세정제', kind: 'base', cabbage: ['푸른색', '#2F74B5'] },
  { id: 'lime', name: '석회수', kind: 'base', cabbage: ['초록색', '#4FA35A'] },
  { id: 'naoh', name: '묽은 수산화 나트륨 용액', kind: 'base', cabbage: ['노란색', '#E3C12F'] },
];
export const TESTS = ['푸른색 리트머스 종이', '붉은색 리트머스 종이', '페놀프탈레인 용액', '붉은 양배추 용액'] as const;
type Test = (typeof TESTS)[number];
const LB = ['푸른색', '#7D9BD9'] as const;
const LR = ['붉은색', '#E58A93'] as const;

/** 지시약을 썼을 때의 색 이름과 색 */
export function testColor(liquid: string, test: Test): { name: string; color: string; changed: boolean } {
  const l = LIQUIDS.find((x) => x.id === liquid)!;
  const acid = l.kind === 'acid';
  if (test === '푸른색 리트머스 종이') return { name: acid ? LR[0] : LB[0], color: acid ? LR[1] : LB[1], changed: acid };
  if (test === '붉은색 리트머스 종이') return { name: acid ? LR[0] : LB[0], color: acid ? LR[1] : LB[1], changed: !acid };
  if (test === '페놀프탈레인 용액') return acid ? { name: '색이 없어요', color: '#EAF4FA', changed: false } : { name: '붉은색', color: '#E0408F', changed: true };
  return { name: l.cabbage[0], color: l.cabbage[1], changed: true };
}

const cup = (color: string, x: number, inside?: ReactNode) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-62 96h124l-8 146q-1 14-54 14t-54-14z" fill={color} className="tint" /><g>{inside}</g>
    <path d="M-68 50v0l12 192q1 14 56 14t56-14L68 50" fill="none" {...ink} /><path d="M-74 50H74" {...ink} fill="none" />
  </g>
);

export function Indicator({ onDone }: LabProps) {
  const [liquid, setLiquid] = useState<string>();
  const [test, setTest] = useState<Test>();
  const [log, setLog] = useState<Record<string, string>>({});
  const [sorting, setSorting] = useState(false);
  const l = LIQUIDS.find((x) => x.id === liquid);
  const r = liquid && test ? testColor(liquid, test) : undefined;
  const paper = test?.includes('리트머스');
  const run = (a: string | undefined, t: Test | undefined) => {
    setLiquid(a);
    setTest(t);
    if (a && t) {
      const c = testColor(a, t);
      setLog((x) => ({ ...x, [`${a}|${t}`]: c.changed ? (t.includes('양배추') ? c.name : `${c.name}으로 변해요`) : '변화 없음' }));
    }
  };
  const tested = LIQUIDS.filter((x) => TESTS.some((t) => log[`${x.id}|${t}`])).length;
  const items: Item[] = LIQUIDS.map((x) => ({ id: x.id, name: x.name, bin: x.kind, why: x.kind === 'acid' ? '푸른색 리트머스 종이를 붉은색으로 바꿔요.' : '붉은색 리트머스 종이를 푸른색으로 바꿔요.' }));
  const short: Record<Test, string> = { '푸른색 리트머스 종이': '푸른 리트머스', '붉은색 리트머스 종이': '붉은 리트머스', '페놀프탈레인 용액': '페놀프탈레인', '붉은 양배추 용액': '붉은 양배추' };
  return (
    <>
      <Stage label={l ? `${l.name}${r ? `에 ${josa(test!, '을', '를')} 썼어요. 결과: ${r.name}${r.changed ? '' : ', 변화 없음'}` : ''}` : '빈 컵'} h={290}>
        <path d="M0 262h640" {...ink} />
        {cup(l ? (r && !paper ? r.color : '#EAF4FA') : 'none', 210)}
        <text x="210" y="284" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{l?.name ?? '용액을 골라요'}</text>
        {r && paper && (
          <g transform="translate(430 40)">
            <rect x="0" y="0" width="46" height="190" fill={test === '푸른색 리트머스 종이' ? LB[1] : LR[1]} {...ink} /><rect x="1.5" y="104" width="43" height="84" fill={r.color} className="tint" />
            <path d="M52 104h18v84H52" fill="none" {...ink} strokeWidth="2" /><text x="80" y="152" fontSize="18" fontWeight="700" fill={INK}>용액이 묻은 곳</text>
          </g>
        )}
        {r && <text x={paper ? 430 : 310} y={paper ? 257 : 160} fontSize="24" fontWeight="700" fill={INK}>{paper && !r.changed ? '변화 없음' : r.name}</text>}
      </Stage>
      <div className="controls">
        <Pick label="용액" options={LIQUIDS.map((x) => x.id)} value={liquid} name={(i) => LIQUIDS.find((x) => x.id === i)!.name} onChange={(i) => run(i, test)} />
        <Pick label="지시약" options={TESTS} value={test} onChange={(t) => run(liquid, t)} />
      </div>
      <Log title="관찰한 결과" head={['용액', ...TESTS.map((t) => short[t])]} rows={LIQUIDS.map((x) => [x.name, ...TESTS.map((t) => log[`${x.id}|${t}`] ?? '')])} />
      {!sorting && <div className="act"><button type="button" className="main-button" disabled={tested < LIQUIDS.length} onClick={() => setSorting(true)}>결과를 보고 나누기</button></div>}
      {!sorting && <Say>{tested < LIQUIDS.length ? `여섯 용액을 한 번씩은 살펴봐요. 지금 ${tested}개 했어요.` : '이제 표를 보고 용액을 나눌 수 있어요.'}</Say>}
      {sorting && (
        <>
          <p className="hint">푸른색 리트머스 종이를 붉은색으로 바꾸면 산성, 붉은색 리트머스 종이를 푸른색으로 바꾸거나 페놀프탈레인 용액을 붉은색으로 바꾸면 염기성이에요.</p>
          <Sorter items={items} onDone={onDone} check="확인하기" bins={[{ id: 'acid', name: '산성 용액' }, { id: 'base', name: '염기성 용액' }]} />
        </>
      )}
    </>
  );
}

const STUFF = ['달걀 껍데기', '대리석 조각', '삶은 달걀흰자', '두부'] as const;
const BATH = ['묽은 염산', '묽은 수산화 나트륨 용액'] as const;
/** 산성은 껍데기와 대리석을, 염기성은 달걀흰자와 두부를 녹여요 */
export const reacts = (bath: (typeof BATH)[number], stuff: (typeof STUFF)[number]) => (bath === '묽은 염산') === (stuff === '달걀 껍데기' || stuff === '대리석 조각');

export function React_({ onDone }: LabProps) {
  const [bath, setBath] = useState<(typeof BATH)[number]>('묽은 염산');
  const [stuff, setStuff] = useState<(typeof STUFF)[number]>('달걀 껍데기');
  const [time, setTime] = useState(0);
  const [log, setLog] = useState<Record<string, string>>({});
  useDone(Object.keys(log).length === 8, onDone);
  const yes = reacts(bath, stuff);
  const acid = bath === '묽은 염산';
  const result = !yes ? '변화 없음' : acid ? '기포가 생기며 녹아요' : '흐물흐물해지고 뿌예져요';
  const k = yes ? 1 - time * 0.27 : 1;
  const set = (b: typeof bath, s: typeof stuff) => { setBath(b); setStuff(s); setTime(0); };
  // 한 번 누르면 시간이 세 칸 흘러요
  useEffect(() => {
    if (time === 3) setLog((x) => ({ ...x, [`${bath}|${stuff}`]: result }));
    if (time === 0 || time === 3) return;
    const id = setTimeout(() => setTime(time + 1), 700);
    return () => clearTimeout(id);
  }, [time, bath, stuff, result]);
  const shape = {
    '달걀 껍데기': <path d="M-30 0q4-28 30-28t30 28l-10-6-8 8-10-9-10 9-10-8z" fill="#F1D9BE" {...ink} strokeWidth="2" />,
    '대리석 조각': <path d="M-28 0l6-26 26-8 24 14 2 20z" fill="#EEF1F5" {...ink} strokeWidth="2" />,
    '삶은 달걀흰자': <path d="M-32 0q0-26 32-26t32 26q-16 6-32 6t-32-6z" fill="#fff" {...ink} strokeWidth="2" />,
    '두부': <path d="M-28 0v-28h56V0z" fill="#FBF3DC" {...ink} strokeWidth="2" />,
  }[stuff];
  return (
    <>
      <Stage label={`${bath}에 ${josa(stuff, '을', '를')} 넣었어요. ${time ? result : '아직 시간이 지나지 않았어요'}.`} h={280}>
        <path d="M0 262h640" {...ink} />
        {cup(yes && !acid ? ['#EAF4FA', '#E6ECEB', '#DDE2DD', '#D3D9D2'][time] : '#EAF4FA', 320, (
          <>
            <g className="slide slow" style={{ transform: `translate(0,238px) scale(${k * 1.2})` }}>{shape}</g>
            {yes && acid && time > 0 && Array.from({ length: 6 + time * 4 }, (_, i) => <circle key={i} className="bubble" style={{ animationDelay: `${(i * 0.37) % 2}s` }} cx={((i * 29) % 80) - 40} cy="222" r={3 + (i % 3) * 1.5} fill="#fff" stroke={INK} strokeWidth="1.5" />)}
          </>
        ))}
        <g transform="translate(470 60)">{[0, 1, 2].map((i) => <circle key={i} cx={i * 34} cy="0" r="12" fill={i < time ? '#FFD23F' : '#fff'} {...ink} />)}<text x="-12" y="42" fontSize="18" fontWeight="700" fill={INK}>지난 시간</text></g>
      </Stage>
      <div className="controls">
        <Pick label="용액" options={BATH} value={bath} onChange={(b) => set(b, stuff)} />
        <Pick label="넣을 물질" options={STUFF} value={stuff} onChange={(s) => set(bath, s)} />
        <button type="button" className="main-button" disabled={time > 0} onClick={() => setTime(1)}>시간 보내기</button>
      </div>
      <Say>{time === 0 ? '무엇이 달라질지 예상한 다음, 시간을 보내요.' : !yes ? `${time < 3 ? '아직 ' : ''}변화가 없어요.` : acid ? (time < 3 ? '기포가 생겨요.' : '기포가 생기면서 녹아 작아졌어요.') : time < 3 ? '가장자리가 흐물흐물해져요.' : '흐물흐물해지고 용액이 뿌옇게 됐어요.'}</Say>
      <Log title="관찰한 결과" head={['넣은 물질', ...BATH]} rows={STUFF.map((s) => [s, ...BATH.map((b) => log[`${b}|${s}`] ?? '')])} />
    </>
  );
}

/** 붉은 양배추 지시약의 색: 왼쪽 끝이 산성, 오른쪽 끝이 염기성 */
export const MIX = [
  ['붉은색', '#CF1F45'], ['붉은색', '#D4335C'], ['붉은색', '#D94C74'], ['분홍색', '#DE6B97'], ['분홍색', '#CF6BAA'],
  ['보라색', '#8E5AA8'], ['푸른색', '#3F74B8'], ['초록색', '#55A35A'], ['노란색', '#E3C12F'],
] as const;
const STARTS = ['산성에서 시작', '염기성에서 시작'] as const;

export function Mix({ onDone }: LabProps) {
  const [from, setFrom] = useState<(typeof STARTS)[number]>('산성에서 시작');
  const [n, setN] = useState(0);
  const [ends, setEnds] = useState<string[]>([]);
  useDone(ends.length === 2, onDone);
  const last = MIX.length - 1;
  const acid = from === '산성에서 시작';
  const color = (i: number) => MIX[acid ? i : last - i];
  const [base, add] = acid ? ['묽은 염산', '묽은 수산화 나트륨 용액'] : ['묽은 수산화 나트륨 용액', '묽은 염산'];
  // 보라색(5)의 왼쪽은 산성, 오른쪽은 염기성에서 보이는 색이에요
  const at = acid ? n : last - n;
  const side = at < 5 ? '산성' : at > 5 ? '염기성' : '';
  const start = acid ? '산성' : '염기성';
  const drop = () => {
    setN(n + 1);
    if (n + 1 === last && !ends.includes(from)) setEnds([...ends, from]);
  };
  return (
    <>
      <Stage label={`${base}에 ${add}을 ${n}번 넣었어요. 색은 ${color(n)[0]}이에요.`} h={290}>
        <path d="M0 262h640" {...ink} />
        {cup(color(n)[1], 180)}
        <path d="M172 4h16v28l-8 14-8-14z" fill="#fff" {...ink} strokeWidth="2" />
        {n > 0 && <circle key={`${from}${n}`} className="falling" cx="180" cy="56" r="6" fill="#BFE4F5" stroke={INK} strokeWidth="1.5" />}
        <text x="300" y="92" fontSize="30" fontWeight="700" fill={INK}>{color(n)[0]}</text>
        <text x="300" y="122" fontSize="18" fill={INK}>{add}</text><text x="300" y="146" fontSize="18" fill={INK}>{n}번 넣음</text>
        {MIX.map((_, i) => <g key={i}><rect x={300 + i * 34} y="180" width="34" height="40" fill={i <= n ? color(i)[1] : '#fff'} {...ink} strokeWidth="2" /><text x={317 + i * 34} y="244" textAnchor="middle" fontSize="16" fontWeight={i === n ? 700 : 400} fill={INK}>{i}</text></g>)}
      </Stage>
      <div className="controls">
        <Pick label="처음 용액" options={STARTS} value={from} onChange={(f) => { setFrom(f); setN(0); }} />
        <button type="button" className="main-button" disabled={n === last} onClick={drop}>한 번 넣기</button>
        <button type="button" className="sub-button" disabled={!n} onClick={() => setN(0)}>처음부터</button>
      </div>
      <Say>{n === 0 ? `붉은 양배추 지시약을 넣은 ${base}이에요. ${add}을 조금씩 넣어요.` : `${color(n)[0]}이에요. ${side === start ? `${start}이 점점 약해지고 있어요.` : side ? `이제 ${side} 용액에서 보이는 색이에요.` : `처음의 ${start} 색이 거의 사라졌어요.`}`}</Say>
      <ul className="todo">{STARTS.map((s) => <li key={s} className={ends.includes(s) ? 'ok' : ''}>{s}해서 끝까지 넣기</li>)}</ul>
    </>
  );
}

const PAIRS = [
  { id: 'fish', from: '생선을 손질한 도마에서 비린내가 나요', to: '식초 (산성)', why: '비린내를 내는 물질은 염기성이라, 산성인 식초로 닦으면 약해져요.' },
  { id: 'sick', from: '위에서 산성 액체가 많이 나와 속이 쓰려요', to: '제산제 (염기성)', why: '염기성인 제산제가 산성을 약하게 해요. 약은 꼭 어른과 함께 먹어요.' },
  { id: 'hair', from: '세면대 구멍이 머리카락으로 막혔어요', to: '하수구 세정제 (염기성)', why: '염기성 용액이 달걀흰자를 녹인 것처럼 머리카락도 녹여요. 어른이 창문을 열고 써야 해요.' },
  { id: 'toilet', from: '변기에 누렇고 딱딱한 때가 끼었어요', to: '변기용 세제 (산성)', why: '딱딱한 때는 산성 용액에 잘 녹아요. 다른 세제와 절대 섞지 않아요.' },
];
export const Use = ({ onDone }: LabProps) => (
  <>
    <p className="warn"><b>꼭 지켜요.</b> 서로 다른 세제를 섞으면 몸에 해로운 기체가 생길 수 있어요. 세제와 약은 어른과 함께 써요.</p>
    <Matcher left="생활 속 문제" right="알맞은 용액" pairs={PAIRS} onDone={onDone} />
  </>
);
