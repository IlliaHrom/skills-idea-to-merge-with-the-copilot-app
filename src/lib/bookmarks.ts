export interface Bookmark {
  url: string;
  slug: string;
}

const slugPattern = /^mona-[0-9A-Za-z]{4}$/;

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const url = new URL(candidate);

  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
    throw new TypeError('Enter a valid HTTP or HTTPS URL.');
  }

  return url.href;
}

export function loadBookmarks(raw: string | null): Bookmark[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is Bookmark => {
      if (
        typeof item !== 'object' ||
        item === null ||
        !('url' in item) ||
        !('slug' in item) ||
        typeof item.url !== 'string' ||
        typeof item.slug !== 'string' ||
        !slugPattern.test(item.slug)
      ) {
        return false;
      }

      try {
        return normalizeUrl(item.url) === item.url;
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function generateSlug(random = Math.random, existing: readonly string[] = []): string {
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

  let slug: string;
  do {
    let suffix = '';
    for (let index = 0; index < 4; index += 1) {
      suffix += alphabet[Math.floor(random() * alphabet.length)];
    }
    slug = `mona-${suffix}`;
  } while (existing.includes(slug));

  return slug;
}
