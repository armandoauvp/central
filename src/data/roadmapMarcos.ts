import type { LucideIcon } from "lucide-react";
import {
  Monitor, Library, Video, Palette, MessageSquareQuote, MessagesSquare,
  Tractor, Clapperboard, Sparkles, Handshake, HeartHandshake, PartyPopper,
  Baby, Smartphone, NotebookPen, CreditCard, School, Bot, Briefcase, FileText, Package, Compass, Mail,
} from "lucide-react";
import type { TagTone } from "@/components/widgets/Tag";

/**
 * Marcos do Time de Produto — fonte única da trilha exibida no Hub.
 *
 * A maior parte das datas vem das Atualizações da Escola
 * (`src/data/novidades.ts`), que é o registro mês a mês do que foi
 * entregue. Os marcos que não aparecem lá estão marcados com
 * `dataAssumida: true` — a estimativa está no comentário de cada item e
 * o componente sinaliza a data como aproximada na interface.
 */

export type MarcoStatus = "concluido" | "em-andamento" | "planejado" | "adiado";

export interface Marco {
  id: string;
  /** Ícone do marco (lucide). Substitui o emoji: escala e herda cor. */
  icon: LucideIcon;
  titulo: string;
  /** Rótulo completo da data, exibido no cartão (ex.: "Abril de 2026"). */
  quando: string;
  /** Rótulo curto usado na régua de períodos sob a trilha (ex.: "Abr"). */
  periodo: string;
  /** Data âncora (ISO) — define a ordem cronológica dos marcos na onda. */
  data: string;
  descricao: string;
  status: MarcoStatus;
  tone: TagTone;
  /** Sub-entregas mostradas no painel de detalhe ao selecionar o marco. */
  detalhes?: string[];
  /** Rota interna da Central relacionada ao marco. */
  to?: string;
  /** Link externo relacionado ao marco. */
  href?: string;
  /** Data estimada — não consta nas Atualizações da Escola. */
  dataAssumida?: boolean;
  /** Marco que acontece ao longo de vários meses, sem data única. */
  continuo?: boolean;
  /** Sem data anunciada. A `data` só posiciona o marco na trilha e a
   *  interface mostra "em breve" no lugar de qualquer data. */
  semData?: boolean;
}

