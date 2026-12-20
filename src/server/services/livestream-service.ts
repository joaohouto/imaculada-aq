import {
  resolveCurrentLivestream,
  type CurrentLivestreamSummary,
  type ResolvedBroadcastDay,
} from "@/domain/livestream/livestream-state";
import { resolveSchedule } from "@/domain/schedule/resolve-schedule";
import {
  addDaysToCivilDate,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import {
  fetchActiveYouTubeLive,
  type YouTubeLiveStreamDto,
} from "@/server/integrations/youtube/live-detector";
import { getPublicScheduleBundle } from "./schedule-service";
import { getPublicSiteSettings } from "./site-settings-service";

export interface PublicLivestreamContext {
  readonly today: string;
  readonly summary: CurrentLivestreamSummary;
  readonly activeLive: YouTubeLiveStreamDto | null;
  readonly youtubeChannelId: string;
  readonly youtubeChannelUrl: string;
  readonly facebookLiveUrl: string | null;
  readonly resolvedDays: readonly ResolvedBroadcastDay[];
}

function buildFacebookLiveUrl(facebookUrl?: string): string | null {
  const trimmed = facebookUrl?.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host !== "facebook.com" && !host.endsWith(".facebook.com")) {
      return trimmed;
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    if (!cleanPath || cleanPath.endsWith("/live")) {
      return `${parsed.origin}${cleanPath}`;
    }
    return `${parsed.origin}${cleanPath}/live`;
  } catch {
    return null;
  }
}

export async function getPublicLivestreamContext(
  now: Date = new Date(),
): Promise<PublicLivestreamContext> {
  const today = toParishCivilDate(now);

  const [settings, scheduleBundle] = await Promise.all([
    getPublicSiteSettings(),
    getPublicScheduleBundle(),
  ]);

  const activeLive = await fetchActiveYouTubeLive(settings.youtubeChannelId);

  const resolvedDays: ResolvedBroadcastDay[] = [];
  for (let offset = 0; offset <= 7; offset += 1) {
    const date = addDaysToCivilDate(today, offset);
    resolvedDays.push({
      date,
      items: resolveSchedule(
        date,
        scheduleBundle.entries,
        scheduleBundle.exceptions,
      ),
    });
  }

  const summary = resolveCurrentLivestream(
    now,
    resolvedDays,
    settings.livestream,
  );

  return {
    today,
    summary,
    activeLive,
    youtubeChannelId: settings.youtubeChannelId,
    youtubeChannelUrl:
      settings.socials.youtube ??
      "https://www.youtube.com/@imaculadaconceicaoms",
    facebookLiveUrl: buildFacebookLiveUrl(settings.socials.facebook),
    resolvedDays,
  };
}
