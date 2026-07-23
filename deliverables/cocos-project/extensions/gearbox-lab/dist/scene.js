'use strict';

const { director } = require('cc');

const BRIDGE_METHODS = Object.freeze([
  'state',
  'loadScenario',
  'select',
  'previous',
  'next',
  'challenge',
  'cancel',
  'reset',
]);

function findOpenLabBridge() {
  const scene = director.getScene();
  if (!scene) {
    throw new Error('Gearbox Lab requires an open Cocos scene.');
  }

  const pending = [scene];
  while (pending.length > 0) {
    const node = pending.shift();
    for (const component of node.components) {
      if (typeof component.getLabBridge !== 'function') continue;
      const bridge = component.getLabBridge();
      if (bridge && BRIDGE_METHODS.every((method) =>
        typeof bridge[method] === 'function')) {
        return bridge;
      }
    }
    pending.push(...node.children);
  }

  throw new Error(
    'No initialized CocosGearboxLabComponent bridge exists in the open scene.',
  );
}

function invoke(method, args) {
  if (!BRIDGE_METHODS.includes(method)) {
    throw new Error(`Unsupported Gearbox Lab bridge method: ${method}`);
  }
  const bridge = findOpenLabBridge();
  return bridge[method](...args);
}

exports.methods = {
  state() {
    return invoke('state', []);
  },
  loadScenario(value) {
    return invoke('loadScenario', [value]);
  },
  select(levelIndex) {
    return invoke('select', [levelIndex]);
  },
  previous() {
    return invoke('previous', []);
  },
  next() {
    return invoke('next', []);
  },
  challenge() {
    return invoke('challenge', []);
  },
  cancel() {
    return invoke('cancel', []);
  },
  reset() {
    return invoke('reset', []);
  },
};

exports.load = function load() {};
exports.unload = function unload() {};
