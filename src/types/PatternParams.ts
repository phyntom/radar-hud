import type { BaseMessage } from './MessageType';

export interface PatternLegParams {
  downwindDistance: string;
  altitude: string;
  crosswindDistance?: string;
  finalDistance: string;
  baseDistance: string;
  straightInDistance?: string;
  offsetDistance?: string;
  breakLocation?: string;
}

export interface PatternDirectionParams {
  left: PatternLegParams;
  right: PatternLegParams;
}

export interface GenericPatternParams extends BaseMessage {
  type: 'generic_pattern_params';
  name: string;
  airport: string;
  runway: string;
  regular: PatternDirectionParams;
  outsideDownwind: PatternDirectionParams;
  lowClosed: PatternDirectionParams;
}

export interface MilitaryOverheadParams {
  initialAltitude: string;
  initialDistance: string;
  shortInitialDistance: string;
  defaultDirection: 'L' | 'R';
  left: PatternLegParams;
  right: PatternLegParams;
}

export interface MilitaryPatternParams extends BaseMessage {
  type: 'military_pattern_params';
  name: string;
  airport: string;
  runway: string;
  overhead: MilitaryOverheadParams;
}