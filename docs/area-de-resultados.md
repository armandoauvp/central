# Área de resultados (`/resultados`)

Ambiente interno, protegido por senha, para resultados e dashboards do time. A senha é conferida no servidor (Vercel). No GitHub Pages, que é estático, a página só aponta para a versão da Vercel.

> **Este repositório é público.** Nunca coloque aqui a senha, números de resultado, PDFs ou textos dos relatórios: nem no código, nem em testes, nem em descrição de PR.

## Ligar a área

1. Na Vercel, abra o projeto da Central: **Settings → Environment Variables**.
2. Crie `RESULTADOS_SENHA` em **Production**, marcada como **Sensitive**. Use pelo menos 12 caracteres e uma senha que não exista em outro lugar. Com menos de 12, a área continua fechada.
3. Faça **Redeploy**.
4. Em **Firewall**, crie uma regra de limite de requisições (*rate limit*) para `/api/resultados/entrar`. O código já trava o IP por 15 minutos depois de 8 erros, mas essa contagem vale por instância do servidor.

5. Em **Storage**, crie um **Blob** com acesso **Private** e conecte ao projeto da Central em **Production**. Faça **Redeploy** de novo.
6. Dentro do Blob, envie o arquivo `resultados.json` na raiz, com esse nome exato.

**Trocar a senha** encerra todas as sessões abertas. É assim que se corta o acesso de quem não deve mais entrar.

## O que a tela mostra

| Vista | Para quê |
|---|---|
| Panorama | Compara vendas, leads ou uso em barras ou bolhas. Dá para tirar um produto da comparação e ver os outros de perto |
| Mês a mês | Cada série em colunas, linha, acumulado ou tabela |
| Pessoas | Em que produtos cada pessoa atua ou já atuou, sem número por pessoa |
| Todos os números | Tabela com busca, período e fonte |
| CSAT e NPS | Resumo dos dashboards da Escola |

A vista e o produto abertos ficam no endereço (`?vista=` e `?produto=`), então dá para mandar o link direto para quem tem a senha.

## Atualizar os resultados

Envie um novo `resultados.json` no lugar do anterior. Não precisa publicar o site de novo: a tela lê o arquivo a cada abertura. Se houver erro, ela mostra o campo a corrigir.

O formato está em `api/_lib/formato.ts`, e `src/test/resultados-ficticios.ts` é um exemplo com dados inventados:

- `valor` é sempre número (`1234.5`, sem "R$"); `formato` é `moeda`, `inteiro`, `percentual` ou `nota`;
- todo indicador leva `periodo` e `fonte`; `destaque: true` marca o número que representa o produto;
- `comparar` (`vendas`, `leads` ou `uso`) põe o número na comparação do Panorama. Use em um número por medida em cada produto;
- em `series`, `tipo` é `mensal` ou `categorias` (só a mensal ganha linha, acumulado e variação), e `parcial: true` marca mês incompleto;
- em `pessoas`, `situacao` é `atua` ou `atuou`, e `time` é o id de `src/data/time.ts`, para usar a foto.

## Dashboards da Escola (CSAT e NPS)

A Central consulta cada dashboard no servidor e mostra só números agregados. Para ligar um deles:

1. O dashboard publica `GET /api/resumo`, que exige `Authorization: Bearer <chave>` e só lê dados.
2. Na Vercel, cadastre `RESULTADOS_CSAT_URL` e `RESULTADOS_CSAT_TOKEN` (ou `RESULTADOS_NPS_URL` e `RESULTADOS_NPS_TOKEN`), com a chave marcada como **Sensitive**, e faça **Redeploy**. O endereço precisa ser `https`.

Resposta esperada, com números inventados:

```json
{
  "atualizadoEm": "2026-01-31T12:00:00Z",
  "indicadores": [{ "rotulo": "Geral", "valor": 50, "formato": "nota", "detalhe": "100 respostas" }],
  "series": [{ "titulo": "Por turma", "formato": "nota", "pontos": [{ "rotulo": "T1", "valor": 50 }] }]
}
```

Comentários, nomes e e-mails de alunos não entram nesse endereço. Se vierem em campos fora do formato, a Central descarta.

## Como funciona

| Peça | Papel |
|---|---|
| `api/resultados/entrar.ts` | Confere a senha e cria o cookie de sessão (12 horas) |
| `api/resultados/sessao.ts` | Diz se a sessão está aberta |
| `api/resultados/sair.ts` | Apaga o cookie |
| `api/resultados/dados.ts` | Lê e confere o `resultados.json` do Blob privado |
| `api/resultados/dashboards.ts` | Consulta CSAT e NPS |
| `api/_lib/formato.ts` | Formato dos dois |
| `api/_lib/sessao.ts` | Assinatura do cookie e `temSessao()` |
| `src/pages/ResultadosPage.tsx` | A página; o conteúdo fica em `src/components/resultados/` |

Rota nova que entregue resultado precisa chamar `temSessao(request)` **antes** de ler qualquer dado e responder com `responder()`, que desliga o cache.

## Rodar localmente

Crie `.env.local` (fora do Git) com `RESULTADOS_SENHA=` e uma senha fictícia, e rode `npm run dev`. As funções de `api/` são servidas pelo próprio Vite. Para ver a tela com dados, acrescente `RESULTADOS_ARQUIVO=` com o caminho de um `resultados.json` guardado **fora** desta pasta.
