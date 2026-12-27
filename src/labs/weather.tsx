import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sorter, Stage, ink, useDone } from './kit.tsx';
import type { Item, LabProps } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WATER = '#7FC4EE';
const SKY = '#DCEFFA';
const Cloud = ({ x, y, k = 1, c = '#fff' }: { x: number; y: number; k?: number; c?: string }) => <path d="M-32 18a18 18 0 0 1 3-36 26 26 0 0 1 49 3 16 16 0 0 1 7 33z" fill={c} {...ink} transform={`translate(${x} ${y}) scale(${k})`} />;
const Sun = ({ x, y, r = 20 }: { x: number; y: number; r?: number }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#F2C230" {...ink} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 6}v-8`} {...ink} transform={`rotate(${a})`} />)}</g>;

// ── 서울의 달마다 날씨. 기상청 기후평년값(1991~2020년) ──
const ELEMENTS = [
  { id: '기온', unit: '℃', lo: -5, hi: 30, color: '#C8322B', data: [-2.0, 0.7, 6.1, 12.6, 18.2, 22.7, 25.3, 26.1, 21.7, 15.0, 7.5, 0.2] },
  { id: '강수량', unit: 'mm', lo: 0, hi: 440, color: '#1668A8', data: [16.8, 28.2, 36.9, 72.9, 103.6, 129.5, 414.4, 348.2, 141.5, 52.2, 51.1, 22.6] },
  { id: '습도', unit: '%', lo: 40, hi: 80, color: '#2B6B30', data: [56.2, 54.6, 54.6, 54.8, 59.7, 65.7, 76.2, 73.5, 66.4, 61.8, 60.4, 57.8] },
];
export function Weatherlog({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const e = ELEMENTS.find((x) => x.id === id);
  const px = (i: number) => 88 + i * 47;
  const y = (v: number) => (e ? 270 - ((v - e.lo) / (e.hi - e.lo)) * 214 : 270);
  const zero = e ? y(Math.max(0, e.lo)) : 270;
  return (
    <>
      <Stage label={e ? `서울의 달마다 ${e.id} 그래프예요. ${e.data.map((v, i) => `${i + 1}월 ${Math.round(v)}${e.unit}`).join(', ')}` : '기상 요소를 고르면 달마다 그래프가 나와요.'} h={320}>
        <rect x="58" y="34" width="570" height="236" fill="#fff" stroke="#A8B3C4" strokeWidth="2" />
        <text x="14" y="24" fontSize="19" fontWeight="700" fill={INK}>{e ? `서울의 ${e.id} (${e.unit})` : '기상 요소를 골라요'}</text>
        {e?.data.map((v, i) => <g key={i}><rect x={px(i) - 16} y={Math.min(y(v), zero)} width="32" height={Math.max(2, Math.abs(y(v) - zero))} fill={e.color} fillOpacity={i >= 5 && i <= 7 ? 1 : 0.5} /><text x={px(i)} y={v < 0 ? y(v) + 17 : y(v) - 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{Math.round(v)}</text></g>)}
        {e && <path d={`M58 ${zero}h570`} stroke={INK} strokeWidth="2" />}
        {Array.from({ length: 12 }, (_, i) => <text key={i} x={px(i)} y="296" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{i + 1}월</text>)}
      </Stage>
      <div className="controls"><Pick label="기상 요소" options={ELEMENTS.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{!e ? '세 가지 기상 요소를 하나씩 살펴봐요. 여름인 6월, 7월, 8월은 진한 색이에요.' : e.id === '기온' ? '공기의 온도예요. 가장 높은 달과 낮은 달을 찾아봐요.' : e.id === '강수량' ? '비나 눈으로 내린 물의 양이에요. 비가 어느 달에 모여 있나요?' : '공기 중에 수증기가 들어 있는 정도예요. 습도가 높으면 눅눅해요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['기상 요소', '1월', '4월', '7월', '10월']} rows={ELEMENTS.filter((x) => seen.includes(x.id)).map((x) => [x.id, ...[0, 3, 6, 9].map((i) => `${Math.round(x.data[i])} ${x.unit}`)])} />}
      {seen.length === 3 && <Ask title="서울의 여름은 어떤가요?" options={['기온만 높고 비는 적게 와요', '기온, 강수량, 습도가 모두 높아요', '겨울과 거의 같아요']} answer="기온, 강수량, 습도가 모두 높아요" hint="세 그래프에서 진한 막대의 높이를 견줘요." yes="맞아요. 여름에는 덥고 비가 많이 오고 습해요." onRight={() => setFirst(true)} />}
      {first && <Ask title="한 해의 비가 가장 많이 모여 있는 두 달은 언제인가요?" options={['3월과 4월', '7월과 8월', '11월과 12월']} answer="7월과 8월" hint="강수량 그래프에서 가장 긴 막대 두 개를 찾아요." yes="맞아요. 이런 규칙을 알면 우산이나 장마 준비를 미리 할 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 날씨와 생활 ──
const LIVING = [
  { id: 'heat', from: '기온이 아주 높은 날', to: '물을 자주 마시고 한낮에는 그늘에서 쉬어요', why: '더위에 몸이 지치지 않게 해요.', art: art(<Sun x={40} y={38} r={15} />) },
  { id: 'wind', from: '바람이 아주 센 날', to: '간판이 떨어질 수 있는 곳을 피해요', why: '바람이 세면 물건이 날아올 수 있어요.', art: art(<path d="M8 26h40q12 0 12-9t-10-8M8 40h54q12 0 10 10t-12 6M8 54h28" fill="none" stroke="#5A7FA8" strokeWidth="5" strokeLinecap="round" />) },
  { id: 'dry', from: '습도가 아주 낮은 날', to: '불이 나지 않게 더 조심해요', why: '공기가 메마르면 산불이 나기 쉽고 불이 빨리 번져요.', art: art(<><path d="M40 6 20 36h10L16 58h48L50 36h10z" fill="#A9825A" {...thin} /><path d="M36 58h8v12h-8z" fill="#6B4A2E" {...thin} /></>) },
  { id: 'rain', from: '강수량이 아주 많은 날', to: '냇가와 지하 차도에 가지 않아요', why: '물이 갑자기 불어날 수 있어요.', art: art(<><Cloud x={42} y={28} k={0.8} c="#A8B0BD" /><path d="M24 50l-4 16M40 50l-4 16M56 50l-4 16" stroke="#1668A8" strokeWidth="4" strokeLinecap="round" /></>) },
  { id: 'cloud', from: '구름이 거의 없는 날', to: '빨래나 이불을 밖에 널어 말려요', why: '햇볕이 잘 들어서 빨래가 잘 말라요.', art: art(<><path d="M4 20h72" {...ink} /><path d="M18 20h20v40H18zM44 20h20v30H44z" fill="#F2B8C6" {...thin} /></>) },
];
export const Weatherlife = ({ onDone }: LabProps) => <Matcher pairs={LIVING} left="오늘의 날씨" right="우리 생활" onDone={onDone} />;

// ── 이슬과 안개 만들기 ──
const MAKE = ['이슬 만들기', '안개 만들기'];
const ICY = ['얼음 넣기', '얼음 넣지 않기'];
const RESULT: Record<string, string> = {
  '이슬 만들기|얼음 넣기': '병 바깥에 물방울이 맺혔어요',
  '이슬 만들기|얼음 넣지 않기': '병 바깥이 그대로예요',
  '안개 만들기|얼음 넣기': '병 안이 뿌옇게 흐려졌어요',
  '안개 만들기|얼음 넣지 않기': '병 안이 거의 그대로예요',
};
export function Dewfog({ onDone }: LabProps) {
  const [make, setMake] = useState(MAKE[0]);
  const [icy, setIcy] = useState<string>();
  const [after, setAfter] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const dew = make === MAKE[0];
  const cold = icy === ICY[0];
  const key = `${make}|${icy}`;
  const cube = (x: number, y: number, r = 0) => <rect key={x} x={x - 14} y={y - 14} width="28" height="28" rx="4" fill="#fff" stroke="#6B9DBF" strokeWidth="3" transform={`rotate(${r} ${x} ${y})`} />;
  return (
    <>
      <Stage label={after ? RESULT[key] : dew ? '집기병에 물이 들어 있어요.' : '따뜻한 물로 데운 집기병 위에 접시가 있어요.'} h={310}>
        <path d="M60 280h520" {...ink} />
        {dew ? <>
          <path d="M232 130h176v148H232z" fill={WATER} />{cold && [[262, 146, 8], [304, 142, -10], [344, 148, 14], [382, 143, -6]].map(([x, y, r]) => cube(x, y, r))}
          <path d="M232 70v210h176V70" fill="none" {...ink} strokeWidth="5" />
          {after && cold && Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={(i % 2 ? 412 : 228) + (((i * 7) % 5) - 2)} cy={136 + ((i * 47) % 138)} rx="6" ry="7.5" fill="#BFE3F7" stroke="#1668A8" strokeWidth="2" />)}
          <text x="430" y="126" fontSize="19" fontWeight="700" fill={INK}>{cold ? '얼음물' : icy ? '물' : '집기병'}</text>
        </> : <>
          <path d="M232 112h176v166H232z" fill={after && cold ? '#E3E9F0' : '#F8FBFE'} />
          {after && cold && Array.from({ length: 34 }, (_, i) => <circle key={i} cx={246 + ((i * 61.8) % 100) * 1.48} cy={126 + ((i * 37) % 142)} r={9 + (i % 3) * 4} fill="#fff" fillOpacity=".9" stroke="#B9C6D4" strokeWidth="1.5" />)}
          <path d="M232 110v170h176V110" fill="none" {...ink} strokeWidth="5" /><path d="M206 84h228l-14 24H220z" fill="#fff" {...ink} />
          {cold && [[262, 72, 8], [304, 70, -10], [344, 72, 14], [382, 71, -6]].map(([x, y, r]) => cube(x, y, r))}
          <text x="448" y="104" fontSize="19" fontWeight="700" fill={INK}>{cold ? '얼음을 담은 접시' : '빈 접시'}</text><text x="448" y="200" fontSize="19" fontWeight="700" fill={INK}>따뜻하게 데운 병</text>
        </>}
      </Stage>
      <div className="controls">
        <Pick label="만들 것" options={MAKE} value={make} onChange={(v) => { setMake(v); setAfter(false); }} />
        <Pick label="얼음" options={ICY} value={icy} onChange={(v) => { setIcy(v); setAfter(false); }} />
        <button type="button" className="main-button" disabled={!icy || after} onClick={() => { setAfter(true); if (!seen.includes(key)) setSeen([...seen, key]); }}>기다렸다 보기</button>
      </div>
      <Say>{after ? `${RESULT[key]}. ${cold ? '공기 중의 수증기가 차가워져 작은 물방울이 됐어요.' : '얼음이 있을 때와 견줘 봐요.'}` : dew ? '병에 물을 담고 바깥쪽을 살펴봐요. 얼음을 넣을까요?' : '따뜻한 물로 병을 데운 뒤 물을 버리고, 향 연기를 조금 넣었어요. 위에 접시를 올려요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['만들 것', '얼음', '결과']} rows={MAKE.flatMap((m) => ICY.filter((i) => seen.includes(`${m}|${i}`)).map((i) => [m, i, RESULT[`${m}|${i}`]]))} />}
      {seen.length === 4 && <Ask title="이슬이나 안개처럼 물방울이 생긴 것은 어느 때인가요?" options={['얼음을 넣어 차갑게 했을 때', '얼음을 넣지 않았을 때', '언제나 생겼어요']} answer="얼음을 넣어 차갑게 했을 때" hint="기록표에서 물방울이 맺히거나 뿌옇게 된 줄을 봐요." yes="맞아요. 공기가 차가워졌을 때 물방울이 생겼어요." onRight={() => setFirst(true)} />}
      {first && <Ask title="병 바깥에 맺힌 물방울은 어디에서 왔을까요?" options={['병 속의 물이 새어 나왔어요', '얼음이 병을 뚫고 나왔어요', '공기 중의 수증기가 물로 변했어요']} answer="공기 중의 수증기가 물로 변했어요" hint="병에는 구멍이 없어요. 눈에 보이지 않지만 공기 중에 있는 것을 떠올려요." yes="맞아요. 수증기가 차가워져 물방울로 변하는 것을 응결이라고 해요. 이슬과 안개는 모두 응결로 생겨요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 이슬, 안개, 구름 ──
const drop = (x: number, y: number, r = 5) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#BFE3F7" stroke="#1668A8" strokeWidth="2" />;
/** 상자가 네 개라 좁아서 작은 그림을 써요 */
const tiny = (x: ReactNode) => <svg className="mini" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const WET: Item[] = [
  { id: 'a', name: '풀잎에 맺힌 물방울', bin: 'dew', why: '차가워진 물체의 겉에 맺힌 물방울은 이슬이에요.', art: tiny(<><path d="M8 66Q24 14 74 10 66 60 8 66z" fill="#6DBB5E" {...thin} />{[drop(34, 40), drop(50, 28), drop(48, 46, 4)]}</>) },
  { id: 'b', name: '거미줄의 물방울', bin: 'dew', why: '차가워진 거미줄 겉에 수증기가 응결했어요.', art: tiny(<><path d="M6 8 74 68M74 8 6 68M40 4v68M4 38h72M40 20 58 38 40 56 22 38z" fill="none" stroke="#8894A8" strokeWidth="2" />{[drop(40, 20, 4), drop(58, 38, 4), drop(40, 56, 4), drop(22, 38, 4)]}</>) },
  { id: 'c', name: '땅 가까이가 뿌예요', bin: 'fog', why: '땅 가까이에 떠 있는 작은 물방울은 안개예요.', art: tiny(<><path d="M4 66h72" {...ink} /><path d="M22 66V40h20v26z" fill="#C98A4B" {...thin} /><path d="M4 50h50M20 38h56M10 58h62" stroke="#C3CEDB" strokeWidth="8" strokeLinecap="round" /></>) },
  { id: 'd', name: '운전할 때 앞이 흐려요', bin: 'fog', why: '안개가 끼면 멀리 볼 수 없어서 천천히 달려야 해요.', art: tiny(<><path d="M10 54V42l10-14h34l12 14v12z" fill="#EA4335" {...thin} /><circle cx="24" cy="56" r="8" fill={INK} /><circle cx="54" cy="56" r="8" fill={INK} /><path d="M2 36h40M36 48h42" stroke="#C3CEDB" strokeWidth="8" strokeLinecap="round" /></>) },
  { id: 'e', name: '높은 하늘에 떠요', bin: 'cloud', why: '높은 하늘에 작은 물방울이나 얼음 알갱이로 떠 있는 것은 구름이에요.', art: tiny(<Cloud x={42} y={36} />) },
  { id: 'f', name: '응결해서 생겨요', bin: 'all', why: '이슬, 안개, 구름은 모두 수증기가 응결해서 생겨요.', art: tiny(<><path d="M22 14v26m-7-8 7 9 7-9" fill="none" stroke="#6B8FB5" strokeWidth="5" strokeLinecap="round" />{[drop(22, 58, 9), drop(50, 30, 6), drop(60, 48, 6), drop(46, 58, 5)]}</>) },
];
export const Dewsort = ({ onDone }: LabProps) => <Sorter items={WET} bins={[{ id: 'dew', name: '이슬' }, { id: 'fog', name: '안개' }, { id: 'cloud', name: '구름' }, { id: 'all', name: '셋 모두' }]} check="다 나눴어요" onDone={onDone} />;

// ── 바닷가의 낮과 밤. 온도는 모형으로 정한 값이에요 ──
const SHORE = { 낮: { land: 32, sea: 24, high: '바다', wind: '바다에서 육지로' }, 밤: { land: 18, sea: 22, high: '육지', wind: '육지에서 바다로' } } as const;
type Time = keyof typeof SHORE;
const LOOKS = ['온도 재기', '고기압과 저기압 찾기', '바람 보기'];
export function Seabreeze({ onDone }: LabProps) {
  const [time, setTime] = useState<Time>('낮');
  const [step, setStep] = useState<Record<Time, number>>({ 낮: 0, 밤: 0 });
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const n = step[time];
  const s = SHORE[time];
  const seaHigh = s.high === '바다';
  const tag = (x: number, high: boolean) => <g transform={`translate(${x} 118)`}><circle r="33" fill={high ? '#1668A8' : '#C8322B'} {...ink} /><text y="7" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff">{high ? '고기압' : '저기압'}</text></g>;
  const all = step.낮 === 3 && step.밤 === 3;
  const ink2 = time === '낮' ? INK : '#fff';
  return (
    <>
      <Stage label={`${time}의 바닷가예요. ${n > 0 ? `육지는 ${s.land}도, 바다는 ${s.sea}도예요. ` : ''}${n > 1 ? `${s.high} 위가 고기압이에요. ` : ''}${n > 2 ? `바람이 ${s.wind} 불어요.` : ''}`} h={310}>
        <rect width="640" height="230" fill={time === '낮' ? SKY : '#1E2A56'} />
        {time === '낮' ? <Sun x={590} y={44} r={18} /> : <path d="M600 24a22 22 0 1 0 8 38 26 26 0 0 1-8-38z" fill="#F7E9A8" />}
        <path d="M0 226q20-9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v84H0z" fill="#4C9FCF" {...ink} /><path d="M300 230q30-22 90-24h250v104H300z" fill="#E3C88E" {...ink} />
        <path d="M520 206v-44h70v44M508 164l47-30 47 30z" fill="#fff" {...ink} /><path d="M80 220h80l-14 20H94z" fill="#EA4335" {...ink} />
        {n > 0 && <><text x="150" y="284" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff" stroke={INK} strokeWidth="5" paintOrder="stroke">바다 {s.sea} ℃</text><text x="460" y="284" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>육지 {s.land} ℃</text></>}
        {n > 1 && <>{tag(150, seaHigh)}{tag(420, !seaHigh)}</>}
        {n > 2 && [84, 118, 152].map((y) => <path key={y} d={seaHigh ? `M204 ${y}h152m-14-11 15 11-15 11` : `M366 ${y}H214m14-11-15 11 15 11`} fill="none" stroke={ink2} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />)}
        <text x="18" y="38" fontSize="22" fontWeight="700" fill={ink2}>{time === '낮' ? '맑은 날 낮' : '맑은 날 밤'}</text>
      </Stage>
      <div className="controls">
        <Pick label="때" options={['낮', '밤'] as const} value={time} onChange={setTime} />
        {n < 3 && <button type="button" className="main-button" onClick={() => setStep({ ...step, [time]: n + 1 })}>{LOOKS[n]}</button>}
      </div>
      <Say>{n === 0 ? `${time}에 육지와 바다의 온도를 재 봐요.` : n === 1 ? `${time}에는 ${time === '낮' ? '육지가 바다보다 따뜻해요.' : '바다가 육지보다 따뜻해요.'}` : n === 2 ? `온도가 더 낮은 ${s.high} 위의 공기는 무거워서 고기압이 되고, 더 따뜻한 쪽은 저기압이 돼요.` : `공기가 고기압에서 저기압으로 움직여, 바람이 ${s.wind} 불어요. ${all ? '' : '다른 때도 살펴봐요.'}`}</Say>
      {(step.낮 === 3 || step.밤 === 3) && <Log title="기록표" head={['때', '육지', '바다', '고기압인 곳', '바람의 방향']} rows={(['낮', '밤'] as const).filter((t) => step[t] === 3).map((t) => [t, `${SHORE[t].land} ℃`, `${SHORE[t].sea} ℃`, SHORE[t].high, SHORE[t].wind])} />}
      {all && <Ask title="바람은 어디에서 어디로 부나요?" options={['저기압에서 고기압으로', '고기압에서 저기압으로', '늘 바다에서 육지로']} answer="고기압에서 저기압으로" hint="기록표에서 고기압인 곳과 바람이 시작된 곳을 견줘요." yes="맞아요. 공기는 고기압에서 저기압으로 움직이고, 이 움직임이 바람이에요." onRight={() => setFirst(true)} />}
      {first && <Ask title="바닷가에서 낮과 밤에 바람의 방향이 바뀌는 까닭은 무엇인가요?" options={['육지와 바다 가운데 더 따뜻한 쪽이 바뀌어서', '바닷물이 밤에 사라져서', '해와 달이 바람을 끌어당겨서']} answer="육지와 바다 가운데 더 따뜻한 쪽이 바뀌어서" hint="낮과 밤의 온도를 다시 봐요." yes="맞아요. 육지는 바다보다 빨리 데워지고 빨리 식어서, 낮과 밤에 고기압인 곳이 바뀌어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 고기압과 저기압의 날씨 ──
const TOWNS = [
  { id: '가 마을', x: 150, y: 190, near: '고기압', cloud: '거의 없음', rain: '없음', wet: '낮은 편', sky: '맑아요' },
  { id: '나 마을', x: 490, y: 190, near: '저기압', cloud: '많음', rain: '비가 옴', wet: '높은 편', sky: '흐리고 비가 와요' },
];
export function Highlow({ onDone }: LabProps) {
  const [id, setId] = useState<string>();
  const [seen, setSeen] = useState<string[]>([]);
  const [first, setFirst] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const t = TOWNS.find((x) => x.id === id);
  return (
    <>
      <Stage label={t ? `${t.id}은 ${t.near}의 영향을 받아 ${t.sky}` : '왼쪽에 고기압, 오른쪽에 저기압이 있는 지도예요.'} h={310}>
        <rect width="640" height="310" fill="#E9F3EA" />
        {[[150, '#1668A8'], [490, '#C8322B']].map(([x, c]) => [136, 104, 70].map((r) => <ellipse key={`${x}${r}`} cx={x as number} cy="150" rx={r} ry={r * 0.92} fill="none" stroke={c as string} strokeWidth="2.5" strokeOpacity=".5" />))}
        <text x="150" y="126" textAnchor="middle" fontSize="28" fontWeight="700" fill="#1668A8">고기압</text><text x="490" y="126" textAnchor="middle" fontSize="28" fontWeight="700" fill="#C8322B">저기압</text>
        {seen.includes('가 마을') && <Sun x={150} y={56} r={17} />}
        {seen.includes('나 마을') && <><Cloud x={466} y={52} k={0.9} c="#A8B0BD" /><Cloud x={522} y={60} k={0.8} c="#C3CAD4" /><path d="M450 82l-5 14M476 82l-5 14M502 84l-5 14M528 84l-5 14" stroke="#1668A8" strokeWidth="4" strokeLinecap="round" /></>}
        {first && [118, 150, 182].map((y) => <path key={y} d={`M270 ${y}h92m-13-10 14 10-14 10`} fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />)}
        {TOWNS.map((v) => <g key={v.id} transform={`translate(${v.x} ${v.y})`}><path d="M-24 22V0h48v22zM-32 2 0-22 32 2z" fill={v.id === id ? '#FFE27A' : '#fff'} {...ink} /><text y="46" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{v.id}</text></g>)}
      </Stage>
      <div className="controls"><Pick label="날씨를 볼 곳" options={TOWNS.map((x) => x.id)} value={id} onChange={(v) => { setId(v); if (!seen.includes(v)) setSeen([...seen, v]); }} /></div>
      <Say>{t ? `${t.id}은 ${t.near}의 영향을 받아 ${t.sky}. 구름의 양과 습도도 표에서 봐요.` : '두 마을의 날씨를 살펴봐요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['곳', '가까운 기압', '구름의 양', '강수', '습도']} rows={TOWNS.filter((x) => seen.includes(x.id)).map((x) => [x.id, x.near, x.cloud, x.rain, x.wet])} />}
      {seen.length === 2 && <Ask title="두 마을 사이에서 바람은 어느 쪽으로 불까요?" options={['나 마을에서 가 마을로', '가 마을에서 나 마을로', '바람이 불지 않아요']} answer="가 마을에서 나 마을로" hint="바람은 고기압에서 저기압으로 불어요." yes="맞아요. 고기압인 가 마을에서 저기압인 나 마을 쪽으로 바람이 불어요." onRight={() => setFirst(true)} />}
      {first && <Ask title="저기압이 우리 마을로 다가오고 있어요. 무엇을 준비하면 좋을까요?" options={['우산', '돗자리', '선글라스']} answer="우산" hint="저기압 가까이에 있는 마을의 날씨를 떠올려요." yes="맞아요. 저기압에서는 대체로 구름이 많고 비나 눈이 올 수 있어요." onRight={() => setRight(true)} />}
    </>
  );
}
