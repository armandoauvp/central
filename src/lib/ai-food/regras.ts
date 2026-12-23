/**
 * Regras escritas de cada marca, por tipo de projeto.
 *
 * Um texto daqui só fala da própria marca: citar a outra, mesmo para proibir,
 * já basta para a IA trazer a paleta dela junto. O teste
 * src/test/ai-food.test.ts trava essa regra.
 */
import type { Marca, TipoProjeto } from "./tipos";

export const TIPOS: Record<TipoProjeto, { rotulo: string; resumo: string }> = {
  institucional: { rotulo: "Site ou landing page", resumo: "Página de venda, institucional ou de campanha." },
  ferramentas: { rotulo: "Ferramenta ou calculadora", resumo: "Simulador, conversor, painel ou formulário com resultado." },
  plataforma: { rotulo: "Plataforma de aulas", resumo: "Telas do aluno: aula, playlist, progresso e comunidade." },
};

export const TIPOS_POR_MARCA: Record<Marca, TipoProjeto[]> = {
  capital: ["institucional", "ferramentas"],
  escola: ["institucional", "ferramentas", "plataforma"],
};

const IDENTIDADE: Record<Marca, string> = {
  capital: `A AUVP Capital é uma assessoria de investimentos: institucional, sóbria e técnica.
Referência: relatório de banco de investimento moderno. Muito espaço, pouca cor, dados legíveis.
• A página é branca e cinza claro. O verde institucional (--primary) aparece em título, botão e item ativo.
• Em fundo preto, a base é preto, branco e cinza; o acento é o verde claro (--brand do tema escuro), só em ícone, numeração e detalhe.
• Superfícies sólidas. Sem vidro, sem transparência com blur, sem gradiente decorativo, sem neon.
• Tom do texto: direto e técnico, sem promessa de ganho.`,
  escola: `A AUVP Escola é educação financeira independente: editorial, premium e com personalidade.
Referência: revista de luxo e masterclass. Contraste alto, dourado como luz, não como tinta.
• A base é clara e neutra (ou preta, no escuro). O dourado (--primary) aparece em botão, progresso, item ativo e detalhe.
• Dourado puro nunca é texto sobre fundo claro (contraste 1,7:1). Para texto, use --primary-emphasis.
• Texto sobre dourado é sempre --primary-foreground (quase preto).
• Tom do texto: provocador e claro, sem jargão de banco e sem promessa de ganho.`,
};

const TIPOGRAFIA = `• Anek Latin: títulos, valores e números de destaque. H1 a H3 em peso 600 ou 700.
• Roboto: corpo, labels, legendas, tabelas e menus. Pesos 400, 500 e 700.
• Sora: SÓ em botão e CTA. Peso 600, caixa alta, 14px, letter-spacing 0.05em.
• Escala (desktop / celular): H1 54px / 36px, altura 1.1, tracking -0.02em · H2 41px / 30px, altura 1.15 · H3 28px / 22px · subtítulo 20px / 18px · corpo 17px / 16px, altura 1.6 · legenda 13px · label 12px em caixa alta, tracking 0.05em.
• Valores em dinheiro e porcentagem: tabular-nums, formato pt-BR (R$ 1.234,56 e 12,5%).
• Uma linha de texto tem no máximo 65 caracteres.
<link href="https://fonts.googleapis.com/css2?family=Anek+Latin:wght@400;600;700&family=Roboto:wght@400;500;700&family=Sora:wght@600;700&display=swap" rel="stylesheet">`;

const BOTOES = `• Raio 5px, borda de 1px, Sora 600 em caixa alta. Pílula (rounded-full) só em aba ou filtro de ferramenta e em botão circular de ícone.
• Alturas: 36px (pequeno), 40px (padrão), 48px (CTA, padding 32px), 56px (extra grande).
• Primário: fundo --primary, texto --primary-foreground. Hover: fundo transparente, texto e borda --primary-emphasis.
• Contorno: fundo transparente, borda --input. Hover: fundo --accent, texto --accent-foreground.
• CTA em seção escura: fundo quase branco (#FAFAFA) com texto --cta-emphasis no tema claro; fundo --brand com texto --brand-foreground no tema escuro.
• Destrutivo: fundo --destructive, texto --destructive-foreground.
• Um primário por bloco. Ícone interno de 16px com 8px de distância.
• Transição de 200ms em cor e borda.`;

