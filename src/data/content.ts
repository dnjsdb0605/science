import type { UnitContent } from './types.ts';
import { force } from './units/force.ts';
import { magnet } from './units/magnet.ts';
import { strata } from './units/strata.ts';
import { acid } from './units/acid.ts';

/** 열린 단원의 내용. 새 단원은 여기에 더하고 curriculum.ts에 'ready'를 넣어요 */
export const CONTENT: Record<string, UnitContent> = { force, magnet, strata, acid };
