import { layerTypeLabel, LAYER_TYPE_ORDER } from '../../lib/domain/layerTypes';
import { formatAreaM2 } from '../../lib/domain/format';
import PanelSection from '../ui/PanelSection';

export default function SiteMeasuredTotals({ layers }) {
  const byType = layers.reduce((acc, layer) => {
    acc[layer.layer_type] = (acc[layer.layer_type] ?? 0) + Number(layer.area_m2);
    return acc;
  }, {});

  const entries = LAYER_TYPE_ORDER.filter((type) => byType[type] > 0).map((type) => [
    type,
    byType[type],
  ]);

  if (entries.length === 0) return null;

  return (
    <PanelSection
      className="totals-panel"
      title="Area totals"
      subtitle="Summed from digitised polygons (read-only list)."
    >
      <ul className="totals-list">
        {entries.map(([type, total]) => (
          <li key={type}>
            <span>{layerTypeLabel(type)}</span>
            <span>{formatAreaM2(total)}</span>
          </li>
        ))}
      </ul>
    </PanelSection>
  );
}