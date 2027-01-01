/** Traffic-light colours for badges and map markers. */
export const TRAFFIC_LIGHT_COLORS = {
  GREEN: { fill: '#16a34a', stroke: '#14532d', label: 'Green' },
  AMBER: { fill: '#d97706', stroke: '#92400e', label: 'Amber' },
  RED: { fill: '#dc2626', stroke: '#991b1b', label: 'Red' },
  NOT_RATED: { fill: '#64748b', stroke: '#334155', label: 'Not rated' },
};

const RATING_ALIASES = new Set(['GREEN', 'AMBER', 'RED']);

/** Map DB / ingest values to legend + marker keys (never "UNKNOWN"). */
export function normalizeTrafficLightRating(value) {
  if (value == null || value === '') return 'NOT_RATED';
  const upper = String(value).trim().toUpperCase();
  if (RATING_ALIASES.has(upper)) return upper;
  return 'NOT_RATED';
}

export function trafficLightLabel(rating) {
  const key = normalizeTrafficLightRating(rating);
  return TRAFFIC_LIGHT_COLORS[key]?.label ?? 'Not rated';
}

export const TRAFFIC_LIGHT_BADGE_STYLES = {
  GREEN: { bg: '#dcfce7', text: '#166534', border: '#86efac' },
  AMBER: { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
  RED: { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' },
  NOT_RATED: { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' },
};

export function trafficLightMarkerStyle(rating) {
  const key = normalizeTrafficLightRating(rating);
  return TRAFFIC_LIGHT_COLORS[key];
}
