import type { Vector3 } from './physics';

export type GestureStateValue =
  | 'idle'
  | 'loading'
  | 'releasing'
  | 'cooldown';

export interface GestureContext {
  loadStartTime: number | null;
  loadPosition: Vector3 | null;
  releaseVelocity: Vector3 | null;
  peakPower: number;
  cooldownRemaining: number;
}

export interface GestureRecognition {
  phase: 'idle' | 'loading' | 'releasing';
  confidence: number;
  handPosition: Vector3;
  elbowAngle: number; // degrees
  armExtension: number; // 0-1 normalized
  velocity: Vector3;
}

export type GestureEvent =
  | { type: 'HAND_RAISED' }
  | { type: 'HAND_LOW' }
  | { type: 'HAND_DROPPED' }
  | { type: 'FORWARD_MOTION'; velocity: Vector3 }
  | { type: 'RELEASE_COMPLETE'; throwParams: import('./physics').ThrowParams }
  | { type: 'COOLDOWN_COMPLETE' };
