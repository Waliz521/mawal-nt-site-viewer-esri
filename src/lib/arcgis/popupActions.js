import { namesMatch } from '../domain/slugify';

/** Plain HTML link in popup content — handled via capture-phase click on the map view. */
export const OPEN_SITE_PROFILE_LINK_CLASS = 'mawal-open-site-profile-link';

export function siteProfilePath(slug) {
  const base = import.meta.env.BASE_URL ?? '/';
  const prefix = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${prefix}/sites/${encodeURIComponent(slug)}`;
}

export function siteProfileUrl(slug) {
  return new URL(siteProfilePath(slug), globalThis.location.origin).href;
}

/** Synthetic <a target="_blank"> — reliable when global open is blocked or undefined. */
export function openUrlInNewTab(url) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

export function openSiteProfileInNewTab(slug) {
  openUrlInNewTab(siteProfileUrl(slug));
}

export function openSiteProfilePopupLinkContent() {
  return {
    type: 'text',
    text: `<p class="mawal-popup-profile-cta"><a href="#" class="${OPEN_SITE_PROFILE_LINK_CLASS}">Open site profile</a></p>`,
  };
}

export function slugFromPopupFeature(feature) {
  if (!feature) return null;
  const attrs = feature.attributes ?? {};
  const slug = attrs.slug ?? attrs.siteSlug;
  if (slug) return String(slug);
  return null;
}

export function resolveSiteSlugFromPopup(view, sites = []) {
  const popup = view?.popup;
  if (!popup) return null;

  const fromSelected = slugFromPopupFeature(popup.selectedFeature);
  if (fromSelected) return fromSelected;

  const features = popup.features ?? [];
  const idx = popup.selectedFeatureIndex ?? 0;
  const fromList = slugFromPopupFeature(features[idx]);
  if (fromList) return fromList;

  for (const feature of features) {
    const slug = slugFromPopupFeature(feature);
    if (slug) return slug;
  }

  const title = popup.title;
  if (title && sites.length > 0) {
    const site = sites.find((row) => namesMatch(row.name, title));
    if (site?.slug) return site.slug;
  }

  return null;
}

function isOpenSiteProfileLinkClick(event) {
  return event.composedPath().some(
    (node) =>
      node instanceof HTMLElement && node.classList?.contains(OPEN_SITE_PROFILE_LINK_CLASS),
  );
}

/** Navigate to `/sites/:slug` when the user clicks the popup content link. */
export function attachOpenSiteProfilePopupHandler(view, onOpenSlug, { sites = [] } = {}) {
  const onCaptureClick = (event) => {
    if (!isOpenSiteProfileLinkClick(event)) return;
    event.preventDefault();
    event.stopPropagation();

    const slug = resolveSiteSlugFromPopup(view, sites);
    if (!slug) {
      console.warn('[map popup] Open site profile: could not resolve site slug');
      return;
    }
    view.popup?.close();
    onOpenSlug(slug);
  };

  const container = view.container;
  if (container) {
    container.addEventListener('click', onCaptureClick, true);
  }

  return () => {
    container?.removeEventListener('click', onCaptureClick, true);
  };
}