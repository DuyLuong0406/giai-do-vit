import { loadCompiledPack } from '../../reference/scratch/decode-cocos2-compiled.mjs';

const [packPath, ...assetIndices] = process.argv.slice(2);
const { decodeAsset } = loadCompiledPack(packPath);

function transform(raw) {
  const values = Array.isArray(raw)
    ? raw
    : [0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
  return {
    position: { x: values[0], y: values[1], z: values[2] },
    quaternion: { x: values[3], y: values[4], z: values[5], w: values[6] },
    scale: { x: values[7], y: values[8], z: values[9] },
  };
}

function selectNode(node) {
  return {
    name: node?._name ?? null,
    active: node?._active ?? true,
    transform: transform(node?._trs),
    components: (node?._components ?? []).map((component) => component?.__type ?? null),
    children: (node?._children ?? []).map(selectNode),
  };
}

const records = assetIndices.map((rawIndex) => {
  const assetIndex = Number(rawIndex);
  const decoded = decodeAsset(assetIndex);
  const root = decoded.root?.data ?? decoded.root;
  return { assetIndex, root: selectNode(root) };
});

process.stdout.write(`${JSON.stringify(records, null, 2)}\n`);
