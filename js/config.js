export const GAME_STATES = {
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
};

export const PALETTE = {
  bgTop: '#070b14',
  bgBottom: '#0f1a2e',
  wallDark: '#0c1422',
  wallMid: '#152238',
  steelDark: '#1c2838',
  steelMid: '#2d3f56',
  steelLight: '#5a7392',
  cobalt: '#2563eb',
  cobaltBright: '#3b82f6',
  cobaltGlow: '#60a5fa',
  rustDark: '#3f231a',
  rustMid: '#6e3724',
  amber: '#f59e0b',
  amberBright: '#fbbf24',
  cyan: '#38bdf8',
  floorTop: '#243244',
  floorFront: '#0c1118',
  hazardYellow: '#d97706',
  hazardDark: '#12161d',
};

export const PLAYER_CONFIG = {
  width: 30,
  height: 44,
  moveSpeed: 300,
  accel: 18,
  airAccel: 11,
  friction: 14,
  airDrag: 3,
  gravity: 1550,
  jumpForce: 620,
  maxFallSpeed: 980,
};

// Single-screen cobalt chamber catwalk layout (all reachable with jumpForce 620)
export const PLATFORM_LAYOUT = [
  { x: 0.08, y: 0.69, w: 0.20, h: 16 }, // Left entry ledge
  { x: 0.34, y: 0.59, w: 0.24, h: 16 }, // Center bridge deck
  { x: 0.64, y: 0.49, w: 0.20, h: 16 }, // Upper cobalt platform
  { x: 0.72, y: 0.69, w: 0.20, h: 16 }, // Right safe landing
];

export const PARTICLE_CONFIG = {
  dustCount: 45,
  steamCount: 18,
};

export const SENSOR_CONFIG = {
  beamLength: 520,
  nodeRadius: 22,
  // Relative position of the calibration target node in the chamber
  nodePos: { x: 0.74, y: 0.36 },
};

// Hidden heat sources in the first chamber (relative x, y coordinates)
export const HEAT_SOURCES_LAYOUT = [
  { x: 0.16, y: 0.44, radius: 24, label: 'PIPE JOINT A' },
  { x: 0.46, y: 0.38, radius: 24, label: 'VALVE CORE B' },
  { x: 0.84, y: 0.56, radius: 24, label: 'EXHAUST DUCT C' },
  { x: 0.56, y: 0.76, radius: 24, label: 'SUB-FLOOR VENT D' },
];

// Connected gear train configuration (drive -> idler -> turbine)
export const GEAR_TRAIN_CONFIG = {
  maxSpeed: 4.2,
  accel: 3.4,
  damping: 0.9,
  windThreshold: 0.8,
  gears: [
    { id: 'drive', x: 0.24, y: 0.52, r: 34, teeth: 10, role: 'drive' },
    { id: 'idler', x: 0.24, y: 0.52, r: 24, teeth: 8, role: 'idler', offsetX: 54, offsetY: 16 },
    { id: 'turbine', x: 0.24, y: 0.52, r: 40, teeth: 12, role: 'turbine', offsetX: 112, offsetY: -2 },
  ],
};

// Dynamic underground wind cycle (alternating calm periods & strong gusts)
export const WIND_CONFIG = {
  cycleDuration: 12, // seconds per full calm -> gust -> calm cycle
  gustStart: 0.45,   // normalized cycle fraction when gust ramps up
  gustEnd: 0.85,     // normalized cycle fraction when gust fades back to calm
  gearBoostAccel: 1.85,
  calmDamping: 0.55,
};

