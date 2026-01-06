import type { PoseLandmarks } from './pose';
import type { Vector3 } from './physics';
import type { GameStateValue, GameContext, CalibrationData } from './game';
import type { GestureStateValue } from './gesture';

// ===== Perception Events =====
export interface PoseUpdatedEvent {
  landmarks: PoseLandmarks;
  timestamp: number;
  confidence: number;
}

export interface CameraReadyEvent {
  videoElement: HTMLVideoElement;
  resolution: { width: number; height: number };
}

export interface CameraErrorEvent {
  error: Error;
  type: 'permission' | 'notfound' | 'unknown';
}

// ===== Gesture Events =====
export interface GestureChangedEvent {
  previousState: GestureStateValue;
  currentState: GestureStateValue;
  timestamp: number;
}

export interface ThrowInitiatedEvent {
  position: Vector3;
  velocity: Vector3;
  power: number;
  timestamp: number;
}

// ===== Game Events =====
export interface GameStateChangedEvent {
  previousState: GameStateValue;
  currentState: GameStateValue;
  context: GameContext;
}

export interface ScoreUpdatedEvent {
  newScore: number;
  pointsAdded: number;
  multiplier: number;
  isSwish: boolean;
}

export interface TimerTickEvent {
  timeRemaining: number;
  isWarning: boolean; // < 10 seconds
}

// ===== Ball Events =====
export interface BallSpawnedEvent {
  ballId: string;
  position: Vector3;
  velocity: Vector3;
}

export interface BallScoredEvent {
  ballId: string;
  points: number;
  isSwish: boolean;
  position: Vector3;
}

export interface BallMissedEvent {
  ballId: string;
  finalPosition: Vector3;
  reason: 'out_of_bounds' | 'timeout' | 'rim_out';
}

export interface BallRecycledEvent {
  ballId: string;
  poolSize: number;
}

// ===== Calibration Events =====
export type CalibrationStep = 'arms_down' | 'arms_out' | 'shooting_pose' | 'complete';

export interface CalibrationProgressEvent {
  step: CalibrationStep;
  progress: number; // 0-1
  instruction: string;
}

export interface CalibrationCompleteEvent {
  data: CalibrationData;
}

// ===== Audio Events =====
export type SoundEffect = 'bounce' | 'swish' | 'rim' | 'buzzer' | 'countdown' | 'score';

export interface AudioPlayEvent {
  sound: SoundEffect;
  volume?: number;
  position?: Vector3;
}

// ===== Complete Event Map =====
export interface GameEventMap {
  // Perception
  'pose:updated': CustomEvent<PoseUpdatedEvent>;
  'camera:ready': CustomEvent<CameraReadyEvent>;
  'camera:error': CustomEvent<CameraErrorEvent>;

  // Gesture
  'gesture:changed': CustomEvent<GestureChangedEvent>;
  'throw:initiated': CustomEvent<ThrowInitiatedEvent>;

  // Game State
  'game:stateChanged': CustomEvent<GameStateChangedEvent>;
  'game:scoreUpdated': CustomEvent<ScoreUpdatedEvent>;
  'game:timerTick': CustomEvent<TimerTickEvent>;

  // Ball
  'ball:spawned': CustomEvent<BallSpawnedEvent>;
  'ball:scored': CustomEvent<BallScoredEvent>;
  'ball:missed': CustomEvent<BallMissedEvent>;
  'ball:recycled': CustomEvent<BallRecycledEvent>;

  // Calibration
  'calibration:progress': CustomEvent<CalibrationProgressEvent>;
  'calibration:complete': CustomEvent<CalibrationCompleteEvent>;

  // Audio
  'audio:play': CustomEvent<AudioPlayEvent>;
}

// Type helper for event detail extraction
export type EventDetail<K extends keyof GameEventMap> =
  GameEventMap[K] extends CustomEvent<infer D> ? D : never;
