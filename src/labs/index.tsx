import type { ComponentType } from 'react';
import type { LabProps } from './kit.tsx';
import { Push, Scale, Seesaw, Tools } from './force.tsx';
import { Compass, Device, Poles, Reach, Stick } from './magnet.tsx';
import { Cliff, Fossil, Layers, Past, Rocks } from './strata.tsx';
import { Indicator, Mix, React_, Use } from './acid.tsx';

/** 실험 이름(LabInfo.id)과 화면을 이어요 */
export const LABS: Record<string, ComponentType<LabProps>> = {
  push: Push, seesaw: Seesaw, scale: Scale, tools: Tools,
  stick: Stick, reach: Reach, poles: Poles, compass: Compass, device: Device,
  cliff: Cliff, layers: Layers, rocks: Rocks, fossil: Fossil, past: Past,
  indicator: Indicator, react: React_, mix: Mix, use: Use,
};
