export interface CapabilityToken<T> {
  readonly key: symbol;
  readonly debugName: string;
  readonly __capabilityType?: T;
}

export function createCapabilityToken<T>(debugName: string): CapabilityToken<T> {
  return Object.freeze({ key: Symbol(debugName), debugName });
}

export interface EventToken<TPayload> {
  readonly key: symbol;
  readonly debugName: string;
  readonly __payloadType?: TPayload;
}

export function createEventToken<TPayload>(debugName: string): EventToken<TPayload> {
  return Object.freeze({ key: Symbol(debugName), debugName });
}

