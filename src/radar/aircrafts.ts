import type { Aircraft } from "./types";

const AIRLINE_PREFIXES = [
  "UAL",
  "DAL",
  "AAL",
  "SWA",
  "JBU",
  "ASA",
  "NKS",
  "FFT",
  "SKW",
  "RPA",
];

function generateCallsign(): string {
  const prefix =
    AIRLINE_PREFIXES[Math.floor(Math.random() * AIRLINE_PREFIXES.length)];
  const number = Math.floor(Math.random() * 9000) + 100;
  return `${prefix}${number}`;
}

// Runway is at center, aligned east-west
// Aircraft land heading WEST (coming from east)
// Aircraft depart heading EAST (then turn to assigned heading)
const RUNWAY_HEADING = Math.PI; // Landing heading west (180°)

// Entry points for arrivals - they come from these directions
const ARRIVAL_ENTRY_POINTS = [
  { angle: 0, name: "EAST" }, // From east
  { angle: Math.PI * 0.25, name: "NE" }, // From northeast
  { angle: -Math.PI * 0.25, name: "SE" }, // From southeast
  { angle: Math.PI * 0.5, name: "NORTH" }, // From north
  { angle: -Math.PI * 0.5, name: "SOUTH" }, // From south
];

// Departure paths - aircraft leave in these directions
const DEPARTURE_EXITS = [
  { angle: Math.PI * 0.75, name: "NW" }, // Northwest
  { angle: -Math.PI * 0.75, name: "SW" }, // Southwest
  { angle: Math.PI, name: "WEST" }, // West
];

// Speeds (radar units per second)
const APPROACH_SPEED = 0.015;
const FINAL_SPEED = 0.01;
const DEPARTURE_SPEED = 0.018;
const CLIMB_SPEED = 0.022;
const TAXI_SPEED = 0.0008;

export function createAircrafts(count = 20): Aircraft[] {
  const aircrafts: Aircraft[] = [];

  const numArrivals = Math.floor(count * 0.6);
  const numDepartures = count - numArrivals;

  // Create arrivals at different distances along their approach paths
  for (let i = 0; i < numArrivals; i++) {
    const entryPoint = ARRIVAL_ENTRY_POINTS[i % ARRIVAL_ENTRY_POINTS.length];

    // Stagger distances: some far out, some closer
    const progress = i / numArrivals;
    const distance = 0.9 - progress * 0.5; // 0.9 to 0.4 from center

    // Position along the entry radial
    const x = Math.cos(entryPoint.angle) * distance;
    const y = Math.sin(entryPoint.angle) * distance;

    // Heading: point toward airport (opposite of entry angle)
    const headingToAirport = entryPoint.angle + Math.PI;

    const aircraft: Aircraft = {
      id: `ARR-${i}`,
      callsign: generateCallsign(),
      x,
      y,
      vx: 0,
      vy: 0,
      strength: 0.7 + Math.random() * 0.3,
      heading: headingToAirport,
      speed: APPROACH_SPEED,
      turnRate: 0.3,
      pattern: "arrival",
      altitude: 0.6 + Math.random() * 0.4,
      sequenceNumber: i,
      waitingForClearance: false,
    };

    aircrafts.push(aircraft);
  }

  // Create departures at different stages
  for (let i = 0; i < numDepartures; i++) {
    const exitPoint = DEPARTURE_EXITS[i % DEPARTURE_EXITS.length];
    const phase = i / numDepartures;

    let x: number, y: number, heading: number, speed: number, altitude: number;
    let pattern: Aircraft["pattern"];

    if (phase < 0.25) {
      // Taxiing at airport
      pattern = "taxiing";
      x = (Math.random() - 0.5) * 0.04;
      y = (Math.random() - 0.5) * 0.04;
      heading = 0; // Facing east (takeoff direction)
      speed = TAXI_SPEED;
      altitude = 0.1;
    } else if (phase < 0.5) {
      // Just departed, still heading east, close to airport
      pattern = "departure";
      const dist = 0.08 + (phase - 0.25) * 0.3;
      heading = 0; // Still heading east after takeoff
      x = Math.cos(heading) * dist;
      y = (Math.random() - 0.5) * 0.05; // Slight lateral offset
      speed = DEPARTURE_SPEED;
      altitude = 0.25 + Math.random() * 0.15;
    } else {
      // Climbing out, turning to exit heading
      pattern = "departure";
      const dist = 0.25 + (phase - 0.5) * 0.6;
      heading = exitPoint.angle;
      x = Math.cos(heading) * dist;
      y = Math.sin(heading) * dist;
      speed = CLIMB_SPEED;
      altitude = 0.4 + Math.random() * 0.3;
    }

    const aircraft: Aircraft = {
      id: `DEP-${i}`,
      callsign: generateCallsign(),
      x,
      y,
      vx: 0,
      vy: 0,
      strength: 0.6 + Math.random() * 0.4,
      heading,
      targetHeading: exitPoint.angle,
      speed,
      turnRate: 0.25,
      pattern,
      altitude,
      sequenceNumber: i,
    };

    aircrafts.push(aircraft);
  }

  return aircrafts;
}

