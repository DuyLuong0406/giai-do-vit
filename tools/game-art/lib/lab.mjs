const LAB_NAMES = {
  'style-probe': 'StyleLab', character: 'CharacterLab', sprite: 'SpriteLab', background: 'BackgroundLab',
  'ui-art': 'UILayoutLab', 'animation-frames': 'AnimationLab', vfx: 'VFXLab',
};

export function createLabPlan(kind, spec = {}) {
  const name = LAB_NAMES[kind];
  if (!name) throw new Error(`Unsupported Lab kind: ${kind}`);
  const calls = [
    { skill: 'smart_create_canvas', args: { name: `${name}Canvas` } },
    { skill: 'ui_create_label', args: { name: `${name}Title`, parent: `${name}Canvas`, text: `${name} — ${spec.title || 'Game Art Acceptance'}`, fontSize: 32 } },
  ];
  const cells = (spec.items || []).map((item, index) => ({
    name: `${item.id || `ArtItem${index + 1}`}Cell`, parent: `${name}Canvas`,
    x: item.x ?? ((index % 2) * 360 - 180), y: item.y ?? (180 - Math.floor(index / 2) * 360),
  }));
  if (cells.length) calls.push({ skill: 'node_create_batch', args: { items: cells } });
  for (const [index, item] of (spec.items || []).entries()) {
    const id = item.id || `ArtItem${index + 1}`; const parent = `${id}Cell`;
    calls.push({ skill: 'ui_create_sprite', args: { name: id, parent, ...(item.spriteFrameUuid ? { spriteFrameUuid: item.spriteFrameUuid } : {}) } });
    calls.push({ skill: 'ui_set_size', args: { name: id, width: item.width || 256, height: item.height || 256 } });
    calls.push({ skill: 'ui_create_label', args: { name: `${id}Label`, parent, text: item.label || id, fontSize: 18 } });
  }
  if (kind === 'animation-frames') {
    if (!Array.isArray(spec.frames) || spec.frames.length < 2) throw new Error('AnimationLab requires at least two SpriteFrame entries.');
    calls.push({ skill: 'animation_sprite_clip_create', args: {
      url: spec.clipUrl || 'db://assets/game-art/labs/AnimationLab/preview.anim', name: spec.clipName || 'preview',
      sample: spec.sample || 12, loop: spec.loop !== false, frames: spec.frames,
      assignTo: spec.targetNode || spec.items?.[0]?.id, playOnLoad: true,
    } });
  }
  if (kind === 'vfx') {
    if (!spec.particleConfig) throw new Error('VFXLab requires particleConfig for the particle-2d vertical slice.');
    calls.push({ skill: 'particle_2d_configure', args: { name: spec.targetNode || spec.items?.[0]?.id || `${name}Canvas`, config: spec.particleConfig } });
  }
  calls.push({ skill: 'scene_save', args: {} }, { skill: 'scene_reload', args: {} });
  return { schemaVersion: 1, kind, name, expectedProject: spec.expectedProject, calls };
}

