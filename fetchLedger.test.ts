import { expect, test } from 'bun:test';
import { readLedger } from './fetchLedger';

const article = {
  title: 'A technical article',
  url: 'https://geekist.co/example/',
  summary: 'Example',
  published_at: '2026-11-30T00:00:00Z',
  image: { url: 'https://geekist.co/feeds/github-profile/1-0123456789abcdef-640.jpg', mime_type: 'image/jpeg' }
};

test('accepts curated JPEG and text-only entries', () => {
  const posts = readLedger({ schema_version: 1, items: [article, { ...article, image: null }] });
  expect(posts[0].coverImage?.url).toBe(article.image.url);
  expect(posts[1].coverImage).toBeNull();
});

test('rejects unexpected hosts and unsupported image formats', () => {
  expect(() => readLedger({ schema_version: 1, items: [{ ...article, url: 'https://example.com/' }] })).toThrow();
  expect(() => readLedger({ schema_version: 1, items: [{ ...article, image: { ...article.image, mime_type: 'image/avif' } }] })).toThrow();
});

test('accepts an empty authoritative ledger and limits the view', () => {
  expect(readLedger({ schema_version: 1, items: [] })).toEqual([]);
  expect(readLedger({ schema_version: 1, items: Array(7).fill(article) })).toHaveLength(5);
});
