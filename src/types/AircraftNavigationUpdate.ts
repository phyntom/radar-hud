import type { BaseMessage } from './MessageType';

export interface AircraftNavigationUpdate extends BaseMessage {
  type: 'aircraft_navigation_update';
  id: string;
  latRadians: string;
  longRadians: string;
  posXFeet: string;
  posYFeet: string;
  altitudeFeet: string;
  altitudeAglFeet: string;
  pitchRadians: string;
  cdrateFtpsec: string;
  trueHdgRadians: string;
  targetHdgRadians: string;
  turnRateRadians: string;
  rollRadians: string;
  iasFtpsec: string;
  tasFtpsec: string;
  targetIasFtpsec: string;
  gsFtpsec: string;
  adrateFtp2sec: string;
}