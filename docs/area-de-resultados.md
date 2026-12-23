# Área de resultados (`/resultados`)

Ambiente interno, protegido por senha, para resultados e dashboards do time. A senha é conferida no servidor (Vercel). No GitHub Pages, que é estático, a página só aponta para a versão da Vercel.

> **Este repositório é público.** Nunca coloque aqui a senha, números de resultado, PDFs ou textos dos relatórios: nem no código, nem em testes, nem em descrição de PR.

## Ligar a área

1. Na Vercel, abra o projeto da Central: **Settings → Environment Variables**.
2. Crie `RESULTADOS_SENHA` em **Production**, marcada como **Sensitive**. Use pelo menos 12 caracteres e uma senha que não exista em outro lugar. Com menos de 12, a área continua fechada.
3. Faça **Redeploy**.
4. Em **Firewall**, crie uma regra de limite de requisições (*rate limit*) para `/api/resultados/entrar`. O código já trava o IP por 15 minutos depois de 8 erros, mas essa contagem vale por instância do servidor.

**Trocar a senha** encerra todas as sessões abertas. É assim que se corta o acesso de quem não deve mais entrar.

## Como funciona

| Peça | Papel |
|---|---|
| `api/resultados/entrar.ts` | Confere a senha e cria o cookie de sessão (12 horas) |
| `api/resultados/sessao.ts` | Diz se a sessão está aberta |
| `api/resultados/sair.ts` | Apaga o cookie |
| `api/_lib/sessao.ts` | Assinatura do cookie e `temSessao()` |
| `src/pages/ResultadosPage.tsx` | A tela |

Rota nova que entregue resultado precisa chamar `temSessao(request)` **antes** de ler qualquer dado e responder com `responder()`, que desliga o cache.

## Rodar localmente

Crie `.env.local` (fora do Git) com `RESULTADOS_SENHA=` e uma senha fictícia, e rode `npm run dev`. As funções de `api/` são servidas pelo próprio Vite.
