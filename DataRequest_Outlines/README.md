# NTG data request outlines (viewer)

Quote buffer polygons for the NT Government data request — **not** layout KML.

| Folder | Buffer | Batch |
|--------|--------|--------|
| `Existing_Solar_300m/` | 300 m | Existing solar sites |
| `Greenfield_500M/` | 500 m | Greenfield sites |

**File naming:** `Community_DataRequest_300m_WGS84.geojson`, `Community_DataRequest_merged_WGS84.geojson` (eight existing-solar sites with power-compound buffers), or `Community_DataRequest_500m_WGS84.geojson` — WGS 84 lon/lat.

**Refresh from site folders:** `node scripts/sync-data-request-outlines.mjs` (from `site-viewer-esri-sdk`).

**Site link:** filename community → Supabase `sites.slug`. Edge cases: edit `slug-overrides.json`.

After adding files, restart `npm run dev` (Vite bundles outlines at build/dev start), then commit and push for Vercel.

**Brad review:** Map → Layers → **NTG data request outlines** (white dashed).

**NT Government:** receive shapefiles / GeoJSON from the GIS project — not this URL.

**Supabase:** outlines are not stored in the database.