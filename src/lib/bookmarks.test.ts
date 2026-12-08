import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, loadBookmarks, normalizeUrl } from './bookmarks.ts';

test('normalizes a URL with or without https:// to the same value', () => {
  assert.equal(normalizeUrl('https://www.example.com'), normalizeUrl('www.example.com'));
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  for (const raw of [null, '', '{broken json', '["https://example.com"]', '{"url":"https://example.com"}']) {
    assert.deepEqual(loadBookmarks(raw), []);
  }
});

test('drops malformed objects from otherwise valid stored data', () => {
  const raw = JSON.stringify([
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
    { url: 'not a URL', slug: 'mona-7fk2' },
    { url: 'https://www.example.com/', slug: 'legacy-slug' },
    null,
  ]);

  assert.deepEqual(loadBookmarks(raw), [
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
  ]);
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('generates a short base62 slug that does not repeat an existing slug', () => {
  const values = [0, 0, 0, 0, 0.02, 0.02, 0.02, 0.02];
  const slug = generateSlug(() => values.shift() ?? 0, ['mona-0000']);

  assert.equal(slug, 'mona-1111');
  assert.match(slug, /^mona-[0-9A-Za-z]{4}$/);
});
