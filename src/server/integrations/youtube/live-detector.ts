import { z } from "zod";

const MAX_LIVE_HTML_BYTES = 2 * 1024 * 1024; // 2 MB

export const youtubeLiveStreamSchema = z.object({
  videoId: z.string().regex(/^[a-zA-Z0-9_-]{11}$/),
  title: z.string().min(1).max(200),
  url: z.string().url(),
  thumbnailUrl: z.string().url(),
});

export type YouTubeLiveStreamDto = z.infer<typeof youtubeLiveStreamSchema>;

function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

function extractCanonicalVideoId(html: string): string | null {
  const canonicalMatch =
    /<link\s+rel="canonical"\s+href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/i.exec(
      html,
    );
  if (canonicalMatch?.[1]) {
    return canonicalMatch[1];
  }

  const altOrderMatch =
    /<link\s+href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"\s+rel="canonical"/i.exec(
      html,
    );
  return altOrderMatch?.[1] ?? null;
}

function extractLiveTitle(html: string): string {
  const metaTitle =
    /<meta\s+name="title"\s+content="([^"]+)"/i.exec(html)?.[1] ??
    /<meta\s+property="og:title"\s+content="([^"]+)"/i.exec(html)?.[1];
  if (metaTitle) {
    const cleaned = decodeHtmlEntities(metaTitle.trim());
    if (cleaned.length > 0) {
      return cleaned.slice(0, 200);
    }
  }

  const titleTag = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  if (titleTag) {
    const cleaned = decodeHtmlEntities(titleTag)
      .replace(/\s*-\s*YouTube\s*$/i, "")
      .trim();
    if (cleaned.length > 0) {
      return cleaned.slice(0, 200);
    }
  }

  return "Transmissão ao vivo";
}

/**
 * Analisa o HTML retornado por `https://www.youtube.com/channel/<ID>/live` e retorna
 * o vídeo somente quando há uma transmissão efetivamente ao vivo no momento:
 * - não está em `"LIVE_STREAM_OFFLINE"` nem `"isLiveNow":false`;
 * - possui `"isLiveNow":true` OU (`"playabilityStatus":{"status":"OK"` + `"isLive":true`).
 *
 * Função pura: nunca lança exceção; valida o resultado com Zod.
 */
export function parseYouTubeLivePageHtml(
  html: string,
): YouTubeLiveStreamDto | null {
  if (!html || Buffer.byteLength(html, "utf8") > MAX_LIVE_HTML_BYTES) {
    return null;
  }

  const videoId = extractCanonicalVideoId(html);
  if (!videoId) {
    return null;
  }

  if (/"status"\s*:\s*"LIVE_STREAM_OFFLINE"/.test(html)) {
    return null;
  }

  if (/"isLiveNow"\s*:\s*false/.test(html)) {
    return null;
  }

  const hasIsLiveNowTrue = /"isLiveNow"\s*:\s*true/.test(html);
  const hasPlayableOkAndIsLive =
    /"playabilityStatus"\s*:\s*\{\s*"status"\s*:\s*"OK"/.test(html) &&
    /"isLive"\s*:\s*true/.test(html);

  if (!hasIsLiveNowTrue && !hasPlayableOkAndIsLive) {
    return null;
  }

  const candidate = {
    videoId,
    title: extractLiveTitle(html),
    url: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`,
  };

  const parsed = youtubeLiveStreamSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}

/**
 * Consulta a página `/live` do canal no YouTube para descobrir o `videoId` real da
 * transmissão em andamento, evitando a instabilidade do `/embed/live_stream?channel=`.
 * Falhas de rede ou ausência de live retornam `null` com segurança.
 */
export async function fetchActiveYouTubeLive(
  channelId: string,
  options: {
    readonly timeoutMs?: number;
    readonly fetchImpl?: typeof fetch;
  } = {},
): Promise<YouTubeLiveStreamDto | null> {
  const cleanChannelId = channelId.trim();
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(cleanChannelId)) {
    return null;
  }

  // Sem rede externa durante testes E2E (docs/05)
  if (
    !options.fetchImpl &&
    process.env.NODE_ENV !== "production" &&
    process.env.E2E_FAKE_AUTH === "true"
  ) {
    return null;
  }

  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 5_000;
  const liveUrl = `https://www.youtube.com/channel/${encodeURIComponent(cleanChannelId)}/live`;

  try {
    const response = await fetchFn(liveUrl, {
      headers: {
        "accept-language": "pt-BR,pt;q=0.9",
        "user-agent":
          "Mozilla/5.0 (compatible; ParoquiaImaculadaBot/1.0; +https://imaculada-aq.vercel.app)",
      },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return null;
    }

    const contentLength = response.headers.get("content-length");
    if (contentLength && Number(contentLength) > MAX_LIVE_HTML_BYTES) {
      return null;
    }

    const html = await response.text();
    return parseYouTubeLivePageHtml(html);
  } catch {
    return null;
  }
}
