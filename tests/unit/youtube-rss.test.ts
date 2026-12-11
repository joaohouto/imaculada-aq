import { describe, expect, it } from "vitest";
import {
  fetchRecentYouTubeVideos,
  parseYouTubeRssXml,
} from "@/server/integrations/youtube/rss-reader";

const VALID_RSS = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns="http://www.w3.org/2005/Atom">
  <title>Paróquia Imaculada Conceição</title>
  <entry>
    <yt:videoId>abc123XYZ00</yt:videoId>
    <title>Missa Dominical &amp; Novena</title>
    <published>2026-11-29T23:30:00+00:00</published>
  </entry>
  <entry>
    <yt:videoId>def456UVW11</yt:videoId>
    <title>Missa do Santíssimo</title>
    <published>2026-11-26T23:30:00+00:00</published>
  </entry>
</feed>`;

describe("YouTube RSS reader (docs/05 e ADR-0007)", () => {
  it("interpreta RSS válido e decodifica entidades XML", () => {
    const videos = parseYouTubeRssXml(VALID_RSS);
    expect(videos).toHaveLength(2);
    expect(videos[0]).toEqual({
      videoId: "abc123XYZ00",
      title: "Missa Dominical & Novena",
      url: "https://www.youtube.com/watch?v=abc123XYZ00",
      publishedAt: "2026-11-29T23:30:00+00:00",
      thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ00/hqdefault.jpg",
    });
  });

  it("degrada com segurança (lista vazia) para RSS vazio ou malformado", () => {
    expect(parseYouTubeRssXml("")).toEqual([]);
    expect(parseYouTubeRssXml("<feed></feed>")).toEqual([]);
    expect(parseYouTubeRssXml("<html>nao eh rss</html>")).toEqual([]);
  });

  it("degrada com segurança em tempo esgotado, erro HTTP ou resposta gigante", async () => {
    const timeoutFetch = (async () => {
      throw new DOMException("Timed out", "TimeoutError");
    }) as unknown as typeof fetch;

    const oversizedFetch = (async () =>
      new Response("x".repeat(600 * 1024), {
        status: 200,
      })) as unknown as typeof fetch;

    const serverErrorFetch = (async () =>
      new Response("Internal Server Error", {
        status: 500,
      })) as unknown as typeof fetch;

    expect(
      await fetchRecentYouTubeVideos("UC0drZ2N8GyS0KtcTpdG4Rjg", {
        fetchImpl: timeoutFetch,
      }),
    ).toEqual([]);

    expect(
      await fetchRecentYouTubeVideos("UC0drZ2N8GyS0KtcTpdG4Rjg", {
        fetchImpl: oversizedFetch,
      }),
    ).toEqual([]);

    expect(
      await fetchRecentYouTubeVideos("UC0drZ2N8GyS0KtcTpdG4Rjg", {
        fetchImpl: serverErrorFetch,
      }),
    ).toEqual([]);
  });
});
