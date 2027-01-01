import {
  computeSiteFootprintMetrics,
  footprintMatchStatus,
  trafficLightSummary,
} from '../../lib/domain/siteFootprint';
import { formatAreaM2, formatKwh, formatKw, formatNumber } from '../../lib/domain/format';
import TrafficLightBadge from '../ui/TrafficLightBadge';

function FootprintStatusLine({ label, deltaM2, formulaM2 }) {
  if (!formulaM2) {
    return (
      <p className="hero-card-detail muted">
        {label}: no additional capacity in targets
      </p>
    );
  }

  const status = footprintMatchStatus(deltaM2, formulaM2);
  const deltaText =
    Math.abs(deltaM2) < 0.5
      ? 'matches formula'
      : `${deltaM2 > 0 ? '+' : ''}${formatNumber(deltaM2, 0)} m² vs formula`;

  return (
    <p className={`hero-card-detail footprint-status footprint-status--${status}`}>
      {label}: {deltaText}
    </p>
  );
}

export default function SiteProfileHero({ site, layers }) {
  const summary = trafficLightSummary(site.traffic_light);
  const metrics = computeSiteFootprintMetrics(site, layers);

  const existingKw = Number(site.existing_solar_kw) || 0;
  const additionalKw = Number(site.additional_solar_kwac) || 0;
  const targetKw = Number(site.target_solar_kwac) || 0;

  const existingBess = Number(site.existing_bess_kwh) || 0;
  const additionalBess = Number(site.additional_bess_kwh) || 0;
  const targetBess = Number(site.target_bess_kwh) || 0;

  return (
    <div className="profile-hero" aria-label="Site summary">
      <article className="hero-card hero-card--rating">
        <p className="hero-card-label">Fit rating</p>
        <TrafficLightBadge rating={site.traffic_light} large />
        <p className="hero-card-detail">{summary.description}</p>
      </article>

      <article className="hero-card">
        <p className="hero-card-label">Solar (kWac)</p>
        <p className="hero-card-value">
          {formatKw(existingKw)}
          <span className="hero-card-plus"> + {formatKw(additionalKw)}</span>
        </p>
        <p className="hero-card-sub">Target {formatKw(targetKw)}</p>
      </article>

      <article className="hero-card">
        <p className="hero-card-label">BESS (kWh)</p>
        <p className="hero-card-value">
          {formatKwh(existingBess)}
          <span className="hero-card-plus"> + {formatKwh(additionalBess)}</span>
        </p>
        <p className="hero-card-sub">Target {formatKwh(targetBess)}</p>
      </article>

      <article className="hero-card">
        <p className="hero-card-label">Footprint check</p>
        <p className="hero-card-value hero-card-value--sm">
          {formatAreaM2(metrics.solarMeasuredM2)}
          <span className="hero-card-muted"> digitised solar</span>
        </p>
        <FootprintStatusLine
          label="Solar"
          deltaM2={metrics.solarDeltaM2}
          formulaM2={metrics.solarFormulaM2}
        />
        <FootprintStatusLine
          label="BESS"
          deltaM2={metrics.bessDeltaM2}
          formulaM2={metrics.bessFormulaM2}
        />
      </article>
    </div>
  );
}