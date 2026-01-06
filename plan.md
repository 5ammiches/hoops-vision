# Hoops Vision Arcade - Architecture Plan

## Overview

Web-based basketball shooting game using **Three.js** (3D rendering), **MediaPipe** (pose detection), and **Rapier.js** (physics). Event-driven architecture with 4 core pillars.

### Design Decisions
- **Input Mode**: Auto-detect handedness during calibration phase
- **Art Style**: Arcade/Stylized (bright colors, simple geometry, neon effects)
- **Difficulty**: No aim assist - pure skill-based physics

---

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER SPACE                                      │
│                         [Player with Camera]                                 │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         PERCEPTION ENGINE                                    │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────┐  │
│  │Camera Manager│───▶│ Pose Worker  │───▶│  Landmark    │───▶│   Depth   │  │
│  │              │    │  (WebWorker) │    │  Smoother    │    │ Estimator │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └─────┬─────┘  │
└─────────────────────────────────────────────────────────────────────┼───────┘
                                                                      │
                                                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        INTERPRETATION LAYER                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────┐  │
│  │  Calibration │    │   Gesture    │───▶│  Gesture     │───▶│   Throw   │  │
│  │   Service    │    │  Recognizer  │    │     FSM      │    │Calculator │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └─────┬─────┘  │
└─────────────────────────────────────────────────────────────────────┼───────┘
                                                                      │
                    ┌─────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SIMULATION ENGINE                                    │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────┐  │
│  │ Object Pool  │◀──▶│ Ball Manager │───▶│Physics World │───▶│ Collision │  │
│  │   (10 max)   │    │              │    │   (Rapier)   │    │  Handler  │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └─────┬─────┘  │
└─────────────────────────────────────────────────────────────────────┼───────┘
                                                                      │
                    ┌─────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION ENGINE                                   │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────┐  │
│  │Scene Manager │◀───│Ball Renderer │    │  UI Overlay  │    │   Audio   │  │
│  │  (Three.js)  │◀───│              │    │ Score/Timer  │    │  Manager  │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └───────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────────────────────────┐
                    │            CORE SYSTEMS                 │
                    │  ┌─────────────┐    ┌───────────────┐   │
                    │  │  EventBus   │◀──▶│Game State FSM │   │
                    │  │ (pub/sub)   │    │    (XState)   │   │
                    │  └─────────────┘    └───────────────┘   │
                    └─────────────────────────────────────────┘
                              ▲
                              │ All modules communicate
                              │ via EventBus
                              ▼
