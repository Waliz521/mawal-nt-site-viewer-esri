import PanelSection from '../ui/PanelSection';
import { formatKw, formatKwh } from '../../lib/domain/format';

function CapacityBar({ segments, maxValue, unit }) {
  if (!maxValue) return <p className="chart-empty">No target set.</p>;

  return (
    <div className="capacity-bar" role="img" aria-hidden={false}>
      <div className="capacity-bar-track">
        {segments.map((segment) => {
          const widthPct = Math.max(0, (segment.value / maxValue) * 100);
          if (widthPct <= 0) return null;
          return (
            <span
              key={segment.key}
              className={`capacity-bar-segment capacity-bar-segment--${segment.key}`}
              style={{ width: `${widthPct}%` }}
              title={`${segment.label}: ${segment.value} ${unit}`}
            />
          );
        })}
      </div>
      <ul className="capacity-bar-legend">
        {segments.map((segment) => (
          <li key={segment.key}>
            <span className={`capacity-dot capacity-dot--${segment.key}`} />
            {segment.label}{' '}
            <strong>
              {unit === 'kW' ? formatKw(segment.value) : formatKwh(segment.value)}
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SiteCapacityChart({ site }) {
  const existingKw = Number(site.existing_solar_kw) || 0;
  const additionalKw = Number(site.additional_solar_kwac) || 0;
  const targetKw = Number(site.target_solar_kwac) || 0;

  const existingBess = Number(site.existing_bess_kwh) || 0;
  const additionalBess = Number(site.additional_bess_kwh) || 0;
  const targetBess = Number(site.target_bess_kwh) || 0;

  const solarMax = Math.max(targetKw, existingKw + additionalKw, 1);
  const bessMax = Math.max(targetBess, existingBess + additionalBess, 1);

  return (
    <PanelSection
      className="capacity-panel"
      title="Capacity build-out"
      subtitle="Existing plus additional required to reach Mawal targets."
    >
      <div className="capacity-charts">
        <div>
          <h3 className="chart-heading">Solar (kWac)</h3>
          <CapacityBar
            maxValue={solarMax}
            unit="kW"
            segments={[
              { key: 'existing', label: 'Existing', value: existingKw },
              { key: 'additional', label: 'Additional', value: additionalKw },
            ]}
          />
          <p className="chart-target-line">Target: {formatKw(targetKw)}</p>
        </div>

        <div>
          <h3 className="chart-heading">BESS (kWh)</h3>
          <CapacityBar
            maxValue={bessMax}
            unit="kWh"
            segments={[
              { key: 'existing', label: 'Existing', value: existingBess },
              { key: 'additional', label: 'Additional', value: additionalBess },
            ]}
          />
          <p className="chart-target-line">Target: {formatKwh(targetBess)}</p>
        </div>
      </div>
    </PanelSection>
  );
}