import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const HOT = '#E8604C';
const COLD = '#6FB4E3';
const Fire = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M0 0q-20-8-15-28 3-13 15-30 12 17 15 30 5 20-15 28z" fill="#FF9F2E" stroke="#D9480F" strokeWidth="2.5" /><path d="M0-3q-9-5-7-15 2-7 7-13 5 6 7 13 2 10-7 15z" fill="#FFF0A8" /></g>;
const Sun = ({ x, y, r = 14 }: { x: number; y: number; r?: number }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#F2C230" {...thin} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 3}v-5`} {...thin} transform={`rotate(${a})`} />)}</g>;

// ── 알맞은 온도계 ──
const METERS = [
  { id: 'ear', from: '귀 체온계', to: '내 몸의 온도(체온)를 재요', why: '귓속에 살짝 넣고 단추를 눌러 재요.', art: art(<><path d="M26 22h28l6 46H30z" fill="#fff" {...thin} /><path d="M26 22 8 14l4-8 24 4 18 12z" fill="#4285F4" {...thin} /><rect x="34" y="34" width="16" height="10" fill="#CFE9F7" {...thin} /></>) },
  { id: 'alcohol', from: '알코올 온도계', to: '비커에 담긴 물의 온도를 재요', why: '액체샘을 물에 충분히 넣고, 액체 기둥이 멈추면 눈높이를 맞춰 읽어요.', art: art(<><rect x="35" y="4" width="10" height="56" rx="5" fill="#fff" {...thin} /><path d="M40 28v30" stroke={HOT} strokeWidth="4" /><circle cx="40" cy="64" r="8" fill={HOT} {...thin} /></>) },
  { id: 'infra', from: '적외선 온도계', to: '철봉 겉면의 온도를 재요', why: '물체에 직접 대지 않고 겉면의 온도를 잴 수 있어요. 사람의 눈에 비추지 않아요.', art: art(<><path d="M12 16h44v18H34l6 34H22l-4-34h-6z" fill="#FBBC05" {...thin} /><path d="M58 25h18" stroke={HOT} strokeWidth="3" strokeDasharray="4 4" /></>) },
  { id: 'room', from: '벽걸이 실내 온도계', to: '교실 공기의 온도(기온)를 재요', why: '햇볕이 바로 닿지 않는 곳에 걸어 두어요.', art: art(<><rect x="24" y="6" width="32" height="64" rx="5" fill="#E9DCC3" {...thin} /><path d="M40 16v36" stroke="#fff" strokeWidth="8" /><path d="M40 32v22" stroke={HOT} strokeWidth="4" /><circle cx="40" cy="58" r="6" fill={HOT} {...thin} /></>) },
];
export const Thermopick = ({ onDone }: LabProps) => <Matcher pairs={METERS} left="온도계" right="잴 것" onDone={onDone} />;

// ── 온도계 읽기 ──
const READ = [{ t: 26, options: ['20 ℃', '26 ℃', '30 ℃'] }, { t: 43, options: ['34 ℃', '40 ℃', '43 ℃'] }, { t: 8, options: ['8 ℃', '10 ℃', '18 ℃'] }];
export function Readtemp({ onDone }: LabProps) {
  const [eye, setEye] = useState<string>();
  const [n, setN] = useState(0);
  const [say, setSay] = useState('먼저 눈의 높이를 골라요.');
  useDone(n === 3, onDone);
  const r = READ[Math.min(n, 2)];
  const y = (t: number) => 264 - t * 4;
  const good = eye === '액체 기둥 끝과 같게';
  const ey = y(r.t) + (good ? 0 : eye?.includes('위') ? -62 : 62);
  return (
    <>
      <Stage label={`알코올 온도계의 빨간 액체 기둥 끝이 ${Math.floor(r.t / 10) * 10}과 ${Math.floor(r.t / 10) * 10 + 10} 사이에 있어요. 작은 눈금 하나는 1도예요. 작은 눈금으로 ${r.t % 10}칸 위예요.`} h={310}>
        <rect x="250" y="14" width="150" height="284" rx="10" fill="#fff" {...ink} /><path d={`M300 268V${y(r.t)}`} stroke={HOT} strokeWidth="9" /><path d="M291 268V30q0-6 9-6t9 6v238" fill="none" {...thin} /><circle cx="300" cy="276" r="15" fill={HOT} {...ink} />
        {Array.from({ length: 56 }, (_, t) => <path key={t} d={`M311 ${y(t)}h${t % 10 === 0 ? 26 : t % 5 === 0 ? 18 : 11}`} stroke={INK} strokeWidth={t % 10 === 0 ? 2.5 : 1.2} />)}
        {[0, 10, 20, 30, 40, 50].map((t) => <text key={t} x="344" y={y(t) + 6} fontSize="18" fontWeight="700" fill={INK}>{t}</text>)}
        {eye && <><path d={`M130 ${ey}L292 ${y(r.t)}`} stroke={good ? '#2B6B30' : '#C8322B'} strokeWidth="3" strokeDasharray="7 6" /><path d={`M80 ${ey}q26-26 52 0-26 26-52 0z`} fill="#fff" {...ink} /><circle cx="110" cy={ey} r="8" fill={INK} /></>}
        <text x="430" y="60" fontSize="20" fontWeight="700" fill={INK}>{n < 3 ? `${n + 1}번째 온도` : '모두 읽었어요'}</text>
      </Stage>
      {n < 3 && <div className="controls">
        <Pick label="눈의 높이" options={['액체 기둥보다 위에서', '액체 기둥 끝과 같게', '액체 기둥보다 아래에서']} value={eye} onChange={(v) => { setEye(v); setSay(v.includes('같게') ? '눈높이가 알맞아요. 온도를 읽어 봐요.' : '비스듬히 보면 눈금이 다르게 보여요. 액체 기둥의 끝과 눈높이를 맞춰요.'); }} />
        {good && <Pick label="온도" options={r.options} value={undefined} onChange={(v) => { if (v === `${r.t} ℃`) { setN(n + 1); setSay(n === 2 ? '세 온도를 모두 바르게 읽었어요.' : `맞아요. ${v}는 “섭씨 ${r.t}도”라고 읽어요. 다음 온도예요.`); } else setSay('큰 눈금의 숫자를 먼저 읽고, 작은 눈금을 한 칸씩 세어 더해요.'); }} />}
      </div>}
      <Say>{say}</Say>
      {n > 0 && <Log title="기록표" head={['차례', '온도', '읽기']} rows={READ.slice(0, n).map((x, i) => [`${i + 1}`, `${x.t} ℃`, `섭씨 ${x.t}도`])} />}
    </>
  );
}

// ── 온도가 다른 두 물. 정한 처음 온도로 계산한 모형이에요 ──
export const pair = (m: number) => { const k = Math.exp(-m / 2.4); return [Math.round(28 + 32 * k), Math.round(28 - 16 * k)]; };
export function Touchtemp({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const mins = Array.from({ length: n + 1 }, (_, i) => i * 2);
  const [hot, cold] = pair(n * 2);
  const [gx, gy] = [(m: number) => 372 + m * 23, (t: number) => 262 - t * 3.5];
  return (
    <>
      <Stage label={`${n * 2}분: 음료수 캔 속 물은 ${hot}도, 비커 속 물은 ${cold}도예요.`} h={310}>
        <path d="M60 120h220v150H60z" fill={COLD} fillOpacity={0.9 - n * 0.08} /><path d="M50 84v190h240V84" fill="none" {...ink} strokeWidth="5" />
        <rect x="126" y="102" width="88" height="150" rx="8" fill={HOT} fillOpacity={1 - n * 0.12} {...ink} /><ellipse cx="170" cy="104" rx="44" ry="10" fill="#C5CEDA" {...ink} />
        <path d="M150 30v150" stroke="#fff" strokeWidth="11" strokeLinecap="round" /><path d="M150 30v150" {...thin} /><path d="M252 30v190" stroke="#fff" strokeWidth="11" strokeLinecap="round" /><path d="M252 30v190" {...thin} />
        <text x="138" y="24" textAnchor="middle" fontSize="20" fontWeight="700" fill="#A93214">{hot} ℃</text><text x="262" y="24" textAnchor="middle" fontSize="20" fontWeight="700" fill="#14588C">{cold} ℃</text>
        <text x="170" y="298" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>캔 속 물과 비커 속 물</text>
        <rect x="372" y="36" width="240" height="226" fill="#fff" stroke="#A8B3C4" strokeWidth="2" />
        {[0, 20, 40, 60].map((t) => <g key={t}><path d={`M372 ${gy(t)}h240`} stroke="#DDE3EC" strokeWidth="2" /><text x="364" y={gy(t) + 6} textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>{t}</text></g>)}
        {[0, 2, 4, 6, 8, 10].map((m) => <text key={m} x={gx(m)} y="284" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{m}</text>)}<text x="612" y="304" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>시간 (분)</text><text x="372" y="26" fontSize="16" fontWeight="700" fill={INK}>온도 (℃)</text>
        {[0, 1].map((k) => <g key={k}><path d={mins.map((m, i) => `${i ? 'L' : 'M'}${gx(m)} ${gy(pair(m)[k])}`).join('')} fill="none" stroke={k ? '#1668A8' : '#C8322B'} strokeWidth="4" strokeDasharray={k ? '9 5' : undefined} />{mins.map((m) => <circle key={m} cx={gx(m)} cy={gy(pair(m)[k])} r="5" fill={k ? '#1668A8' : '#C8322B'} />)}</g>)}
      </Stage>
      <div className="controls">{n < 5 && <button type="button" className="main-button" onClick={() => setN(n + 1)}>2분 뒤에 재기</button>}</div>
      <Say>{n === 0 ? '뜨거운 물이 든 캔을 차가운 물에 담갔어요. 두 물의 온도는 어떻게 될까요?' : n < 5 ? '빨간 선은 캔 속 물, 파란 점선은 비커 속 물이에요.' : '10분 동안 모두 쟀어요. 두 선이 거의 만났어요.'}</Say>
      <Log title="기록표" head={['시간', ...mins.map((m) => `${m}분`)]} rows={[['캔 속 물', ...mins.map((m) => `${pair(m)[0]}`)], ['비커 속 물', ...mins.map((m) => `${pair(m)[1]}`)]]} />
      {n === 5 && <Ask title="두 물의 온도는 어떻게 달라졌나요?" options={['둘 다 높아졌어요', '뜨거운 물은 낮아지고 차가운 물은 높아졌어요', '둘 다 그대로예요']} answer="뜨거운 물은 낮아지고 차가운 물은 높아졌어요" hint="기록표의 두 줄을 처음과 끝만 견줘 봐요." yes="맞아요. 시간이 지나면 접촉한 두 물체의 온도는 같아져요." onRight={() => setFirst(true)} />}
      {first && <Ask title="온도가 달라진 까닭은 무엇인가요?" options={['차가운 물에서 뜨거운 물로 차가움이 이동해서', '캔 속의 물이 비커로 새어 나와서', '온도가 높은 물에서 낮은 물로 열이 이동해서']} answer="온도가 높은 물에서 낮은 물로 열이 이동해서" hint="온도가 낮아진 쪽은 무엇을 잃었고, 높아진 쪽은 무엇을 얻었을까요?" yes="맞아요. 열은 온도가 높은 물체에서 낮은 물체로 이동해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 고체에서 열의 이동 ──
const PLATES = [{ name: '구리판', c: '#D98B52', speed: 3 }, { name: '철판', c: '#A8B0BD', speed: 2 }, { name: '유리판', c: '#CFE6F0', speed: 1 }];
export function Conduct({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const reach = (s: number) => Math.min(6, s * n * 1);
  return (
    <>
      <Stage label={n ? `색이 변한 칸: ${PLATES.map((p) => `${p.name} ${reach(p.speed)}칸`).join(', ')}` : '구리판, 철판, 유리판을 뜨거운 물에 함께 담그려고 해요.'} h={320}>
        {PLATES.map((p, i) => <g key={p.name} transform={`translate(${150 + i * 170} 0)`}>
          <rect x="-34" y="46" width="68" height="222" fill={p.c} {...ink} />
          {Array.from({ length: 6 }, (_, k) => { const on = k < reach(p.speed); const y = 196 - k * 28; return <g key={k}><rect x="-16" y={y} width="32" height="20" fill={on ? '#fff' : '#3F6FC4'} {...thin} />{on && <path d={`M-8 ${y + 10}l6 6 10-12`} fill="none" stroke="#C8322B" strokeWidth="3.5" />}</g>; })}
          <text y="34" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{p.name}</text>
        </g>)}
        <path d="M60 222h520v66H60z" fill={n ? '#F2A58F' : '#F7D9CF'} fillOpacity=".75" /><path d="M54 200v94h532v-94" fill="none" {...ink} strokeWidth="5" /><text x="320" y="282" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>뜨거운 물</text>
      </Stage>
      <div className="controls">{n < 3 && <button type="button" className="main-button" onClick={() => setN(n + 1)}>{n ? '조금 더 기다리기' : '함께 담그기'}</button>}</div>
      <Say>{n === 0 ? '판마다 뜨거워지면 색이 변하는 딱지를 붙였어요. 어느 판의 딱지가 가장 빨리 변할까요?' : '색이 변한 딱지에는 표시가 있어요. 아래에서 위로 차례차례 변해요.'}</Say>
      {n > 0 && <Log title="기록표: 색이 변한 딱지" head={['판', ...Array.from({ length: n }, (_, i) => `${i + 1}번째`)]} rows={PLATES.map((p) => [p.name, ...Array.from({ length: n }, (_, i) => `${Math.min(6, p.speed * (i + 1))}개`)])} />}
      {n === 3 && <Ask title="고체에서 열은 어떻게 이동하나요?" options={['고체를 따라 온도가 높은 곳에서 낮은 곳으로', '위쪽으로만 떠올라서', '고체에서는 이동하지 않아요']} answer="고체를 따라 온도가 높은 곳에서 낮은 곳으로" hint="딱지의 색이 뜨거운 물과 가까운 쪽부터 변했어요." yes="맞아요. 고체에서 열이 고체를 따라 이동하는 것을 전도라고 해요." onRight={() => setFirst(true)} />}
      {first && <Ask title="냄비 바닥은 금속, 손잡이는 플라스틱으로 만드는 까닭은 무엇일까요?" options={['금속이 더 가벼워서', '플라스틱이 열을 더 빨리 전달해서', '금속은 열을 빨리, 플라스틱은 느리게 전달해서']} answer="금속은 열을 빨리, 플라스틱은 느리게 전달해서" hint="물질에 따라 열이 이동하는 빠르기가 달랐어요." yes="맞아요. 바닥은 빨리 뜨거워지고 손잡이는 덜 뜨거워야 안전해요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 액체와 기체에서 열의 이동 ──
const FLOW = [
  { id: '물 (액체)', where: ['바닥만 데워졌어요', '데워진 물이 위로 올라가요', '물 전체가 따뜻해졌어요'], tell: ['바닥 쪽 물이 먼저 데워져요.', '데워진 물은 위로 올라가고, 위에 있던 차가운 물은 아래로 내려와요.', '물이 돌고 돌면서 전체가 따뜻해졌어요.'] },
  { id: '방 안 공기 (기체)', where: ['난로 둘레만 데워졌어요', '데워진 공기가 위로 올라가요', '방 전체가 따뜻해졌어요'], tell: ['난로 둘레의 공기가 먼저 데워져요.', '데워진 공기는 위로 올라가고, 위에 있던 차가운 공기는 아래로 내려와요.', '공기가 돌고 돌면서 방 전체가 따뜻해졌어요.'] },
];
export function Convect({ onDone }: LabProps) {
  const [id, setId] = useState(FLOW[0].id);
  const [step, setStep] = useState<Record<string, number>>({});
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const f = FLOW.find((x) => x.id === id)!;
  const n = step[id] ?? 0;
  const air = id === FLOW[1].id;
  const all = FLOW.every((x) => step[x.id] === 3);
  const [l, t, w, b] = air ? [80, 36, 480, 262] : [200, 44, 240, 214];
  const cx = l + w / 2;
  const arrow = (d: string, c: string, at: string) => <><path d={d} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" /><path d="M-11-11 2 0-11 11" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" transform={at} /></>;
  return (
    <>
      <Stage label={n ? f.tell[n - 1] : air ? '방 가운데 바닥에 난로가 있어요.' : '비커의 물 가운데 아래쪽을 데우려고 해요.'} h={310}>
        <rect x={l} y={t} width={w} height={b - t} fill={n === 3 ? '#F9CDBF' : '#D5ECF8'} />
        {n === 1 && <ellipse cx={cx} cy={b - (air ? 52 : 16)} rx={air ? 80 : 60} ry={air ? 44 : 16} fill="#F2A58F" />}
        {n === 2 && <><path d={`M${cx - 26} ${b}V${t + 60}H${l}V${t}h${w}v60H${cx + 26}V${b}z`} fill="#F2A58F" fillOpacity=".85" />
          {arrow(`M${cx} ${b - (air ? 84 : 20)}V${t + 34}`, '#C8322B', `translate(${cx} ${t + 32}) rotate(-90)`)}
          {arrow(`M${cx - 22} ${t + 26}H${l + 34}V${b - 30}`, '#1668A8', `translate(${l + 34} ${b - 28}) rotate(90)`)}{arrow(`M${cx + 22} ${t + 26}H${l + w - 34}V${b - 30}`, '#1668A8', `translate(${l + w - 34} ${b - 28}) rotate(90)`)}</>}
        {air ? <><path d={`M${l} ${t}h${w}v${b - t}H${l}z`} fill="none" {...ink} strokeWidth="5" /><rect x={cx - 32} y={b - 66} width="64" height="66" rx="6" fill="#8894A8" {...ink} />{n > 0 && <Fire x={cx} y={b - 10} k={0.75} />}<text x={cx} y="292" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>난로가 있는 방</text></>
          : <><path d={`M${l - 4} 24v194h${w + 8}V24`} fill="none" {...ink} strokeWidth="5" />{n > 0 && <Fire x={cx} y={286} k={0.95} />}<path d="M150 294h340" {...ink} /><text x="56" y="140" fontSize="19" fontWeight="700" fill={INK}>비커의 물</text></>}
      </Stage>
      <div className="controls">
        <Pick label="데울 것" options={FLOW.map((x) => x.id)} value={id} onChange={setId} />
        {n < 3 && <button type="button" className="main-button" onClick={() => setStep({ ...step, [id]: n + 1 })}>{n ? '더 지켜보기' : '데우기'}</button>}
      </div>
      <Say>{n ? f.tell[n - 1] : '아래쪽을 데우면 위쪽은 어떻게 될까요?'}</Say>
      {Object.keys(step).length > 0 && <Log title="기록표" head={['데운 것', '처음', '조금 뒤', '한참 뒤']} rows={FLOW.filter((x) => step[x.id]).map((x) => [x.id, ...x.where.map((s, i) => (step[x.id] > i ? s : ''))])} />}
      {all && <Ask title="물과 공기가 데워지는 모습의 공통점은 무엇인가요?" options={['데워진 것이 위로 올라가며 전체가 데워져요', '데워진 것이 아래로 내려가요', '데운 곳만 계속 따뜻해요']} answer="데워진 것이 위로 올라가며 전체가 데워져요" hint="빨간 화살표가 어느 쪽을 가리켰나요?" yes="맞아요. 액체나 기체가 직접 이동하면서 열을 전달하는 것을 대류라고 해요." onRight={() => setFirst(true)} />}
      {first && <Ask title="방을 고르게 시원하게 하려면 냉방기를 어디에 두면 좋을까요?" options={['낮은 곳', '높은 곳', '어디든 똑같아요']} answer="높은 곳" hint="차가운 공기는 어느 쪽으로 이동하나요?" yes="맞아요. 차가운 공기는 아래로 내려오니 냉방기는 높은 곳에, 난방기는 낮은 곳에 두면 좋아요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 전도, 대류, 복사 나누기 ──
const MOVES: Item[] = [
  { id: 'a', name: '뜨거운 국에 넣은 숟가락 손잡이가 뜨거워져요', bin: 'solid', why: '열이 숟가락(고체)을 따라 이동했어요.', art: art(<><path d="M6 38h52q-2 32-26 32T6 38z" fill="#fff" {...thin} /><path d="M30 44 70 8" stroke="#8894A8" strokeWidth="7" strokeLinecap="round" /></>) },
  { id: 'b', name: '프라이팬의 한쪽을 데우면 전체가 뜨거워져요', bin: 'solid', why: '열이 프라이팬(고체)을 따라 이동했어요.', art: art(<><path d="M4 32h48q0 16-10 16H14Q4 48 4 32z" fill="#5A6478" {...thin} /><path d="M52 34h24" {...ink} strokeWidth="6" /><Fire x={28} y={72} k={0.4} /></>) },
  { id: 'c', name: '주전자 바닥을 데우면 물 전체가 뜨거워져요', bin: 'flow', why: '데워진 물이 위로 올라가며 열을 전달했어요.', art: art(<><path d="M20 28h34q10 18 4 34H16q-6-16 4-34z" fill="#D9574A" {...thin} /><path d="M20 38 6 28M30 28q8-14 16 0" fill="none" {...ink} /></>) },
  { id: 'd', name: '난방기를 켜면 방 위쪽부터 따뜻해져요', bin: 'flow', why: '데워진 공기가 위로 올라가며 열을 전달했어요.', art: art(<><path d="M10 48h60v20H10zM22 48v20M34 48v20M46 48v20M58 48v20" fill="#fff" {...thin} />{[24, 40, 56].map((x) => <path key={x} d={`M${x} 40V14m-6 7 6-8 6 8`} fill="none" stroke="#C8322B" strokeWidth="4" strokeLinecap="round" />)}</>) },
  { id: 'e', name: '햇볕을 쬐면 얼굴이 따뜻해져요', bin: 'ray', why: '태양의 열이 다른 물질을 거치지 않고 바로 왔어요.', art: art(<><Sun x={18} y={18} r={10} /><circle cx="54" cy="46" r="20" fill="#F6CDA6" {...thin} /><path d="M48 50q6 6 14 0" fill="none" {...thin} /></>) },
  { id: 'f', name: '모닥불 앞에 있으면 앞쪽이 바로 따뜻해져요', bin: 'ray', why: '모닥불의 열이 바로 와서 불을 마주한 쪽이 따뜻해요.', art: art(<><Fire x={24} y={62} k={0.85} /><path d="M6 68h38" {...ink} strokeWidth="7" /><path d="M48 40h24m-8-7 9 7-9 7" fill="none" stroke="#C8322B" strokeWidth="4" strokeLinecap="round" /></>) },
];
export const Waysort = ({ onDone }: LabProps) => <Sorter items={MOVES} bins={[{ id: 'solid', name: '고체를 따라 (전도)' }, { id: 'flow', name: '액체나 기체가 움직이며 (대류)' }, { id: 'ray', name: '물질을 거치지 않고 바로 (복사)' }]} check="다 나눴어요" onDone={onDone} />;

// ── 온도를 오래 지키는 상자. 온도는 정한 값이에요 ──
const WRAP = [{ id: '감싸지 않기', keep: 0, c: '' }, { id: '신문지', keep: 5, c: '#E3E0D6' }, { id: '솜', keep: 9, c: '#FFFFFF' }, { id: '스타이로폼', keep: 11, c: '#DCEBF7' }];
export function Keepwarm({ onDone }: LabProps) {
  const [wrap, setWrap] = useState(WRAP[0].id);
  const [lid, setLid] = useState('열기');
  const [after, setAfter] = useState(false);
  const [rows, setRows] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const temp = (w: string, l: string) => 34 + WRAP.find((x) => x.id === w)!.keep + (l === '닫기' ? 8 : 0);
  const now = after ? temp(wrap, lid) : 70;
  const w = WRAP.find((x) => x.id === wrap)!;
  const change = (f: () => void) => { f(); setAfter(false); };
  const best = rows.length ? Math.max(...rows.map((r) => temp(...(r.split('|') as [string, string])))) : 0;
  return (
    <>
      <Stage label={`${wrap}, 뚜껑 ${lid}. ${after ? `30분 뒤 물의 온도는 ${now}도예요.` : '처음 물의 온도는 70도예요.'}`} h={310}>
        <path d="M60 290h520" {...ink} />
        {w.c && <path d="M168 96h224v194H168z" fill={w.c} {...ink} />}{wrap === '신문지' && Array.from({ length: 8 }, (_, i) => <path key={i} d={`M176 ${112 + i * 22}h30M354 ${112 + i * 22}h30`} stroke="#8B8778" strokeWidth="3" />)}{(wrap === '솜' || wrap === '스타이로폼') && Array.from({ length: 28 }, (_, i) => <circle key={i} cx={(i % 2 ? 372 : 188) + ((i * 5) % 9) - 4} cy={112 + Math.floor(i / 2) * 12.6} r={wrap === '솜' ? 10 : 5} fill="#fff" stroke="#A8B3C4" strokeWidth="1.5" />)}
        <path d="M214 130h132v154H214z" fill={HOT} fillOpacity={after ? 0.25 + (now - 34) / 45 : 1} /><path d="M210 100v188h140V100" fill="#fff" fillOpacity="0" {...ink} strokeWidth="5" />
        {lid === '닫기' ? <path d="M200 82h160v18H200z" fill="#C98A4B" {...ink} /> : <>{[250, 280, 310].map((x) => <path key={x} d={`M${x} 84q-12-14 0-28t0-26`} fill="none" stroke="#C99A8A" strokeWidth="4" strokeLinecap="round" />)}</>}
        <text x="430" y="130" fontSize="20" fontWeight="700" fill={INK}>{after ? '30분 뒤' : '처음'}</text><text x="430" y="176" fontSize="40" fontWeight="700" fill="#A93214">{now} ℃</text>
      </Stage>
      <div className="controls">
        <Pick label="감쌀 재료" options={WRAP.map((x) => x.id)} value={wrap} onChange={(v) => change(() => setWrap(v))} />
        <Pick label="뚜껑" options={['열기', '닫기']} value={lid} onChange={(v) => change(() => setLid(v))} />
        <button type="button" className="main-button" disabled={after} onClick={() => { setAfter(true); const k = `${wrap}|${lid}`; if (!rows.includes(k)) setRows([...rows, k]); }}>30분 뒤 재기</button>
      </div>
      <Say>{after ? `30분 뒤 ${now} ℃가 됐어요. ${best >= 53 ? '가장 따뜻하게 지켰어요.' : '더 따뜻하게 지킬 방법을 찾아봐요.'}` : '70 ℃인 물을 30분 동안 가장 따뜻하게 지킬 방법을 찾아요. 네 번 넘게 시험해요.'}</Say>
      {rows.length > 0 && <Log title="기록표" head={['감싼 재료', '뚜껑', '30분 뒤']} rows={rows.map((r) => { const [a, b] = r.split('|'); return [a, b, `${temp(a, b)} ℃`]; })} />}
      {rows.length >= 4 && best >= 53 && <Ask title="온도를 오래 지키려면 어떻게 해야 하나요?" options={['열이 잘 이동하게 해요', '금속으로만 감싸요', '열이 이동하는 것을 줄여요']} answer="열이 이동하는 것을 줄여요" hint="재료와 뚜껑은 물의 열이 밖으로 나가는 것을 어떻게 했을까요?" yes="맞아요. 두 물체 사이에서 열의 이동을 줄이는 것을 단열이라고 해요. 집의 벽과 보온병에도 써요." onRight={() => setRight(true)} />}
    </>
  );
}