export const marcos: Marco[] = [
  {
    id: "hub-v1",
    icon: Monitor,
    titulo: "v1 do Hub",
    quando: "22 de outubro de 2025",
    periodo: "Out/25",
    data: "2025-10-22",
    status: "concluido",
    tone: "graphite",
    descricao:
      "Primeira versão do Hub de Produtos: um único endereço para o membro chegar na Escola, na Comunidade, na Analítica e nas ferramentas da AUVP.",
    detalhes: [
      "Acesso unificado aos produtos AUVP em uma só tela",
      "Base que serviu de aprendizado para o redesenho da Minha AUVP",
    ],
  },
  {
    id: "modulos",
    icon: Library,
    titulo: "Módulos liberados na Escola",
    quando: "Fevereiro a julho de 2026",
    periodo: "Fev–Jul",
    data: "2026-02-01",
    status: "concluido",
    tone: "violet",
    continuo: true,
    descricao:
      "Uma leva de módulos novos e atualizados entrou no ar de fevereiro a julho — de Valuation a Indicadores.",
    detalhes: [
      "Fevereiro — Valuation: balanço, DRE, fluxo de caixa, Ke/CAPM e WACC (exclusivo AUVP Sempre)",
      "Março — Análise de Setores: 12 aulas novas, de mineração a proteína animal (exclusivo AUVP Sempre)",
      "Abril — Imposto de Renda atualizado com todas as obrigatoriedades de 2026",
      "Abril — Criptomoedas: 15 aulas do zero, alinhadas à filosofia buy and hold",
      "Julho — AUVP Analítica: módulo ensinando a usar a ferramenta na prática",
      "Julho — Indicadores: análise fundamentalista (exclusivo AUVP Sempre)",
    ],
    to: "/solucoes",
  },
  {
    id: "giro-bh",
    icon: Video,
    titulo: "Giro Itinerante · Belo Horizonte",
    quando: "Março de 2026",
    periodo: "Mar",
    data: "2026-03-15",
    status: "concluido",
    tone: "brick",
    descricao:
      "A estreia do Giro da Bolsa Itinerante (sem censura): o programa saiu do estúdio e foi gravado ao vivo em BH, com a comunidade na plateia.",
    detalhes: [
      "Primeira edição do formato itinerante",
      "Gravação ao vivo do Giro da Bolsa, sem censura",
      "Baguncinha presencial com os membros depois da gravação",
    ],
  },
  {
    id: "design-system",
    icon: Palette,
    titulo: "Design System",
    quando: "Abril de 2026",
    periodo: "Abr",
    data: "2026-04-05",
    status: "concluido",
    tone: "magenta",
    descricao:
      "Tokens, componentes e padrões de interface da AUVP reunidos e documentados — a base visual compartilhada por todos os produtos.",
    detalhes: [
      "Tokens de cor, tipografia e espaçamento com suporte a tema claro e escuro",
      "Biblioteca de componentes documentada e navegável dentro da Central",
      "Escala de cores adequada também para materiais impressos (CMYK)",
    ],
    to: "/design-system",
  },
  {
    id: "tom-e-voz",
    icon: MessageSquareQuote,
    titulo: "Manual de Tom e Voz",
    quando: "Abril de 2026",
    periodo: "Abr",
    data: "2026-04-20",
    status: "concluido",
    tone: "blue",
    descricao:
      "O jeito AUVP de falar virou guia: diretrizes de linguagem por área e por produto, para a comunicação soar como uma só voz.",
    detalhes: [
      "Diretrizes de linguagem para cada área da empresa",
      "Seções específicas por produto — Capital, Escola, Agro, Analítica, Câmbio e Seguros",
    ],
    to: "/tom-e-voz",
  },
  {
    id: "qa-design",
    icon: MessagesSquare,
    titulo: "Q&A de Design",
    // Sem data registrada nas Atualizações da Escola. Estimado para maio,
    // logo depois da publicação do Design System e do Manual de Tom e Voz.
    quando: "Maio de 2026",
    periodo: "Mai",
    data: "2026-05-10",
    dataAssumida: true,
    status: "concluido",
    tone: "amber",
    descricao:
      "Rodada aberta de perguntas e respostas do time de Design com a empresa: como pedir, como priorizamos e como usar o Design System no dia a dia.",
    detalhes: [
      "Sessão aberta para tirar dúvidas sobre a esteira de Design",
      "Como abrir uma solicitação e o que o time precisa receber junto",
    ],
  },
  {
    id: "pro-agro",
    icon: Tractor,
    titulo: "Lançamento AUVP Pro e AUVP Agro",
    quando: "Maio de 2026",
    periodo: "Mai",
    data: "2026-05-20",
    status: "concluido",
    tone: "olive",
    descricao:
      "Duas verticais ganharam plataforma própria: a AUVP Pro com o treinamento completo para a CPA e a AUVP Agro com trilhas de Hedge, Sucessão e Crédito Rural.",
    detalhes: [
      "AUVP Pro — treinamento de CPA reformulado, com aulas repaginadas e simulados comentados",
      "AUVP Agro — plataforma no ar com cotações de commodities, previsão climática e cartas semanais",
      "60 novas aulas de Hedge, Sucessão e Crédito Rural liberadas em abril",
      "Área exclusiva do Agro dentro da Comunidade",
    ],
    href: "https://auvpagro.com.br/",
  },
  {
    id: "regravacao-escola",
    icon: Clapperboard,
    titulo: "Regravação da Escola",
    quando: "Junho de 2026",
    periodo: "Jun",
    data: "2026-06-15",
    status: "concluido",
    tone: "green",
    descricao:
      "Todas as aulas do treinamento da AUVP Escola foram regravadas do zero — conteúdo 100% atualizado, do módulo 1 ao 7.",
    detalhes: [
      "Módulo 6 — a aula de Stocks virou 4 partes focadas em análise setorial (P1 a P4)",
      "Módulo 6 — nova aula de Renda Fixa Internacional",
      "Módulo 7 — conteúdo inteiro repaginado",
      "Cadernos de exercícios antes da avaliação de cada módulo, do M1 ao M6",
    ],
    href: "https://www.aulasauvp.com.br/path-player?courseid=auvp&unit=6772ad0d1fe057e9530659d2Unit",
  },
  {
    id: "giro-sp",
    icon: Video,
    titulo: "Giro Itinerante · São Paulo",
    quando: "Junho de 2026",
    periodo: "Jun",
    data: "2026-06-20",
    status: "concluido",
    tone: "brick",
    descricao:
      "Terceira parada da estrada: gravação ao vivo em São Paulo, com uma galera esticando a noite no after junto do time.",
    detalhes: [
      "Terceira parada do Giro Itinerante",
      "Gravação ao vivo do programa do canal Investidor Sardinha",
      "After com os membros depois do evento",
    ],
    href: "https://www.youtube.com/watch?v=EMU2chjddxI&t=217s",
  },
  {
    id: "minha-auvp",
    icon: Sparkles,
    titulo: 'Lançamento "Minha AUVP" (Hub V2)',
    quando: "9 de julho de 2026",
    periodo: "Jul",
    data: "2026-07-09",
    status: "concluido",
    tone: "primary",
    descricao:
      "O Hub renasceu como Minha AUVP: nova interface, dados integrados de ponta a ponta e um só lugar para acompanhar tudo o que o membro tem na AUVP.",
    detalhes: [
      "Interface migrada para o novo design, com a experiência inteira revista",
      "Integrações com Minhas Finanças, Analítica, Comunidade e diagrama",
      "Cards de produto personalizados conforme o que o membro já contratou",
      "Notificações no sininho funcionando de ponta a ponta",
    ],
  },
  {
    id: "giro-curitiba",
    icon: Video,
    titulo: "Giro Itinerante · Curitiba",
    // Sem data confirmada — a edição foi adiada. A âncora só posiciona o
    // marco na trilha (depois das entregas de julho); a interface não
    // mostra data nenhuma.
    // O minicartão já mostra o estado "Adiada" ao lado; o rótulo de data
    // fala da data em si para os dois não repetirem a mesma palavra.
    quando: "Adiada — nova data a definir",
    periodo: "Sem data",
    data: "2026-07-20",
    status: "adiado",
    tone: "neutral",
    descricao:
      "A parada de Curitiba foi adiada. O destino segue no mapa do Giro Itinerante — assim que a nova data fechar, ela aparece aqui.",
  },
  {
    id: "sistema-indicacao",
    icon: Handshake,
    titulo: "Indica AUVP",
    quando: "Setembro de 2026",
    periodo: "Set",
    data: "2026-09-10",
    status: "concluido",
    tone: "info",
    descricao:
      "A plataforma de indicações da AUVP entrou no ar: o membro vira embaixador, recebe links exclusivos e avança numa trilha de prêmios a cada pessoa que fecha com a gente.",
    detalhes: [
      "Beta com voluntários da comunidade em agosto",
      "Links exclusivos para indicar a AUVP Escola e a Consultoria Resolve Aí",
      "Trilha de premiação — cada indicação convertida aproxima o membro dos prêmios",
    ],
  },
  {
    id: "giro-floripa",
    icon: Video,
    titulo: "Giro Itinerante · Florianópolis",
    quando: "18 de setembro de 2026",
    periodo: "Set",
    data: "2026-09-18",
    status: "concluido",
    tone: "brick",
    descricao:
      "Quarta parada da estrada: gravação ao vivo e sem censura em Floripa, com o clima de conversa boa de sempre.",
    detalhes: [
      "Quarta parada do Giro Itinerante",
      "Gravação ao vivo do programa semanal do canal do Raul",
      "Próximo destino anunciado: Rio de Janeiro",
    ],
  },
  {
    id: "giro-rio",
    icon: Video,
    titulo: "Giro Itinerante · Rio de Janeiro",
    quando: "19 de novembro de 2026",
    periodo: "Nov",
    data: "2026-11-19",
    status: "concluido",
    tone: "brick",
    descricao:
      "A tão pedida parada carioca: o Giro da Bolsa foi gravado ao vivo no Rio de Janeiro, com a comunidade na plateia.",
    detalhes: [
      "Quinta parada do Giro Itinerante",
      "Gravação ao vivo, já disponível no YouTube",
    ],
    href: "https://www.youtube.com/watch?v=pBxto4assJ4",
  },
  {
    id: "sardinha-ai",
    icon: Bot,
    titulo: "Sardinha AI",
    quando: "Novembro de 2026",
    periodo: "Nov",
    data: "2026-11-15",
    status: "concluido",
    tone: "info",
    descricao:
      "O tutor de IA da AUVP Escola: um chat dentro das aulas para tirar dúvidas de conteúdo sem perder o ritmo dos estudos.",
    detalhes: [
      "Alimentada com a grade principal da Escola e o dicionário de mercado",
      "Disponível no canto inferior direito de qualquer aula",
      "Complementa a Comunidade e o suporte, sem substituir nenhum dos dois",
    ],
    href: "https://www.aulasauvp.com.br/path-player?courseid=auvp&unit=665dd5ac62d0ad7e11013a9fUnit",
  },
  {
    id: "mastermind",
    icon: Briefcase,
    titulo: "1º Mastermind da AUVP Negócios",
    quando: "25 de novembro de 2026",
    periodo: "Nov",
    data: "2026-11-25",
    status: "concluido",
    tone: "graphite",
    descricao:
      "Raul Sena reuniu uma turma de empresários para uma aula prática e direta ao ponto, na estreia do Mastermind da AUVP Negócios.",
    detalhes: [
      "Aprendizados e cases reais para aplicar no próprio negócio",
      "Novas edições a caminho — interessados se inscrevem na página da AUVP Negócios",
    ],
    href: "https://www.auvpnegocios.com.br/",
  },
  {
    id: "encantamento",
    icon: HeartHandshake,
    titulo: "Treinamento de encantamento do cliente",
    quando: "15 de julho de 2026",
    periodo: "Jul",
    data: "2026-07-15",
    status: "concluido",
    tone: "success",
    descricao:
      "Formação do time em produto, encantamento e experiência do cliente — para que cada ponto de contato com o membro tenha a mesma temperatura.",
    detalhes: [
      "Trilha de produto para quem atende o membro no dia a dia",
      "Padrões de atendimento conectados ao Manual de Tom e Voz",
    ],
    to: "/tom-e-voz",
  },
  {
    id: "private-day",
    icon: PartyPopper,
    titulo: "Private Day",
    quando: "7 e 8 de novembro de 2026",
    periodo: "Nov",
    data: "2026-11-07",
    status: "concluido",
    tone: "warning",
    descricao:
      "Dois dias completos de imersão em Goiânia, com palestras sobre mercado, cenário econômico e negócios — e a tradicional festa para fechar.",
    detalhes: [
      "2 dias de imersão em Goiânia",
      "Palestras sobre mercado, cenário econômico e negócios",
      "Festa de encerramento com tema Disco Fever",
      "Palestrantes como Arthur Bender, Lara Brenner, Edson Castro, Carlos Busch e Marcelo Flora (BTG Pactual)",
      "Ingressos esgotados — vendas encerradas em outubro",
      "Desafio Extraoficial da Baguncinha 2026 para quem esteve presente",
      "Certificados de participação das palestras liberados por e-mail",
    ],
  },
  {
    id: "educacao-criancas",
    icon: Baby,
    titulo: "Educação Financeira para crianças",
    quando: "Outubro de 2026",
    periodo: "Out",
    data: "2026-10-15",
    status: "concluido",
    tone: "amber",
    descricao:
      "A primeira entrega da frente infantil é o primeiro livro da AUVP: \"O Homem Mais Rico da Babilônia\" em HQ, para ensinar sobre riqueza com linguagem e formato próprios para as crianças.",
    detalhes: [
      "HQ do clássico \"O Homem Mais Rico da Babilônia\", em capa dura",
      "Prefácio do Raul",
      "A cada exemplar comprado, a AUVP doa outro para escolas e instituições parceiras",
    ],
  },
  {
    id: "plano-de-aula",
    icon: NotebookPen,
    titulo: "Plano de Estudos",
    quando: "Agosto de 2026",
    periodo: "Ago",
    data: "2026-08-20",
    status: "concluido",
    tone: "blue",
    descricao:
      "Ferramenta do Minha AUVP que estrutura a jornada de estudo da Escola conforme a rotina do aluno, para ele saber o que estudar e em que ordem.",
    detalhes: [
      "Programação dos estudos de acordo com a rotina de cada aluno",
      "Acompanhamento de desempenho de perto",
      "Recálculo da rota quando o dia a dia muda",
    ],
  },
  {
    // Entregas internas: datas do histórico dos repositórios e da Vercel. Sem `href` de
    // propósito — a Central é pública e o endereço delas não deve aparecer.
    id: "relatorios-consultoria",
    icon: FileText,
    titulo: "Ferramenta de relatórios da Consultoria",
    quando: "Setembro de 2026",
    periodo: "Set",
    data: "2026-09-09",
    status: "concluido",
    tone: "green",
    descricao:
      "Entrega interna: os relatórios e apresentações dos clientes passam a ser preenchidos no navegador e exportados prontos, na identidade de cada segmento.",
    detalhes: [
      "Modelos para Consultoria, Alta Renda, Private e Assessoria",
      "Relatório mensal, diagnóstico de carteira, macroeconômico e apresentações",
      "Escolha de páginas e gráficos gerados na própria ferramenta",
    ],
  },
  {
    id: "central-logistica",
    icon: Package,
    titulo: "Central de logística e presentes",
    quando: "Outubro de 2026",
    periodo: "Out",
    data: "2026-10-19",
    status: "concluido",
    tone: "olive",
    descricao:
      "Entrega interna: Relacionamento, Financeiro e Logística na mesma ferramenta, do pedido do presente à entrega ao cliente.",
    detalhes: [
      "Catálogo de presentes e solicitação em etapas",
      "Fila de compras, recebimento e expedição",
      "Integração com o Tiny para pedidos e estoque",
    ],
  },
  {
    id: "central-novos-negocios",
    icon: Compass,
    titulo: "Central de Novos Negócios",
    quando: "Dezembro de 2026",
    periodo: "Dez",
    data: "2026-12-09",
    status: "concluido",
    tone: "amber",
    descricao:
      "Entrega interna: os materiais de venda e atendimento dos closers num lugar só, gerados a partir de uma fonte única de informações.",
    detalhes: [
      "Biblioteca de apresentações, guias e lâminas de produto",
      "Jornada da venda por etapas (beta)",
      "Base pesquisável de taxas, prazos e condições",
      "Links e QR Codes identificados por closer",
    ],
  },
  {
    id: "assinatura-email",
    icon: Mail,
    titulo: "Gerador de assinatura de e-mail",
    quando: "17 de dezembro de 2026",
    periodo: "Dez",
    data: "2026-12-17",
    status: "concluido",
    tone: "blue",
    descricao:
      "Entrega interna: a assinatura de e-mail da AUVP num padrão só — a pessoa preenche os dados, confere a prévia e copia pronta.",
    detalhes: [
      "Marca oficial já embutida na assinatura",
      "Passo a passo para Gmail, Outlook e Apple Mail",
    ],
  },
  {
    // Segue em desenvolvimento na edição de novembro, sem data anunciada —
    // a âncora só o mantém à frente dos demais "Em breve".
    id: "super-app",
    icon: Smartphone,
    titulo: "Super App da AUVP",
    quando: "Em breve",
    periodo: "Em breve",
    data: "2026-12-31",
    semData: true,
    status: "planejado",
    tone: "violet",
    descricao:
      "O aplicativo que reúne os produtos AUVP num só lugar, construído de forma colaborativa com a comunidade de devs e designers.",
  },
  {
    // Sem data anunciada — a âncora só o mantém no fim da trilha.
    id: "cartao-auvp",
    icon: CreditCard,
    titulo: "Cartão AUVP",
    quando: "Em breve",
    periodo: "Em breve",
    data: "2027-01-01",
    semData: true,
    status: "planejado",
    tone: "graphite",
    descricao:
      "O cartão de crédito próprio da AUVP, com benefícios exclusivos para os membros.",
  },
  {
    // Sem data anunciada — a âncora só o mantém no fim da trilha.
    id: "statera",
    icon: School,
    titulo: "Projeto Statera",
    quando: "Em breve",
    periodo: "Em breve",
    data: "2027-01-15",
    semData: true,
    status: "planejado",
    tone: "olive",
    descricao:
      "A AUVP nas escolas: levar educação financeira para dentro da sala de aula, como projeto de impacto.",
  },
];

