import type { Produto } from "@/lib/resultados";

export const SITUACAO: Record<Produto["situacao"], string> = {
  ativo: "Ativo",
  "em-construcao": "Em construção",
  encerrado: "Encerrado",
};
