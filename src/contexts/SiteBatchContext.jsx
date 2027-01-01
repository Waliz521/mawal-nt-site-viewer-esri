import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchSites } from '../lib/api/supabase';
import {
  countSitesByBatch,
  normalizeSiteBatch,
  readStoredSiteBatch,
  SITE_BATCH_OPTIONS,
  writeStoredSiteBatch,
} from '../lib/domain/siteBatches';

const SiteBatchContext = createContext(null);

export function SiteBatchProvider({ children }) {
  const [siteBatch, setSiteBatchState] = useState(readStoredSiteBatch);
  const [batchCounts, setBatchCounts] = useState(null);
  const [allSites, setAllSites] = useState([]);
  const [sitesLoaded, setSitesLoaded] = useState(false);

  const setSiteBatch = useCallback((batch) => {
    const normalized = normalizeSiteBatch(batch);
    setSiteBatchState(normalized);
    writeStoredSiteBatch(normalized);
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchSites()
      .then((rows) => {
        if (cancelled) return;
        setAllSites(rows);
        setBatchCounts(countSitesByBatch(rows));
        setSitesLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setSitesLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      siteBatch,
      setSiteBatch,
      batches: SITE_BATCH_OPTIONS,
      batchCounts,
      setBatchCounts,
      allSites,
      sitesLoaded,
    }),
    [siteBatch, setSiteBatch, batchCounts, allSites, sitesLoaded],
  );

  return <SiteBatchContext.Provider value={value}>{children}</SiteBatchContext.Provider>;
}

export function useSiteBatch() {
  const ctx = useContext(SiteBatchContext);
  if (!ctx) throw new Error('useSiteBatch must be used within SiteBatchProvider');
  return ctx;
}