/** Marco que ainda vem por aí — o que a trilha mostra como "Vem por aí". */
export const marcoVemPorAi = (m: Marco) => m.status === "planejado";

/**
 * Marcos na ordem em que aparecem na trilha: cronológica dentro de cada
 * grupo, mas com tudo o que ainda vem por aí depois do que já aconteceu.
 *
 * A separação por estado (e não só por data) é o que mantém o "Vem por aí"
 * sempre à frente da linha do "hoje". As datas dos planejados são estimativas
 * e envelhecem sozinhas — quando a estimativa vence sem que o marco mude de
 * estado, ordenar só pela data jogaria o marco para trás do "hoje" e a
 * trilha passaria a insinuar atraso de cronograma que não existe.
 */
export const marcosOrdenados: Marco[] = [...marcos].sort((a, b) => {
  if (marcoVemPorAi(a) !== marcoVemPorAi(b)) return marcoVemPorAi(a) ? 1 : -1;
  return a.data < b.data ? -1 : a.data > b.data ? 1 : 0;
});

/**
 * Índice do primeiro marco que ainda vem por aí — a fronteira onde a linha
 * do "hoje" cai. Vale `marcosOrdenados.length` quando não sobrou nada
 * planejado na trilha.
 */
export const indiceFronteira: number = (() => {
  const i = marcosOrdenados.findIndex(marcoVemPorAi);
  return i === -1 ? marcosOrdenados.length : i;
})();

/**
 * Índice do marco em foco na abertura da trilha: o primeiro que ainda vem
 * por aí (ou, se não houver nenhum, o último da lista).
 */
export function indiceMarcoAtual(): number {
  return Math.min(indiceFronteira, marcosOrdenados.length - 1);
}

/** Próximo marco ainda por acontecer — usado no destaque do topo do Hub. */
export function proximoMarco(): Marco | undefined {
  return marcosOrdenados[indiceFronteira];
}
