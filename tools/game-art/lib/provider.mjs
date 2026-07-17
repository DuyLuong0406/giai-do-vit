import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { compilePrompt, sha256 } from './contracts.mjs';

const TRANSPARENT_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEAQH/2pM3WQAAAABJRU5ErkJggg==', 'base64');

export class ProviderError extends Error {
  constructor(code, message, retryable = false) {
    super(message);
    this.code = code;
    this.retryable = retryable;
  }
}

export class FakeArtProvider {
  constructor({ id = 'fake', model = 'deterministic-pixel' } = {}) {
    this.id = id;
    this.model = model;
    this.attempts = 0;
  }

  async generate({ request, style, output, targetPath }) {
    this.attempts += 1;
    const behavior = request.metadata?.fakeBehavior;
    if (behavior === 'unavailable') throw new ProviderError('provider_unavailable', 'Fake provider unavailable.', false);
    if (behavior === 'timeout') throw new ProviderError('provider_timeout', 'Fake provider timed out.', true);
    if (behavior === 'retry-once' && this.attempts === 1) throw new ProviderError('transient', 'Synthetic transient failure.', true);
    const prompt = compilePrompt(style, request, output);
    const target = resolve(targetPath);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, TRANSPARENT_PNG);
    return {
      provider: { id: this.id, model: this.model }, prompt,
      asset: {
        assetId: output.id, path: target, width: output.width, height: output.height,
        format: output.format, alpha: output.alpha, ...(output.pivot ? { pivot: output.pivot } : {}),
        styleContractHash: style.contractHash, contentHash: sha256(TRANSPARENT_PNG),
      },
    };
  }
}

export async function generateWithRetry(provider, input, { maxAttempts = 2 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try { return await provider.generate(input); }
    catch (error) {
      lastError = error;
      if (!(error instanceof ProviderError) || !error.retryable || attempt === maxAttempts) throw error;
    }
  }
  throw lastError;
}
