import fs from 'node:fs';
import crypto from 'node:crypto';

const TYPE_NAMES = ['Vec2', 'Vec3', 'Vec4', 'Quat', 'Color', 'Size', 'Rect', 'Mat4'];

function makeType(typeId) {
  return class GenericCompiledType {
    constructor() {
      Object.defineProperty(this, '__type', {
        value: typeId,
        enumerable: true,
        writable: true,
      });
    }
  };
}

function setValueType(target, encoded) {
  if (!target || typeof target !== 'object') {
    target = { __type: TYPE_NAMES[encoded[0]] ?? `ValueType${encoded[0]}` };
  }
  const values = encoded.slice(1);
  switch (encoded[0]) {
    case 0:
      [target.x, target.y] = values;
      break;
    case 1:
      [target.x, target.y, target.z] = values;
      break;
    case 2:
    case 3:
      [target.x, target.y, target.z, target.w] = values;
      break;
    case 4:
      target._val = values[0];
      break;
    case 5:
      [target.width, target.height] = values;
      break;
    case 6:
      [target.x, target.y, target.width, target.height] = values;
      break;
    case 7:
      target.values = values;
      break;
    default:
      target.values = values;
  }
  return target;
}

export function loadCompiledPack(filePath) {
  const pack = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!Array.isArray(pack) || pack[0] < 1 || !Array.isArray(pack[5])) {
    throw new Error(`Unsupported compiled pack: ${filePath}`);
  }

  const classCache = new Map();
  const classFinder = (typeId) => {
    if (!classCache.has(typeId)) classCache.set(typeId, makeType(typeId));
    return classCache.get(typeId);
  };

  const types = pack[3];
  for (let index = 0; index < types.length; index += 1) {
    const definition = types[index];
    if (typeof definition === 'string') {
      types[index] = classFinder(definition);
    } else {
      definition[0] = classFinder(definition[0]);
    }
  }
  for (const template of pack[4]) template[0] = types[template[0]];

  return {
    pack,
    decodeAsset(assetIndex) {
      const raw = structuredClone(pack[5][assetIndex]);
      const data = [
        { preprocessed: true, version: pack[0] },
        pack[1],
        pack[2],
        pack[3],
        pack[4],
        ...raw,
      ];
      return decodePrepared(data, classFinder);
    },
  };
}

