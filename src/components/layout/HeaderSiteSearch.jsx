import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSiteBatch } from '../../contexts/SiteBatchContext';
import { siteMatchesQuery } from '../../lib/domain/search';
import {
  normalizeSiteBatch,
  SITE_BATCH_EXISTING,
  SITE_BATCH_OPTIONS,
} from '../../lib/domain/siteBatches';

const MAX_RESULTS = 12;

function batchShortLabel(site) {
  const batch = normalizeSiteBatch(site.site_batch);
  const opt = SITE_BATCH_OPTIONS.find((row) => row.id === batch);
  if (batch === SITE_BATCH_EXISTING) return opt?.label ?? 'Existing solar';
  return opt?.label ?? 'Greenfield';
}

export default function HeaderSiteSearch() {
  const { allSites, sitesLoaded } = useSiteBatch();
  const navigate = useNavigate();
  const listboxId = useId();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];

    return [...allSites]
      .filter((site) => siteMatchesQuery(site, q))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, MAX_RESULTS);
  }, [allSites, query]);

  const closeList = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  const openSite = useCallback(
    (site) => {
      if (!site?.slug) return;
      setQuery('');
      closeList();
      navigate(`/sites/${site.slug}`);
    },
    [closeList, navigate],
  );

  useEffect(() => {
    if (!open) return undefined;

    function onDocPointerDown(event) {
      if (inputRef.current?.closest('.header-site-search')?.contains(event.target)) return;
      closeList();
    }

    document.addEventListener('pointerdown', onDocPointerDown);
    return () => document.removeEventListener('pointerdown', onDocPointerDown);
  }, [open, closeList]);

  function onInputChange(event) {
    const value = event.target.value;
    setQuery(value);
    setOpen(value.trim().length > 0);
  }

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }
    setActiveIndex(results.length > 0 ? 0 : -1);
  }, [open, results.length, query]);

  function onInputKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setQuery('');
      closeList();
      return;
    }

    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp') && query.trim()) {
      setOpen(true);
      setActiveIndex(0);
      return;
    }

    if (!open || results.length === 0) {
      if (event.key === 'Enter') event.preventDefault();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const pick = results[activeIndex >= 0 ? activeIndex : 0];
      if (pick) openSite(pick);
    }
  }

  const showList = open && query.trim().length > 0;

  return (
    <div className="header-site-search">
      <label className="visually-hidden" htmlFor={`${listboxId}-input`}>
        Search sites
      </label>
      <input
        ref={inputRef}
        id={`${listboxId}-input`}
        type="search"
        className="header-site-search-input"
        placeholder={sitesLoaded ? 'Search sites…' : 'Loading sites…'}
        value={query}
        disabled={!sitesLoaded}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={showList ? listboxId : undefined}
        aria-activedescendant={
          showList && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
        }
        onChange={onInputChange}
        onFocus={() => {
          if (query.trim()) setOpen(true);
        }}
        onKeyDown={onInputKeyDown}
      />
      {showList ? (
        <ul className="header-site-search-list" id={listboxId} role="listbox">
          {results.length === 0 ? (
            <li className="header-site-search-empty" role="option" aria-selected="false">
              No matching sites
            </li>
          ) : (
            results.map((site, index) => (
              <li key={site.id}>
                <button
                  type="button"
                  id={`${listboxId}-opt-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`header-site-search-option${index === activeIndex ? ' is-active' : ''}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => openSite(site)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span className="header-site-search-name">{site.name}</span>
                  <span className="header-site-search-batch">{batchShortLabel(site)}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}