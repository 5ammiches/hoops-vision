import RAPIER from '@dimforge/rapier3d-compat';
import { PHYSICS_CONFIG } from '../config';

export class PhysicsWorld {
  private world: RAPIER.World | null = null;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;

    try {
      await RAPIER.init();
      this.world = new RAPIER.World(
        new RAPIER.Vector3(
          PHYSICS_CONFIG.GRAVITY.x,
          PHYSICS_CONFIG.GRAVITY.y,
          PHYSICS_CONFIG.GRAVITY.z
        )
      );
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize Rapier physics:', error);
      this.world = null;
    }
  }

  step(): void {
    if (this.world) {
      this.world.step();
    }
  }

  getWorld(): RAPIER.World | null {
    return this.world;
  }

  dispose(): void {
    if (this.world) {
      this.world = null;
    }
    this.initialized = false;
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}