```

---

## Technology Stack

| Category | Technology | Version |
|----------|------------|---------|
| 3D Rendering | Three.js | ^0.182.0 |
| Pose Detection | @mediapipe/tasks-vision | ^0.10.22 |
| Physics Engine | @dimforge/rapier3d-compat | ^0.19.3 |
| State Machine | XState | ^5.0.0 |
| Build Tool | Vite | ^7.2.0 |
| Language | TypeScript | ^5.9.0 |
| Testing | Vitest | ^3.0.0 |

---

## Project Structure

```
hoops-vision/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
│
├── public/
│   ├── models/          # GLB files (basketball.glb, hoop.glb, court.glb)
│   ├── audio/           # MP3 files (bounce, swish, buzzer)
│   └── textures/        # Court floor, basketball skin, skybox
│
├── src/
│   ├── main.ts                    # Entry point
│   ├── App.ts                     # Main orchestrator
│   │
│   ├── types/
│   │   ├── index.ts
│   │   ├── events.ts              # Custom event types
│   │   ├── pose.ts                # MediaPipe landmark types
│   │   ├── physics.ts             # Physics body types
│   │   ├── game.ts                # Game state types
│   │   └── gesture.ts             # Gesture detection types
│   │
│   ├── config/
│   │   ├── game.config.ts         # Timing, scoring params
│   │   ├── physics.config.ts      # Gravity, friction, etc.
│   │   ├── gesture.config.ts      # Detection thresholds
│   │   └── render.config.ts       # Graphics settings
│   │
│   ├── core/
│   │   ├── EventBus.ts            # Typed event emitter
│   │   ├── GameStateMachine.ts    # Game FSM (XState)
│   │   ├── GestureStateMachine.ts # Gesture FSM (XState)
│   │   └── ObjectPool.ts          # Generic object pooling
│   │
│   ├── perception/                 # PERCEPTION ENGINE
│   │   ├── CameraManager.ts       # getUserMedia wrapper
│   │   ├── PoseWorkerBridge.ts    # Worker communication
│   │   ├── DepthEstimator.ts      # Z-axis estimation
│   │   └── LandmarkSmoother.ts    # Kalman filter
│   │
│   ├── interpretation/             # INTERPRETATION LAYER
│   │   ├── GestureRecognizer.ts   # Gesture classification
│   │   ├── ThrowCalculator.ts     # Pose → physics params
│   │   └── CalibrationService.ts  # User calibration
│   │
│   ├── simulation/                 # SIMULATION ENGINE
│   │   ├── PhysicsWorld.ts        # Rapier world wrapper
│   │   ├── BallManager.ts         # Ball spawning/pooling
│   │   └── CollisionHandler.ts    # Score detection
│   │
│   ├── presentation/               # PRESENTATION ENGINE
│   │   ├── SceneManager.ts        # Three.js scene setup
│   │   ├── CourtRenderer.ts       # Court/hoop 3D models
│   │   ├── BallRenderer.ts        # Ball visual sync
│   │   ├── UIOverlay.ts           # Score, timer, HUD
│   │   └── EffectsManager.ts      # Particles, effects
│   │
│   ├── audio/
│   │   └── AudioManager.ts        # Sound effects
│   │
│   └── utils/
│       ├── math.ts                # Vector utilities
│       ├── timing.ts              # Performance helpers
│       └── debug.ts               # Debug overlays
│
├── workers/
│   ├── pose.worker.ts             # MediaPipe Web Worker
│   └── pose.worker.types.ts       # Worker message types
│
└── styles/
    ├── main.css
    └── overlay.css
```

---

## State Machines

### Game State Machine

```
                              ┌──────────────────┐
                              │   [*] START      │
                              └────────┬─────────┘
                                       │
                                       ▼
                         ┌─────────────────────────────┐
                    ┌───▶│      INITIALIZATION         │
                    │    │  - Load 3D models           │
                    │    │  - Init physics             │
                    │    │  - Setup camera             │
                    │    │  - Create Web Worker        │
                    │    └─────────────┬───────────────┘
                    │                  │
                    │    LOADING_ERROR │ ASSETS_LOADED
                    └──────────────────┤
                                       ▼
    ┌──────────────┐     ┌─────────────────────────────┐
    │              │     │        CALIBRATING          │
    │   (retry)    │◀────│  - Guide user poses         │
    │              │     │  - Measure proportions      │
    │              │     │  - Auto-detect hand         │
    └──────────────┘     └─────────────┬───────────────┘
                                       │
                    CALIBRATION_FAILED │ CALIBRATION_COMPLETE
                    (back to INIT)     │
                                       ▼
                         ┌─────────────────────────────┐
                    ┌───▶│          PLAYING            │◀──┐
                    │    │  - 30s timer counting       │   │
                    │    │  - Process gestures         │   │
                    │    │  - Run physics              │   │
                    │    └─────────────┬───────────────┘   │
                    │                  │                   │
          BALL_SCORED/                 │            THROW_INITIATED
          THROW_INITIATED              │ TIME_EXPIRED
                    └──────────────────┤
                                       ▼
                         ┌─────────────────────────────┐
                         │         GAME_OVER           │
                         │  - Display final score      │
                         │  - Cleanup balls            │
                         └─────────────┬───────────────┘
                                       │
                         RESTART       │       QUIT
                    ┌──────────────────┴───────────────┐
                    │                                  │
                    ▼                                  ▼
              [CALIBRATING]                        [*] END
