/**
 * MediaPipe Pose Landmark types
 * Based on @mediapipe/tasks-vision PoseLandmarker output
 */

export interface Landmark {
  x: number; // Normalized [0, 1] horizontal
  y: number; // Normalized [0, 1] vertical
  z: number; // Relative depth (negative = closer)
  visibility: number; // Confidence [0, 1]
}

// 33 landmarks from MediaPipe Pose
export type PoseLandmarks = Landmark[];

// Key landmark indices for shooting detection
export const LANDMARK_INDEX = {
  // Upper body (primary tracking)
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  // Face (for presence detection)
  NOSE: 0,
  // Hips (for body tracking)
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
} as const;

export interface PoseResult {
  landmarks: PoseLandmarks;
  worldLandmarks?: PoseLandmarks; // 3D world coordinates in meters
  timestamp: number;
  posePresent: boolean;
}
