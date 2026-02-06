import type { CircuitDirection, SeparationDistances } from "./AircraftDynamicUpdate";

export type WeightCategory = 'L' | 'M' | 'H';

export type AircraftClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export type AircraftMode = 'ground' | 'airborne';


export interface Aircraft {
  id: string;
  callsign: string;
  weightCategory: WeightCategory;
  aircraftType: string;
  specifier: string;
  class: AircraftClass;

  // Navigation state
  latRadians: number;
  longRadians: number;
  posXFeet: number;
  posYFeet: number;
  altitudeFeet: number;
  altitudeAglFeet: number;
  pitchRadians: number;
  trueHdgRadians: number;
  targetHdgRadians: number;
  turnRateRadians: number;
  rollRadians: number;
  iasFtpsec: number;
  tasFtpsec: number;
  gsFtpsec: number;

  // Dynamic state
  mode: AircraftMode;
  landingArea: string;
  circuitDirection: CircuitDirection;
  separationDistances: SeparationDistances;
}
