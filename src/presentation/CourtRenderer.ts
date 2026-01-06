import * as THREE from 'three';
import { RENDER_CONFIG, PHYSICS_CONFIG } from '../config';

/**
 * Creates and manages the basketball court, hoop, and backboard meshes.
 * Arcade style with neon accents.
 */
export class CourtRenderer {
  private group: THREE.Group;

  constructor() {
    this.group = new THREE.Group();
  }

  initialize(): THREE.Group {
    this.createFloor();
    this.createHoop();
    this.createBackboard();
    this.createNeonAccents();
    return this.group;
  }

  private createFloor(): void {
    const geometry = new THREE.PlaneGeometry(20, 20);
    const material = new THREE.MeshStandardMaterial({
      color: RENDER_CONFIG.COLORS.COURT_FLOOR,
      roughness: 0.8,
      metalness: 0.2,
    });

    const floor = new THREE.Mesh(geometry, material);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;

    this.group.add(floor);

    // Court lines (simple center circle)
    const lineGeometry = new THREE.RingGeometry(1.8, 1.85, 32);
    const lineMaterial = new THREE.MeshBasicMaterial({
      color: RENDER_CONFIG.COLORS.NEON_ACCENT,
      side: THREE.DoubleSide,
    });
    const courtLine = new THREE.Mesh(lineGeometry, lineMaterial);
    courtLine.rotation.x = -Math.PI / 2;
    courtLine.position.y = 0.01;
    this.group.add(courtLine);
  }

  private createHoop(): void {
    const { HOOP_HEIGHT, HOOP_DISTANCE, RIM_RADIUS, RIM_THICKNESS } =
      PHYSICS_CONFIG.COURT;

    // Rim (torus)
    const rimGeometry = new THREE.TorusGeometry(
      RIM_RADIUS,
      RIM_THICKNESS,
      16,
      32
    );
    const rimMaterial = new THREE.MeshStandardMaterial({
      color: RENDER_CONFIG.COLORS.HOOP_RIM,
      roughness: 0.3,
      metalness: 0.8,
    });

    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, HOOP_HEIGHT, -HOOP_DISTANCE);
    rim.castShadow = true;

    this.group.add(rim);

    // Net (simplified cylinder mesh)
    const netGeometry = new THREE.CylinderGeometry(
      RIM_RADIUS * 0.9,
      RIM_RADIUS * 0.6,
      PHYSICS_CONFIG.COURT.NET_LENGTH,
      16,
      4,
      true
    );
    const netMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.6,
    });

    const net = new THREE.Mesh(netGeometry, netMaterial);
    net.position.set(0, HOOP_HEIGHT - PHYSICS_CONFIG.COURT.NET_LENGTH / 2 - 0.05, -HOOP_DISTANCE);

    this.group.add(net);

    // Pole
    const poleGeometry = new THREE.CylinderGeometry(0.05, 0.05, HOOP_HEIGHT, 8);
    const poleMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      roughness: 0.5,
      metalness: 0.5,
    });

    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.set(0, HOOP_HEIGHT / 2, -HOOP_DISTANCE - 0.6);
    pole.castShadow = true;

    this.group.add(pole);
  }

  private createBackboard(): void {
    const { HOOP_HEIGHT, HOOP_DISTANCE, BACKBOARD_WIDTH, BACKBOARD_HEIGHT } =
      PHYSICS_CONFIG.COURT;

    const geometry = new THREE.BoxGeometry(
      BACKBOARD_WIDTH,
      BACKBOARD_HEIGHT,
      0.05
    );
    const material = new THREE.MeshStandardMaterial({
      color: RENDER_CONFIG.COLORS.BACKBOARD,
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.7,
    });

    const backboard = new THREE.Mesh(geometry, material);
    backboard.position.set(
      0,
      HOOP_HEIGHT + BACKBOARD_HEIGHT / 2 - 0.15,
      -HOOP_DISTANCE - 0.15
    );
    backboard.castShadow = true;
    backboard.receiveShadow = true;

    this.group.add(backboard);

    // Backboard outline (neon)
    const edges = new THREE.EdgesGeometry(geometry);
    const lineMaterial = new THREE.LineBasicMaterial({
      color: RENDER_CONFIG.COLORS.NEON_ACCENT,
    });
    const outline = new THREE.LineSegments(edges, lineMaterial);
    outline.position.copy(backboard.position);
    this.group.add(outline);
  }

  private createNeonAccents(): void {
    const { HOOP_HEIGHT, HOOP_DISTANCE, RIM_RADIUS } = PHYSICS_CONFIG.COURT;

    // Glowing ring around hoop
    const glowGeometry = new THREE.TorusGeometry(RIM_RADIUS + 0.05, 0.02, 8, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: RENDER_CONFIG.COLORS.NEON_ACCENT,
      transparent: true,
      opacity: 0.8,
    });

    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.rotation.x = Math.PI / 2;
    glow.position.set(0, HOOP_HEIGHT, -HOOP_DISTANCE);

    this.group.add(glow);
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  dispose(): void {
    this.group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }
}
