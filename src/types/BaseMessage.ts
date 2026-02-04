export interface BaseMessage {
  type: MessageType;
  msecTime: string;
}

export type MessageType =
  | "weather_update"
  | "airport_configuration"
  | "runway_definition"
  | "generic_pattern_params"
  | "military_pattern_params"
  | "aircraft_navigation_update"
  | "aircraft_dynamic_update"
  | "aircraft_static_update";
