import { normalizeLayerType } from '../../lib/domain/layerTypes';

function hexToRgb(hex) {
  const normalized = String(hex ?? '').replace('#', '');
  const value =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized.padStart(6, '0').slice(0, 6);
  const int = Number.parseInt(value, 16);
  if (Number.isNaN(int)) return [148, 163, 184];
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

export default function LayerPatch({ type, color = '#94a3b8' }) {
  const layerType = normalizeLayerType(type);
  const isFence = layerType === 'fence';
  const stroke = color || '#94a3b8';
  const [r, g, b] = hexToRgb(stroke);
  const fill = isFence ? 'rgba(0, 0, 0, 0.08)' : `rgba(${r}, ${g}, ${b}, 0.35)`;

  return (
    <svg className="layer-patch" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <polygon
        points="3.2,2.2 12.6,3.4 14.1,11.6 8.2,14.4 2.1,10.8"
        fill={fill}
        stroke={stroke}
        strokeWidth={isFence ? 1.8 : 1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}
