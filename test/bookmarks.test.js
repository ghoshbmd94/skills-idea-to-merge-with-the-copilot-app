import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes URLs with and without https to the same saved value', () => {
  assert.equal(
    normalizeUrl('https://www.example.com/path'),
    normalizeUrl('www.example.com/path'),
  );
});

test('recovers empty, corrupted, legacy, and non-array storage values', () => {
  for (const stored of ['', null, '{invalid json', '{"url":"https://example.com"}', '"legacy"']) {
    assert.doesNotThrow(() => loadBookmarks(stored));
    assert.deepEqual(loadBookmarks(stored), []);
  }
});

test('drops malformed entries and keeps valid bookmarks from stored arrays', () => {
  assert.deepEqual(
    loadBookmarks(JSON.stringify([
      'legacy entry',
      { url: 'javascript:alert(1)', slug: 'mona-7fk2' },
      { url: 'https://www.example.com', slug: 'mona-7fk2' },
    ])),
    [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }],
  );
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