export function updateAircraft(
  aircraft: Aircraft,
  dt: number,
  allAircrafts: Aircraft[],
): void {
  switch (aircraft.pattern) {
    case "arrival":
      updateArrival(aircraft, dt, allAircrafts);
      break;
    case "holding":
      updateHolding(aircraft, dt, allAircrafts);
      break;
    case "departure":
      updateDeparture(aircraft, dt);
      break;
    case "taxiing":
      updateTaxiing(aircraft, dt, allAircrafts);
      break;
    case "landed":
      handleLanded(aircraft);
      break;
  }
}

function updateArrival(
  a: Aircraft,
  dt: number,
  allAircrafts: Aircraft[],
): void {
  const distToAirport = Math.hypot(a.x, a.y);

  // Check for traffic conflict
  if (checkTrafficAhead(a, allAircrafts) && distToAirport > 0.3) {
    a.pattern = "holding";
    a.holdingCenter = { x: a.x, y: a.y };
    a.holdingRadius = 0.08;
    return;
  }

  // Calculate heading directly to airport (0,0)
  const headingToAirport = Math.atan2(-a.y, -a.x);

  // Gently adjust heading toward airport
  a.heading = smoothTurnToward(a.heading, headingToAirport, a.turnRate * dt);

  // Slow down on approach
  if (distToAirport < 0.3) {
    a.speed = Math.max(FINAL_SPEED * 0.8, a.speed - dt * 0.005);
    a.altitude = Math.max(0.1, a.altitude - dt * 0.08);
  } else {
    a.speed = APPROACH_SPEED;
  }

  // Move forward
  a.vx = Math.cos(a.heading) * a.speed;
  a.vy = Math.sin(a.heading) * a.speed;
  a.x += a.vx * dt;
  a.y += a.vy * dt;

  // Landed
  if (distToAirport < 0.03) {
    a.pattern = "landed";
    a.x = 0;
    a.y = 0;
    a.speed = 0;
  }
}

function updateHolding(
  a: Aircraft,
  dt: number,
  allAircrafts: Aircraft[],
): void {
  // Simple orbit around holding point
  if (!a.holdingCenter) {
    a.holdingCenter = { x: a.x, y: a.y };
    a.holdingRadius = 0.08;
  }

  // Check if clear to proceed
  if (!checkTrafficAhead(a, allAircrafts)) {
    a.pattern = "arrival";
    // Set heading back toward airport
    a.heading = Math.atan2(-a.y, -a.x);
    return;
  }

  // Orbit: always turn right (clockwise)
  a.heading += a.turnRate * dt * 1.5;

  // Keep heading normalized
  while (a.heading > Math.PI) a.heading -= Math.PI * 2;
  while (a.heading < -Math.PI) a.heading += Math.PI * 2;

  a.speed = APPROACH_SPEED * 0.7;
  a.vx = Math.cos(a.heading) * a.speed;
  a.vy = Math.sin(a.heading) * a.speed;
  a.x += a.vx * dt;
  a.y += a.vy * dt;
}

function updateDeparture(a: Aircraft, dt: number): void {
  const distFromAirport = Math.hypot(a.x, a.y);

  // Initial departure: head east (away from runway)
  if (distFromAirport < 0.15) {
    // Keep heading east initially
    a.heading = smoothTurnToward(a.heading, 0, a.turnRate * dt);
    a.speed = DEPARTURE_SPEED;
    a.altitude = Math.min(0.5, a.altitude + dt * 0.1);
  } else {
    // Turn toward assigned exit heading
    if (a.targetHeading !== undefined) {
      a.heading = smoothTurnToward(a.heading, a.targetHeading, a.turnRate * dt);
    }
    a.speed = CLIMB_SPEED;
    a.altitude = Math.min(1.0, a.altitude + dt * 0.05);
  }

  // Move forward
  a.vx = Math.cos(a.heading) * a.speed;
  a.vy = Math.sin(a.heading) * a.speed;
  a.x += a.vx * dt;
  a.y += a.vy * dt;

  // Left radar coverage - respawn as arrival
  if (distFromAirport > 1.0) {
    respawnAsArrival(a);
  }
}

