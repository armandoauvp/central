/**
 * Ícones de app — apps nativos (Banking e Investimentos, publicados pelo BTG),
 * atalhos de tela inicial (iOS/Android) e favicon dos produtos.
 *
 * O padrão é um só: o olho oficial centralizado sobre um fundo sólido. O que
 * diferencia um produto do outro é a COR DE FUNDO; o olho nunca é colorido
 * para isso — ele só existe em branco, preto ou amarelo (ver Marca & Logos).
 * Nos apps nativos o olho é sempre branco.
 *
 * Produto novo entra aqui com a sua cor (definida pelo time de Design) e
 * ganha os arquivos na seção /design-system#icones-app sem mais nada.
 */

export type CorOlho = "branco" | "preto" | "amarelo";

/** Onde o ícone vive: app publicado na loja ou site salvo na tela inicial. */
export type TipoIconeApp = "app-nativo" | "site";

export interface IconeAppProduto {
  /** Slug usado no nome dos arquivos baixados. */
  slug: string;
  /** Nome completo (campo `name` do manifest). */
  produto: string;
  /** Nome curto que aparece embaixo do ícone (`short_name` / apple-mobile-web-app-title). */
  nomeCurto: string;
  /** Cor de fundo do ícone, em HEX. */
  fundo: string;
  olho: CorOlho;
  tipo: TipoIconeApp;
  /** Ponto em aberto para o time de Design, exibido no card do ícone. */
  observacao?: string;
}

export const CORES_OLHO: Record<CorOlho, string> = {
  branco: "#FFFFFF",
  preto: "#000000",
  amarelo: "#F0BF4F",
};

export const ICONES_APP: IconeAppProduto[] = [
  // Apps BTG: padronização aprovada em dez/2026.
  { slug: "banking", produto: "AUVP Banking", nomeCurto: "Banking", fundo: "#1A6141", olho: "branco", tipo: "app-nativo" },
  { slug: "investimentos", produto: "AUVP Investimentos", nomeCurto: "Investimentos", fundo: "#023619", olho: "branco", tipo: "app-nativo" },
  { slug: "analitica", produto: "AUVP Analítica", nomeCurto: "Analítica", fundo: "#0D4896", olho: "branco", tipo: "site" },
  { slug: "comunidade", produto: "AUVP Comunidade", nomeCurto: "Comunidade", fundo: "#F0BF4F", olho: "preto", tipo: "site" },
  {
    slug: "minhas-financas", produto: "Minhas Finanças", nomeCurto: "Minhas Finanças", fundo: "#023619", olho: "branco", tipo: "site",
    observacao: "Mesmo verde do app Investimentos. Cor em revisão pelo Design.",
  },
  { slug: "escola", produto: "AUVP Escola", nomeCurto: "Escola", fundo: "#0A0A0A", olho: "amarelo", tipo: "site" },
];

/**
 * Largura do olho em relação ao lado do ícone. É a do ícone do Banking,
 * adotada para a família inteira: com ela o desenho ocupa um círculo de
 * ~69% do lado, dentro da zona segura.
 */
export const LARGURA_OLHO = 0.695;

/**
 * Zona segura: círculo com 80% do lado, centralizado — é o que sobra visível
 * no ícone adaptável do Android (máscara circular). O olho a 69,5% de largura
 * fica inteiro dentro dele.
 */
export const ZONA_SEGURA = 0.8;

/** Arquivos que cada site publica na raiz pública. */
export const ARQUIVOS_ICONE_APP = [
  { arquivo: "apple-touch-icon.png", tamanho: 180, uso: "Atalho no iPhone e iPad" },
  { arquivo: "icon-192.png", tamanho: 192, uso: "Manifest (Android/Chrome)" },
  { arquivo: "icon-512.png", tamanho: 512, uso: "Manifest, também como maskable" },
  { arquivo: "icon-1024.png", tamanho: 1024, uso: "Master para outros usos" },
] as const;

/** Percentual formatado em pt-BR (0.695 → "69,5%"). */
export const pct = (v: number) => `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

/**
 * Referência para o AI-Food. O widget mostra as cores de todas as marcas; o
 * prompt leva só a implantação, que é igual para qualquer produto.
 */
export const CODIGO_ICONES_APP = `<!-- No <head> do site -->
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="apple-mobile-web-app-title" content="Nome curto do produto">

<!-- /site.webmanifest: troque os nomes e a cor de fundo do produto -->
{
  "name": "Nome completo do produto",
  "short_name": "Nome curto",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "theme_color": "COR_DE_FUNDO_DO_PRODUTO",
  "background_color": "COR_DE_FUNDO_DO_PRODUTO",
  "display": "browser"
}`;
