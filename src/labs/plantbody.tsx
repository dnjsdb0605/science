import { useState } from 'react';
import type { ReactNode } from 'react';
import { Ask, INK, Log, Matcher, Pick, Say, Sequencer, Slider, Spotter, Stage, ink, useDone } from './kit.tsx';
import type { LabProps, Spot } from './kit.tsx';

const thin = { ...ink, strokeWidth: 2 } as const;
const art = (x: ReactNode) => <svg className="mini big" viewBox="0 0 80 76" aria-hidden="true">{x}</svg>;
const G = '#69A85B';
const DG = '#3F7D3A';
const SOIL = '#8F6440';
const WATER = '#BFE4F5';

// ── 현미경으로 양파 세포 보기 ──
const PARTS: Spot[] = [
  { name: '핵', text: '세포 안에 있는 둥근 모양이에요. 세포의 생명 활동을 조절해요.', x: 180, y: 70, tx: 300, ty: 160 },
  { name: '세포벽', text: '세포의 가장 바깥을 둘러싼 두꺼운 벽이에요. 세포의 모양을 지키고 세포를 보호해요.', x: 480, y: 60, tx: 420, ty: 114 },
  { name: '세포막', text: '세포벽 바로 안쪽의 얇은 막이에요. 세포 안팎으로 드나드는 물질을 조절해요.', x: 480, y: 250, tx: 402, ty: 198 },
];
const CELLS = [0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3].map((c) => [c * 104 + (r % 2) * 52 - 70, r * 56 - 6, (r * 3 + c * 5) % 7]));
export function Cell({ onDone }: LabProps) {
  const [f, setF] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  useDone(seen.length === PARTS.length, onDone);
  const blur = Math.abs(f - 7);
  return (
    <>
      {!zoom && (
        <>
          <Stage label={blur ? '현미경으로 본 양파 표피예요. 흐릿해요.' : '벽돌처럼 이어진 양파 표피 세포가 또렷하게 보여요.'} h={310}>
            <clipPath id="eye"><circle cx="320" cy="155" r="140" /></clipPath>
            <circle cx="320" cy="155" r="140" fill="#FFF7E3" />
            <g clipPath="url(#eye)"><g transform="translate(160 14)" style={{ filter: `blur(${blur * 2.4}px)` }}>{CELLS.map(([x, y, k], i) => <g key={i}><path d={`M${x + 8} ${y}h88l8 28-8 28h-88l-8-28z`} fill="#F7DFE4" stroke="#A34A63" strokeWidth="3" /><circle cx={x + 36 + k * 5} cy={y + 22 + k * 2} r="7" fill="#B0325A" /></g>)}</g></g>
            <circle cx="320" cy="155" r="140" fill="none" stroke={INK} strokeWidth="10" />
          </Stage>
          <div className="controls">
            <Slider label="조절 나사 돌리기" min={0} max={10} value={f} onChange={setF} show={blur ? '흐릿해요' : '또렷해요'} />
            <button type="button" className="main-button" disabled={blur > 0} onClick={() => setZoom(true)}>세포 하나 크게 보기</button>
          </div>
          <Say>{blur ? '흐릿하게 보여요. 조절 나사를 천천히 돌려 초점을 맞춰요.' : '벽돌을 쌓은 것처럼 세포가 이어져 있어요. 세포 하나를 크게 봐요.'}</Say>
        </>
      )}
      {zoom && (
        <Spotter
          label="크게 본 양파 세포 하나예요. 바깥에 두꺼운 벽, 안쪽에 얇은 막, 속에 둥근 핵이 있어요." spots={PARTS} seen={seen} onSee={(n) => setSeen((o) => o.includes(n) ? o : [...o, n])}
          art={<><rect width="640" height="310" fill="#FFF7E3" /><path d="M216 100h208l24 56-24 58H216l-24-58z" fill="#E7B9C5" stroke="#8E3B55" strokeWidth="4" strokeLinejoin="round" /><path d="M230 116h180l18 40-18 42H230l-18-42z" fill="#FCEFF2" stroke="#1668A8" strokeWidth="3.5" strokeLinejoin="round" /><circle cx="296" cy="164" r="22" fill="#B0325A" {...thin} /></>}
        />
      )}
    </>
  );
}

