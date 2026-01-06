import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface ThrowParams {
  position: Vector3; // Ball spawn position in world space
  velocity: Vector3; // Initial velocity (m/s)
  angularVelocity: Vector3; // Spin (rad/s)
  power: number; // 0-1 normalized throw power
}

export interface Ball {
  id: string;
  rigidBody: RAPIER.RigidBody;
  mesh: THREE.Mesh;
  state: BallState;
  spawnTime: number;
}

export type BallState = 'active' | 'scored' | 'missed' | 'recycling';

export interface CollisionEvent {
  ballId: string;
  objectType: 'floor' | 'rim' | 'backboard' | 'net_sensor';
  position: Vector3;
  impulse: number;
}

export interface RaycastHit {
  point: Vector3;
  normal: Vector3;
  distance: number;
}
