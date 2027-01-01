import { DateTime } from 'luxon';
import { formatAreaM2 } from '../../lib/domain/format';
import { computeSiteFootprintMetrics } from '../../lib/domain/siteFootprint';
import {
  normalizeSiteBatch,
  SITE_BATCH_GREENFIELD,
  siteBatchLabel,
} from '../../lib/domain/siteBatches';
import PanelSection from '../ui/PanelSection';

function formatUpdatedAt(iso) {
  if (!iso) return null;
  const dt = DateTime.fromISO(iso, { zone: 'utc' });
  if (!dt.isValid) return null;
  return dt.toLocal().toFormat('d MMM yyyy');
}

/** Additional solar required relative to existing (same site list numbers). */
function formatSolarExpansion(existingKw, additionalKw) {
  const existing = Number(existingKw) || 0;
  const additional = Number(additionalKw) || 0;
  if (additional <= 0) return '—';
  if (existing <= 0) return 'New build';
  const multiple = additional / existing;
  return `${multiple.toLocaleString('en-AU', { maximumFractionDigits: 1 })}×`;
}

export default function SiteMetadata({ site, layers = [] }) {
  const metrics = computeSiteFootprintMetrics(site, layers);
  const totalDigitisedM2 = layers.reduce((sum, layer) => sum + Number(layer.area_m2 || 0), 0);
  const isGreenfield = normalizeSiteBatch(site.site_batch) === SITE_BATCH_GREENFIELD;
  const updatedLabel = formatUpdatedAt(site.updated_at);
  const solarExpansion = formatSolarExpansion(site.existing_solar_kw, site.additional_solar_kwac);

  return (
    <PanelSection
      className="metadata-panel"
      title="Site details"
      subtitle="Project identity, location, and what is on the KML map for this community."
    >
      <dl className="metadata-grid">
        <div>
          <dt>Community</dt>
          <dd>{site.name}</dd>
        </div>
        <div>
          <dt>{isGreenfield ? 'Greenfield list' : 'Site list'} no.</dt>
          <dd>{site.site_number ?? '—'}</dd>
        </div>
        <div>
          <dt>Programme</dt>
          <dd>{siteBatchLabel(site.site_batch)}</dd>
        </div>
        <div>
          <dt>Region</dt>
          <dd>{site.region ?? '—'}</dd>
        </div>
        <div>
          <dt>Land council</dt>
          <dd>{site.land_council ?? '—'}</dd>
        </div>
        <div>
          <dt>Project folder</dt>
          <dd className="metadata-mono" title={site.folder_name}>
            {site.folder_name ?? '—'}
          </dd>
        </div>
        <div>
          <dt>Coordinates (WGS84)</dt>
          <dd className="metadata-coords">
            {site.lat != null && site.lng != null
              ? `${site.lat.toFixed(6)}, ${site.lng.toFixed(6)}`
              : '—'}
          </dd>
        </div>
        <div>
          <dt>Profile updated</dt>
          <dd>{updatedLabel ?? '—'}</dd>
        </div>
        {site.imagery_date ? (
          <>
            <div>
              <dt>GE imagery date</dt>
              <dd>{site.imagery_date}</dd>
            </div>
            <div>
              <dt>Digitised polygons</dt>
              <dd>{layers.length > 0 ? layers.length : '—'}</dd>
            </div>
          </>
        ) : (
          <div>
            <dt>Digitised polygons</dt>
            <dd>{layers.length > 0 ? layers.length : '—'}</dd>
          </div>
        )}
        <div>
          <dt>Solar uplift</dt>
          <dd title="Additional kWac ÷ existing kW">{solarExpansion}</dd>
        </div>
        <div>
          <dt>Compound fence (KML)</dt>
          <dd>{metrics.fenceM2 > 0 ? formatAreaM2(metrics.fenceM2) : '—'}</dd>
        </div>
        <div className={site.imagery_date ? 'metadata-span-2' : ''}>
          <dt>Total digitised area</dt>
          <dd>{totalDigitisedM2 > 0 ? formatAreaM2(totalDigitisedM2) : '—'}</dd>
        </div>
      </dl>

      {site.notes ? (
        <div className="notes-block">
          <h3>Notes</h3>
          <p>{site.notes}</p>
        </div>
      ) : null}
    </PanelSection>
  );
}