import type { Resultados } from "../../api/_lib/formato";

/** Dados inventados. O arquivo real nunca entra neste repositório. */
export const resultadosFicticios: Resultados = {
  ano: 2026,
  atualizadoEm: "2026-01-31",
  produtos: [
    {
      slug: "produto-exemplo",
      nome: "Produto Exemplo",
      grupo: "Grupo A",
      situacao: "ativo",
      resumo: "Produto inventado para os testes.",
      indicadores: [
        { rotulo: "Vendas", valor: 1234.5, formato: "moeda", periodo: "Janeiro", fonte: "teste", destaque: true, comparar: "vendas" },
        { rotulo: "Leads", valor: 10, formato: "inteiro", periodo: "Janeiro", fonte: "teste" },
      ],
      series: [
        {
          titulo: "Leads por mês",
          formato: "inteiro",
          fonte: "teste",
          tipo: "mensal",
          pontos: [
            { rotulo: "Jan", valor: 4 },
            { rotulo: "Fev", valor: 6 },
            { rotulo: "Mar", valor: 3, parcial: true },
          ],
        },
      ],
      entregas: ["Entrega inventada."],
      pessoas: [
        { nome: "Fulana de Tal", papel: "Gestão", situacao: "atua" },
        { nome: "Beltrano", papel: "Design", situacao: "atuou", periodo: "2025" },
      ],
    },
    {
      slug: "produto-encerrado",
      nome: "Produto Encerrado",
      grupo: "Grupo B",
      situacao: "encerrado",
      resumo: "Outro produto inventado.",
      indicadores: [
        { rotulo: "Vendas antigas", valor: 400, formato: "moeda", periodo: "2025", fonte: "teste", comparar: "vendas" },
      ],
      pessoas: [{ nome: "Fulana de Tal", papel: "Apoio", situacao: "atuou" }],
    },
  ],
};
