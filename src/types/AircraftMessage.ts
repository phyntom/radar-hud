import type { AircraftMode, WeightCategory, AircraftClass } from "./Aircraft";
import type { BaseMessage } from "./BaseMessage";

export interface AircraftNavigationUpdate extends BaseMessage {
  type: "aircraft_navigation_update";
  id: string;
  lat_radians: string;
  long_radians: string;
  pos_x_feet: string;
  pos_y_feet: string;
  altitude_feet: string;
  altitude_agl_feet: string;
  pitch_radians: string;
  cdrate_ftpsec: string;
  true_hdg_radians: string;
  target_hdg_radians: string;
  turn_rate_radians: string;
  roll_radians: string;
  ias_ftpsec: string;
  tas_ftpsec: string;
  target_ias_ftpsec: string;
}

export interface SeparationDistances {
  with_light: string;
  with_medium: string;
  with_heavy: string;
}

export interface AircraftDynamicUpdate extends BaseMessage {
  type: "aircraft_dynamic_update";
  id: string;
  callsign: string;
  mode: AircraftMode;
  altimeter: string;
  intention: string;
  landing_area: string;
  leader_id: string;
  profile_type: string;
  position_idx: string;
  classification: string;
  approach_type: string;
  pattern_join_type: string;
  actual_intention: string;
  reported_intention: string;
  further_intention: string;
  state: string;
  circuit_type: string;
  current_leg: string;
  circuit_direction: "L" | "R";
  "assigned default pattern": string;
  "assigned military pattern": string;
  separation_distances: SeparationDistances;
  downwind_type: string;
}

export interface AircraftStaticUpdate extends BaseMessage {
  type: "aircraft_static_update";
  id: string;
  weight_category: WeightCategory;
  aircraft_type: string;
  specifier: string;
  class: AircraftClass;
}
