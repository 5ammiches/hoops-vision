export interface Poolable {
  reset(): void;
  activate(): void;
  deactivate(): void;
  isActive: boolean;
}

/**
 * Generic object pool for reusable objects (balls, particles).
 * Prevents garbage collection pauses during gameplay.
 */
export class ObjectPool<T extends Poolable> {
  private pool: T[] = [];
  private active: Set<T> = new Set();
  private maxSize: number;
  private factory: () => T;

  constructor(factory: () => T, initialSize: number, maxSize: number) {
    this.factory = factory;
    this.maxSize = maxSize;
    this.preallocate(initialSize);
  }

  private preallocate(count: number): void {
    for (let i = 0; i < count; i++) {
      const obj = this.factory();
      obj.deactivate();
      this.pool.push(obj);
    }
  }

  /**
   * Get an object from the pool
   */
  acquire(): T | null {
    // Find inactive object
    for (const obj of this.pool) {
      if (!this.active.has(obj)) {
        this.active.add(obj);
        obj.activate();
        return obj;
      }
    }

    // Pool exhausted - create new if under max
    if (this.pool.length < this.maxSize) {
      const obj = this.factory();
      this.pool.push(obj);
      this.active.add(obj);
      obj.activate();
      return obj;
    }

    return null;
  }

  /**
   * Return an object to the pool
   */
  release(obj: T): void {
    if (this.active.has(obj)) {
      obj.deactivate();
      obj.reset();
      this.active.delete(obj);
    }
  }

  /**
   * Get count of active objects
   */
  getActiveCount(): number {
    return this.active.size;
  }

  /**
   * Iterate over active objects
   */
  forEachActive(callback: (obj: T) => void): void {
    this.active.forEach(callback);
  }

  /**
   * Release all active objects
   */
  releaseAll(): void {
    this.active.forEach((obj) => {
      obj.deactivate();
      obj.reset();
    });
    this.active.clear();
  }

  /**
   * Dispose all objects and clear pool
   */
  dispose(): void {
    this.releaseAll();
    this.pool = [];
  }
}
