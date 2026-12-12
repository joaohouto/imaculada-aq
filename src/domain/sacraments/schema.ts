import { z } from "zod";

export const SACRAMENT_SLUGS = [
  "batismo",
  "eucaristia",
  "crisma",
  "confissao",
  "uncao-dos-enfermos",
  "matrimonio",
  "ordem",
  "exequias",
] as const;

export type SacramentSlug = (typeof SACRAMENT_SLUGS)[number];

export const SACRAMENT_LABELS: Record<SacramentSlug, string> = {
  batismo: "Batismo",
  eucaristia: "Eucaristia (Primeira Eucaristia)",
  crisma: "Crisma",
  confissao: "Confissão (Reconciliação)",
  "uncao-dos-enfermos": "Unção dos Enfermos",
  matrimonio: "Matrimônio",
  ordem: "Ordem e Vocação",
  exequias: "Exéquias e Missa de Sétimo Dia",
};

export const SACRAMENT_GROUPS = [
  "iniciacao",
  "cura",
  "servico",
  "exequias",
] as const;

export type SacramentGroup = (typeof SACRAMENT_GROUPS)[number];

export const SACRAMENT_GROUP_LABELS: Record<
  SacramentGroup,
  { readonly title: string; readonly description: string }
> = {
  iniciacao: {
    title: "Iniciação cristã",
    description: "Os sacramentos que inserem e fortalecem na vida da Igreja.",
  },
  cura: {
    title: "Sacramentos de cura",
    description:
      "Acolhimento, perdão e conforto nos momentos de fragilidade e doença.",
  },
  servico: {
    title: "Serviço da comunhão e da missão",
    description: "Vocações ao serviço da família e da Igreja.",
  },
  exequias: {
    title: "Exéquias e oração pelos falecidos",
    description:
      "Celebrações de despedida e missa de sétimo dia (não é sacramento, mas faz parte do cuidado pastoral da paróquia).",
  },
};

export function isValidSacramentSlug(value: string): value is SacramentSlug {
  return (SACRAMENT_SLUGS as readonly string[]).includes(value);
}

const sacramentStepSchema = z.object({
  title: z.string().trim().min(2).max(120),
  text: z.string().trim().min(5).max(800),
});

const sacramentFaqItemSchema = z.object({
  q: z.string().trim().min(5).max(240),
  a: z.string().trim().min(5).max(1200),
});

const sacramentLearnMoreSchema = z.object({
  label: z.string().trim().min(2).max(140),
  url: z
    .string()
    .trim()
    .url("Link oficial deve ser uma URL válida.")
    .refine((u) => u.startsWith("https://"), "Link oficial deve usar HTTPS."),
});

export const sacramentFrontmatterSchema = z
  .object({
    slug: z.enum(SACRAMENT_SLUGS),
    title: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(300),
    group: z.enum(SACRAMENT_GROUPS),
    order: z.coerce.number().int().min(1).max(20).default(10),
    need: z.string().trim().min(5).max(160),
    summary: z.string().trim().min(10).max(400),
    who: z.string().trim().min(10).max(400),
    steps: z
      .array(sacramentStepSchema)
      .min(1, "Informe pelo menos 1 passo em 'Como se preparar'."),
    documents: z.array(z.string().trim().min(2).max(240)).default([]),
    whenWhere: z.object({
      text: z.string().trim().min(5).max(800),
    }),
    contact: z.object({
      usesSecretary: z.boolean().default(true),
      pastoralSlug: z.string().trim().min(2).max(80).optional(),
    }),
    faq: z
      .array(sacramentFaqItemSchema)
      .max(6, "Use no máximo 6 perguntas frequentes.")
      .default([]),
    learnMore: z.array(sacramentLearnMoreSchema).default([]),
    status: z.enum(["draft", "reviewed"]),
    reviewedBy: z.string().trim().min(2).max(120).optional(),
    reviewedAt: z
      .string()
      .regex(
        /^\d{4}-\d{2}-\d{2}$/,
        "reviewedAt deve estar no formato YYYY-MM-DD.",
      )
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "reviewed") {
      if (!data.reviewedBy) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["reviewedBy"],
          message: "reviewedBy é obrigatório quando status === 'reviewed'.",
        });
      }
      if (!data.reviewedAt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["reviewedAt"],
          message: "reviewedAt é obrigatório quando status === 'reviewed'.",
        });
      }
      const serialized = JSON.stringify(data);
      if (serialized.includes("TODO(conteudo)")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["status"],
          message:
            "Página com status 'reviewed' não pode conter marcadores TODO(conteudo).",
        });
      }
    }
  });

export type SacramentFrontmatter = z.infer<typeof sacramentFrontmatterSchema>;
