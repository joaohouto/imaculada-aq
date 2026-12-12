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
import { getPublicScheduleBundle } from "./schedule-service";
import { getPublicSiteSettings } from "./site-settings-service";

export interface PublicLivestreamContext {
  readonly today: string;
  readonly summary: CurrentLivestreamSummary;
  readonly youtubeChannelId: string;
  readonly youtubeChannelUrl: string;
  readonly resolvedDays: readonly ResolvedBroadcastDay[];
}

export async function getPublicLivestreamContext(
  now: Date = new Date(),
): Promise<PublicLivestreamContext> {
  const today = toParishCivilDate(now);

  const [settings, scheduleBundle] = await Promise.all([
    getPublicSiteSettings(),
    getPublicScheduleBundle(),
  ]);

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
    youtubeChannelId: settings.youtubeChannelId,
    youtubeChannelUrl:
      settings.socials.youtube ??
      "https://www.youtube.com/@imaculadaconceicaoms",
    resolvedDays,
  };
}
