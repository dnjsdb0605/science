import type { UnitContent } from './types.ts';
import { force } from './units/force.ts';
import { animal } from './units/animal.ts';
import { light } from './units/light.ts';
import { magnet } from './units/magnet.ts';
import { motion } from './units/motion.ts';
import { strata } from './units/strata.ts';
import { water } from './units/water.ts';
import { acid } from './units/acid.ts';

/** 열린 단원의 내용. 새 단원은 여기에 더하고 curriculum.ts에 'ready'를 넣어요 */
export const CONTENT: Record<string, UnitContent> = { force, animal, magnet, water, strata, light, acid, motion };
