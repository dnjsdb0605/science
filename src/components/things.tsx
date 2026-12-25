// 단원마다 물건 하나. 땅속에서 우주까지 그림 속에 놓여요. 칸은 100×100이에요.
import type { ReactNode } from 'react';

const K = '#1B2433';
const line = { fill: 'none', stroke: K, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const s = { stroke: K, strokeWidth: 3, strokeLinejoin: 'round' } as const;

const THINGS: Record<string, ReactNode> = {
  // 우주
  night: <><circle cx="50" cy="50" r="36" fill="#F3E7B3" {...s} /><g fill="#D9C98A"><circle cx="38" cy="38" r="8" /><circle cx="62" cy="58" r="11" /><circle cx="36" cy="66" r="5" /><circle cx="64" cy="32" r="4" /></g></>,
  earth: <><ellipse cx="50" cy="54" rx="46" ry="14" {...line} stroke="#FFD23F" strokeDasharray="5 7" /><circle cx="50" cy="50" r="28" fill="#4FA3E0" {...s} /><path d="M34 38q10-10 20-6t2 12-14 4-4 12-8-4 4-18zM60 56q12-4 14 2-4 12-14 14t0-16z" fill="#6DBB5E" /><path d="M39 17 61 83" {...line} stroke="#EA4335" /></>,
  season: <><circle cx="50" cy="50" r="13" fill="#FFC42E" {...s} /><ellipse cx="50" cy="50" rx="42" ry="26" {...line} stroke="#C9D3E6" strokeWidth="2" />{[[8, 50, '#F7A8C0'], [50, 24, '#57B65A'], [92, 50, '#E88A35'], [50, 76, '#EAF4FF']].map(([x, y, c]) => <circle key={c} cx={x} cy={y} r="8" fill={c as string} {...s} />)}</>,
  // 하늘
  gas: <><path d="M50 72q-28-14-28-38a28 28 0 0 1 56 0q0 24-28 38z" fill="#EA4335" {...s} /><path d="M36 30q2-9 11-11" {...line} stroke="#fff" /><path d="M50 72q-7 8 0 14t-2 11" {...line} /></>,
  climate: <><rect x="40" y="10" width="20" height="62" rx="10" fill="#fff" {...s} /><circle cx="50" cy="78" r="15" fill="#EA4335" {...s} /><path d="M50 76V34" stroke="#EA4335" strokeWidth="9" strokeLinecap="round" /><path d="M64 24h12M64 38h8M64 52h12" {...line} /></>,
  weather: <><circle cx="66" cy="34" r="17" fill="#FFC42E" {...s} /><path d="M24 70a15 15 0 0 1 1-30 20 20 0 0 1 38 4 13 13 0 0 1 5 26z" fill="#fff" {...s} /><path d="M32 80l-3 9M48 80l-3 9M64 80l-3 9" {...line} stroke="#2F7FC4" /></>,
  // 숲과 들
  animal: <><path d="M24 62q0-24 28-24 24 0 28 18l10 2-8 8q-4 14-28 14T24 62z" fill="#C98A4B" {...s} /><path d="M36 40 32 18l14 16M60 39l8-20 8 24" fill="#C98A4B" {...s} /><circle cx="64" cy="55" r="3.5" fill={K} /><path d="M34 79v10M62 79v10" {...line} /></>,
  plant: <><path d="M50 92V48" {...line} stroke="#2F7336" strokeWidth="5" /><path d="M50 66q-24 2-28-18 22-4 28 18zM50 56q2-24 28-26 0 24-28 26z" fill="#6DBB5E" {...s} /><path d="M50 48q-10-20 0-34 10 14 0 34z" fill="#8FD07E" {...s} /></>,
  life: <><path d="M50 34q-32-30-38-2 0 20 34 22-22 6-18 20 12 12 22-14 10 26 22 14 4-14-18-20 34-2 34-22-6-28-38 2z" fill="#F5F0DC" {...s} /><path d="M50 30v42M50 30l-8-14M50 30l8-14" {...line} /><circle cx="28" cy="34" r="4" fill={K} /><circle cx="72" cy="34" r="4" fill={K} /></>,
  micro: <><path d="M14 54q0-36 36-36t36 36z" fill="#D9573F" {...s} /><g fill="#fff"><circle cx="34" cy="38" r="6" /><circle cx="56" cy="30" r="5" /><circle cx="70" cy="44" r="5" /></g><path d="M40 54q4 18-2 34h24q-6-16-2-34z" fill="#F5F0DC" {...s} /></>,
  eco: <><circle cx="26" cy="70" r="13" fill="#6DBB5E" {...s} /><circle cx="72" cy="72" r="13" fill="#F0B23C" {...s} /><circle cx="50" cy="26" r="15" fill="#C98A4B" {...s} /><path d="M41 69h15m-5-5 6 5-6 5M66 58 58 42m-1 7 0-8 7 3M32 57l8-16m1 8 0-9-8 4" {...line} /></>,
  plantbody: <><path d="M12 62h76" {...line} stroke="#7A4A25" /><path d="M50 62V30" {...line} stroke="#2F7336" strokeWidth="5" /><path d="M50 62v28M50 70 34 84M50 70l16 14M50 80l-8 12" {...line} stroke="#B98A5A" /><path d="M50 50q-20 2-24-12 18-4 24 12z" fill="#6DBB5E" {...s} />{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="50" cy="13" rx="6" ry="9" fill="#F29BB4" {...s} strokeWidth="2" transform={`rotate(${r} 50 23)`} />)}<circle cx="50" cy="23" r="6" fill="#FFC42E" {...s} strokeWidth="2" /></>,
  // 놀이터와 길
  force: <><path d="M50 58 36 88h28z" fill="#4FA3E0" {...s} /><path d="M6 72 94 40" {...line} strokeWidth="7" stroke="#EA4335" /><rect x="8" y="46" width="22" height="22" rx="3" fill="#F0B23C" {...s} transform="rotate(-20 19 57)" /><rect x="74" y="24" width="14" height="14" rx="3" fill="#F0B23C" {...s} transform="rotate(-20 81 31)" /></>,
  sound: <><ellipse cx="42" cy="38" rx="28" ry="11" fill="#FBF6E6" {...s} /><path d="M14 38v32q0 11 28 11t28-11V38q0 11-28 11T14 38z" fill="#EA4335" {...s} /><path d="M20 50l10 26M36 53l6 27M50 54l6 24M62 49l6 20" {...line} stroke="#fff" /><path d="M80 34q8 12 0 26M88 26q14 20 0 42" {...line} /></>,
  light: <><path d="M10 40h34l14-10v40L44 60H10z" fill="#3C4A63" {...s} /><path d="M58 30 94 14v72L58 70z" fill="#FFE27A" /><path d="M24 40v-6h12v6" {...line} /></>,
  motion: <><circle cx="24" cy="66" r="17" fill="#fff" {...s} /><circle cx="76" cy="66" r="17" fill="#fff" {...s} /><path d="M24 66 40 36h28l8 30M40 36l12 30H24M52 66 68 36M34 32h12M66 28h10" {...line} stroke="#1668A8" /></>,
  // 우리 집
  matter: <><path d="M24 34h40v38q0 14-20 14T24 72z" fill="#fff" {...s} /><path d="M64 42h8q10 0 10 12t-18 14" {...line} /><path d="M32 24q-4-6 2-12M46 24q-4-6 2-12" {...line} stroke="#8894A8" /><path d="M24 48h40" {...line} stroke="#4FA3E0" strokeWidth="6" /></>,
  water: <><path d="M26 26h48l-7 60H33z" fill="#DFF1FB" {...s} /><path d="M29 48h42l-4 38H33z" fill="#7FC4EE" /><rect x="36" y="36" width="15" height="15" rx="2" fill="#fff" {...s} transform="rotate(12 43 43)" /><rect x="54" y="42" width="13" height="13" rx="2" fill="#fff" {...s} transform="rotate(-14 60 48)" /></>,
  solution: <><path d="M28 18h44M32 18v60q0 10 18 10t18-10V18" fill="#fff" {...s} /><path d="M34 44h32v34q0 8-16 8t-16-8z" fill="#F4B6A4" /><path d="M74 8 54 74" {...line} stroke="#8894A8" strokeWidth="4" /></>,
  mixture: <><path d="M16 26h68L56 58v26l-12 6V58z" fill="#E3E9F2" {...s} /><g fill="#B98A5A"><circle cx="38" cy="36" r="4" /><circle cx="52" cy="40" r="5" /><circle cx="62" cy="34" r="3.5" /></g><path d="M50 94v2" {...line} stroke="#4FA3E0" /></>,
  heat: <><path d="M20 44h52v30q0 12-26 12T20 74z" fill="#8894A8" {...s} /><path d="M16 44h60M72 52h16M40 44v-6h12v6" {...line} /><path d="M34 28q-5-7 0-14M48 26q-5-7 0-14M62 28q-5-7 0-14" {...line} stroke="#EA4335" /></>,
  acid: <><path d="M40 12h20M43 12v26L20 78q-4 10 8 10h44q12 0 8-10L57 38V12" fill="#fff" {...s} /><path d="M34 56h32l12 22q3 8-6 8H28q-9 0-6-8z" fill="#B0428F" /><g fill="#fff"><circle cx="42" cy="70" r="4" /><circle cx="56" cy="76" r="5" /><circle cx="54" cy="63" r="3" /></g></>,
  burn: <><rect x="36" y="46" width="28" height="42" rx="3" fill="#F5F0DC" {...s} /><path d="M50 46v-8" {...line} /><path d="M50 40q-14-8-6-20 2 5 5 5-1-9 5-15 0 9 6 14 6 10-10 16z" fill="#FF9F2E" {...s} /></>,
  // 학교와 마을
  germ: <><path d="M24 40h34v40q0 8-8 8H32q-8 0-8-8z" fill="#7FC4EE" {...s} /><path d="M34 40V28h14v12M41 28V18h18v8" {...line} /><path d="M66 60q12-8 20 2t-4 18-20-2 4-18z" fill="#fff" {...s} /><circle cx="78" cy="44" r="6" fill="#fff" {...s} strokeWidth="2" /><circle cx="70" cy="30" r="4" fill="#fff" {...s} strokeWidth="2" /></>,
  magnet: <><path d="M18 14v36a32 32 0 0 0 64 0V14H62v36a12 12 0 0 1-24 0V14z" fill="#EA4335" {...s} /><path d="M18 14h20v18H18zM62 14h20v18H62z" fill="#E3E9F2" {...s} /></>,
  body: <><path d="M28 24q-8-12 4-14 6 2 8 10l26 48q12-4 16 4 2 10-10 10 0 12-10 10-8-4-4-16L32 30" fill="#FBF6E6" {...s} /></>,
  energy: <><path d="M46 92l3-48h4l3 48z" fill="#fff" {...s} />{[0, 120, 240].map((r) => <path key={r} d="M50 42q-9-20 1-36 8 14 0 36z" fill="#fff" {...s} transform={`rotate(${r} 50 42)`} />)}<circle cx="50" cy="42" r="5" fill="#FFC42E" {...s} /></>,
  electric: <><path d="M50 10a27 27 0 0 1 16 48q-4 4-4 10H38q0-6-4-10A27 27 0 0 1 50 10z" fill="#FFE27A" {...s} /><path d="M38 68h24v12q0 8-12 8t-12-8zM38 75h24" fill="#8894A8" {...s} /><path d="M42 66V44l8 8 8-8v22" {...line} /></>,
  career: <><rect x="12" y="34" width="76" height="48" rx="6" fill="#C98A4B" {...s} /><path d="M36 34v-8q0-6 6-6h16q6 0 6 6v8M12 54h76" {...line} /><rect x="43" y="48" width="14" height="13" rx="2" fill="#FFC42E" {...s} /></>,
  // 바다와 땅속
  sea: <><path d="M6 60q11-10 22 0t22 0 22 0 22 0v28H6z" fill="#3E9CC4" {...s} /><path d="M50 52V16l24 32H50zM46 52V26L30 48z" fill="#fff" {...s} /><path d="M24 54h54l-8 12H32z" fill="#EA4335" {...s} /></>,
  land: <><path d="M6 88 38 34h24l32 54z" fill="#8A6A55" {...s} /><path d="M38 34h24l6 12-8 8-8-8-8 14-10-12z" fill="#EA4335" {...s} /><path d="M50 30q-14-4-8-14 6-8 14-2 14 2 6 14z" fill="#C6CCD6" {...s} /></>,
  strata: <><path d="M50 50m0 0a6 6 0 1 1 8 8 15 15 0 1 1-20-16 25 25 0 1 1 6 46" {...line} stroke="none" /><path d="M50 14a36 36 0 1 0 36 36c0-18-13-30-29-30S30 32 30 48s11 24 23 24 19-9 19-19-7-15-15-15-12 6-12 13" fill="#D9BE8C" {...s} /><path d="M50 14l4 8M29 21l6 7M15 42l15 3M17 64l15-7M34 82l6-13M58 85l-2-13M78 72 67 65" {...line} strokeWidth="2" /></>,
};

export const hasThing = (id: string) => id in THINGS;

export function Thing({ id }: { id: string }) {
  return <svg className="thing-art" viewBox="0 0 100 100" aria-hidden="true">{THINGS[id]}</svg>;
}
