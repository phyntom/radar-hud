import type { Aircraft, WeightCategory, AircraftClass } from "@/types/Aircraft";
import type {
  AircraftNavigationUpdate,
  AircraftDynamicUpdate,
  AircraftStaticUpdate,
} from "@/types/AircraftMessage";
import type { AirportConfiguration } from "@/types/AirportConfiguration";
import type { SimMessage } from "@/types/SimMessage";

// Airport configuration (set from data)
let airportConfig: AirportConfiguration | null = null;
const RADAR_RANGE_FEET = 60000; // ~10nm radius

// Store partial aircraft data until we have all pieces
const aircraftCache = new Map<string, Partial<Aircraft>>();

export function parseSimLine(line: string): SimMessage | null {
  const trimmed = line.trim();

  // Skip empty lines and start_time header
  if (!trimmed || trimmed.startsWith("start_time:")) {
    return null;
  }

  try {
    return JSON.parse(trimmed) as SimMessage;
  } catch {
    return null;
  }
}

export function processMessage(message: SimMessage): void {
  switch (message.type) {
    case "airport_configuration":
      airportConfig = message;
      break;
    case "aircraft_navigation_update":
      processNavUpdate(message);
      break;
    case "aircraft_dynamic_update":
      processDynamicUpdate(message);
      break;
    case "aircraft_static_update":
      processStaticUpdate(message);
      break;
  }
}

function processNavUpdate(nav: AircraftNavigationUpdate): void {
  const existing = aircraftCache.get(nav.id) || createDefaultAircraft(nav.id);

  // Convert feet position to radar coordinates (-1 to 1)
  const posX = parseFloat(nav.pos_x_feet);
  const posY = parseFloat(nav.pos_y_feet);

  existing.posXFeet = posX;
  existing.posYFeet = posY;
  existing.x = posX / RADAR_RANGE_FEET;
  existing.y = posY / RADAR_RANGE_FEET;

  existing.latRadians = parseFloat(nav.lat_radians);
  existing.longRadians = parseFloat(nav.long_radians);
  existing.altitudeFeet = parseFloat(nav.altitude_feet);
  existing.altitudeAglFeet = parseFloat(nav.altitude_agl_feet);
  existing.heading = parseFloat(nav.true_hdg_radians);
  existing.targetHeading = parseFloat(nav.target_hdg_radians);
  existing.turnRate = parseFloat(nav.turn_rate_radians);
  existing.iasFtpsec = parseFloat(nav.ias_ftpsec);
  existing.tasFtpsec = parseFloat(nav.tas_ftpsec);

  // Normalized altitude for display (0-1, assuming max 40000ft)
  existing.altitude = Math.min(1, Math.max(0.1, existing.altitudeFeet / 40000));
  existing.strength = 0.5 + existing.altitude * 0.5;

  aircraftCache.set(nav.id, existing);
}

function processDynamicUpdate(dyn: AircraftDynamicUpdate): void {
  const existing = aircraftCache.get(dyn.id) || createDefaultAircraft(dyn.id);

  existing.callsign = dyn.callsign;
  existing.mode = dyn.mode;
  existing.intention = dyn.intention;
  existing.landingArea = dyn.landing_area;
  existing.profileType = dyn.profile_type;
  existing.approachType = dyn.approach_type;

  aircraftCache.set(dyn.id, existing);
}

function processStaticUpdate(stat: AircraftStaticUpdate): void {
  const existing = aircraftCache.get(stat.id) || createDefaultAircraft(stat.id);

  existing.weightCategory = stat.weight_category as WeightCategory;
  existing.aircraftType = stat.aircraft_type;
  existing.class = stat.class as AircraftClass;

  // Adjust strength based on weight category
  const weightMultiplier: Record<string, number> = {
    L: 0.6,
    M: 0.8,
    H: 1.0,
    S: 1.0,
  };
  existing.strength =
    (existing.strength || 0.7) *
    (weightMultiplier[stat.weight_category] || 0.8);

  aircraftCache.set(stat.id, existing);
}

function createDefaultAircraft(id: string): Partial<Aircraft> {
  return {
    id,
    callsign: "",
    aircraftType: "",
    weightCategory: "M",
    class: "C",
    x: 0,
    y: 0,
    latRadians: 0,
    longRadians: 0,
    posXFeet: 0,
    posYFeet: 0,
    altitudeFeet: 0,
    altitudeAglFeet: 0,
    heading: 0,
    targetHeading: 0,
    turnRate: 0,
    iasFtpsec: 0,
    tasFtpsec: 0,
    mode: "ground",
    intention: "",
    landingArea: "",
    profileType: "",
    approachType: "",
    strength: 0.7,
    altitude: 0.1,
  };
}

// Get all aircraft with valid positions
export function getAircrafts(): Aircraft[] {
  const result: Aircraft[] = [];

  for (const [, partial] of aircraftCache) {
    if (isValidAircraft(partial)) {
      result.push(partial as Aircraft);
    }
  }

  return result;
}

function isValidAircraft(partial: Partial<Aircraft>): partial is Aircraft {
  return (
    partial.id !== undefined &&
    partial.x !== undefined &&
    partial.y !== undefined &&
    partial.heading !== undefined &&
    partial.callsign !== undefined &&
    partial.callsign !== ""
  );
}

export function getAirportConfig(): AirportConfiguration | null {
  return airportConfig;
}

export function clearCache(): void {
  aircraftCache.clear();
  airportConfig = null;
}

// Parse entire JSONL content and return aircraft list
export function parseSimData(content: string): Aircraft[] {
  clearCache();

  const lines = content.split("\n");
  for (const line of lines) {
    const message = parseSimLine(line);
    if (message) {
      processMessage(message);
    }
  }

  return getAircrafts();
}
