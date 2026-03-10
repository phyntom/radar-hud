import type { BaseMessage } from "./MessageType";

export interface RunwayDefinition extends BaseMessage {
  type: 'runway_definition';
  name: string;
  radStartLat: string;
  radStartLong: string;
  radEndLat: string;
  radEndLong: string;
}
