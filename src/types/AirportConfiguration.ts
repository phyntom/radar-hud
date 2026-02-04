import type { BaseMessage } from "./BaseMessage";

export interface AirportConfiguration extends BaseMessage {
  type: "airport_configuration";
  ftLevel: string;
  radCenterLat: string;
  radCenterLong: string;
  degMagneticVariation: string;
  msecZuluOffset: string;
}
