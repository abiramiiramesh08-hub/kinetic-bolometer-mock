export const GAME_STATES = {
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
};

export const PALETTE = {
  bgTop: '#0d1015',
  bgBottom: '#161b22',
  wallDark: '#13171d',
  wallMid: '#1d232c',
  steelDark: '#232a34',
  steelMid: '#343e4c',
  steelLight: '#526072',
  rustDark: '#4f2619',
  rustMid: '#7c3822',
  amber: '#f59e0b',
  amberBright: '#fbbf24',
  cyan: '#38bdf8',
  floorTop: '#262d36',
  floorFront: '#151920',
  hazardYellow: '#d97706',
  hazardDark: '#14171c',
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

// Relative industrial catwalk platforms (fraction of canvas width/height)
export const PLATFORM_LAYOUT = [
  { x: 0.14, y: 0.67, w: 0.22, h: 16 },
  { x: 0.44, y: 0.54, w: 0.24, h: 16 },
  { x: 0.72, y: 0.66, w: 0.18, h: 16 },
];

export const PARTICLE_CONFIG = {
  dustCount: 45,
  steamCount: 18,
};
