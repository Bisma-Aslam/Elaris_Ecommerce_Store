const HTML_TAG_REGEX = /<[^>]+>/g;
const WHITESPACE_REGEX = /\s+/g;

export const slugify = (value?: string): string => {
  if (!value) return '';
  const normalised = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalised || '';
};

export const stripHtml = (value?: string): string => {
  if (!value) return '';
  return value.replace(HTML_TAG_REGEX, ' ').replace(WHITESPACE_REGEX, ' ').trim();
};

export const buildSeoDescription = (
  description?: string,
  fallback?: string,
  maxLength = 155
): string => {
  const source = stripHtml(description) || stripHtml(fallback);
  if (!source) return '';
  if (source.length <= maxLength) return source;
  return `${source.slice(0, maxLength).replace(/\s+\S*$/, '').trim()}…`;
};

export const buildSeoKeywords = (
  keywords?: string | string[],
  extras: Array<string | undefined> = []
): string => {
  let base: string[] = [];
  if (Array.isArray(keywords)) {
    base = keywords;
  } else if (typeof keywords === 'string') {
    base = keywords.split(',');
  }

  const merged = [...base, ...extras]
    .map((entry) => (entry ?? '').trim())
    .filter(Boolean)
    .map((entry) => entry.toLowerCase());

  return Array.from(new Set(merged)).join(', ');
};

export const ensureAbsoluteUrl = (url?: string, fallbackOrigin?: string): string | undefined => {
  if (!url) return fallbackOrigin;
  try {
    return new URL(url).toString();
  } catch (_err) {
    if (!fallbackOrigin) return undefined;
    const normalised = url.startsWith('/') ? url : `/${url}`;
    return `${fallbackOrigin.replace(/\/+$/, '')}${normalised}`;
  }
};
