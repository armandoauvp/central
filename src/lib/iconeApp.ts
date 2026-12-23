/**
 * Monta os ícones de app a partir do olho oficial (src/assets/olho-branco.svg)
 * e das cores de src/data/iconesApp.ts. Tudo é gerado no navegador: não há
 * PNG versionado para manter em sincronia com o olho ou com as cores.
 */
import { olhoBranco } from "@/assets/olhos";
import { CORES_OLHO, LARGURA_OLHO, type IconeAppProduto } from "@/data/iconesApp";

/** Lado do master, em px. Os demais tamanhos saem dele. */
export const LADO_MASTER = 1024;

/**
 * Caixa real do desenho do olho dentro do viewBox 400×250 do SVG oficial.
 * O viewBox tem respiro em volta; centralizar pela caixa do desenho (e não
 * pelo viewBox) é o que deixa o olho no centro óptico do ícone.
 */
const CAIXA_OLHO = { x0: 30.23, x1: 364.08, y0: 24.5, y1: 226.7 };

function conteudoDoOlho(): string {
  const corpo = olhoBranco.raw.match(/<svg[^>]*>([\s\S]*)<\/svg>/)?.[1] ?? "";
  // Tira o fill fixo para o grupo decidir a cor.
  return corpo.replace(/\sfill="[^"]*"/g, "");
}

/** SVG quadrado, opaco e sem cantos arredondados — a máscara é do sistema. */
export function svgIconeApp(produto: IconeAppProduto, lado = LADO_MASTER): string {
  const { x0, x1, y0, y1 } = CAIXA_OLHO;
  const escala = (lado * LARGURA_OLHO) / (x1 - x0);
  const tx = lado / 2 - ((x0 + x1) / 2) * escala;
  const ty = lado / 2 - ((y0 + y1) / 2) * escala;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" width="${lado}" height="${lado}">` +
    `<rect width="${lado}" height="${lado}" fill="${produto.fundo}"/>` +
    `<g fill="${CORES_OLHO[produto.olho]}" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${escala.toFixed(4)})">` +
    conteudoDoOlho() +
    `</g></svg>`
  );
}

export function dataUriIconeApp(produto: IconeAppProduto): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgIconeApp(produto))}`;
}

function baixarBlob(blob: Blob, nomeArquivo: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function baixarSvgIconeApp(produto: IconeAppProduto) {
  baixarBlob(new Blob([svgIconeApp(produto)], { type: "image/svg+xml;charset=utf-8" }), `${produto.slug}-icone-app.svg`);
}

/** Rasteriza o master no tamanho pedido e baixa como PNG. */
export function baixarPngIconeApp(produto: IconeAppProduto, tamanho: number, nomeArquivo: string) {
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = tamanho;
    canvas.height = tamanho;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, tamanho, tamanho);
    canvas.toBlob((png) => png && baixarBlob(png, nomeArquivo), "image/png");
  };
  img.src = dataUriIconeApp(produto);
}

/** Trecho do `<head>` que cada site publica. */
export function headIconeApp(produto: IconeAppProduto): string {
  return [
    `<!-- Ícones de app AUVP — ${produto.produto} -->`,
    `<link rel="icon" href="/favicon.ico" sizes="48x48">`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    `<link rel="manifest" href="/site.webmanifest">`,
    `<meta name="apple-mobile-web-app-title" content="${produto.nomeCurto}">`,
  ].join("\n");
}

/** Conteúdo do site.webmanifest (só o necessário para os ícones). Um ícone por linha, para caber no bloco de código. */
export function manifestIconeApp(produto: IconeAppProduto): string {
  const icones = [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ];
  return [
    "{",
    `  "name": ${JSON.stringify(produto.produto)},`,
    `  "short_name": ${JSON.stringify(produto.nomeCurto)},`,
    `  "icons": [`,
    icones.map((i) => `    ${JSON.stringify(i).replace(/,"/g, ', "').replace(/":/g, '": ')}`).join(",\n"),
    `  ],`,
    `  "theme_color": "${produto.fundo}",`,
    `  "background_color": "${produto.fundo}",`,
    `  "display": "browser"`,
    "}",
  ].join("\n");
}
