import * as reactiveUtils from '@arcgis/core/core/reactiveUtils';

/** Popup action id — ArcGIS does not substitute `{slug}` inside HTML `<a href>` text. */
export const OPEN_SITE_PROFILE_ACTION_ID = 'open-site-profile';

export function openSiteProfilePopupAction() {
  return {
    id: OPEN_SITE_PROFILE_ACTION_ID,
    title: 'Open site profile',
    className: 'esri-icon-launch',
  };
}

export function slugFromPopupFeature(feature) {
  if (!feature) return null;
  const attrs = feature.attributes ?? {};
  return attrs.slug ?? attrs.siteSlug ?? null;
}

/** Navigate to `/sites/:slug` when the user clicks the popup action button. */
export function attachOpenSiteProfilePopupHandler(view, onOpenSlug) {
  const handle = reactiveUtils.on(() => view.popup, 'trigger-action', (event) => {
    if (event.action.id !== OPEN_SITE_PROFILE_ACTION_ID) return;
    const slug = slugFromPopupFeature(view.popup.selectedFeature);
    if (!slug) return;
    view.popup.close();
    onOpenSlug(slug);
  });

  // ArcGIS returns a handle object; React effect cleanup must be a function.
  return () => handle.remove();
}