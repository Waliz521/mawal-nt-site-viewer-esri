import { SITE_BATCH_GREENFIELD } from './siteBatches';
import { namesMatch, slugify } from './slugify';
import slugOverrides from '../../../DataRequest_Outlines/slug-overrides.json';

const OUTLINE_FILE_PATTERN = /_DataRequest_(?:\d+m|merged)_WGS84\.(geojson|json)$/i;

const rawModules = import.meta.glob('../../../DataRequest_Outlines/**/*.{geojson,json}', {
  eager: true,
  query: '?raw',
  import: 'default',
});

function parseFeatureCollection(raw, sourcePath) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.warn(`[NTG outlines] Invalid JSON: ${sourcePath}`);
    return null;
  }

  if (parsed?.type !== 'FeatureCollection' || !Array.isArray(parsed.features)) {
    console.warn(`[NTG outlines] Expected FeatureCollection: ${sourcePath}`);
    return null;
  }

  const { crs, ...rest } = parsed;
  return rest;
}

function communityFromFilename(fileName) {
  return fileName.replace(/_DataRequest_(?:\d+m|merged)_WGS84\.(geojson|json)$/i, '');
}

function batchFromPath(path) {
  const lower = path.replace(/\\/g, '/').toLowerCase();
  if (lower.includes('greenfield')) return SITE_BATCH_GREENFIELD;
  if (lower.includes('existing')) return 'existing';
  return null;
}

function bufferMFromPath(path, properties) {
  if (properties?.BUFF_DIST != null) return Number(properties.BUFF_DIST);
  if (/_DataRequest_merged_/i.test(path)) return 300;
  const match = path.match(/DataRequest_(\d+)m_/i);
  return match ? Number(match[1]) : null;
}

function resolveSiteSlug(fileSlug, communityLabel, sites) {
  if (slugOverrides[fileSlug]) return slugOverrides[fileSlug];

  const exact = sites.find((s) => s.slug === fileSlug);
  if (exact) return exact.slug;

  const byName = sites.find((s) => namesMatch(s.name, communityLabel));
  if (byName) return byName.slug;

  return fileSlug;
}

/** @type {{ path: string, fileSlug: string, communityLabel: string, siteBatch: string | null, collection: object }[]} */
const catalog = [];

for (const [path, raw] of Object.entries(rawModules)) {
  const normalizedPath = path.replace(/\\/g, '/');
  if (normalizedPath.endsWith('slug-overrides.json')) continue;

  const fileName = normalizedPath.split('/').pop() ?? '';
  if (!OUTLINE_FILE_PATTERN.test(fileName)) continue;

  const collection = parseFeatureCollection(raw, normalizedPath);
  if (!collection?.features?.length) continue;

  const communityLabel = communityFromFilename(fileName);
  catalog.push({
    path: normalizedPath,
    fileSlug: slugify(communityLabel),
    communityLabel,
    siteBatch: batchFromPath(normalizedPath),
    collection,
  });
}

export function getDataRequestOutlineCatalog() {
  return catalog;
}

/**
 * Merge NTG quote outlines for the map, tagged with site slugs and filtered
 * by batch + visible site ids.
 */
export function buildDataRequestOutlinesCollection(sites, { visibleSiteIds, siteBatch } = {}) {
  const siteBySlug = new Map(sites.map((s) => [s.slug, s]));
  const visibleIds = visibleSiteIds instanceof Set ? visibleSiteIds : new Set(visibleSiteIds ?? []);
  const slugFilter =
    siteBatch != null ? new Set(sites.filter((s) => s.site_batch === siteBatch).map((s) => s.slug)) : null;

  const features = [];

  for (const entry of catalog) {
    if (siteBatch != null && entry.siteBatch != null && entry.siteBatch !== siteBatch) continue;

    const siteSlug = resolveSiteSlug(entry.fileSlug, entry.communityLabel, sites);
    const site = siteBySlug.get(siteSlug);
    if (!site) continue;
    if (slugFilter && !slugFilter.has(siteSlug)) continue;
    if (visibleIds.size > 0 && !visibleIds.has(site.id)) continue;

    for (const feature of entry.collection.features) {
      if (!feature?.geometry) continue;
      const props = feature.properties ?? {};
      const bufferM = bufferMFromPath(entry.path, props) ?? (entry.siteBatch === SITE_BATCH_GREENFIELD ? 500 : 300);

      features.push({
        type: 'Feature',
        geometry: feature.geometry,
        properties: {
          siteSlug: site.slug,
          siteName: site.name,
          siteId: site.id,
          sourceName: props.Name ?? props.name ?? entry.communityLabel,
          bufferM,
          outlineBatch: entry.siteBatch ?? site.site_batch ?? '',
        },
      });
    }
  }

  return { type: 'FeatureCollection', features };
}

/** Outlines for a single site detail page (`/sites/:slug`). */
export function buildDataRequestOutlinesForSlug(allSites, slug) {
  if (!slug) return { type: 'FeatureCollection', features: [] };
  const site = allSites.find((s) => s.slug === slug);
  if (!site) return { type: 'FeatureCollection', features: [] };

  return buildDataRequestOutlinesCollection(allSites, {
    visibleSiteIds: new Set([site.id]),
    siteBatch: site.site_batch,
  });
}