```

**States:**
- `Initialization` - Load 3D models, init physics, setup camera, create Web Worker
- `Calibrating` - Guide user through poses, measure proportions, **auto-detect dominant hand** by observing which arm raises first/higher (~10s)
- `Playing` - 30s timer, track score, process gestures, run physics
- `GameOver` - Display final score, cleanup balls

### Gesture State Machine

```
                         ┌──────────────────┐
                         │    [*] START     │
                         └────────┬─────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
               ┌───▶│         IDLE            │◀───────────────┐
               │    │  - Hand below shoulder  │                │
               │    │  - Watching for load    │                │
               │    └───────────┬─────────────┘                │
               │                │                              │
      HAND_LOW │                │ HAND_RAISED                  │
               │                │ (above shoulder)             │
               │                ▼                              │
               │    ┌─────────────────────────┐                │
               └────│        LOADING          │                │
                    │  - Hand above shoulder  │                │
                    │  - Elbow bent >90deg    │                │
                    │  - Accumulating power   │                │
                    │  - Max 2 seconds        │                │
                    └───────────┬─────────────┘                │
                                │                              │
                   HAND_DROPPED │ FORWARD_MOTION               │
                   (back to     │ (velocity > threshold)       │
                    IDLE)       │                              │
                                ▼                              │
                    ┌─────────────────────────┐                │
                    │       RELEASING         │                │
                    │  - Forward extension    │                │
                    │  - Velocity peak        │                │
                    │  - Calculate throw      │                │
                    └───────────┬─────────────┘                │
                                │                              │
                                │ RELEASE_COMPLETE             │
                                ▼                              │
                    ┌─────────────────────────┐                │
                    │        COOLDOWN         │────────────────┘
                    │  - Prevent spam (300ms) │  COOLDOWN_COMPLETE
                    │  - Allow arm reset      │
                    └─────────────────────────┘
```

**States:**
- `Idle` - Hand below shoulder, watching for load
- `Loading` - Hand above shoulder, elbow bent >90deg, accumulating power (max 2s)
- `Releasing` - Forward arm extension, velocity peak detected, calculate throw params
- `Cooldown` - Prevent spam throws (300ms minimum)

---

## Data Flow Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              MAIN THREAD                                     │
│                                                                              │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐   │
│  │   Camera    │───▶│    Video    │───▶│   Frame     │───▶│   Worker    │   │
│  │   Stream    │    │   Element   │    │  Capture    │    │   Bridge    │───┼──┐
│  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘   │  │
│                                                                              │  │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐   │  │
│  │   Gesture   │◀───│    Depth    │◀───│  Landmark   │◀───│    Pose     │◀──┼──┤
│  │     FSM     │    │  Estimator  │    │  Smoother   │    │   Result    │   │  │
│  └──────┬──────┘    └─────────────┘    └─────────────┘    └─────────────┘   │  │
│         │                                                                    │  │
│         │ throw:initiated                                                    │  │
│         ▼                                                                    │  │
│  ┌─────────────┐                                                             │  │
│  │  EventBus   │                                                             │  │
│  └──────┬──────┘                                                             │  │
└─────────┼────────────────────────────────────────────────────────────────────┘  │
          │                                                                       │
          │                    ┌──────────────────────────────────────────────┐   │
          │                    │              WEB WORKER                       │   │
          │                    │                                               │   │
          │                    │  ┌──────────┐  ┌──────────┐  ┌──────────┐    │   │
          │                    │  │  Pose    │─▶│ MediaPipe│─▶│ Landmark │────┼───┘
          │         ImageData  │  │  Worker  │  │   Pose   │  │Extraction│    │
          │              ──────┼─▶│          │  │          │  │          │    │
          │                    │  └──────────┘  └──────────┘  └──────────┘    │
          │                    │                                               │
          │                    └──────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              PHYSICS LOOP                                    │
│                                                                              │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐   │
│  │   Throw     │───▶│    Ball     │───▶│  Physics    │───▶│  Collision  │   │
│  │ Calculator  │    │   Manager   │    │   World     │    │   Handler   │   │
│  └─────────────┘    └─────────────┘    └─────────────┘    └──────┬──────┘   │
│                                                                   │          │
│                                              ball:scored ◀────────┘          │
│                                                 │                            │
└─────────────────────────────────────────────────┼────────────────────────────┘
                                                  │
                                                  ▼
                                            [Back to EventBus]
```

---

## Event System

