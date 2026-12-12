import fs from "node:fs";
import path from "node:path";

export interface ContentGateViolation {
  readonly file: string;
  readonly line: number;
  readonly match: string;
}

const GATE_PATTERNS = [
  /TODO\(conteudo\)/i,
  /<ContentPending\b/,
  /^status:\s*draft\s*$/i,
];

function walkFiles(dir: string, exts: readonly string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Rotas de painel e /dev não são rotas públicas
      if (
        entry.name === "painel" ||
        entry.name === "dev" ||
        entry.name === "api"
      ) {
        continue;
      }
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

/**
 * Escaneia rotas públicas e arquivos MDX procurando marcadores TODO(conteudo)
 * ou <ContentPending /> (R1-18).
 */
export function scanPublicContentTodos(
  rootDir: string,
): ContentGateViolation[] {
  const files = [
    ...walkFiles(path.join(rootDir, "src/app"), [".ts", ".tsx"]),
    ...walkFiles(path.join(rootDir, "src/content"), [".mdx", ".md"]),
  ];

  const violations: ContentGateViolation[] = [];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf-8");
    const lines = content.split("\n");
    lines.forEach((lineText, idx) => {
      for (const pattern of GATE_PATTERNS) {
        const found = pattern.exec(lineText);
        if (found) {
          violations.push({
            file: path.relative(rootDir, file),
            line: idx + 1,
            match: found[0],
          });
        }
      }
    });
  }
  return violations;
}

/**
 * Portão de produção (R1-18): lança erro se houver TODO(conteudo) ou
 * <ContentPending /> em rota pública.
 */
export function assertNoPublicContentTodos(rootDir: string): void {
  const violations = scanPublicContentTodos(rootDir);
  if (violations.length > 0) {
    const details = violations
      .map((v) => `  - ${v.file}:${v.line} (${v.match})`)
      .join("\n");
    throw new Error(
      `Portão de produção falhou: há ${violations.length} pendência(s) de conteúdo em rotas públicas:\n${details}`,
    );
  }
}
