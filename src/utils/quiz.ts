import type { Question } from '../data/types.ts';
import { shuffle } from './deck.ts';

export const ROUND = 10;
/** 한 판에 꼭 들어가는 탐구 문제 수 (계획: 4문제 이상) */
export const INQUIRY = 5;

/** 탐구 문제 다섯, 알게 된 것 다섯을 섞어 한 판을 만들어요. 보기 순서도 섞어요. */
export function makeRound(pool: readonly Question[]): Question[] {
  const pick = (kind: Question['kind'], n: number) => shuffle(pool.filter((q) => q.kind === kind)).slice(0, n);
  return shuffle([...pick('inquiry', INQUIRY), ...pick('know', ROUND - INQUIRY)]).map((q) => ({ ...q, choices: shuffle(q.choices) }));
}