const LAYOUT: Record<Marca, string> = {
  capital: `• Container de 1200px com 24px de respiro lateral. Seções com 90px de respiro vertical (60px no celular).
• Fundo das seções alterna: #FFFFFF → #F2F2F2 → #FFFFFF → #000000 (uma seção de impacto por página) → #FFFFFF.
• Espaços em múltiplos de 15px: 15, 30, 45, 60. Título → texto 30px; texto → CTA 45px.
• Cards: raio 12px, respiro de 30px (20px no celular), superfície sólida, contraste baixo com a seção.
  Seção branca → card #F2F2F2 · seção cinza → card #FFFFFF · seção preta → card #1B1B1B com borda branca a 5%.
• Hover de card clicável: translateY(-2px) e sombra 0 8px 24px rgba(0,0,0,.06), em 240ms. Card não clicável não reage.
• Na seção preta: título branco, texto #BFBFBF, acento no verde claro (--brand do tema escuro).`,
  escola: `• Container de 1200px com 24px de respiro lateral. Seções com 90px a 120px de respiro vertical (60px no celular).
• Fundo claro nunca chapado: radial-gradient(ellipse at top, #F4F4F5 0%, #E4E4E7 100%).
• Seção de impacto: fundo #18181B com um brilho dourado discreto no centro (hsl(var(--primary) / 0.08)).
• Espaços em múltiplos de 15px: 15, 30, 45, 60. Título → texto 30px; texto → CTA 45px.
• Card de site e landing page é translúcido: fundo rgba(255,255,255,.5), backdrop-filter blur(24px), borda rgba(0,0,0,.12), raio 16px, respiro de 32px. Em fundo escuro: rgba(255,255,255,.05) com borda rgba(255,255,255,.1).
• Hover de card clicável: translateY(-8px), borda hsl(var(--primary) / .4) e sombra 0 20px 40px -10px hsl(var(--primary) / .25), em 320ms.
• Selo acima do título: Anek 600, 13px, caixa alta, tracking 1.5px, texto --primary-emphasis (claro) ou --primary (escuro), fundo hsl(var(--primary) / .1), raio total.`,
};

const POR_TIPO: Record<TipoProjeto, string> = {
  institucional: `• Ordem que funciona: hero com uma promessa e um CTA → prova → como funciona → oferta → dúvidas → CTA final.
• O CTA principal aparece no hero, no meio e no fim, sempre com o mesmo texto e o mesmo destino.
• No celular, o CTA do hero cabe na primeira tela.
• UTM: todo parâmetro utm_* da URL vai para os links de checkout e os links internos, guardado no sessionStorage durante a visita. UTM nova na URL substitui a guardada. Não sobrescreva parâmetro que o link já tenha, não leve para site de outro produto e não altere o canonical.
• Imagem abaixo da dobra com loading="lazy"; a do hero com fetchpriority="high" e largura e altura declaradas.`,
  ferramentas: `• O número é o protagonista: resultado em Anek 700, 36px, --primary-emphasis, tabular-nums. O resto fica menor.
• Moldura: card --card de raio 16px, respiro de 24px, largura máxima de 448px (512px se tiver mais de quatro campos), sombra 0 20px 50px -12px rgba(0,0,0,.15). A superfície é sólida.
• Campo: fundo --muted, raio 12px, label em cima (Roboto 500, 12px, caixa alta), prefixo R$ ou sufixo % fixo dentro do campo.
• Slider: trilho de 8px em --muted, preenchido em --primary, botão de 20px em --primary com borda branca de 2px.
• O resultado muda enquanto a pessoa digita ou arrasta. Botão "Calcular" só quando há chamada a servidor.
• Já abre com valores de exemplo realistas, nunca zerada.
• Entrada em dinheiro: máscara pt-BR enquanto digita, inputmode="decimal", aceita colar "1.234,56" e "1234.56".
• Valor zero mostra R$ 0,00; valor enorme encolhe a fonte, sem quebrar linha nem estourar o card.
• Toda simulação leva a hipótese usada (taxa, prazo, data) e "Simulação. Rentabilidade passada não garante resultado futuro."`,
  plataforma: `• Interface funcional e sólida: fundo #F9FAFB no claro, --background no escuro; card --card com borda --border. Sem vidro.
• Hierarquia: vídeo → título e ações da aula → conteúdo → playlist. O resto é satélite.
• Desktop: conteúdo à esquerda e playlist fixa de 320px à direita. Celular: playlist abaixo do vídeo, em painel que abre.
• Vídeo sempre em fundo preto, 16:9, nos dois temas.
• Dourado só em CTA, progresso e aula em curso. Concluído usa --success; bloqueado usa cadeado e opacidade de 60%.
• Texto de leitura: Roboto 16px, altura 1.65, coluna de até 65 caracteres.
• O progresso salva sozinho e a volta retoma do ponto em que parou.`,
};

