import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { MapFiltersProvider } from '../../contexts/MapFiltersContext';
import { SiteBatchProvider, useSiteBatch } from '../../contexts/SiteBatchContext';
import BatchToggle from './BatchToggle';
import HeaderSiteSearch from './HeaderSiteSearch';

function slugFromPath(pathname) {
  if (!pathname.startsWith('/sites/')) return null;
  return decodeURIComponent(pathname.slice('/sites/'.length).split('/')[0] ?? '');
}

function AppHeader() {
  const location = useLocation();
  const { allSites } = useSiteBatch();
  const isMapPage = location.pathname === '/map';
  const isSitesSection =
    location.pathname === '/' || location.pathname.startsWith('/sites/');
  const isMapSection = isMapPage;

  useEffect(() => {
    if (isMapPage) {
      document.title = 'Northern Territory Map';
      return;
    }

    const slug = slugFromPath(location.pathname);
    if (slug) {
      const site = allSites.find((row) => row.slug === slug);
      document.title = site?.name ? `${site.name} | NT Site Viewer` : 'Site profile | NT Site Viewer';
      return;
    }

    document.title = 'NT Site Viewer';
  }, [location.pathname, isMapPage, allSites]);

  return (
    <header className="app-header app-header-compact">
      {isMapPage ? (
        <h1 className="visually-hidden">Northern Territory Map</h1>
      ) : null}
      <div className="header-inner">
        <div className="header-primary">
          <Link to="/" className="brand brand-logo-only">
            <img
              src="/brand/mawal-logo.png"
              alt="Mawal"
              className="brand-logo"
              width={148}
              height={36}
            />
          </Link>
          <nav className="header-nav" aria-label="Main">
            <Link
              to="/"
              className={isSitesSection ? 'active' : undefined}
              aria-current={isSitesSection ? 'page' : undefined}
            >
              Sites
            </Link>
            <Link
              to="/map"
              className={isMapSection ? 'active' : undefined}
              aria-current={isMapSection ? 'page' : undefined}
            >
              Map
            </Link>
          </nav>
        </div>
        <div className="header-tools">
          <HeaderSiteSearch />
          <BatchToggle />
        </div>
      </div>
    </header>
  );
}

export default function AppLayout() {
  return (
    <SiteBatchProvider>
      <MapFiltersProvider>
        <div className="app">
          <AppHeader />
          <main className="app-main">
            <Outlet />
          </main>
        </div>
      </MapFiltersProvider>
    </SiteBatchProvider>
  );
}