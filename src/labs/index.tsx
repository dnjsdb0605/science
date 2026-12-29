import type { ComponentType } from 'react';
import type { LabProps } from './kit.tsx';
import { Push, Scale, Seesaw, Tools } from './force.tsx';
import { Body, Borrow, Gadget, Group, Webfoot } from './animal.tsx';
import { Compass, Device, Poles, Reach, Stick } from './magnet.tsx';
import { Catcher, Dew, Dryboil, Freeze, States } from './water.tsx';
import { Bend, Darkbox, Lenswork, Mirror, Optic, Straight } from './light.tsx';
import { Brake, Guard, Place, Promise_, Speed } from './motion.tsx';
import { Habitat, Inside, Leaf, Mimic, Pond, Product } from './plant.tsx';
import { Effect, Igneous, Model, Quake, River, Stream, Volcano } from './land.tsx';
import { Dissolve, Howmuch, Life, Thick, Warm, Weigh } from './solution.tsx';
import { Cell, Leaflight, Leafwater, Organ, Root, Stem, Waterway } from './plantbody.tsx';
import { Cliff, Fossil, Layers, Past, Rocks } from './strata.tsx';
import { Indicator, Mix, React_, Use } from './acid.tsx';
import { Bean, Butterfly, Grow, Pupa, Sprout, Stages, Years } from './life.tsx';
import { Bacteria, Biotech, Fungi, Impact, Kinds, Moldy, Protist } from './micro.tsx';
import { Arm, Blood, Bones, Breath, Care, Digest, Exercise, Parts } from './body.tsx';
import { Cause, Chair, Daynight, Orbit, Starpath, Sunpath } from './earth.tsx';
import { Bendfloat, Cupair, Pour, Scratch, Sortmat, Sortstate, Useful } from './matter.tsx';
import { Moondays, Moonface, Moonorder, Planets, Planetsort, Polaris, Starplanet } from './night.tsx';
import { Cleanup, Funnel, Mixwhat, Oil, Saltsand, Sieve } from './mixture.tsx';
import { Angle, Dayheight, Lamp, Seasonsort, Tilt, Yearlong } from './season.tsx';
import { Airround, Coast, Globe, Landsea, Mudflat, Saltleft, Tide } from './sea.tsx';
import { Ecosort, Foodchain, Foodweb, Nutrient, Pollute, Protect, Webloss } from './eco.tsx';
import { Dewfog, Dewsort, Highlow, Seabreeze, Weatherlife, Weatherlog } from './weather.tsx';
import { Afterburn, Candlejar, Changesort, Co2care, Flame, Ignite, Putout } from './burn.tsx';
import { Forktouch, Loudness, Pitch, Quiet, Soundsort, Through } from './sound.tsx';
import { Airtoy, Airweigh, Bottleheat, Gaskind, Gaslife, Gastest, Syringe } from './gas.tsx';
import { Conduct, Convect, Keepwarm, Readtemp, Thermopick, Touchtemp, Waysort } from './heat.tsx';
import { Batteries, Conductor, Emagnet, Emuse, Esafe, Litornot, Wirelight } from './electric.tsx';
import { Coughway, Germkind, Germrule, Germway, Glitter, Spread, Washorder } from './germ.tsx';
import { Actday, Climateeffect, Coolplay, Heatlog, Humanact, Oddweather, Searise } from './climate.tsx';
import { Canloop, Ecohome, Renew, Ressort, Savesort, Shrink, Sunwind } from './energy.tsx';
import { Futurefix, Jobask, Jobsci, Limits, Mycareer, Popchart, Solvestep } from './career.tsx';

