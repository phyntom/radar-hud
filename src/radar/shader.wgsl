struct Uniforms {
  time : f32,
  count : f32,
  resolution : vec2<f32>,
}

struct Aircraft {
  pos : vec2<f32>,
  strength : f32,
  heading : f32,
}

@group(0) @binding(0) var<uniform> u : Uniforms;
@group(0) @binding(1) var<storage, read> aircrafts : array<Aircraft>;

const PI : f32 = 3.14159265359;
const TWO_PI : f32 = 6.28318530718;

@vertex
fn vs(@builtin(vertex_index) i : u32) -> @builtin(position) vec4<f32> {
  let p = array<vec2<f32>, 6>(
    vec2(-1,-1), vec2(1,-1), vec2(-1,1),
    vec2(-1,1), vec2(1,-1), vec2(1,1)
  );
  return vec4(p[i], 0, 1);
}

@fragment
fn fs(@builtin(position) coord : vec4<f32>) -> @location(0) vec4<f32> {
  var uv = (coord.xy / u.resolution) * 2.0 - 1.0;
  let r = length(uv);
  
  // Outside radar circle - dark background
  if (r > 1.0) { 
    return vec4(0.02, 0.03, 0.05, 1.0); 
  }

  let angle = atan2(uv.y, uv.x);
  
  // === ATC RADAR BACKGROUND ===
  // Dark blue-gray background typical of ATC displays
  var color = vec3(0.03, 0.05, 0.08);

  // === RANGE RINGS ===
  // Concentric distance rings (every 10nm equivalent)
  let ringCount = 5.0;
  for (var i = 1.0; i <= ringCount; i += 1.0) {
    let ringR = i / ringCount;
    let ringDist = abs(r - ringR);
    let ring = smoothstep(0.004, 0.001, ringDist);
    color += vec3(0.08, 0.15, 0.12) * ring;
  }

  // === RADIAL LINES ===
  // Bearing lines every 30 degrees (12 lines)
  let lineCount = 12.0;
  let lineAngle = (angle + PI) / TWO_PI * lineCount;
  let lineDist = abs(fract(lineAngle) - 0.5);
  let radialLine = smoothstep(0.015, 0.003, lineDist) * 0.4;
  color += vec3(0.06, 0.12, 0.10) * radialLine;

  // === CARDINAL DIRECTIONS (N/S/E/W) ===
  // Brighter lines for main compass directions
  let cardinalH = smoothstep(0.003, 0.0008, abs(uv.y)) * step(abs(uv.x), 1.0);
  let cardinalV = smoothstep(0.003, 0.0008, abs(uv.x)) * step(abs(uv.y), 1.0);
  color += vec3(0.1, 0.18, 0.15) * (cardinalH + cardinalV) * 0.6;

  // === CENTER POINT (Airport) ===
  let centerDot = smoothstep(0.02, 0.01, r);
  color += vec3(0.2, 0.5, 0.3) * centerDot;
  
  // Airport symbol (small cross)
  let airportH = smoothstep(0.004, 0.001, abs(uv.y)) * step(r, 0.04);
  let airportV = smoothstep(0.004, 0.001, abs(uv.x)) * step(r, 0.04);
  color += vec3(0.3, 0.6, 0.4) * (airportH + airportV);

  // === OUTER RING (Radar boundary) ===
  let outerRing = smoothstep(0.012, 0.004, abs(r - 0.98));
  color += vec3(0.15, 0.25, 0.2) * outerRing;

  // === SWEEP LINE ===
  // Thin rotating sweep line (ATC style)
  let sweepSpeed = 0.8;
  let sweepAngle = -u.time * sweepSpeed;
  var sweepDiff = angle - sweepAngle;
  sweepDiff = sweepDiff - TWO_PI * floor(sweepDiff / TWO_PI);
  if (sweepDiff > PI) { sweepDiff -= TWO_PI; }
  
  // Very thin bright sweep line
  let sweepLine = smoothstep(0.02, 0.0, abs(sweepDiff)) * 0.5;
  color += vec3(0.2, 0.6, 0.3) * sweepLine * (1.0 - r * 0.3);
  
  // Subtle trail behind sweep
  var trail = 0.0;
  if (sweepDiff > 0.0 && sweepDiff < 0.4) {
    trail = (1.0 - sweepDiff / 0.4) * 0.15;
  }
  color += vec3(0.1, 0.3, 0.2) * trail * (1.0 - r * 0.5);

  // === AIRCRAFT BLIPS ===
  for (var i = 0u; i < u32(u.count); i++) {
    let aircraft = aircrafts[i];
    let d = distance(uv, aircraft.pos);
    let acDist = length(aircraft.pos); // Distance from center (airport)
    
    // Determine aircraft type by position/heading
    // Arrivals: heading toward center, Departures: heading away
    let toCenter = atan2(-aircraft.pos.y, -aircraft.pos.x);
    var headingDiff = abs(aircraft.heading - toCenter);
    if (headingDiff > PI) { headingDiff = TWO_PI - headingDiff; }
    let isArrival = headingDiff < PI * 0.5; // Heading roughly toward center
    
    // Color based on aircraft type
    var blipColor: vec3<f32>;
    if (acDist < 0.08) {
      // Ground/taxiing aircraft - dim yellow
      blipColor = vec3(0.6, 0.6, 0.2);
    } else if (isArrival) {
      // Arrivals - bright cyan/blue
      blipColor = vec3(0.3, 0.9, 1.0);
    } else {
      // Departures - bright green
      blipColor = vec3(0.4, 1.0, 0.5);
    }
    
    // Blip size based on strength (altitude)
    let blipSize = 0.012 + aircraft.strength * 0.008;
    
    // Solid blip (no fading/dimming)
    let blip = smoothstep(blipSize, blipSize * 0.4, d);
    
    // Bright center core
    let core = smoothstep(blipSize * 0.5, 0.0, d);
    
    color += blipColor * blip * 0.8;
    color += blipColor * core * 0.4;
    
    // === HEADING INDICATOR (velocity vector) ===
    // Small line showing aircraft direction
    let headingLen = 0.035;
    let headingEnd = aircraft.pos + vec2(cos(aircraft.heading), sin(aircraft.heading)) * headingLen;
    
    // Line from aircraft position toward heading
    let toPoint = uv - aircraft.pos;
    let headingDir = normalize(headingEnd - aircraft.pos);
    let proj = dot(toPoint, headingDir);
    let perpDist = length(toPoint - headingDir * proj);
    
    if (proj > blipSize * 0.5 && proj < headingLen) {
      let lineWidth = 0.004;
      let headingLine = smoothstep(lineWidth, lineWidth * 0.3, perpDist);
      color += blipColor * headingLine * 0.6;
    }
  }

  // === SUBTLE NOISE/TEXTURE ===
  // Very subtle static for realism
  let noise = fract(sin(dot(coord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  color += vec3(noise * 0.01);

  return vec4(color, 1.0);
}