import * as THREE from 'three';
import { RENDER_CONFIG } from '../config';

/**
 * Manages the Three.js scene, renderer, camera, and lighting.
 */
export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.camera = this.createCamera();
    this.renderer = this.createRenderer();
  }

  private createCamera(): THREE.PerspectiveCamera {
    const { FOV, NEAR, FAR, POSITION, LOOK_AT } = RENDER_CONFIG.CAMERA;
    const aspect = this.container.clientWidth / this.container.clientHeight;

    const camera = new THREE.PerspectiveCamera(FOV, aspect, NEAR, FAR);
    camera.position.set(POSITION.x, POSITION.y, POSITION.z);
    camera.lookAt(LOOK_AT.x, LOOK_AT.y, LOOK_AT.z);

    return camera;
  }

  private createRenderer(): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
    });

    renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(RENDER_CONFIG.COLORS.BACKGROUND);

    if (RENDER_CONFIG.SHADOWS.ENABLED) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.container.appendChild(renderer.domElement);
    return renderer;
  }

  initialize(): void {
    this.setupLighting();
    this.setupResizeHandler();
  }

  private setupLighting(): void {
    const { AMBIENT_INTENSITY, DIRECTIONAL_INTENSITY, DIRECTIONAL_POSITION } =
      RENDER_CONFIG.LIGHTING;

    // Ambient light
    const ambient = new THREE.AmbientLight(0xffffff, AMBIENT_INTENSITY);
    this.scene.add(ambient);

    // Main directional light
    const directional = new THREE.DirectionalLight(0xffffff, DIRECTIONAL_INTENSITY);
    directional.position.set(
      DIRECTIONAL_POSITION.x,
      DIRECTIONAL_POSITION.y,
      DIRECTIONAL_POSITION.z
    );

    if (RENDER_CONFIG.SHADOWS.ENABLED) {
      directional.castShadow = true;
      directional.shadow.mapSize.width = RENDER_CONFIG.SHADOWS.MAP_SIZE;
      directional.shadow.mapSize.height = RENDER_CONFIG.SHADOWS.MAP_SIZE;
      directional.shadow.camera.near = 0.5;
      directional.shadow.camera.far = 50;
      directional.shadow.camera.left = -10;
      directional.shadow.camera.right = 10;
      directional.shadow.camera.top = 10;
      directional.shadow.camera.bottom = -10;
    }

    this.scene.add(directional);

    // Accent light (neon effect from below)
    const accentLight = new THREE.PointLight(
      RENDER_CONFIG.COLORS.NEON_ACCENT,
      0.5,
      20
    );
    accentLight.position.set(0, 0.5, 4);
    this.scene.add(accentLight);
  }

  private setupResizeHandler(): void {
    window.addEventListener('resize', () => this.resize());
  }

  resize(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  add(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  remove(object: THREE.Object3D): void {
    this.scene.remove(object);
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  dispose(): void {
    window.removeEventListener('resize', () => this.resize());
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
  }
}
