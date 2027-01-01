import { useMemo } from 'react';
import LayerPatch from '../ui/LayerPatch';
import PanelSection from '../ui/PanelSection';
import { formatAreaM2 } from '../../lib/domain/format';
import { layerTypeLabel, LAYER_TYPE_ORDER } from '../../lib/domain/layerTypes';

export default function SiteAreaByTypeChart({ layers, visibleTypes, onToggleType }) {
  const rows = useMemo(() => {
    const totals = layers.reduce((acc, layer) => {
      acc[layer.layer_type] = (acc[layer.layer_type] ?? 0) + Number(layer.area_m2);
      return acc;
    }, {});

    return LAYER_TYPE_ORDER.filter((type) => totals[type] > 0).map((type) => ({
      type,
      label: layerTypeLabel(type),
      areaM2: totals[type],
      color: layers.find((l) => l.layer_type === type)?.color_hex ?? '#94a3b8',
      visible: visibleTypes.has(type),
    }));
  }, [layers, visibleTypes]);

  const maxArea = Math.max(...rows.map((row) => row.areaM2), 1);

  if (rows.length === 0) return null;

  return (
    <PanelSection
      className="area-chart-panel"
      title="Area by layer type"
      subtitle="Click a row to show or hide that layer type on the map."
    >
      <ul className="area-type-chart">
        {rows.map((row) => {
          const widthPct = (row.areaM2 / maxArea) * 100;
          return (
            <li key={row.type}>
              <button
                type="button"
                className={`area-type-row ${row.visible ? '' : 'area-type-row--off'}`}
                onClick={() => onToggleType(row.type)}
                aria-pressed={row.visible}
              >
                <span className="area-type-label">
                  <LayerPatch type={row.type} color={row.color} />
                  {row.label}
                </span>
                <span className="area-type-bar-wrap">
                  <span
                    className="area-type-bar"
                    style={{ width: `${widthPct}%`, background: row.color }}
                  />
                </span>
                <span className="area-type-value">{formatAreaM2(row.areaM2)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </PanelSection>
  );
}