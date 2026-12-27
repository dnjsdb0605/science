import type { UnitContent } from './types.ts';
import { force } from './units/force.ts';
import { animal } from './units/animal.ts';
import { body } from './units/body.ts';
import { earth } from './units/earth.ts';
import { life } from './units/life.ts';
import { micro } from './units/micro.ts';
import { land } from './units/land.ts';
import { light } from './units/light.ts';
import { magnet } from './units/magnet.ts';
import { motion } from './units/motion.ts';
import { plant } from './units/plant.ts';
import { plantbody } from './units/plantbody.ts';
import { solution } from './units/solution.ts';
import { strata } from './units/strata.ts';
import { water } from './units/water.ts';
import { acid } from './units/acid.ts';
import { matter } from './units/matter.ts';
import { night } from './units/night.ts';
import { mixture } from './units/mixture.ts';
import { season } from './units/season.ts';
import { sea } from './units/sea.ts';
import { eco } from './units/eco.ts';
import { weather } from './units/weather.ts';
import { burn } from './units/burn.ts';

/** 열린 단원의 내용. 새 단원은 여기에 더하고 curriculum.ts에 'ready'를 넣어요 */
export const CONTENT: Record<string, UnitContent> = { force, animal, plant, life, magnet, water, land, micro, strata, light, solution, body, acid, motion, plantbody, earth, matter, night, mixture, season, sea, eco, weather, burn };
