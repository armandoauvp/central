/**
 * Artes próprias das entregas do Mural de Novidades.
 *
 * Diferente das screenshots de landing page (`src/assets/lps.ts`), que são
 * prints altos e recortados pelo topo, estas são capas em formato paisagem:
 * têm título centralizado e não podem ser cortadas nas laterais. Por isso o
 * carrossel do Hub as renderiza contidas (`object-contain`) sobre um fundo
 * desfocado da própria imagem, em vez de preencher o painel por corte.
 *
 * Geradas em WebP (largura máxima 960px) a partir dos originais em
 * `docs/fotos-originais/`. As chaves são as usadas em `destaque.imagem`
 * (`src/data/novidades.ts`).
 */
import moduloAnalitica from "./novidades/modulo-analitica.webp?url";
import moduloIndicadores from "./novidades/modulo-indicadores.webp?url";
import cadernoExercicios from "./novidades/caderno-exercicios.webp?url";
import minhaAuvp from "./novidades/minha-auvp.webp?url";
import escolaRegravada from "./novidades/escola-regravada.webp?url";
import sardinhaAi from "./novidades/sardinha-ai.webp?url";
import taxasTesouro from "./novidades/taxas-tesouro.webp?url";
import indicaAuvp from "./novidades/indica-auvp.webp?url";
import planoDeEstudos from "./novidades/plano-de-estudos.webp?url";

export const novidadeArtes: Record<string, string> = {
  "modulo-analitica": moduloAnalitica,
  "modulo-indicadores": moduloIndicadores,
  "caderno-exercicios": cadernoExercicios,
  "minha-auvp": minhaAuvp,
  "escola-regravada": escolaRegravada,
  "sardinha-ai": sardinhaAi,
  "taxas-tesouro": taxasTesouro,
  "indica-auvp": indicaAuvp,
  "plano-de-estudos": planoDeEstudos,
};

/**
 * Capas que são telas do produto: o conteúdo começa no canto superior
 * esquerdo, então o recorte parte dali em vez do centro.
 */
export const novidadeArtesTela = new Set(["taxas-tesouro", "indica-auvp", "plano-de-estudos"]);
