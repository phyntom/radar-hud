import type {
  AircraftNavigationUpdate,
  AircraftDynamicUpdate,
  AircraftStaticUpdate,
} from "./AircraftMessage";
import type { AirportConfiguration } from "./AirportConfiguration";
import type { RunwayDefinition } from "./RunwayDefinition";
import type { WeatherUpdate } from "./WeatherUpdate";

export type SimMessage =
  | WeatherUpdate
  | AirportConfiguration
  | RunwayDefinition
  | AircraftNavigationUpdate
  | AircraftDynamicUpdate
  | AircraftStaticUpdate;
