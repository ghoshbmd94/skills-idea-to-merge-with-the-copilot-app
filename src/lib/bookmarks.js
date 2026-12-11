const slugPattern = /^mona-[0-9A-Za-z]{4}$/;

export function normalizeUrl(input) {
  if (typeof input !== 'string' || input.trim() === '') {
    throw new TypeError('Enter a URL to bookmark.');
  }

  const trimmed = input.trim();
  const candidate = trimmed.startsWith('//')
    ? `https:${trimmed}`
    : /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
  const url = new URL(candidate);

  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new TypeError('Enter a valid HTTP or HTTPS URL.');
  }

  return url.href;
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') {
    return [];
  }

  let value;
  try {
    value = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (!Array.isArray(value)) {
    return [];
  }

  const seenSlugs = new Set();
  const bookmarks = [];
  for (const item of value) {
    if (
      item === null ||
      typeof item !== 'object' ||
      typeof item.url !== 'string' ||
      typeof item.slug !== 'string' ||
      !slugPattern.test(item.slug) ||
      seenSlugs.has(item.slug)
    ) {
      continue;
    }

    try {
      const url = normalizeUrl(item.url);
      bookmarks.push({ url, slug: item.slug });
      seenSlugs.add(item.slug);
    } catch {
      // Ignore malformed stored entries and keep any valid bookmarks.
    }
  }

  return bookmarks;
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}