function updateTaxiing(
  a: Aircraft,
  dt: number,
  allAircrafts: Aircraft[],
): void {
  // Check runway is clear
  const runwayClear = !allAircrafts.some(
    (other) =>
      other.id !== a.id &&
      other.pattern === "arrival" &&
      Math.hypot(other.x, other.y) < 0.2,
  );

  if (runwayClear && Math.random() < dt * 0.08) {
    // Cleared for takeoff - head east
    a.pattern = "departure";
    a.heading = 0; // East
    a.targetHeading =
      DEPARTURE_EXITS[Math.floor(Math.random() * DEPARTURE_EXITS.length)].angle;
    a.speed = DEPARTURE_SPEED * 0.5;
    a.altitude = 0.15;
    return;
  }

  // Slow taxi, stay near center
  a.speed = TAXI_SPEED;

  // Drift slightly
  a.x += (Math.random() - 0.5) * 0.0005;
  a.y += (Math.random() - 0.5) * 0.0005;

  // Keep within airport bounds
  const dist = Math.hypot(a.x, a.y);
  if (dist > 0.04) {
    a.x *= 0.98;
    a.y *= 0.98;
  }
}

function handleLanded(a: Aircraft): void {
  a.speed = 0;
  a.altitude = 0.1;

  // Respawn as departure after random delay
  if (Math.random() < 0.008) {
    respawnAsDeparture(a);
  }
}

function checkTrafficAhead(
  aircraft: Aircraft,
  allAircrafts: Aircraft[],
): boolean {
  const myDist = Math.hypot(aircraft.x, aircraft.y);
  const minSeparation = 0.1;

  for (const other of allAircrafts) {
    if (other.id === aircraft.id) continue;
    if (other.pattern !== "arrival") continue;

    const otherDist = Math.hypot(other.x, other.y);

    // Other aircraft is closer to airport (ahead of us)
    if (otherDist < myDist - 0.08) {
      const separation = Math.hypot(aircraft.x - other.x, aircraft.y - other.y);
      if (separation < minSeparation) {
        return true;
      }
    }
  }
  return false;
}

// Smoothly turn from current heading toward target
function smoothTurnToward(
  current: number,
  target: number,
  maxTurn: number,
): number {
  let diff = target - current;

  // Normalize to -PI to PI
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;

  // Limit turn rate
  if (Math.abs(diff) <= maxTurn) {
    return target;
  }

  let newHeading = current + Math.sign(diff) * maxTurn;

  // Normalize result
  while (newHeading > Math.PI) newHeading -= Math.PI * 2;
  while (newHeading < -Math.PI) newHeading += Math.PI * 2;

  return newHeading;
}

function respawnAsArrival(a: Aircraft): void {
  const entryPoint =
    ARRIVAL_ENTRY_POINTS[
      Math.floor(Math.random() * ARRIVAL_ENTRY_POINTS.length)
    ];
  const distance = 0.92 + Math.random() * 0.06;

  a.x = Math.cos(entryPoint.angle) * distance;
  a.y = Math.sin(entryPoint.angle) * distance;
  a.heading = entryPoint.angle + Math.PI; // Point toward airport
  a.pattern = "arrival";
  a.speed = APPROACH_SPEED;
  a.altitude = 0.7 + Math.random() * 0.3;
  a.callsign = generateCallsign();
  a.waitingForClearance = false;
}

function respawnAsDeparture(a: Aircraft): void {
  a.x = (Math.random() - 0.5) * 0.03;
  a.y = (Math.random() - 0.5) * 0.03;
  a.heading = 0; // Facing east for takeoff
  a.pattern = "taxiing";
  a.speed = TAXI_SPEED;
  a.altitude = 0.1;
  a.callsign = generateCallsign();
  a.targetHeading =
    DEPARTURE_EXITS[Math.floor(Math.random() * DEPARTURE_EXITS.length)].angle;
}
