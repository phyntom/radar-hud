export interface Aircraft {
  id: string;
  callsign: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  strength: number;
  heading: number;
  speed: number;
  turnRate: number;
  pattern: "arrival" | "departure" | "holding" | "landed" | "taxiing";
  altitude: number; // Relative altitude (affects blip size)
  targetHeading?: number;
  holdingCenter?: { x: number; y: number };
  holdingRadius?: number;
  sequenceNumber?: number; // For arrival spacing
  waitingForClearance?: boolean;
}