const COMPORTAMENTO_GERAL = `ESTADOS (todo elemento interativo)
• Repouso, hover, pressionado (scale .98), foco, desabilitado (opacidade 50%, sem clique) e carregando.
• Foco visível só pelo teclado (:focus-visible): anel de 2px em --ring, afastado 2px. Nunca remova o outline sem pôr outro no lugar.
• Hover não é a única pista: tudo que aparece no hover também aparece no foco e no toque.

CARREGAR, VAZIO, ERRO E SUCESSO
• Até 300ms não mostre nada. Depois, skeleton no formato do conteúdo; spinner só dentro de botão ou de área pequena.
• Botão que envia: trava, troca o texto ("Enviando...") e mantém a largura. Clique duplo não envia duas vezes.
• Vazio explica o que é a área e oferece uma ação.
• Erro diz o que houve e o que fazer, perto de onde aconteceu, sem apagar o que a pessoa digitou. Texto em --error, com ícone: cor sozinha não informa.
• Validação ao sair do campo; depois do primeiro erro, a cada tecla. No envio, o foco vai ao primeiro campo com erro.

SOBREPOSIÇÕES (menu, popover, modal, drawer)
• Fecham no Esc, no clique fora e no botão de fechar. Uma por vez.
• Modal e drawer prendem o foco, travam a rolagem do fundo e devolvem o foco a quem abriu.
• Menu e popover trocam de lado quando não cabem na tela.
• Ação destrutiva não fecha por clique fora sem querer: use confirmação.

TECLADO E LEITOR DE TELA
• Tab segue a ordem visual. Enter e Espaço acionam. Setas andam dentro de menu, abas, árvore e lista.
• Botão só de ícone tem aria-label. Quem abre algo tem aria-expanded e aria-controls. Item atual tem aria-current.
• Mudança que acontece sozinha (toast, resultado, erro) é anunciada com role="status" ou role="alert".
• Contraste mínimo: 4,5:1 em texto e 3:1 em ícone e borda de campo.

MOVIMENTO
• 150ms em ícone e tooltip, 240ms no padrão, 300ms em painel. Curva ease-out para entrar, ease-in para sair.
• Anime só transform e opacity. Nada pisca nem se repete sem motivo.
• Com prefers-reduced-motion: reduce, tudo troca na hora e os laços param.

CELULAR
• Desenhe primeiro em 375px. Cortes em 640, 768 e 1024px.
• Alvo de toque de 44px. Nenhuma rolagem lateral na página; tabela larga rola dentro da própria moldura.
• Campo com fonte de 16px ou mais, para o iPhone não dar zoom.`;

const TRANSPARENCIA = `• Se a peça citar algum ETF da AUVP (AUVP11, AUPO11, AREA11 ou ABTC11), ela leva este aviso visível, no rodapé ou junto da citação:
  "Aviso de transparência: A AUVP recebe remuneração relacionada a todos os ETFs deste site."
  Troque "deste site" pelo formato da peça: "deste PDF", "desta apresentação". Não é opcional.`;

export interface RegrasMarca {
  identidade: string;
  tipografia: string;
  botoes: string;
  layout: string;
  comportamento: string;
  transparencia: string;
}

export function regrasDaMarca(marca: Marca): RegrasMarca {
  return {
    identidade: IDENTIDADE[marca],
    tipografia: TIPOGRAFIA,
    botoes: BOTOES,
    layout: LAYOUT[marca],
    comportamento: COMPORTAMENTO_GERAL,
    transparencia: TRANSPARENCIA,
  };
}

export const regrasDoTipo = (tipo: TipoProjeto) => POR_TIPO[tipo];
