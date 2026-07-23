import type {
  CocosInputHandlers,
  CocosInputPort,
} from './CocosBaseRunDriver.ts';

export interface TouchEndNodePort {
  on(eventType: string, callback: () => void, target: unknown): void;
  off(eventType: string, callback: () => void, target: unknown): void;
}

export interface TouchEndHoleBinding {
  readonly holeId: string;
  readonly node: TouchEndNodePort;
}

export interface TouchEndInputBindings {
  readonly holes: readonly Readonly<TouchEndHoleBinding>[];
  readonly cancelNode?: TouchEndNodePort;
}

interface RegisteredTouchEndListener {
  readonly node: TouchEndNodePort;
  readonly callback: () => void;
}

/**
 * Headless seam for explicit node bindings. The engine-specific wrapper injects
 * `Node.EventType.TOUCH_END`; this core owns balanced on/off registration.
 */
export class CocosTouchEndInputPortCore implements CocosInputPort {
  readonly #bindings: Readonly<TouchEndInputBindings>;
  #enabled = false;
  #bound = false;

  constructor(
    bindings: Readonly<TouchEndInputBindings>,
    private readonly touchEndEventType: string,
  ) {
    if (touchEndEventType.length === 0) {
      throw new Error('TOUCH_END event type must be non-empty.');
    }
    const holeIds = new Set<string>();
    const nodes = new Set<TouchEndNodePort>();
    const holes = bindings.holes.map((binding) => {
      if (binding.holeId.length === 0 || holeIds.has(binding.holeId)) {
        throw new Error(`Duplicate or empty hole touch binding: ${binding.holeId}`);
      }
      if (nodes.has(binding.node)) {
        throw new Error(`A touch node may own only one binding: ${binding.holeId}`);
      }
      holeIds.add(binding.holeId);
      nodes.add(binding.node);
      return Object.freeze({ holeId: binding.holeId, node: binding.node });
    });
    if (bindings.cancelNode && nodes.has(bindings.cancelNode)) {
      throw new Error('The cancel node may not also be bound to a hole.');
    }
    this.#bindings = Object.freeze({
      holes: Object.freeze(holes),
      ...(bindings.cancelNode ? { cancelNode: bindings.cancelNode } : {}),
    });
  }

  bind(handlers: Readonly<CocosInputHandlers>): () => void {
    if (this.#bound) throw new Error('TOUCH_END input is already bound.');
    this.#bound = true;
    let disposed = false;
    const registered: RegisteredTouchEndListener[] = [];
    const register = (node: TouchEndNodePort, callback: () => void): void => {
      node.on(this.touchEndEventType, callback, this);
      registered.push(Object.freeze({ node, callback }));
    };

    try {
      for (const binding of this.#bindings.holes) {
        register(binding.node, () => {
          if (!this.#enabled || disposed) return;
          void handlers.onTap(binding.holeId);
        });
      }
      if (this.#bindings.cancelNode) {
        register(this.#bindings.cancelNode, () => {
          if (!this.#enabled || disposed) return;
          handlers.onCancel();
        });
      }
    } catch (cause) {
      this.#removeListeners(registered);
      this.#bound = false;
      throw cause;
    }

    return () => {
      if (disposed) return;
      disposed = true;
      this.#enabled = false;
      this.#removeListeners(registered);
      this.#bound = false;
    };
  }

  setEnabled(enabled: boolean): void {
    this.#enabled = enabled;
  }

  #removeListeners(listeners: readonly RegisteredTouchEndListener[]): void {
    for (const listener of [...listeners].reverse()) {
      listener.node.off(this.touchEndEventType, listener.callback, this);
    }
  }
}
