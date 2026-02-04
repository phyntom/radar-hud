export type WeightCategory = "L" | "M" | "H" | "S"; // Light, Medium, Heavy, Super
export type AircraftMode = "ground" | "airborne" | "departure" | "arrival";
export type AircraftClass = "A" | "B" | "C" | "D" | "E" | "F";

export interface Aircraft {
  // Identity
  id: string;
  callsign: string;
  aircraftType: string;
  weightCategory: WeightCategory;
  class: AircraftClass;

  // Position (radar coordinates -1 to 1)
  x: number;
  y: number;

  // Raw position (from feed)
  latRadians: number;
  longRadians: number;
  posXFeet: number;
  posYFeet: number;

  // Altitude
  altitudeFeet: number;
  altitudeAglFeet: number;

  // Movement
  heading: number; // true_hdg_radians
  targetHeading: number; // target_hdg_radians
  turnRate: number; // turn_rate_radians
  iasFtpsec: number; // indicated airspeed
  tasFtpsec: number; // true airspeed

  // Flight info
  mode: AircraftMode;
  intention: string;
  landingArea: string;
  profileType: string;
  approachType: string;

  // For radar display
  strength: number; // blip intensity (based on altitude/size)
  altitude: number; // normalized 0-1 for display
}
