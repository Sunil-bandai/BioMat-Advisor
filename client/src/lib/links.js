// Returns a safe link for a source, or null. Never builds javascript: or data: links.
export function sourceHref(source) {
  if (source?.doi) return `https://doi.org/${encodeURI(source.doi)}`;
  if (source?.url && /^https?:\/\/\S+$/i.test(source.url)) return source.url;
  return null;
}