export function createUILayoutPlan(layout, spec = {}) {
  if (layout.schemaVersion >= 2) {
    if (layout.inventory?.approvalStatus !== 'approved' || !layout.inventory?.contentHash) {
      throw new Error('UI layout schema v2 requires an approved element inventory and content hash before Cocos mutation.');
    }
    const mappedInventoryIds = new Set();
    for (const element of layout.elements) {
      if (!element.inventoryElementId) throw new Error(`UI layout element ${element.id} is missing inventoryElementId.`);
      if (mappedInventoryIds.has(element.inventoryElementId)) {
        throw new Error(`Duplicate UI inventory mapping for ${element.inventoryElementId}.`);
      }
      mappedInventoryIds.add(element.inventoryElementId);
    }
  }
  const byId = new Map(layout.elements.map((element) => [element.id, element]));
  for (const element of layout.elements) {
    if (element.parentId && !byId.has(element.parentId)) throw new Error(`Unknown UI parent ${element.parentId} for ${element.id}`);
  }
  const visiting = new Set(); const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new Error(`UI layout parent cycle includes ${id}`);
    if (visited.has(id)) return;
    visiting.add(id); const parentId = byId.get(id).parentId; if (parentId) visit(parentId);
    visiting.delete(id); visited.add(id);
  }
  for (const id of byId.keys()) visit(id);

  const slices = new Map();
  for (const element of layout.elements) {
    if (!element.nineSlice) continue;
    const asset = spec.assets?.[element.assetId];
    if (!asset?.path?.startsWith('db://assets/')) {
      throw new Error(`Nine-slice asset ${element.assetId} must provide a project-owned db://assets path.`);
    }
    const borders = normalizeNineSlice(element.nineSlice, element.id);
    const existing = slices.get(element.assetId);
    if (existing && JSON.stringify(existing.borders) !== JSON.stringify(borders)) {
      throw new Error(`Conflicting nine-slice definitions for shared asset ${element.assetId}.`);
    }
    slices.set(element.assetId, { path: asset.path, borders });
  }

  const canvas = 'UILayoutLabCanvas';
  const calls = [
    ...[...slices.values()].map(({ path, borders }) => ({
      skill: 'texture_set_slice', args: { url: path, ...borders },
    })),
    { skill: 'smart_create_canvas', args: { name: canvas } },
    { skill: 'ui_create_label', args: { name: 'UILayoutLabTitle', parent: canvas, text: `UILayoutLab — ${spec.title || 'Responsive UI Acceptance'}`, fontSize: 28 } },
  ];
  for (const element of layout.elements) {
    const container = `${element.id}Layout`; const parent = element.parentId ? `${element.parentId}Layout` : canvas;
    calls.push({ skill: 'node_create', args: { name: container, parent, x: element.rect.x, y: element.rect.y } });
    const asset = spec.assets?.[element.assetId];
    const spriteArgs = {
      name: element.id, parent: container,
      ...(asset?.spriteFrameUuid ? { spriteFrameUuid: asset.spriteFrameUuid } : {}),
      ...(element.nineSlice ? { spriteType: 'sliced', sizeMode: 'custom' } : {}),
    };
    if (element.type === 'label') calls.push({ skill: 'ui_create_label', args: { name: element.id, parent: container, text: element.text || element.id, fontSize: 24 } });
    else if (element.type === 'button') calls.push({ skill: 'ui_create_button', args: { ...spriteArgs, text: element.text || element.id } });
    else calls.push({ skill: 'ui_create_sprite', args: spriteArgs });
    calls.push({ skill: 'ui_set_size', args: { name: element.id, width: element.rect.width, height: element.rect.height } });
    calls.push({ skill: 'ui_set_anchor', args: { name: element.id, x: element.anchor.x, y: element.anchor.y } });
  }
  calls.push({ skill: 'scene_save', args: {} }, { skill: 'scene_reload', args: {} });
  return { schemaVersion: 1, kind: 'ui-art', name: 'UILayoutLab', expectedProject: spec.expectedProject, designSize: layout.designSize, nineSliceAssetCount: slices.size, calls };
}

function normalizeNineSlice(value, elementId) {
  const borders = {};
  for (const name of ['top', 'bottom', 'left', 'right']) {
    if (!Number.isInteger(value[name]) || value[name] < 0) {
      throw new Error(`Invalid nine-slice ${name} for ${elementId}; expected a non-negative integer.`);
    }
    borders[name] = value[name];
  }
  return borders;
}

export class CocosLabClient {
  constructor({ baseUrl, token, expectedProject }) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); this.token = token; this.expectedProject = expectedProject;
  }
  async health() {
    const response = await fetch(`${this.baseUrl}/health`);
    if (!response.ok) throw new Error(`Cocos /health failed: ${response.status}`);
    const health = await response.json();
    if (this.expectedProject && health.projectPath && !health.projectPath.toLowerCase().includes(this.expectedProject.toLowerCase())) {
      throw new Error(`Cocos project mismatch: ${health.projectPath}`);
    }
    return health;
  }
  async call(skill, args) {
    const response = await fetch(`${this.baseUrl}/skill/${encodeURIComponent(skill)}`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'X-Cocos-Skills-Token': this.token }, body: JSON.stringify(args),
    });
    const body = await response.json();
    if (!response.ok || body?.error) throw new Error(`${skill} failed: ${JSON.stringify(body)}`);
    return body;
  }
  async run(plan) {
    const health = await this.health();
    const results = [];
    for (const call of plan.calls) results.push({ skill: call.skill, result: await this.call(call.skill, call.args) });
    return { health, results };
  }
}
