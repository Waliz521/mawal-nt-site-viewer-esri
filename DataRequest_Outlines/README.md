# NTG data request outlines (viewer)

Quote buffer polygons for the NT Government data request — **not** layout KML.

| Folder | Buffer | Batch |
|--------|--------|--------|
| `Existing_Solar_300m/` | 300 m | Existing solar sites |
| `Greenfield_500M/` | 500 m | Greenfield sites |

**File naming:** `Community_DataRequest_300m_WGS84.geojson` (or `.json`), WGS 84 lon/lat.

**Site link:** filename community → Supabase `sites.slug`. Edge cases: edit `slug-overrides.json`.

After adding files, restart `npm run dev` (Vite bundles outlines at build/dev start).