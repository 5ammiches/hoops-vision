export type GameStateValue =
  | 'initialization'
  | 'calibrating'
  | 'playing'
  | 'gameOver';

export interface GameContext {
  score: number;
  timeRemaining: number; // seconds
  shotsTaken: number;
  shotsMade: number;
  consecutiveHits: number;
  highScore: number;
}

export interface GameSession {
  status: GameStateValue;
  context: GameContext;
  startTime: number | null;
  endTime: number | null;
}

export type GameEvent =
  | { type: 'ASSETS_LOADED' }
  | { type: 'LOADING_ERROR'; error: Error }
  | { type: 'CALIBRATION_COMPLETE'; data: CalibrationData }
  | { type: 'CALIBRATION_FAILED'; reason: string }
  | { type: 'THROW_INITIATED' }
  | { type: 'BALL_SCORED'; points: number; isSwish: boolean }
  | { type: 'BALL_MISSED' }
  | { type: 'TIME_EXPIRED' }
  | { type: 'RESTART' }
  | { type: 'QUIT' };

export interface CalibrationData {
  shoulderWidth: number; // pixels at reference distance
  armLength: number; // estimated arm reach
  standingHeight: number; // user height estimate
  shootingArm: 'left' | 'right';
  depthScale: number; // calibrated depth multiplier
}
