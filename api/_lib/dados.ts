import { readFile } from "node:fs/promises";
import { get } from "@vercel/blob";

export const ARQUIVO = "resultados.json";

/** Texto do resultados.json, ou null se ele ainda não foi enviado. */
export async function lerArquivo(): Promise<string | null> {
  // Fora da Vercel, lê de um caminho do computador, para testar sem a nuvem.
  const local = process.env.RESULTADOS_ARQUIVO;
  if (!process.env.VERCEL && local) return readFile(local, "utf-8");

  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return null;
  // Sem cache: arquivo novo aparece na hora, sem publicar o site de novo.
  const arquivo = await get(ARQUIVO, { access: "private", useCache: false });
  return arquivo?.stream ? new Response(arquivo.stream).text() : null;
}