export const LEVELS = [
  {
    id: 1,
    name: 'COBALT INTAKE',
    timeLimit: 90,
    platforms: PLATFORM_LAYOUT,
    nodePos: SENSOR_CONFIG.nodePos,
    heatSources: HEAT_SOURCES_LAYOUT,
    gearTrains: [GEAR_TRAIN_CONFIG.gears],
    twinLanes: false,
  },
  {
    id: 2,
    name: 'THE TWIN GEAR CHAMBERS',
    timeLimit: 120,
    // Two connected chamber lanes with upper & lower routes, safe landings, and moving platforms
    platforms: [
      // Lower route (safe landings + horizontal shuttle)
      { x: 0.04, y: 0.72, w: 0.16, h: 16 }, // West lower safe landing
      { x: 0.25, y: 0.70, w: 0.14, h: 16, move: { axis: 'x', range: 0.06, speed: 1.4, phase: 0 } }, // Moving bridge
      { x: 0.61, y: 0.70, w: 0.16, h: 16 }, // East lower safe landing
      { x: 0.81, y: 0.68, w: 0.15, h: 16 }, // East lower end ledge

      // Upper route (jumping challenges + vertical elevator platform)
      { x: 0.08, y: 0.54, w: 0.15, h: 16 }, // West upper deck (heat target T1 route)
      { x: 0.29, y: 0.48, w: 0.12, h: 16, move: { axis: 'y', range: 0.07, speed: 1.6, phase: 1.2 } }, // Vertical lift
      { x: 0.44, y: 0.46, w: 0.13, h: 16 }, // Central connector bridge
      { x: 0.62, y: 0.48, w: 0.13, h: 16, move: { axis: 'x', range: 0.04, speed: 1.5, phase: 2.1 } }, // East moving shuttle
      { x: 0.79, y: 0.42, w: 0.16, h: 16 }, // East upper safe perch (heat target T2 route)
    ],
    nodePos: { x: 0.50, y: 0.28 },
    // Two separate hidden heat targets (one per chamber lane)
    heatSources: [
      { id: 'T1', x: 0.14, y: 0.52, radius: 26, label: 'WEST CORE T1' },
      { id: 'T2', x: 0.85, y: 0.34, radius: 26, label: 'EAST CORE T2' },
    ],
    // Two main drive gears connected to smaller neighbouring gears
    // Sequence: activate West main gear (1) then East main gear (2) to unlock the next area
    requireGearSequence: true,
    gearSequenceThreshold: 1.6,
    gearTrains: [
      [
        { id: 'l-drive', x: 0.16, y: 0.44, r: 34, teeth: 12, role: 'drive', seqOrder: 1 },
        { id: 'l-idler', x: 0.16, y: 0.44, r: 18, teeth: 7, role: 'idler', offsetX: 50, offsetY: 14 },
        { id: 'l-turbine', x: 0.16, y: 0.44, r: 28, teeth: 10, role: 'turbine', offsetX: 94, offsetY: -2 },
      ],
      [
        { id: 'r-drive', x: 0.62, y: 0.36, r: 34, teeth: 12, role: 'drive', seqOrder: 2 },
        { id: 'r-idler', x: 0.62, y: 0.36, r: 18, teeth: 7, role: 'idler', offsetX: 50, offsetY: 14 },
        { id: 'r-turbine', x: 0.62, y: 0.36, r: 28, teeth: 10, role: 'turbine', offsetX: 94, offsetY: -2 },
      ],
    ],
    twinLanes: true,
    exitPos: { x: 0.92, w: 46, h: 72 },
  },
  {
    id: 3,
    name: 'ULTIMATE WIND CORE',
    timeLimit: 150,
    windCoreTheme: true,
    centralCore: true,
    platforms: [
      { x: 0.04, y: 0.72, w: 0.14, h: 16 },
      { x: 0.22, y: 0.60, w: 0.14, h: 16, move: { axis: 'y', range: 0.08, speed: 1.7, phase: 0 } },
      { x: 0.42, y: 0.70, w: 0.16, h: 16 }, // Lower central platform beneath the energy core
      { x: 0.43, y: 0.42, w: 0.14, h: 16 }, // Upper central bridge above the energy core
      { x: 0.64, y: 0.58, w: 0.14, h: 16, move: { axis: 'x', range: 0.05, speed: 1.6, phase: 1.5 } },
      { x: 0.81, y: 0.72, w: 0.15, h: 16 },
    ],
    nodePos: { x: 0.50, y: 0.54 },
    heatSources: [
      { id: 'W1', x: 0.12, y: 0.50, radius: 24, label: 'WEST COIL W1' },
      { id: 'W2', x: 0.32, y: 0.34, radius: 24, label: 'UPPER DUCT W2' },
      { id: 'W3', x: 0.68, y: 0.34, radius: 24, label: 'EAST COIL W3' },
      { id: 'W4', x: 0.86, y: 0.50, radius: 24, label: 'TURBINE VENT W4' },
    ],
    requireGearSequence: true,
    gearSequenceThreshold: 1.8,
    // Multiple fixed radiant relay sensors to align in sequence (S1 -> S2 -> S3)
    relaySensors: [
      { id: 'S1', order: 1, x: 0.24, y: 0.26 },
      { id: 'S2', order: 2, x: 0.50, y: 0.20 },
      { id: 'S3', order: 3, x: 0.76, y: 0.26 },
    ],
    // Large interconnected gear network (different sizes + coupler ring toward the central wind core)
    gearTrains: [
      [
        { id: 'u1-drive', x: 0.16, y: 0.44, r: 44, teeth: 14, role: 'drive', seqOrder: 1 },
        { id: 'u1-idler', x: 0.16, y: 0.44, r: 22, teeth: 8, role: 'idler', offsetX: 64, offsetY: 18 },
        { id: 'u1-turbine', x: 0.16, y: 0.44, r: 36, teeth: 12, role: 'turbine', offsetX: 118, offsetY: -2 },
        { id: 'u1-coupler', x: 0.16, y: 0.44, r: 18, teeth: 7, role: 'idler', offsetX: 168, offsetY: 16 },
      ],
      [
        { id: 'u2-drive', x: 0.66, y: 0.44, r: 44, teeth: 14, role: 'drive', seqOrder: 2 },
        { id: 'u2-idler', x: 0.66, y: 0.44, r: 22, teeth: 8, role: 'idler', offsetX: 64, offsetY: 18 },
        { id: 'u2-turbine', x: 0.66, y: 0.44, r: 36, teeth: 12, role: 'turbine', offsetX: 118, offsetY: -2 },
        { id: 'u2-coupler', x: 0.66, y: 0.44, r: 18, teeth: 7, role: 'idler', offsetX: -58, offsetY: 18 },
      ],
    ],
    twinLanes: false,
    exitPos: { x: 0.92, w: 46, h: 72 },
  },
];
