// Utility helpers for mapping internal logical views to URL paths and vice versa.
// This keeps SPA-style manual routing coherent and enables history/back-forward integration
// without introducing a full router dependency yet.

/**
 * Build a path -> view mapping object from VIEW_METADATA shape
 * @param {Record<string,{pageUrl:string}>} viewMeta
 */
export function buildPathToView(viewMeta) {
  return Object.entries(viewMeta).reduce((acc, [viewKey, meta]) => {
    if (meta && meta.pageUrl && !acc[meta.pageUrl]) acc[meta.pageUrl] = viewKey;
    return acc;
  }, {});
}

/** Normalize a path: remove a single trailing slash (except root) */
function normalizePath(p) {
  if (!p) return p;
  if (p.length > 1 && p.endsWith('/')) return p.slice(0, -1);
  return p;
}

/**
 * Map internal view key to canonical pageUrl; fallback scheme /app/:view when absent.
 * @param {Record<string,{pageUrl:string}>} viewMeta
 * @param {string} view
 * @returns {string}
 */
export function mapViewToPath(viewMeta, view) {
  if (viewMeta[view] && viewMeta[view].pageUrl) return viewMeta[view].pageUrl;
  return `/app/${view}`;
}

/**
 * Resolve a view key from a URL path.
 * @param {Record<string,{pageUrl:string}>} viewMeta
 * @param {Record<string,string>} pathToView (precomputed for performance)
 * @param {string} path
 */
export function mapPathToView(viewMeta, pathToView, path) {
  if (!path) return null;
  const norm = normalizePath(path);
  return pathToView[norm] || pathToView[path] || null;
}

/**
 * Derive initial view from current window.location considering invite query params first.
 * @param {Record<string,{pageUrl:string}>} viewMeta
 * @param {Record<string,string>} pathToView
 */
export function deriveInitialView(viewMeta, pathToView) {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('invitation') || params.get('invitationcode') || params.get('team')) return 'ploeguitje';
    const raw = window.location.pathname || '/';
    const v = mapPathToView(viewMeta, pathToView, raw);
    if (v) return v;
  } catch { /* ignore */ }
  return 'home';
}
