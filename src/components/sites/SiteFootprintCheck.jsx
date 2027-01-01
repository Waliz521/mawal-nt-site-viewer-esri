import {
  BESS_AREA_M2_PER_1000_KWH,
  computeSiteFootprintMetrics,
  footprintMatchStatus,
  SOLAR_AREA_M2_PER_KWAC,
} from '../../lib/domain/siteFootprint';
import { formatAreaM2, formatNumber } from '../../lib/domain/format';
import PanelSection from '../ui/PanelSection';

function CompareRow({ title, formulaM2, measuredM2, breakdown }) {
  const delta = measuredM2 - formulaM2;
  const status = footprintMatchStatus(delta, formulaM2);
  const hasFormula = formulaM2 > 0;

  return (
    <div className="footprint-compare">
      <div className="footprint-compare-head">
        <h3>{title}</h3>
        {hasFormula ? (
          <span className={`footprint-pill footprint-pill--${status}`}>
            {status === 'ok' && 'Aligned'}
            {status === 'over' && 'Digitised larger'}
            {status === 'under' && 'Digitised smaller'}
            {status === 'neutral' && '—'}
          </span>
        ) : null}
      </div>

      <dl className="footprint-compare-grid">
        <div>
          <dt>From formula</dt>
          <dd>{hasFormula ? formatAreaM2(formulaM2) : '—'}</dd>
        </div>
        <div>
          <dt>From KML</dt>
          <dd>{measuredM2 > 0 ? formatAreaM2(measuredM2) : '—'}</dd>
        </div>
        <div>
          <dt>Difference</dt>
          <dd className={hasFormula && status !== 'ok' ? `delta delta--${status}` : ''}>
            {hasFormula
              ? `${delta > 0 ? '+' : ''}${formatNumber(delta, 1)} m²`
              : '—'}
          </dd>
        </div>
      </dl>

      {breakdown ? <p className="footprint-breakdown">{breakdown}</p> : null}
    </div>
  );
}

export default function SiteFootprintCheck({ site, layers }) {
  const m = computeSiteFootprintMetrics(site, layers);

  const solarBreakdownParts = [];
  if (m.proposedSolarM2 > 0) {
    solarBreakdownParts.push(`proposed solar ${formatAreaM2(m.proposedSolarM2)}`);
  }
  if (m.outsideFenceM2 > 0) {
    solarBreakdownParts.push(`outside fence ${formatAreaM2(m.outsideFenceM2)}`);
  }

  return (
    <PanelSection
      className="footprint-panel"
      title="Layout vs formulas"
      subtitle="Compare Mawal target formulas to digitised polygon areas."
    >
      <p className="footprint-formula-ref">
        Additional solar = kWac × {SOLAR_AREA_M2_PER_KWAC} m² · BESS = (kWh ÷ 1000) ×{' '}
        {BESS_AREA_M2_PER_1000_KWH} m²
      </p>

      <CompareRow
        title="Additional solar footprint"
        formulaM2={m.solarFormulaM2}
        measuredM2={m.solarMeasuredM2}
        breakdown={
          solarBreakdownParts.length ? `KML: ${solarBreakdownParts.join(' · ')}` : null
        }
      />

      <CompareRow
        title="Additional BESS footprint"
        formulaM2={m.bessFormulaM2}
        measuredM2={m.bessMeasuredM2}
        breakdown={m.bessMeasuredM2 > 0 ? `KML: proposed BESS ${formatAreaM2(m.bessMeasuredM2)}` : null}
      />

      {m.fenceM2 > 0 ? (
        <p className="footprint-meta">
          Compound fence (digitised): <strong>{formatAreaM2(m.fenceM2)}</strong>
          {m.existingSolarM2 > 0 ? (
            <>
              {' '}
              · Existing solar on map: <strong>{formatAreaM2(m.existingSolarM2)}</strong>
            </>
          ) : null}
        </p>
      ) : null}
    </PanelSection>
  );
}