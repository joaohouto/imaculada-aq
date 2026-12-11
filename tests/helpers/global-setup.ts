import { MongoBinary } from "mongodb-memory-server";

/**
 * Garante que o binário do MongoDB em memória esteja baixado e pronto
 * uma única vez antes dos workers paralelos iniciarem os testes de integração.
 */
export async function setup(): Promise<void> {
  await MongoBinary.getPath();
}