// ── 뿌리가 하는 일 ──
const DAYS = [[100, 100], [90, 98], [80, 97], [70, 95]];
const onion = (x: number, root: boolean) => <g><path d={`M${x} 34v44M${x - 14} 40q8 22 10 40M${x + 14} 40q-8 22-10 40`} fill="none" stroke={DG} strokeWidth="6" strokeLinecap="round" /><path d={`M${x} 72q58 14 50 56-8 36-50 34-42 2-50-34-8-42 50-56z`} fill="#E6B07A" {...ink} /><path d={`M${x - 22} 88q-16 30 6 66M${x} 78v80M${x + 22} 88q16 30-6 66`} fill="none" stroke="#A8743F" strokeWidth="3" />{root && <path d={`M${x - 16} 162q-10 26-20 46M${x - 6} 164q-4 30-6 56M${x + 6} 164q6 28 6 52M${x + 16} 162q10 24 20 50`} fill="none" stroke="#C9B28C" strokeWidth="5" strokeLinecap="round" />}</g>;
export function Root({ onDone }: LabProps) {
  const [d, setD] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Stage label={`${d}일째예요. 뿌리가 있는 양파의 물은 ${DAYS[d][0]} mL, 뿌리를 자른 양파의 물은 ${DAYS[d][1]} mL예요.`} h={310}>
        {[190, 450].map((x, i) => { const ml = DAYS[d][i]; const h = ml * 1.25; return <g key={x}><path d={`M${x - 58} ${290 - h}h116v${h}H${x - 58}z`} fill={WATER} />{onion(x, i === 0)}<path d={`M${x - 58} ${290 - h}h116`} stroke="#1668A8" strokeWidth="4" /><path d={`M${x - 58} 165h116`} stroke="#C8322B" strokeWidth="2.5" strokeDasharray="7 6" /><path d={`M${x - 58} 146v144h116V146`} fill="none" {...ink} /><text x={x} y="24" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{i ? '뿌리를 자른 양파' : '뿌리가 있는 양파'}</text><text x={x + 72} y="230" fontSize="20" fontWeight="700" fill={INK}>{ml} mL</text></g>; })}
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={d === 3} onClick={() => setD(d + 1)}>하루 보내기</button></div>
      <Say>{d === 0 ? '두 컵의 물은 똑같이 100 mL예요. 뿌리가 있는지만 달라요.' : `${d}일이 지났어요. 붉은 점선은 처음 물의 높이예요.`}</Say>
      {d > 0 && <Log title="기록표" head={['날짜', '뿌리가 있는 양파', '뿌리를 자른 양파']} rows={DAYS.slice(0, d + 1).map(([a, b], i) => [i ? `${i}일 뒤` : '처음', `${a} mL`, `${b} mL`])} />}
      {d === 3 && <Ask title="두 컵의 물이 다르게 줄어든 까닭은 무엇인가요?" options={['뿌리가 물을 흡수했어요', '햇빛을 다르게 받았어요', '처음 물의 양이 달랐어요']} answer="뿌리가 물을 흡수했어요" hint="두 컵에서 다르게 한 것은 하나뿐이에요." yes="맞아요. 뿌리가 있는 양파의 물이 훨씬 많이 줄었어요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 줄기에서 물이 가는 길 ──
const CUTS = ['가로로 자르기', '세로로 자르기'] as const;
const RED = '#D9324A';
export function Stem({ onDone }: LabProps) {
  const [wait, setWait] = useState(false);
  const [cut, setCut] = useState<(typeof CUTS)[number]>();
  const [seen, setSeen] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Stage label={`붉은 물에 꽂은 백합이에요. ${!wait ? '꽃이 흰색이에요.' : cut === CUTS[0] ? '가로로 자른 면에 붉은 점이 여러 개 보여요.' : cut ? '세로로 자른 면에 붉은 줄이 여러 개 보여요.' : '꽃잎이 붉게 물들었어요.'}`} h={310}>
        <path d="M120 200h100v84H120z" fill="#F09BA8" /><path d="M170 270V96" stroke={INK} strokeWidth="19" /><path d="M170 270V96" stroke="#8CC27C" strokeWidth="13" />
        <path d="M172 180q50-6 66-44-50 0-66 44zM168 150q-44-4-62-38 48-4 62 38z" fill={G} {...ink} />
        {[-62, -31, 0, 31, 62].map((a) => <path key={a} d="M170 104q-17-36 0-78 17 42 0 78z" fill={wait ? '#F7B5BF' : '#fff'} {...ink} transform={`rotate(${a} 170 104)`} />)}
        {wait && [-62, -31, 0, 31, 62].map((a) => <path key={a} d="M170 96V44" stroke={RED} strokeWidth="2.5" transform={`rotate(${a} 170 104)`} />)}
        <path d="M112 170h8v114h100V170h8" fill="none" {...ink} /><path d="M120 200h100" stroke={RED} strokeWidth="4" />
        {cut && <><path d="M250 220h70m-14-10 14 10-14 10" fill="none" {...ink} /><text x="470" y="296" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{cut === CUTS[0] ? '가로로 자른 면' : '세로로 자른 면'}</text></>}
        {cut === CUTS[0] && <><circle cx="470" cy="150" r="112" fill="#CFE8BF" {...ink} /><circle cx="470" cy="150" r="100" fill="#E8F5DD" />{[[0, 0], [42, 20], [-36, 34], [18, -46], [-50, -16], [66, -34], [-14, 66], [54, 60], [-66, 48], [-30, -66], [80, 14], [30, 84], [4, -86], [-84, 8]].map(([x, y]) => <ellipse key={`${x}`} cx={470 + x} cy={150 + y} rx="8" ry="9" fill={RED} {...thin} />)}</>}
        {cut === CUTS[1] && <><path d="M390 34h160v234H390z" fill="#E8F5DD" {...ink} /><path d="M390 34v234M550 34v234" stroke={G} strokeWidth="9" />{[416, 444, 470, 498, 526].map((x) => <path key={x} d={`M${x} 38v226`} stroke={RED} strokeWidth="6" />)}</>}
      </Stage>
      <div className="controls">
        {!wait ? <button type="button" className="main-button" onClick={() => setWait(true)}>하루 기다리기</button> : <Pick label="줄기를 자르는 방향" options={CUTS} value={cut} onChange={(c) => { setCut(c); if (!seen.includes(c)) setSeen([...seen, c]); }} />}
      </div>
      <Say>{!wait ? '흰 백합을 붉은 물에 꽂았어요. 하루 기다려요.' : !cut ? '꽃잎이 붉게 물들었어요. 줄기를 잘라 속을 봐요.' : cut === CUTS[0] ? '붉은 점이 줄기 곳곳에 흩어져 있어요.' : '붉은 줄이 줄기를 따라 길게 이어져 있어요.'}</Say>
      {seen.length > 0 && <Log title="기록표" head={['자른 방향', '붉게 물든 모습']} rows={CUTS.filter((c) => seen.includes(c)).map((c) => [c === CUTS[0] ? '가로' : '세로', c === CUTS[0] ? '점이 여러 개' : '긴 줄이 여러 개'])} />}
      {seen.length === 2 && <Ask title="붉게 물든 부분은 무엇일까요?" options={['물이 이동하는 통로', '줄기의 껍질', '새 꽃이 될 자리']} answer="물이 이동하는 통로" hint="붉은 물이 꽃잎까지 가려면 어디를 지나야 할까요?" yes="맞아요. 가로로 자르면 점, 세로로 자르면 줄로 보이니 긴 통로가 이어져 있는 거예요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 잎이 있는 가지, 없는 가지 ──
const TWIGS = ['잎이 있는 가지', '잎을 딴 가지'];
export function Leafwater({ onDone }: LabProps) {
  const [day, setDay] = useState(false);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  return (
    <>
      <Stage label={day ? '하루 뒤, 잎이 있는 가지의 봉지에만 물방울이 많이 맺혔고 물이 더 줄었어요.' : '물에 꽂은 두 가지에 비닐봉지를 씌웠어요.'} h={320}>
        {TWIGS.map((t, i) => {
          const x = 170 + i * 300;
          const y = !day ? 236 : i ? 238 : 256;
          return (
            <g key={t}>
              <path d={`M${x - 14} 200v18l-46 74h120l-46-74v-18z`} fill="#fff" {...ink} />
              <path d={`M${x - 14 - (y - 218) * 0.62} ${y}h${28 + (y - 218) * 1.24}L${x + 57} 290H${x - 57}z`} fill={WATER} stroke="#1668A8" strokeWidth="2" />
              <path d={`M${x} 280V60M${x} 150l-34-30M${x} 130l34-32M${x} 96l-22-22`} fill="none" stroke="#7A5136" strokeWidth="7" strokeLinecap="round" />
              {i === 0 && [[-34, 120, -50], [34, 98, 50], [-22, 74, -40], [0, 60, 0], [-20, 140, -110], [22, 118, 110]].map(([a, b, r]) => <path key={`${a}${b}`} d="M0 0q-20-18 0-44 20 26 0 44zM0-2v-32" fill={G} {...thin} transform={`translate(${x + a} ${b}) rotate(${r})`} />)}
              <path d={`M${x - 16} 196Q${x - 104} 176 ${x - 92} 90 ${x - 80} 20 ${x} 20 ${x + 80} 20 ${x + 92} 90 ${x + 104} 176 ${x + 16} 196z`} fill="#BFE4F5" fillOpacity=".28" {...ink} strokeWidth="2.5" />
              <path d={`M${x - 20} 196h40`} stroke="#E0483A" strokeWidth="6" strokeLinecap="round" />
              {day && (i ? [[-60, 150]] : [[-78, 70], [-74, 110], [-66, 150], [-46, 40], [-20, 34], [40, 38], [68, 64], [78, 104], [70, 146], [-40, 176], [36, 178], [56, 166], [-84, 92]]).map(([a, b]) => <path key={`${a}${b}`} d={`M${x + a} ${b - 9}q-8 10 0 15 8-5 0-15z`} fill="#fff" stroke="#1668A8" strokeWidth="2.5" />)}
              <text x={x} y="314" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{t}</text>
            </g>
          );
        })}
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={day} onClick={() => setDay(true)}>햇빛 드는 곳에 하루 두기</button></div>
      <Say>{day ? '봉지 안쪽과 플라스크의 물 높이를 견줘 봐요.' : '두 가지는 잎이 있고 없는 것만 달라요. 물의 양과 두는 곳은 같아요.'}</Say>
      {day && <Log title="기록표" head={['가지', '봉지 안쪽', '플라스크의 물']} rows={[[TWIGS[0], '물방울이 많이 맺혔어요', '많이 줄었어요'], [TWIGS[1], '물방울이 거의 없어요', '거의 그대로예요']]} />}
      {day && <Ask title="봉지 안의 물은 어디에서 나왔을까요?" options={['줄기의 껍질', '잎', '비닐봉지']} answer="잎" hint="두 가지에서 다른 점은 잎뿐이에요." yes="맞아요. 물은 잎에 있는 아주 작은 구멍인 기공을 통해 수증기로 빠져나가요." onRight={() => setRight(true)} />}
    </>
  );
}

// ── 빛을 받은 잎, 가린 잎 ──
const LEAVES = ['빛을 받은 잎', '포일로 가린 잎'];
const blade = (x: number, fill: string) => <><path d={`M${x} 40q92 60 74 128-16 60-74 66-58-6-74-66-18-68 74-128z`} fill={fill} {...ink} /><path d={`M${x} 262V60M${x} 210l46-34M${x} 210l-46-34M${x} 160l48-34M${x} 160l-48-34M${x} 112l30-20M${x} 112l-30-20`} fill="none" stroke={INK} strokeOpacity=".45" strokeWidth="3" /></>;
export function Leaflight({ onDone }: LabProps) {
  const [n, setN] = useState(0);
  const [right, setRight] = useState(false);
  useDone(right, onDone);
  const say = ['잎 하나만 알루미늄 포일로 가렸어요. 햇빛이 잘 드는 곳에 하루 둬요.', '하루가 지났어요. 선생님이 두 잎의 초록색을 빼 주셨어요.', '두 잎이 모두 옅은 색이 됐어요. 용액을 떨어뜨려 봐요.', '빛을 받은 잎만 청람색으로 변했어요.'][n];
  const fill = (i: number) => n < 2 ? G : n === 2 ? '#F0E9C0' : i ? '#EBD98F' : '#2E3A78';
  return (
    <>
      <Stage label={say} h={310}>
        {LEAVES.map((t, i) => { const x = 180 + i * 280; return <g key={t}>{blade(x, fill(i))}{i === 1 && n === 0 && <path d={`M${x - 88} 50 ${x + 84} 44l8 190-184 8z`} fill="#DCE2EA" {...ink} />}{i === 1 && n === 0 && <path d={`M${x - 60} 80l40 30M${x + 20} 70l30 50M${x - 40} 170l60 30M${x + 30} 170l30 30`} stroke="#A7B2BF" strokeWidth="4" strokeLinecap="round" />}{n === 3 && <path d={`M${x + 70} 30v26M${x + 70} 64q-8 10 0 15 8-5 0-15z`} fill="#A8743F" {...ink} />}<text x={x} y="296" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{t}</text></g>; })}
        {n === 0 && <g><circle cx="320" cy="40" r="22" fill="#F2C230" {...ink} />{[20, 60, 100, 140].map((a) => <path key={a} d="M320 70v18" {...ink} transform={`rotate(${a - 80} 320 40)`} />)}</g>}
      </Stage>
      <div className="controls"><button type="button" className="main-button" disabled={n === 3} onClick={() => setN(n + 1)}>{['하루 기다리기', '색을 뺀 잎 보기', '아이오딘-아이오딘화 칼륨 용액 떨어뜨리기', '다 살펴봤어요'][n]}</button></div>
      <Say>{say}</Say>
      <p>아이오딘-아이오딘화 칼륨 용액은 녹말을 만나면 청람색으로 변해요.</p>
      {n === 3 && <Log title="기록표" head={['잎', '용액을 떨어뜨린 뒤']} rows={[[LEAVES[0], '청람색으로 변했어요'], [LEAVES[1], '청람색으로 변하지 않았어요']]} />}
      {n === 3 && <Ask title="이 실험으로 알 수 있는 것은 무엇인가요?" options={['잎이 녹말을 만들려면 빛이 필요해요', '포일이 녹말을 만들어요', '모든 잎에는 늘 녹말이 있어요']} answer="잎이 녹말을 만들려면 빛이 필요해요" hint="녹말이 있는 잎과 없는 잎은 무엇이 달랐나요?" yes="맞아요. 식물은 빛, 이산화 탄소, 뿌리에서 흡수한 물을 이용해 스스로 양분을 만들어요." onRight={() => setRight(true)} />}
      <p className="warn"><b>꼭 지켜요.</b> 잎의 색을 빼는 실험은 선생님만 해요. 용액이 손이나 눈에 닿지 않게 장갑과 보안경을 써요.</p>
    </>
  );
}

// ── 기관과 하는 일 ──
const rootArt = art(<><path d="M2 20h76v54H2z" fill={SOIL} /><path d="M40 4v18" stroke={G} strokeWidth="6" /><path d="M40 20v50M40 32 20 52M40 32l20 20M40 46 26 68M40 46l14 22" fill="none" stroke="#F0E0BE" strokeWidth="4" strokeLinecap="round" /></>);
const stemArt = art(<><path d="M40 72V6" stroke={INK} strokeWidth="13" /><path d="M40 72V6" stroke="#8CC27C" strokeWidth="8" /><path d="M42 44q24-2 30-22-26 0-30 22zM38 30Q14 28 8 8q26 0 30 22z" fill={G} {...thin} /></>);
const leafArt = art(<><path d="M10 66Q4 20 70 8 66 66 18 62z" fill={G} {...thin} /><path d="M8 72Q26 42 60 18M30 46l-6-16M40 36l-4-16M30 48l20 2M42 36l18 0" fill="none" stroke={DG} strokeWidth="2.5" /></>);
const ORGANS = [
  { id: 'root', from: '뿌리', to: '물을 흡수하고 식물을 지지해요', why: '땅속으로 뻗어 물을 흡수하고, 식물이 쓰러지지 않게 해요.', art: rootArt },
  { id: 'stem', from: '줄기', to: '물과 양분이 이동하는 길이 돼요', why: '뿌리에서 온 물과 잎에서 만든 양분이 지나가요.', art: stemArt },
  { id: 'leaf', from: '잎', to: '빛을 이용해 양분을 만들어요', why: '주로 잎에서 광합성이 일어나요.', art: leafArt },
  { id: 'flower', from: '꽃', to: '꽃가루받이를 거쳐 씨를 만들어요', why: '수술의 꽃가루가 암술로 옮겨지면 씨가 만들어져요.', art: art(<><path d="M40 74V40" stroke={G} strokeWidth="6" />{[0, 72, 144, 216, 288].map((a) => <path key={a} d="M40 32q-15-14 0-28 15 14 0 28z" fill="#F2B8C6" {...thin} transform={`rotate(${a} 40 34)`} />)}<circle cx="40" cy="34" r="8" fill="#F2C230" {...thin} /></>) },
  { id: 'fruit', from: '열매', to: '어린 씨를 보호하고 퍼뜨려요', why: '씨가 익을 때까지 보호하고, 다 익으면 여러 방법으로 퍼뜨려요.', art: art(<><path d="M40 18q22-12 30 10 4 26-18 42-12 4-12 0 0 4-12 0Q6 54 10 28q8-22 30-10z" fill="#D9574A" {...thin} /><path d="M40 28q16-6 18 10 0 16-18 24-18-8-18-24 2-16 18-10z" fill="#FBEBCB" {...thin} /><path d="M40 18q0-10 8-14" fill="none" {...ink} /><ellipse cx="34" cy="44" rx="3" ry="5" fill="#5A3A2A" /><ellipse cx="46" cy="44" rx="3" ry="5" fill="#5A3A2A" /></>) },
];
export const Organ = ({ onDone }: LabProps) => <Matcher left="기관" right="하는 일" pairs={ORGANS} onDone={onDone} />;

// ── 물의 여행 ──
const WAY = [
  { name: '흙 속에 물이 있어요', hint: '화분에 물을 주면 물은 가장 먼저 어디로 갈까요?', art: art(<><path d="M2 26h76v48H2z" fill={SOIL} {...thin} />{[[18, 44], [40, 58], [60, 42]].map(([x, y]) => <path key={x} d={`M${x} ${y - 12}q-9 12 0 18 9-6 0-18z`} fill={WATER} stroke="#1668A8" strokeWidth="2" />)}</>) },
  { name: '뿌리가 물을 흡수해요', hint: '흙과 맞닿아 있는 기관이 물을 받아들여요.', art: rootArt },
  { name: '줄기의 통로를 지나 올라가요', hint: '뿌리와 잎 사이를 이어 주는 기관이 있어요.', art: stemArt },
  { name: '잎에 도착해 양분을 만드는 데 쓰여요', hint: '줄기를 지난 물이 도착하는 곳이에요.', art: leafArt },
  { name: '남은 물은 기공으로 빠져나가요', hint: '마지막에 수증기가 되어 공기 중으로 나가요.', art: art(<><path d="M4 44q36-20 72 0v28H4z" fill={G} {...thin} /><ellipse cx="40" cy="52" rx="14" ry="8" fill="#A9D08E" {...thin} /><ellipse cx="40" cy="52" rx="5" ry="6" fill={INK} /><path d="M32 34q-8-7 0-14t0-14M48 34q8-7 0-14t0-14" fill="none" stroke="#1668A8" strokeWidth="3.5" strokeLinecap="round" /></>) },
];
export const Waterway = ({ onDone }: LabProps) => <Sequencer steps={WAY} onDone={onDone} ask="화분에 물을 준 뒤, 물이 지나는 차례를 눌러요. 맨 처음은 무엇일까요?" />;
