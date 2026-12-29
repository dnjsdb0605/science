// 초등 과학 32단원이에요. ready인 단원만 열려요. id는 저장에 쓰니 바꾸지 않아요.
export type Term = '3-1' | '3-2' | '4-1' | '4-2' | '5-1' | '5-2' | '6-1' | '6-2';
export const TERMS: Term[] = ['3-1', '3-2', '4-1', '4-2', '5-1', '5-2', '6-1', '6-2'];
export const termName = (t: Term) => `${t[0]}학년 ${t[2]}학기`;

export type PlaceId = 'space' | 'sky' | 'forest' | 'play' | 'home' | 'school' | 'under';
/** 위(우주)에서 아래(땅속) 차례예요 */
export const PLACES: { id: PlaceId; name: string }[] = [
  { id: 'space', name: '우주' },
  { id: 'sky', name: '하늘' },
  { id: 'forest', name: '숲과 들' },
  { id: 'play', name: '놀이터와 길' },
  { id: 'home', name: '우리 집' },
  { id: 'school', name: '학교와 마을' },
  { id: 'under', name: '바다와 땅속' },
];

export type Area = '운동과 에너지' | '물질' | '생명' | '지구와 우주' | '과학과 사회';

export interface Unit {
  id: string;
  term: Term;
  /** 학기 안의 차례 1~4 */
  no: number;
  title: string;
  place: PlaceId;
  area: Area;
  ready?: true;
}

const row = (term: Term, ...list: [string, string, PlaceId, Area, 'ready'?][]): Unit[] =>
  list.map(([id, title, place, area, ready], i) => ({ id, term, no: i + 1, title, place, area, ...(ready && { ready: true as const }) }));

export const UNITS: Unit[] = [
  ...row('3-1',
    ['force', '힘과 우리 생활', 'play', '운동과 에너지', 'ready'],
    ['animal', '동물의 생활', 'forest', '생명', 'ready'],
    ['plant', '식물의 생활', 'forest', '생명', 'ready'],
    ['life', '생물의 한살이', 'forest', '생명', 'ready']),
  ...row('3-2',
    ['matter', '물체와 물질', 'home', '물질', 'ready'],
    ['sea', '지구와 바다', 'under', '지구와 우주', 'ready'],
    ['sound', '소리의 성질', 'play', '운동과 에너지', 'ready'],
    ['germ', '감염병과 건강한 생활', 'school', '과학과 사회', 'ready']),
  ...row('4-1',
    ['magnet', '자석의 이용', 'school', '운동과 에너지', 'ready'],
    ['water', '물의 상태 변화', 'home', '물질', 'ready'],
    ['land', '땅의 변화', 'under', '지구와 우주', 'ready'],
    ['micro', '다양한 생물과 우리 생활', 'forest', '생명', 'ready']),
  ...row('4-2',
    ['night', '밤하늘 관찰', 'space', '지구와 우주', 'ready'],
    ['eco', '생물과 환경', 'forest', '생명', 'ready'],
    ['gas', '여러 가지 기체', 'sky', '물질', 'ready'],
    ['climate', '기후변화와 우리 생활', 'sky', '과학과 사회', 'ready']),
  ...row('5-1',
    ['strata', '지층과 화석', 'under', '지구와 우주', 'ready'],
    ['light', '빛의 성질', 'play', '운동과 에너지', 'ready'],
    ['solution', '용해와 용액', 'home', '물질', 'ready'],
    ['body', '우리 몸의 구조와 기능', 'school', '생명', 'ready']),
  ...row('5-2',
    ['mixture', '혼합물의 분리', 'home', '물질', 'ready'],
    ['weather', '날씨와 우리 생활', 'sky', '지구와 우주', 'ready'],
    ['heat', '열과 우리 생활', 'home', '운동과 에너지', 'ready'],
    ['energy', '자원과 에너지', 'school', '과학과 사회', 'ready']),
  ...row('6-1',
    ['acid', '산과 염기', 'home', '물질', 'ready'],
    ['motion', '물체의 운동', 'play', '운동과 에너지', 'ready'],
    ['plantbody', '식물의 구조와 기능', 'forest', '생명', 'ready'],
    ['earth', '지구의 운동', 'space', '지구와 우주', 'ready']),
  ...row('6-2',
    ['season', '계절의 변화', 'space', '지구와 우주', 'ready'],
    ['burn', '물질의 연소', 'home', '물질', 'ready'],
    ['electric', '전기의 이용', 'school', '운동과 에너지', 'ready'],
    ['career', '과학과 나의 진로', 'school', '과학과 사회', 'ready']),
];
