import { z } from "zod";

const MAX_RSS_BYTES = 512 * 1024; // 512 KB

export const youtubeVideoSchema = z.object({
  videoId: z.string().min(1).max(32),
  title: z.string().min(1).max(200),
  url: z.string().url(),
  publishedAt: z.string().min(1),
  thumbnailUrl: z.string().url(),
});

export type YouTubeVideoDto = z.infer<typeof youtubeVideoSchema>;

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractTag(block: string, tagName: string): string | null {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = regex.exec(block);
  return match?.[1] ? decodeXmlEntities(match[1].trim()) : null;
}

/**
 * Faz o parse defensivo do feed Atom/RSS do YouTube e valida cada item com Zod.
 * Entradas inválidas são ignoradas; nunca lança exceção para a página.
 */
export function parseYouTubeRssXml(xml: string, limit = 6): YouTubeVideoDto[] {
  if (!xml || Buffer.byteLength(xml, "utf8") > MAX_RSS_BYTES) {
    return [];
  }

  if (!xml.includes("<feed") || !xml.includes("<entry>")) {
    return [];
  }

  const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
  const videos: YouTubeVideoDto[] = [];

  for (const entry of entryMatches) {
    if (videos.length >= limit) {
      break;
    }

    const videoId = extractTag(entry, "yt:videoId");
    const title = extractTag(entry, "title");
    const publishedAt = extractTag(entry, "published");

    if (!videoId || !title || !publishedAt) {
      continue;
    }

    const candidate = {
      videoId,
      title,
      url: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
      publishedAt,
      thumbnailUrl: `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`,
    };

    const parsed = youtubeVideoSchema.safeParse(candidate);
    if (parsed.success) {
      videos.push(parsed.data);
    }
  }

  return videos;
}

export async function fetchRecentYouTubeVideos(
  channelId: string,
  options: {
    readonly limit?: number;
    readonly timeoutMs?: number;
    readonly fetchImpl?: typeof fetch;
  } = {},
): Promise<YouTubeVideoDto[]> {
  const cleanChannelId = channelId.trim();
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(cleanChannelId)) {
    return [];
  }

  // Sem rede externa durante testes E2E (docs/05)
  if (
    !options.fetchImpl &&
    process.env.NODE_ENV !== "production" &&
    process.env.E2E_FAKE_AUTH === "true"
  ) {
    return [];
  }

  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 5_000;
  const limit = options.limit ?? 6;
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(cleanChannelId)}`;

  try {
    const response = await fetchFn(feedUrl, {
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      return [];
    }

    const contentLength = response.headers.get("content-length");
    if (contentLength && Number(contentLength) > MAX_RSS_BYTES) {
      return [];
    }

    const text = await response.text();
    if (Buffer.byteLength(text, "utf8") > MAX_RSS_BYTES) {
      return [];
    }

    return parseYouTubeRssXml(text, limit);
  } catch {
    return [];
  }
}
