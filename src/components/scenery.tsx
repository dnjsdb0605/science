// 자리마다 뒤에 놓이는 풍경이에요. 뜻이 없는 그림이라 화면 읽기 프로그램에는 숨겨요.
import type { ReactNode } from 'react';

const Wide = ({ cls, h, children }: { cls: string; h: number; children: ReactNode }) => (
  <svg className={`scenery ${cls}`} viewBox={`0 0 1200 ${h}`} preserveAspectRatio={cls === 'full' ? 'xMidYMin slice' : 'xMidYMax slice'} aria-hidden="true">{children}</svg>
);

/** 늘 같은 자리에 나오는 점들 */
const dots = (n: number, w: number, h: number) => Array.from({ length: n }, (_, i) => [(i * 397.3) % w, (i * i * 53.7 + i * 91) % h, 0.8 + ((i * 7) % 5) * 0.45]);

const tree = (x: number, y: number, k: number, c: string) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${k})`}><rect x="-4" y="-22" width="8" height="24" fill="#6B4A2F" /><path d="M0-104 34-52H20l22 34h-84l22-34h-14z" fill={c} /></g>
);

export const SCENERY: Record<string, ReactNode> = {
  space: (
    <Wide cls="full" h={700}>
      {dots(110, 1200, 700).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.35 + (i % 4) * 0.2} />)}
      <circle cx="1040" cy="150" r="58" fill="#D9A25F" /><path d="M986 132q54 16 109-2M984 158q56 18 113 0" stroke="#B87D3E" strokeWidth="9" fill="none" /><ellipse cx="1040" cy="152" rx="104" ry="20" fill="none" stroke="#EBD3A6" strokeWidth="7" transform="rotate(-14 1040 152)" />
    </Wide>
  ),
  sky: (
    <Wide cls="full" h={520}>
      {[[170, 70, 1.1], [900, 90, 1.4], [30, 215, 0.9], [1060, 235, 0.9], [560, 360, 1], [160, 420, 1.2]].map(([x, y, k]) => <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M0 50a26 26 0 0 1 6-51 40 40 0 0 1 76-8 30 30 0 0 1 48 20 20 20 0 0 1 0 39z" fill="#fff" opacity=".75" />)}
    </Wide>
  ),
  ground: (
    <Wide cls="bottom" h={300}>
      <path d="M0 190 150 70l110 90L420 30l170 140 130-80 180 100L1050 60l150 120v120H0z" fill="#7FA9C9" />
      <path d="M0 240q170-90 380-30t420-20 400 0v110H0z" fill="#69A85B" />
      <path d="M0 280q300-50 640-20t560-20v60H0z" fill="#4E8F47" />
    </Wide>
  ),
  forest: (
    <Wide cls="crown" h={140}>
      {[40, 120, 190, 300, 380, 470, 600, 690, 780, 880, 960, 1060, 1150].map((x, i) => tree(x, 130 + (i % 3) * 6, 0.8 + (i % 4) * 0.12, ['#2F7336', '#3B8A42', '#276030'][i % 3]))}
    </Wide>
  ),
  play: (
    <Wide cls="low" h={90}>
      <rect width="1200" height="90" fill="#58606E" /><path d="M0 45h1200" stroke="#F2F5FA" strokeWidth="6" strokeDasharray="44 34" />
    </Wide>
  ),
  home: (
    <Wide cls="roof" h={120}>
      <path d="M0 120 600 6l600 114z" fill="#A9473A" /><path d="M0 120 600 6l600 114" fill="none" stroke="#7E3128" strokeWidth="12" /><path d="M880 64V8h56v68z" fill="#7E3128" />
    </Wide>
  ),
  school: (
    <Wide cls="roof" h={120}>
      <rect y="62" width="1200" height="58" fill="#D8E2E4" /><rect y="62" width="1200" height="10" fill="#9FB4B8" />
      <path d="M520 62V22h160v40z" fill="#D8E2E4" /><circle cx="600" cy="42" r="15" fill="#fff" stroke="#1B2433" strokeWidth="4" /><path d="M600 42v-9M600 42h7" stroke="#1B2433" strokeWidth="3" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={24 + i * 85} y="84" width="46" height="24" fill="#8FC3DA" />)}
    </Wide>
  ),
  under: (
    <>
      <Wide cls="crown" h={120}><path d="M0 46q50-26 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v80H0z" fill="#3E9CC4" /><path d="M0 76q50-20 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v50H0z" fill="#2B7FA6" /></Wide>
      <Wide cls="bottom" h={260}>
        <path d="M0 50q300-50 620-10t580-20v240H0z" fill="#B98A5A" /><path d="M0 100q300-40 620-6t580-18v184H0z" fill="#8F6440" /><path d="M0 150q300-44 620-4t580-18v132H0z" fill="#A9774C" /><path d="M0 206q300-36 620-2t580-16v72H0z" fill="#6B472C" />
        <g fill="#D9BE8C" opacity=".7">{dots(30, 1200, 60).map(([x, y, r], i) => <ellipse key={i} cx={x} cy={118 + y / 3} rx={r * 5} ry={r * 3} />)}</g>
      </Wide>
    </>
  ),
};