Core events enabling decoupled communication:

```typescript
interface GameEventMap {
  // Perception
  'pose:updated': { landmarks, timestamp, confidence }
  'camera:ready': { videoElement, resolution }
  'camera:error': { error, type }

  // Gesture
  'gesture:changed': { previousState, currentState, timestamp }
  'throw:initiated': { position, velocity, power, timestamp }

  // Game State
  'game:stateChanged': { previousState, currentState, context }
  'game:scoreUpdated': { newScore, pointsAdded, multiplier, isSwish }
  'game:timerTick': { timeRemaining, isWarning }

  // Ball
  'ball:spawned': { ballId, position, velocity }
  'ball:scored': { ballId, points, isSwish, position }
  'ball:missed': { ballId, finalPosition, reason }

  // Calibration
  'calibration:progress': { step, progress, instruction }
  'calibration:complete': { data }

  // Audio
  'audio:play': { sound, volume?, position? }
}
```

---

## Key Technical Solutions

### 1. Depth Perception (Z-Axis Problem)

Use **shoulder width** as depth reference:
- Calibrate at startup: measure shoulder width in pixels at known distance
- At runtime: `depth = referenceDepth * (calibratedWidth / currentWidth)`
- Blend with MediaPipe's relative Z-coordinate (70/30 ratio)

### 2. Input Lag Mitigation

Three strategies:
1. **Worker isolation** - Pose detection doesn't block main thread
2. **Predictive input** - 50ms lookahead using velocity history
3. **Pre-spawning** - Create hidden ball at LOADING, activate at RELEASE

### 3. Object Pooling

- Pre-allocate 10 balls at startup
- Balls are deactivated and reset, never destroyed
- Auto-recycle: balls out of bounds or >10s lifetime
- If pool exhausted, recycle oldest active ball

---

## Performance Budget (60fps = 16.67ms/frame)

| System | Budget | Notes |
|--------|--------|-------|
| Physics Step | 2ms | Rapier WASM is fast |
| Pose Processing | 0ms | Runs in Worker |
| Gesture Recognition | 1ms | Simple calculations |
| Scene Render | 8ms | Three.js draw calls |
| Ball Sync | 1ms | Position updates |
| UI Update | 1ms | Batched DOM mutations |
| Event Dispatch | 0.5ms | Minimal overhead |
| Buffer | 2.67ms | Safety margin |

**Targets:**
- FPS: 60 (acceptable: 45+)
- Pose Latency: <50ms (acceptable: <100ms)
- Input-to-Ball: <100ms (critical for responsiveness)

---

## Implementation Phases

### Phase 1: Foundation
- [ ] Project setup with Vite + TypeScript
- [ ] EventBus implementation
- [ ] Basic Three.js scene with static court/hoop
- [ ] Rapier physics world initialization

### Phase 2: Perception
- [ ] Camera Manager + permissions
- [ ] Pose Worker with MediaPipe
- [ ] PoseWorkerBridge
- [ ] Landmark Smoother (Kalman filter)

### Phase 3: Interpretation
- [ ] Gesture Recognizer
- [ ] Gesture State Machine
- [ ] Calibration Service
- [ ] Depth Estimator
- [ ] Throw Calculator

### Phase 4: Simulation
- [ ] Ball physics bodies
- [ ] Object Pool implementation
- [ ] Ball Manager
- [ ] Collision detection + scoring

### Phase 5: Presentation
- [ ] UI Overlay (score, timer)
- [ ] Ball visual sync
- [ ] Audio Manager
- [ ] Visual effects (particles on score)

### Phase 6: Integration
- [ ] Game State Machine
- [ ] Full game flow testing
- [ ] Performance optimization
- [ ] Polish and bug fixes

---

## Critical Files to Create

1. **src/core/EventBus.ts** - Must be implemented first; enables all module communication
2. **src/core/GameStateMachine.ts** - Orchestrates game flow
3. **workers/pose.worker.ts** - Isolates MediaPipe from main thread
4. **src/interpretation/GestureRecognizer.ts** - Core gameplay logic
5. **src/simulation/BallManager.ts** - Integrates physics + rendering with pooling
