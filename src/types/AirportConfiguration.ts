import type { BaseMessage } from "./MessageType";

export interface AirportConfiguration extends BaseMessage {
  type: 'airport_configuration';
  ftLevel: string;
  radCenterLat: string;
  radCenterLong: string;
  degMagneticVariation: string;
  msecZuluOffset: string;
}