function decodePrepared(data, classFinder) {
  const objects = data[5];
  const customTypes = data[6];
  const deferredRefs = data[7];
  const dependencyOwners = data[8] ?? [];
  const dependencyProps = data[9] ?? [];
  const dependencyUuids = data[10] ?? [];

  function assignInternal(container, property, refIndex) {
    if (refIndex >= 0) container[property] = objects[refIndex];
    else deferredRefs[3 * ~refIndex] = container;
  }

  function assignDependency(container, property, dependencyIndex) {
    container[property] = null;
    dependencyOwners[dependencyIndex] = container;
  }

  function decodeObject(encoded) {
    const template = data[4][encoded[0]];
    const definition = template[0];
    const Constructor = definition[0];
    const propertyNames = definition[1];
    const dynamicTypeOffset = definition[2];
    const instance = new Constructor();
    const directEnd = template[template.length - 1];
    let cursor = 1;
    for (; cursor < directEnd; cursor += 1) {
      instance[propertyNames[template[cursor]]] = encoded[cursor];
    }
    for (; cursor < encoded.length; cursor += 1) {
      const property = propertyNames[template[cursor]];
      const handlerIndex = definition[template[cursor] + dynamicTypeOffset];
      handlers[handlerIndex](instance, property, encoded[cursor]);
    }
    return instance;
  }

  function decodeCustom(CustomType, payload) {
    const instance = new CustomType();
    instance.__custom = payload;
    return instance;
  }

  const handlers = new Array(13);
  handlers[0] = (container, property, value) => {
    container[property] = value;
  };
  handlers[1] = (container, property, value) => assignInternal(container, property, value);
  handlers[2] = (container, property, value) => {
    container[property] = value;
    for (let index = 0; index < value.length; index += 1) {
      assignInternal(value, index, value[index]);
    }
  };
  handlers[3] = (container, property, value) => {
    container[property] = value;
    for (let index = 0; index < value.length; index += 1) {
      assignDependency(value, index, value[index]);
    }
  };
  handlers[4] = (container, property, value) => {
    container[property] = decodeObject(value);
  };
  handlers[5] = (container, property, value) => {
    container[property] = setValueType(container[property], value);
  };
  handlers[6] = (container, property, value) => assignDependency(container, property, value);
  handlers[7] = (container, property, value) => {
    container[property] = value;
  };
  handlers[8] = (container, property, value) => {
    container[property] = setValueType(undefined, value);
  };
  handlers[9] = (container, property, value) => {
    container[property] = value;
    for (let index = 0; index < value.length; index += 1) {
      value[index] = decodeObject(value[index]);
    }
  };
  handlers[10] = (container, property, value) => {
    const CustomType = data[3][value[0]];
    container[property] = decodeCustom(CustomType, value[1]);
  };
  handlers[11] = (container, property, value) => {
    const result = value[0];
    container[property] = result;
    for (let cursor = 1; cursor < value.length; cursor += 3) {
      handlers[value[cursor + 1]](result, value[cursor], value[cursor + 2]);
    }
  };
  handlers[12] = (container, property, value) => {
    const result = value[0];
    container[property] = result;
    for (let index = 0; index < result.length; index += 1) {
      const handlerIndex = value[index + 1];
      if (handlerIndex !== 0) handlers[handlerIndex](result, index, result[index]);
    }
  };

  const customCount = customTypes === 0 ? 0 : customTypes.length;
  let rootIndex = objects[objects.length - 1];
  let ordinaryCount = objects.length - customCount;
  if (typeof rootIndex !== 'number') rootIndex = 0;
  else {
    if (rootIndex < 0) rootIndex = ~rootIndex;
    ordinaryCount -= 1;
  }

  for (let index = 0; index < ordinaryCount; index += 1) {
    objects[index] = decodeObject(objects[index]);
  }
  for (let customIndex = 0, objectIndex = ordinaryCount;
    customIndex < customCount;
    customIndex += 1, objectIndex += 1) {
    const typeIndex = customTypes[customIndex];
    if (typeIndex >= 0) objects[objectIndex] = decodeCustom(data[3][typeIndex], objects[objectIndex]);
    else handlers[~typeIndex](objects, objectIndex, objects[objectIndex]);
  }

  if (deferredRefs) {
    const split = deferredRefs.length - 1;
    const firstTriples = 3 * deferredRefs[split];
    let cursor = 0;
    for (; cursor < firstTriples; cursor += 3) {
      const owner = deferredRefs[cursor];
      const target = objects[deferredRefs[cursor + 2]];
      const propertyIndex = deferredRefs[cursor + 1];
      const property = propertyIndex >= 0 ? data[2][propertyIndex] : ~propertyIndex;
      owner[property] = target;
    }
    for (; cursor < split; cursor += 3) {
      const owner = objects[deferredRefs[cursor]];
      const target = objects[deferredRefs[cursor + 2]];
      const propertyIndex = deferredRefs[cursor + 1];
      const property = propertyIndex >= 0 ? data[2][propertyIndex] : ~propertyIndex;
      owner[property] = target;
    }
  }

  for (let index = 0; index < dependencyOwners.length; index += 1) {
    let owner = dependencyOwners[index];
    if (typeof owner === 'number') owner = objects[owner];
    let property = dependencyProps[index];
    if (typeof property === 'number') {
      property = property >= 0 ? data[2][property] : ~property;
    }
    let uuid = dependencyUuids[index];
    if (typeof uuid === 'number') uuid = data[1][uuid];
    owner[property] = { __uuid: uuid };
  }

  return { root: objects[rootIndex], objects, rootIndex };
}

function summarizeNode(node, seen = new Set()) {
  if (!node || typeof node !== 'object' || seen.has(node)) return null;
  seen.add(node);
  const children = Array.isArray(node._children)
    ? node._children.map((child) => summarizeNode(child, seen)).filter(Boolean)
    : [];
  const components = Array.isArray(node._components)
    ? node._components.map((component) => {
      const summary = { type: component?.__type ?? typeof component };
      for (const [key, value] of Object.entries(component ?? {})) {
        if (key === '__type' || key === 'node') continue;
        if (value && typeof value === 'object' && '__uuid' in value) summary[key] = value;
        else if (typeof value !== 'object' || value === null) summary[key] = value;
      }
      return summary;
    })
    : [];
  return {
    type: node.__type,
    name: node._name,
    active: node._active,
    trs: node._trs,
    contentSize: node._contentSize,
    color: node._color,
    prefab: node._prefab && typeof node._prefab === 'object'
      ? Object.fromEntries(Object.entries(node._prefab).filter(([key]) => key !== 'root'))
      : node._prefab,
    components,
    children,
  };
}

