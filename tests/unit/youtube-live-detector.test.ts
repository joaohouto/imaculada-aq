import { describe, expect, it } from "vitest";
import {
  fetchActiveYouTubeLive,
  parseYouTubeLivePageHtml,
} from "@/server/integrations/youtube/live-detector";

const ACTIVE_LIVE_HTML = `<!doctype html>
<html>
  <head>
    <link rel="canonical" href="https://www.youtube.com/watch?v=9PLIxeVMJPA" />
    <meta name="title" content="3º Domingo do Advento &amp; Missa" />
    <title>3º Domingo do Advento &amp; Missa - YouTube</title>
  </head>
  <body>
    <script>
      var ytInitialPlayerResponse = {
        "playabilityStatus": { "status": "OK" },
        "microformat": {
          "playerMicroformatRenderer": {
            "liveBroadcastDetails": { "isLiveNow": true }
          }
        }
      };
    </script>
  </body>
</html>`;

const OFFLINE_SCHEDULED_HTML = `<!doctype html>
<html>
  <head>
    <link rel="canonical" href="https://www.youtube.com/watch?v=mzbswKEJ4nQ" />
    <title>14º Domingo do Tempo Comum - YouTube</title>
  </head>
  <body>
    <script>
      var ytInitialPlayerResponse = {
        "playabilityStatus": { "status": "LIVE_STREAM_OFFLINE" },
        "microformat": {
          "playerMicroformatRenderer": {
            "liveBroadcastDetails": { "isLiveNow": false }
          }
        }
      };
    </script>
  </body>
</html>`;

describe("YouTube live detector", () => {
  it("extrai videoId, título e thumbnail quando a live está ativa agora", () => {
    expect(parseYouTubeLivePageHtml(ACTIVE_LIVE_HTML)).toEqual({
      videoId: "9PLIxeVMJPA",
      title: "3º Domingo do Advento & Missa",
      url: "https://www.youtube.com/watch?v=9PLIxeVMJPA",
      thumbnailUrl: "https://i.ytimg.com/vi/9PLIxeVMJPA/hqdefault.jpg",
    });
  });

  it("extrai videoId mesmo quando /channel/<ID>/live traz playabilityStatus OK + isLive sem isLiveNow", () => {
    const channelLiveHtml = `<!doctype html>
<html>
  <head>
    <link rel="canonical" href="https://www.youtube.com/watch?v=JXGXeC9w-mM" />
    <meta name="title" content="4º Domingo do advento" />
  </head>
  <body>
    <script>
      var ytInitialPlayerResponse = {
        "playabilityStatus": {"status": "OK"},
        "videoDetails": {"videoId": "JXGXeC9w-mM", "isLive": true}
      };
    </script>
  </body>
</html>`;

    expect(parseYouTubeLivePageHtml(channelLiveHtml)).toEqual({
      videoId: "JXGXeC9w-mM",
      title: "4º Domingo do advento",
      url: "https://www.youtube.com/watch?v=JXGXeC9w-mM",
      thumbnailUrl: "https://i.ytimg.com/vi/JXGXeC9w-mM/hqdefault.jpg",
    });
  });

  it("retorna null para transmissão agendada/offline ou HTML sem live ativa", () => {
    expect(parseYouTubeLivePageHtml(OFFLINE_SCHEDULED_HTML)).toBeNull();
    expect(parseYouTubeLivePageHtml("")).toBeNull();
    expect(
      parseYouTubeLivePageHtml(
        '<html><link rel="canonical" href="https://www.youtube.com/@imaculadaconceicaoms"></html>',
      ),
    ).toBeNull();
  });

  it("degrada com segurança em erro de rede, timeout ou resposta HTTP inválida", async () => {
    const okFetch = (async () =>
      new Response(ACTIVE_LIVE_HTML, {
        status: 200,
      })) as unknown as typeof fetch;

    const timeoutFetch = (async () => {
      throw new DOMException("Timed out", "TimeoutError");
    }) as unknown as typeof fetch;

    const errorFetch = (async () =>
      new Response("Error", { status: 503 })) as unknown as typeof fetch;

    expect(
      await fetchActiveYouTubeLive("UC0drZ2N8GyS0KtcTpdG4Rjg", {
        fetchImpl: okFetch,
      }),
    ).toMatchObject({ videoId: "9PLIxeVMJPA" });

    expect(
      await fetchActiveYouTubeLive("UC0drZ2N8GyS0KtcTpdG4Rjg", {
        fetchImpl: timeoutFetch,
      }),
    ).toBeNull();

    expect(
      await fetchActiveYouTubeLive("UC0drZ2N8GyS0KtcTpdG4Rjg", {
        fetchImpl: errorFetch,
      }),
    ).toBeNull();

    expect(await fetchActiveYouTubeLive("invalido")).toBeNull();
  });
});
