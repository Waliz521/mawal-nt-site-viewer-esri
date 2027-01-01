import { normalizeTrafficLightRating, trafficLightLabel } from './trafficLight';

export const SOLAR_AREA_M2_PER_KWAC = 7;
export const BESS_AREA_M2_PER_1000_KWH = 150;

export function sumLayerAreaM2(layers, types) {
  const allowed = new Set(types);
  return layers.reduce(
    (sum, layer) => (allowed.has(layer.layer_type) ? sum + Number(layer.area_m2 || 0) : sum),
    0,
  );
}

/**
 * Compare calculator formulas to digitised KML areas (same rules as site profiles).
 */
export function computeSiteFootprintMetrics(site, layers) {
  const additionalSolarKw = Number(site.additional_solar_kwac) || 0;
  const additionalBessKwh = Number(site.additional_bess_kwh) || 0;

  const solarFormulaM2 = additionalSolarKw * SOLAR_AREA_M2_PER_KWAC;
  const bessFormulaM2 = (additionalBessKwh / 1000) * BESS_AREA_M2_PER_1000_KWH;

  const proposedSolarM2 = sumLayerAreaM2(layers, ['proposed_solar']);
  const outsideFenceM2 = sumLayerAreaM2(layers, ['cyan']);
  const solarMeasuredM2 = proposedSolarM2 + outsideFenceM2;
  const bessMeasuredM2 = sumLayerAreaM2(layers, ['bess']);

  const fenceM2 = sumLayerAreaM2(layers, ['fence']);
  const existingSolarM2 = sumLayerAreaM2(layers, ['existing_solar']);

  return {
    solarFormulaM2,
    bessFormulaM2,
    proposedSolarM2,
    outsideFenceM2,
    solarMeasuredM2,
    bessMeasuredM2,
    fenceM2,
    existingSolarM2,
    solarDeltaM2: solarMeasuredM2 - solarFormulaM2,
    bessDeltaM2: bessMeasuredM2 - bessFormulaM2,
  };
}

export function trafficLightSummary(rating) {
  const key = normalizeTrafficLightRating(rating);
  const label = trafficLightLabel(rating);

  const descriptions = {
    GREEN: 'Additional solar fits inside the compound fence.',
    AMBER: 'Tight fit or shortfall ≤ 500 m² — check layout vs spreadsheet.',
    RED: 'Large shortfall or solar outside the fence.',
    NOT_RATED: 'No traffic-light rating stored for this site yet.',
  };

  return { key, label, description: descriptions[key] ?? descriptions.NOT_RATED };
}

export function footprintMatchStatus(deltaM2, formulaM2) {
  if (!formulaM2 || formulaM2 <= 0) return 'neutral';
  const toleranceM2 = Math.max(25, formulaM2 * 0.05);
  if (Math.abs(deltaM2) <= toleranceM2) return 'ok';
  return deltaM2 > 0 ? 'over' : 'under';
}