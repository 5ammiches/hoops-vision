import type { GameEventMap, EventDetail } from '../types/events';

type EventCallback<K extends keyof GameEventMap> = (
  event: CustomEvent<EventDetail<K>>
) => void;

/**
 * Typed event bus for decoupled module communication.
 * Singleton pattern - use EventBus.getInstance()
 */
export class EventBus extends EventTarget {
  private static instance: EventBus | null = null;

  private constructor() {
    super();
  }

  static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  /**
   * Emit a typed event
   */
  emit<K extends keyof GameEventMap>(type: K, detail: EventDetail<K>): void {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }

  /**
   * Subscribe to a typed event
   */
  on<K extends keyof GameEventMap>(
    type: K,
    callback: EventCallback<K>
  ): void {
    this.addEventListener(type, callback as EventListener);
  }

  /**
   * Unsubscribe from a typed event
   */
  off<K extends keyof GameEventMap>(
    type: K,
    callback: EventCallback<K>
  ): void {
    this.removeEventListener(type, callback as EventListener);
  }

  /**
   * Subscribe to a typed event once
   */
  once<K extends keyof GameEventMap>(
    type: K,
    callback: EventCallback<K>
  ): void {
    this.addEventListener(type, callback as EventListener, { once: true });
  }

  /**
   * Reset the singleton (for testing)
   */
  static reset(): void {
    EventBus.instance = null;
  }
}
