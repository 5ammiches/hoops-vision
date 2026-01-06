export const RENDER_CONFIG = {
  CANVAS_ID: 'game-canvas',
  TARGET_FPS: 60,
  CAMERA: {
    FOV: 60,
    NEAR: 0.1,
    FAR: 100,
    POSITION: { x: 0, y: 2, z: 8 },
    LOOK_AT: { x: 0, y: 2.5, z: 0 },
  },
  LIGHTING: {
    AMBIENT_INTENSITY: 0.4,
    DIRECTIONAL_INTENSITY: 0.8,
    DIRECTIONAL_POSITION: { x: 5, y: 10, z: 5 },
  },
  COLORS: {
    BACKGROUND: 0x1a1a2e,
    COURT_FLOOR: 0x16213e,
    HOOP_RIM: 0xff6b35,
    BACKBOARD: 0xffffff,
    BALL: 0xff8c42,
    NEON_ACCENT: 0x00ffff,
  },
  SHADOWS: {
    ENABLED: true,
    MAP_SIZE: 1024,
  },
} as const;
