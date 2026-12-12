import { assertNoPublicContentTodos } from "../src/lib/production-gate";

try {
  assertNoPublicContentTodos(process.cwd());
  console.log(
    "Portão de produção OK: nenhum TODO(conteudo) em rotas públicas.",
  );
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
