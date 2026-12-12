import { z } from "zod";

export const LITURGICAL_CALENDAR_VERSION = "2026.1-br";

export const LITURGICAL_COLORS = [
  "green",
  "violet",
  "white",
  "red",
  "rose",
  "gold",
] as const;
export type LiturgicalColor = (typeof LITURGICAL_COLORS)[number];

export const LITURGICAL_COLOR_LABELS: Record<LiturgicalColor, string> = {
  green: "Verde",
  violet: "Roxo",
  white: "Branco",
  red: "Vermelho",
  rose: "Rosa",
  gold: "Dourado",
};

export const LITURGICAL_RANKS = [
  "solemnity",
  "feast",
  "memorial",
  "optional_memorial",
  "sunday",
  "weekday",
  "triduum",
  "holy_week",
  "octave",
] as const;
export type Rank = (typeof LITURGICAL_RANKS)[number];

export const LITURGICAL_RANK_LABELS: Record<Rank, string> = {
  solemnity: "Solenidade",
  feast: "Festa",
  memorial: "Memória obrigatória",
  optional_memorial: "Memória facultativa",
  sunday: "Domingo",
  weekday: "Dia de semana",
  triduum: "Tríduo Pascal",
  holy_week: "Semana Santa",
  octave: "Oitava da Páscoa",
};

export const LITURGICAL_SEASONS = [
  "advent",
  "christmas",
  "ordinary",
  "lent",
  "triduum",
  "easter",
] as const;
export type LiturgicalSeason = (typeof LITURGICAL_SEASONS)[number];

export const LITURGICAL_SEASON_LABELS: Record<LiturgicalSeason, string> = {
  advent: "Advento",
  christmas: "Tempo do Natal",
  ordinary: "Tempo Comum",
  lent: "Quaresma",
  triduum: "Tríduo Pascal",
  easter: "Tempo Pascal",
};

export const dateRuleSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("fixed"),
    month: z.number().int().min(1).max(12),
    day: z.number().int().min(1).max(31),
  }),
  z.object({
    type: z.literal("easter_offset"),
    days: z.number().int().min(-100).max(120),
  }),
  z.object({
    type: z.literal("nth_weekday"),
    month: z.number().int().min(1).max(12),
    weekday: z.number().int().min(0).max(6),
    nth: z.union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(-1),
    ]),
  }),
  z.object({
    type: z.literal("advent_offset"),
    days: z.number().int().min(-30).max(35),
  }),
]);

export type DateRule = z.infer<typeof dateRuleSchema>;

export const celebrationSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(2)
      .regex(/^[a-z0-9-]+$/, "ID de celebração deve ser kebab-case em inglês."),
    name: z.string().trim().min(2).max(180),
    rule: dateRuleSchema,
    rank: z.enum(LITURGICAL_RANKS),
    precedence: z.number().int().min(1).max(13),
    color: z.enum(LITURGICAL_COLORS),
    scope: z.enum(["general", "brazil", "local"]),
    notes: z.string().trim().max(500).optional(),
    source: z.string().trim().min(2).max(200),
    reviewStatus: z.enum(["draft", "reviewed"]),
    reviewedBy: z.string().trim().max(120).optional(),
    reviewedAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "reviewedAt deve ser YYYY-MM-DD.")
      .optional(),
  })
  .superRefine((item, ctx) => {
    if (item.reviewStatus === "reviewed" && !item.reviewedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reviewedAt"],
        message: "reviewedAt é obrigatório quando reviewStatus === 'reviewed'.",
      });
    }
  });

export type Celebration = z.infer<typeof celebrationSchema>;

export const localOverrideSchema = z.object({
  patronal: z.boolean().optional(),
  displayName: z.string().trim().min(2).max(200).optional(),
  linkedEventSeries: z.string().trim().min(2).max(120).optional(),
});

export type LocalOverride = z.infer<typeof localOverrideSchema>;

export const localOverridesMapSchema = z.record(
  z.string(),
  localOverrideSchema,
);

export interface ResolvedCelebration {
  readonly id: string;
  readonly name: string;
  readonly rank: Rank;
  readonly color: LiturgicalColor;
  readonly precedence: number;
  readonly patronal?: boolean;
  readonly linkedEventSeries?: string;
}

export interface LiturgicalDay {
  readonly date: string;
  readonly season: LiturgicalSeason;
  readonly seasonWeek?: number;
  readonly color: LiturgicalColor;
  readonly celebrations: readonly ResolvedCelebration[];
  readonly optionalMemorials: readonly {
    readonly id: string;
    readonly name: string;
  }[];
  readonly summaryLabel: string;
}

export interface LiturgicalYearInfo {
  readonly adventYear: number;
  readonly endingCivilYear: number;
  readonly sundayCycle: "A" | "B" | "C";
  readonly weekdayCycle: "I" | "II";
  readonly firstSundayOfAdvent: string;
  readonly easter: string;
}
