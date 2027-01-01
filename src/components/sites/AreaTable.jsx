import { layerTypeLabel } from '../../lib/domain/layerTypes';
import { formatAreaHa, formatAreaM2 } from '../../lib/domain/format';
import LayerPatch from '../ui/LayerPatch';
import PanelSection from '../ui/PanelSection';

export default function AreaTable({ layers, visibleTypes }) {
  return (
    <PanelSection
      className="area-panel"
      title="Polygon inventory"
      subtitle="Each KML placemark. Toggle visibility from Area by layer type."
    >

      <div className="table-wrap table-wrap--scroll">
        <table>
          <thead>
            <tr>
              <th>Layer</th>
              <th>Type</th>
              <th className="num">Area (m²)</th>
              <th className="num">Area (ha)</th>
            </tr>
          </thead>
          <tbody>
            {layers.map((layer) => (
              <tr key={layer.id} className={visibleTypes.has(layer.layer_type) ? '' : 'row-muted'}>
                <td>
                  <LayerPatch type={layer.layer_type} color={layer.color_hex} />
                  {layer.layer_name}
                </td>
                <td>{layerTypeLabel(layer.layer_type)}</td>
                <td className="num">{formatAreaM2(layer.area_m2)}</td>
                <td className="num">{formatAreaHa(layer.area_ha)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PanelSection>
  );
}