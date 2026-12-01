export interface Post {
  title: string;
  url: string;
  description: string;
  publishedAt: string;
  coverImage: { url: string } | null;
}

const origin = 'https://geekist.co';
const ledgerUrl = origin + '/feeds/github-profile.json';

function publicUrl(value: unknown, image = false): string {
  if (typeof value !== 'string') throw new Error('Missing article URL');
  const url = new URL(value);
  if (url.origin !== origin || url.search || url.hash || url.username || url.password) {
    throw new Error('Unexpected public URL');
  }
  if (image && !/^\/feeds\/github-profile\/\d+-[a-f0-9]{16}-640\.jpg$/.test(url.pathname)) {
    throw new Error('Unexpected JPEG derivative URL');
  }
  return url.href;
}

export function readLedger(payload: unknown, limit = 5): Post[] {
  if (!payload || typeof payload !== 'object') throw new Error('Invalid ledger');
  const { schema_version, items } = payload as Record<string, unknown>;
  if (schema_version !== 1 || !Array.isArray(items)) throw new Error('Unsupported ledger schema');
  return items.slice(0, limit).map((item): Post => {
    if (!item || typeof item !== 'object' || typeof item.title !== 'string' ||
        typeof item.summary !== 'string' || typeof item.published_at !== 'string') {
      throw new Error('Malformed article record');
    }
    const date = new Date(item.published_at);
    if (Number.isNaN(date.getTime())) throw new Error('Invalid publication date');
    let coverImage: Post['coverImage'] = null;
    if (item.image !== null) {
      if (!item.image || item.image.mime_type !== 'image/jpeg') throw new Error('Unsupported thumbnail');
      coverImage = { url: publicUrl(item.image.url, true) };
    }
    return {
      title: item.title,
      url: publicUrl(item.url),
      description: item.summary,
      publishedAt: date.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
      }),
      coverImage,
    };
  });
}

export async function getArticles(limit = 5): Promise<Post[]> {
  const response = await fetch(ledgerUrl, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Geekist ledger: HTTP ${response.status}`);
  return readLedger(await response.json(), limit);
}
