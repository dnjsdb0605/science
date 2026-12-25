/** 활동 틀 여덟 가지 가운데 화면에서 하는 일곱 가지 (카드는 인쇄해요) */
export type LabKind = '조절' | '관찰' | '분류' | '순서' | '연결' | '기록' | '설계';

export interface LabInfo {
  /** labs/index.tsx의 이름과 같아요 */
  id: string;
  kind: LabKind;
  /** 성취기준 번호 */
  code: string;
  title: string;
  /** 무엇을 하면 되는지 */
  mission: string;
  /** 다 하면 수첩에 붙는 한 줄 */
  found: string;
  /** 화면 실험이 진짜와 다른 점 */
  differs: string;
}

export interface Table {
  head: string[];
  rows: string[][];
}

export interface Question {
  id: string;
  /** know: 알게 된 것 · inquiry: 결과를 읽거나 실험을 짜는 탐구 문제 */
  kind: 'know' | 'inquiry';
  code: string;
  ask: string;
  table?: Table;
  choices: string[];
  answer: string;
  why: string;
}

/** 알게 된 것 문장. text의 __ 자리에 답이 들어가요 */
export interface Sentence {
  text: string;
  options: string[];
  answer: string;
}

/** 인쇄하는 카드 */
export interface Card {
  title: string;
  /** 어디서 누구와 하는지 */
  where: string;
  needs: string[];
  steps: string[];
  /** 안전 약속 */
  safe: string[];
  /** 빈칸 표. 빈 글자는 학생이 채우는 칸이에요 */
  table: Table;
  /** 다 하고 쓰는 물음 */
  think: string[];
}

export interface UnitContent {
  id: string;
  standards: { code: string; text: string }[];
  wonder: { scene: string; ask: string; options: string[]; result: string };
  labs: LabInfo[];
  sentences: Sentence[];
  questions: Question[];
  cards: Card[];
  teacher: { ask: string[]; mistakes: { think: string; help: string }[] };
}