/** 실험 이름(LabInfo.id)과 화면을 이어요 */
export const LABS: Record<string, ComponentType<LabProps>> = {
  push: Push, seesaw: Seesaw, scale: Scale, tools: Tools,
  group: Group, body: Body, webfoot: Webfoot, borrow: Borrow, gadget: Gadget,
  stick: Stick, reach: Reach, poles: Poles, compass: Compass, device: Device,
  states: States, freeze: Freeze, dryboil: Dryboil, dew: Dew, catcher: Catcher,
  darkbox: Darkbox, straight: Straight, mirror: Mirror, bend: Bend, lenswork: Lenswork, optic: Optic,
  place: Place, speed: Speed, brake: Brake, guard: Guard, promise: Promise_,
  leaf: Leaf, habitat: Habitat, pond: Pond, inside: Inside, mimic: Mimic, product: Product,
  stream: Stream, river: River, volcano: Volcano, model: Model, igneous: Igneous, effect: Effect, quake: Quake,
  dissolve: Dissolve, weigh: Weigh, howmuch: Howmuch, warm: Warm, thick: Thick, life: Life,
  cell: Cell, root: Root, stem: Stem, leafwater: Leafwater, leaflight: Leaflight, organ: Organ, waterway: Waterway,
  cliff: Cliff, layers: Layers, rocks: Rocks, fossil: Fossil, past: Past,
  indicator: Indicator, react: React_, mix: Mix, use: Use,
  butterfly: Butterfly, pupa: Pupa, stages: Stages, sprout: Sprout, grow: Grow, bean: Bean, years: Years,
  fungi: Fungi, moldy: Moldy, protist: Protist, bacteria: Bacteria, kinds: Kinds, impact: Impact, biotech: Biotech,
  bones: Bones, arm: Arm, digest: Digest, breath: Breath, blood: Blood, parts: Parts, exercise: Exercise, care: Care,
  sunpath: Sunpath, starpath: Starpath, chair: Chair, daynight: Daynight, orbit: Orbit, cause: Cause,
  scratch: Scratch, bendfloat: Bendfloat, sortmat: Sortmat, pour: Pour, cupair: Cupair, sortstate: Sortstate, useful: Useful,
  moonface: Moonface, moondays: Moondays, moonorder: Moonorder, planets: Planets, planetsort: Planetsort, starplanet: Starplanet, polaris: Polaris,
  mixwhat: Mixwhat, sieve: Sieve, oil: Oil, saltsand: Saltsand, funnel: Funnel, cleanup: Cleanup,
  angle: Angle, dayheight: Dayheight, yearlong: Yearlong, lamp: Lamp, tilt: Tilt, seasonsort: Seasonsort,
  airround: Airround, coast: Coast, globe: Globe, landsea: Landsea, mudflat: Mudflat, saltleft: Saltleft, tide: Tide,
  ecosort: Ecosort, foodchain: Foodchain, foodweb: Foodweb, nutrient: Nutrient, pollute: Pollute, protect: Protect, webloss: Webloss,
  dewfog: Dewfog, dewsort: Dewsort, highlow: Highlow, seabreeze: Seabreeze, weatherlife: Weatherlife, weatherlog: Weatherlog,
  afterburn: Afterburn, candlejar: Candlejar, changesort: Changesort, co2care: Co2care, flame: Flame, ignite: Ignite, putout: Putout,
  forktouch: Forktouch, loudness: Loudness, pitch: Pitch, quiet: Quiet, soundsort: Soundsort, through: Through,
  airtoy: Airtoy, airweigh: Airweigh, bottleheat: Bottleheat, gaskind: Gaskind, gaslife: Gaslife, gastest: Gastest, syringe: Syringe,
  conduct: Conduct, convect: Convect, keepwarm: Keepwarm, readtemp: Readtemp, thermopick: Thermopick, touchtemp: Touchtemp, waysort: Waysort,
  batteries: Batteries, conductor: Conductor, emagnet: Emagnet, emuse: Emuse, esafe: Esafe, litornot: Litornot, wirelight: Wirelight,
  coughway: Coughway, germkind: Germkind, germrule: Germrule, germway: Germway, glitter: Glitter, spread: Spread, washorder: Washorder,
  actday: Actday, climateeffect: Climateeffect, coolplay: Coolplay, heatlog: Heatlog, humanact: Humanact, oddweather: Oddweather, searise: Searise,
  canloop: Canloop, ecohome: Ecohome, renew: Renew, ressort: Ressort, savesort: Savesort, shrink: Shrink, sunwind: Sunwind,
  futurefix: Futurefix, jobask: Jobask, jobsci: Jobsci, limits: Limits, mycareer: Mycareer, popchart: Popchart, solvestep: Solvestep,
};
