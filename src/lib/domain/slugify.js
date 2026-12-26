/** Align with site-viewer ingest slugify (community names → URL slug). */

export function normalizeSiteName(name) {
  return String(name ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/\u2013/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.$/, '')
    .replace(/\baptula\b/g, 'apatula');
}

export function slugify(name) {
  return normalizeSiteName(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function namesMatch(a, b) {
  const na = normalizeSiteName(a);
  const nb = normalizeSiteName(b);
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;

  const strip = (s) =>
    s
      .replace(/\b(community|nt|station)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const sa = strip(na);
  const sb = strip(nb);
  return sa === sb || sa.includes(sb) || sb.includes(sa);
}