function normalizeTrs(rawTrs) {
  const trs = Array.isArray(rawTrs)
    ? rawTrs
    : [0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
  const [x = 0, y = 0, z = 0, qx = 0, qy = 0, qz = 0, qw = 1,
    scaleX = 1, scaleY = 1, scaleZ = 1] = trs;
  const rotationZDegrees = 2 * Math.atan2(qz, qw) * 180 / Math.PI;
  return {
    position: { x, y, z },
    quaternion: { x: qx, y: qy, z: qz, w: qw },
    rotationZDegrees: Number(rotationZDegrees.toFixed(6)),
    scale: { x: scaleX, y: scaleY, z: scaleZ },
    raw: rawTrs ?? null,
  };
}

function nodeTree(node) {
  return {
    name: node?._name ?? null,
    active: node?._active ?? true,
    transform: normalizeTrs(node?._trs),
    componentTypes: (node?._components ?? []).map((component) => component.__type),
    children: (node?._children ?? []).map(nodeTree),
  };
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

export function createLayoutCensus(packPath, configPath) {
  const { pack, decodeAsset } = loadCompiledPack(packPath);
  const bundleConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const packId = packPath.split(/[\\/]/).at(-1).split('.')[0];
  const packedUuidIndices = bundleConfig.packs[packId];
  if (!packedUuidIndices) throw new Error(`Missing pack mapping for ${packId}`);

  const layouts = [];
  for (let assetIndex = 0; assetIndex < pack[5].length; assetIndex += 1) {
    const decoded = decodeAsset(assetIndex);
    const root = decoded.root?.data;
    const match = /^Customs([1-8])$/.exec(root?._name ?? '');
    if (!match) continue;
    const level = Number(match[1]);
    const layerNodes = (root._children ?? []).filter((node) => /^layer\d*$/.test(node._name));
    const plateInstances = [];
    layerNodes.forEach((layerNode, layerOrder) => {
      (layerNode._children ?? []).forEach((plateNode, childOrder) => {
        const plateMatch = /^Plate_([345])H_/.exec(plateNode._name ?? '');
        if (!plateMatch) return;
        plateInstances.push({
          instanceName: plateNode._name,
          fileId: plateNode._prefab?.fileId ?? null,
          prefabUuid: plateNode._prefab?.asset?.__uuid ?? null,
          parentLayerName: layerNode._name,
          parentLayerOrder: layerOrder,
          childOrder,
          holeCapacity: Number(plateMatch[1]),
          transform: normalizeTrs(plateNode._trs),
        });
      });
    });
    const tutorialRoots = (root._children ?? [])
      .filter((node) => !/^layer\d*$/.test(node._name))
      .map(nodeTree);
    const holeCount = plateInstances.reduce((sum, plate) => sum + plate.holeCapacity, 0);
    layouts.push({
      sourceDisplayLevel: level,
      prefabName: root._name,
      packAssetIndex: assetIndex,
      assetUuid: bundleConfig.uuids[packedUuidIndices[assetIndex]],
      rootChildOrder: (root._children ?? []).map((node) => node._name),
      layerCount: layerNodes.length,
      layerNamesInRuntimeOrder: layerNodes.map((node) => node._name),
      plateCount: plateInstances.length,
      holeCount,
      tripleCount: holeCount / 3,
      plateInstances,
      tutorialRoots,
      rootComponentTypes: (root._components ?? []).map((component) => component.__type),
    });
  }

  layouts.sort((a, b) => a.sourceDisplayLevel - b.sourceDisplayLevel);
  return {
    schemaVersion: 1,
    provenance: 'inferred-compiled-build-static',
    authorityBoundary: 'Compiled playable-build evidence; not original authoring source.',
    source: {
      packPath: packPath.replaceAll('\\', '/'),
      packSha256: sha256(packPath),
      bundleConfigPath: configPath.replaceAll('\\', '/'),
      bundleConfigSha256: sha256(configPath),
      packId,
    },
    runtimeSelection: {
      directIndices: 'levelIndex 0..7 -> Customs1..Customs8',
      repeatedIndices: 'levelIndex > 7 -> customsList[levelIndex % (customsList.length - 1) + 1]',
      consequence: 'Customs1 never repeats; Customs2..Customs8 repeat in a seven-layout cycle.',
      anchor: 'index.5c69d.js@sha256:3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907::C_GameScrew.initCustoms',
    },
    authoredLayoutCount: layouts.length,
    layouts,
  };
}

if (import.meta.url === `file:///${process.argv[1].replaceAll('\\', '/')}` ||
    import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const [modeOrFile, second, third] = process.argv.slice(2);
  if (modeOrFile === 'layouts') {
    console.log(JSON.stringify(createLayoutCensus(second, third), null, 2));
  } else {
    const { decodeAsset } = loadCompiledPack(modeOrFile);
    const decoded = decodeAsset(Number(second));
    const rootNode = decoded.root?.data ?? decoded.root;
    console.log(JSON.stringify({ rootIndex: decoded.rootIndex, root: summarizeNode(rootNode) }, null, 2));
  }
}
