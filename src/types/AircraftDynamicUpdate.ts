import type { AircraftMode } from './Aircraft';
import type { BaseMessage } from './MessageType';

export type ProfileType =
  | 'profileIFRDeparture'
  | 'profileVFRArrival'
  | 'profileIFRArrival'
  | 'profileVFRDeparture';

  export type IntentionType =
  | 'No intention'
  | 'Land'
  | 'Low approach'
  | 'Touch and go'
  | 'No intention'
  | 'Left Low Close Pattern'
  | 'Right Low Close Pattern'
  | 'Low Close Pattern';

export type ApproachType = 'No approach' | string

export type PatternJoinType = 'None' | 'Short final' | string;

export type CircuitDirection = 'L' | 'R';

export type DownwindType = 'regular' | string;

export interface SeparationDistances {
  withLight: string;
  withMedium: string;
  withHeavy: string;
}



export interface AircraftDynamicUpdate extends BaseMessage {
  type: 'aircraft_dynamic_update';
  id: string;
  callsign: string;
  mode: AircraftMode;
  altimeter: string;
  intention: string;
  landingArea: string;
  leaderId: string;
  profileType: ProfileType;
  positionIdx: string;
  classification: string;
  approachType: ApproachType;
  patternJoinType: PatternJoinType;
  actualIntention: IntentionType;
  reportedIntention: IntentionType;
  furtherIntention: IntentionType;
  state: string;
  circuitType: string;
  currentLeg: string;
  circuitDirection: CircuitDirection;
  assignedDefaultPattern: string;
  assignedMilitaryPattern: string;
  separationDistances: SeparationDistances;
  downwindType: DownwindType;
}