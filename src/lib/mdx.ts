import fs from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import { z } from "zod";
import { mdxComponents } from "@/ui/content/mdx-components";

const CONTENT_ROOT = path.resolve(process.cwd(), "src/content");

export const mdxFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  subtitle: z.string().optional(),
  order: z.coerce.number().int().optional(),
});

export type MdxFrontmatter = z.infer<typeof mdxFrontmatterSchema>;

export interface LoadedMdxDocument {
  readonly frontmatter: MdxFrontmatter;
  readonly content: ReactElement;
  readonly slug: string;
}

export async function loadMdxDocument(
  relativeFilePath: string,
): Promise<LoadedMdxDocument> {
  const fullPath = path.join(CONTENT_ROOT, relativeFilePath);
  const source = fs.readFileSync(fullPath, "utf8");

  const { content, frontmatter } = await compileMDX({
    source,
    components: mdxComponents,
    options: {
      parseFrontmatter: true,
    },
  });

  const parsed = mdxFrontmatterSchema.parse(frontmatter);
  const slug = path.basename(relativeFilePath, ".mdx");

  return {
    frontmatter: parsed,
    content,
    slug,
  };
}

export function listMdxFiles(subDir = ""): string[] {
  const targetDir = path.join(CONTENT_ROOT, subDir);
  if (!fs.existsSync(targetDir)) {
    return [];
  }

  const results: string[] = [];
  for (const entry of fs.readdirSync(targetDir, { withFileTypes: true })) {
    const rel = subDir ? path.join(subDir, entry.name) : entry.name;
    if (entry.isDirectory()) {
      results.push(...listMdxFiles(rel));
    } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
      results.push(rel);
    }
  }
  return results.sort();
}

export interface ContentTodoMatch {
  readonly file: string;
  readonly line: number;
  readonly text: string;
}

/**
 * Varre todos os arquivos MDX públicos em busca de marcadores `TODO(conteudo)` ou `<ContentPending`.
 * Usado pela revisão de go-live (E2/E10) para garantir zero pendências em produção.
 */
export function scanContentTodos(): ContentTodoMatch[] {
  const files = listMdxFiles();
  const matches: ContentTodoMatch[] = [];

  for (const rel of files) {
    const fullPath = path.join(CONTENT_ROOT, rel);
    const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
    lines.forEach((lineText, index) => {
      if (
        lineText.includes("TODO(conteudo)") ||
        lineText.includes("<ContentPending")
      ) {
        matches.push({
          file: rel,
          line: index + 1,
          text: lineText.trim(),
        });
      }
    });
  }

  return matches;
}
