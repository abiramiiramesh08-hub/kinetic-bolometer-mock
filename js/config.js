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

export const LEVELS = [
  {
    id: 1,
    name: 'COBALT INTAKE',
    platforms: PLATFORM_LAYOUT,
    nodePos: SENSOR_CONFIG.nodePos,
    heatSources: HEAT_SOURCES_LAYOUT,
    gearTrains: [GEAR_TRAIN_CONFIG.gears],
    twinLanes: false,
  },
  {
    id: 2,
    name: 'THE TWIN GEAR CHAMBERS',
    // Two connected chamber lanes with varied platform heights
    platforms: [
      { x: 0.05, y: 0.70, w: 0.16, h: 16 }, // Left lane low ledge
      { x: 0.24, y: 0.56, w: 0.16, h: 16 }, // Left lane upper deck
      { x: 0.42, y: 0.48, w: 0.16, h: 16 }, // Central connector bridge between lanes
      { x: 0.61, y: 0.62, w: 0.15, h: 16 }, // Right lane mid deck
      { x: 0.79, y: 0.44, w: 0.16, h: 16 }, // Right lane high perch
    ],
    nodePos: { x: 0.50, y: 0.28 },
    heatSources: [
      { x: 0.12, y: 0.52, radius: 22, label: 'LEFT INTAKE A' },
      { x: 0.34, y: 0.38, radius: 22, label: 'CHAMBER ARCH B' },
      { x: 0.68, y: 0.46, radius: 22, label: 'TURBINE DUCT C' },
      { x: 0.87, y: 0.30, radius: 22, label: 'UPPER VENT D' },
      { x: 0.72, y: 0.74, radius: 22, label: 'RIGHT SUMP E' },
    ],
    // Two independent wind turbine gear trains (one per chamber lane)
    gearTrains: [
      [
        { id: 'l-drive', x: 0.16, y: 0.44, r: 30, teeth: 10, role: 'drive' },
        { id: 'l-idler', x: 0.16, y: 0.44, r: 22, teeth: 8, role: 'idler', offsetX: 48, offsetY: 14 },
        { id: 'l-turbine', x: 0.16, y: 0.44, r: 36, teeth: 12, role: 'turbine', offsetX: 100, offsetY: -2 },
      ],
      [
        { id: 'r-drive', x: 0.62, y: 0.36, r: 30, teeth: 10, role: 'drive' },
        { id: 'r-idler', x: 0.62, y: 0.36, r: 22, teeth: 8, role: 'idler', offsetX: 48, offsetY: 14 },
        { id: 'r-turbine', x: 0.62, y: 0.36, r: 36, teeth: 12, role: 'turbine', offsetX: 100, offsetY: -2 },
      ],
    ],
    twinLanes: true,
  },
];
