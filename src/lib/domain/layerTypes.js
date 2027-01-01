export const LAYER_TYPE_LABELS = {
  fence: 'Compound fence',
  existing_solar: 'Existing solar',
  proposed_solar: 'Proposed solar',
  bess: 'Proposed BESS',
  generators: 'Generators',
  storage: 'Storage / tanks',
  tbc: 'TBC structures',
  purple: 'Practical buildable',
  cyan: 'Outside fence (shortfall)',
  other: 'Other',
};

export const LAYER_TYPE_ORDER = [
  'fence',
  'existing_solar',
  'proposed_solar',
  'bess',
  'generators',
  'storage',
  'tbc',
  'purple',
  'cyan',
  'other',
];

const KNOWN_LAYER_TYPES = new Set(Object.keys(LAYER_TYPE_LABELS));

/** Collapse DB typos and unknown values so the map legend stays a single clean list. */
export function normalizeLayerType(type) {
  if (type == null || type === '') return 'other';
  const key = String(type).trim().toLowerCase();
  if (key === 'others') return 'other';
  return KNOWN_LAYER_TYPES.has(key) ? key : 'other';
}

export function layerTypeLabel(type) {
  const key = normalizeLayerType(type);
  return LAYER_TYPE_LABELS[key] ?? 'Other';
}
