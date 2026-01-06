import { SceneManager } from './presentation/SceneManager';
import { CourtRenderer } from './presentation/CourtRenderer';
import { PhysicsWorld } from './simulation/PhysicsWorld';

export class App {
  private sceneManager: SceneManager;
  private courtRenderer: CourtRenderer;
  private physicsWorld: PhysicsWorld;
  private animationFrameId: number | null = null;

  constructor(container: HTMLElement) {
    this.sceneManager = new SceneManager(container);
    this.courtRenderer = new CourtRenderer();
    this.physicsWorld = new PhysicsWorld();
  }

  async initialize(): Promise<void> {
    console.log('Initializing Hoops Vision Arcade...');

    await this.physicsWorld.init();

    if (!this.physicsWorld.isInitialized()) {
      console.warn('Physics world not initialized, continuing without physics');
    }

    this.sceneManager.initialize();

    const courtGroup = this.courtRenderer.initialize();
    this.sceneManager.add(courtGroup);

    this.startRenderLoop();

    console.log('Hoops Vision Arcade initialized successfully!');
  }

  private startRenderLoop(): void {
    const render = () => {
      this.update();
      this.sceneManager.render();

      this.animationFrameId = requestAnimationFrame(render);
    };

    this.animationFrameId = requestAnimationFrame(render);
  }

  private update(): void {
    this.physicsWorld.step();
  }

  dispose(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.courtRenderer.dispose();
    this.sceneManager.dispose();
    this.physicsWorld.dispose();
  }
}
