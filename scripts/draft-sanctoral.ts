/**
 * Script somente de desenvolvimento (E12-4) para gerar um rascunho de santoral
 * com status "draft" para conferência da equipe de liturgia e do pároco.
 *
 * IMPORTANTE: romcal nunca entra em dependencies de produção (docs/10).
 * Este script lê o catálogo atual em src/content/liturgy/celebrations.br.json,
 * valida todas as entradas com Zod e imprime um relatório de pendências em "draft".
 */
import fs from "node:fs";
import path from "node:path";
import { validateCelebrationsCatalog } from "../src/domain/liturgy/rules";

const catalogPath = path.join(
  process.cwd(),
  "src/content/liturgy/celebrations.br.json",
);
const raw = JSON.parse(fs.readFileSync(catalogPath, "utf-8")) as unknown;
const catalog = validateCelebrationsCatalog(raw);

const reviewed = catalog.filter((c) => c.reviewStatus === "reviewed");
const drafts = catalog.filter((c) => c.reviewStatus === "draft");

console.log(`Catálogo litúrgico válido (${catalog.length} entradas):`);
console.log(`- Conferidas (visíveis no site): ${reviewed.length}`);
console.log(`- Em rascunho (invisíveis no site): ${drafts.length}`);

if (drafts.length > 0) {
  console.log("\nEntradas aguardando conferência da Liturgia e do Pároco:");
  for (const d of drafts) {
    console.log(`  - [${d.id}] ${d.name} (${d.rank}) — ${d.notes ?? d.source}`);
  }
}
