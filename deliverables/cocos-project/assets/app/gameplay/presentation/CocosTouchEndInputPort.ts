import { Node } from 'cc';
import type {
  CocosInputHandlers,
  CocosInputPort,
} from './CocosBaseRunDriver.ts';
import {
  CocosTouchEndInputPortCore,
  type TouchEndNodePort,
} from './CocosTouchEndInputPortCore.ts';

export interface CocosHoleTouchBinding {
  readonly holeId: string;
  /** An explicitly serialized or composition-root-injected Cocos hole node. */
  readonly node: Node;
}

/** Engine-only adapter; it performs no scene traversal or node-name lookup. */
export class CocosTouchEndInputPort implements CocosInputPort {
  readonly #core: CocosTouchEndInputPortCore;

  constructor(
    holes: readonly Readonly<CocosHoleTouchBinding>[],
    cancelNode?: Node,
  ) {
    assertUniqueCocosNodes(holes, cancelNode);
    this.#core = new CocosTouchEndInputPortCore({
      holes: holes.map((binding) => Object.freeze({
        holeId: binding.holeId,
        node: adaptNode(binding.node),
      })),
      ...(cancelNode ? { cancelNode: adaptNode(cancelNode) } : {}),
    }, Node.EventType.TOUCH_END);
  }

  bind(handlers: Readonly<CocosInputHandlers>): () => void {
    return this.#core.bind(handlers);
  }

  setEnabled(enabled: boolean): void {
    this.#core.setEnabled(enabled);
  }
}

function adaptNode(node: Node): TouchEndNodePort {
  return Object.freeze({
    on: (eventType: string, callback: () => void, target: unknown) =>
      node.on(eventType, callback, target),
    off: (eventType: string, callback: () => void, target: unknown) =>
      node.off(eventType, callback, target),
  });
}

function assertUniqueCocosNodes(
  holes: readonly Readonly<CocosHoleTouchBinding>[],
  cancelNode?: Node,
): void {
  const nodes = new Set<Node>();
  for (const binding of holes) {
    if (nodes.has(binding.node)) {
      throw new Error(`A Cocos touch node may own only one binding: ${binding.holeId}`);
    }
    nodes.add(binding.node);
  }
  if (cancelNode && nodes.has(cancelNode)) {
    throw new Error('The cancel node may not also be bound to a hole.');
  }
}
