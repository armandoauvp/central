import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { CodeBlock } from "@/components/ui/code-block";
import { downloadIcoFromSvg } from "@/assets/olhos";
import { ICONES_APP, ARQUIVOS_ICONE_APP, LARGURA_OLHO, ZONA_SEGURA, pct, type IconeAppProduto } from "@/data/iconesApp";
import {
  svgIconeApp, dataUriIconeApp, baixarSvgIconeApp, baixarPngIconeApp, headIconeApp, manifestIconeApp,
} from "@/lib/iconeApp";
import { Check, X, Download, FileImage, Info, AlertTriangle } from "lucide-react";

/** Raio da máscara do iOS, em % do lado. */
const RAIO_IOS = "22.37%";

const NOME_OLHO: Record<IconeAppProduto["olho"], string> = {
  branco: "Olho branco",
  preto: "Olho preto",
  amarelo: "Olho amarelo",
};

const APPS_NATIVOS = ICONES_APP.filter((p) => p.tipo === "app-nativo");
const SITES = ICONES_APP.filter((p) => p.tipo === "site");

function Icone({ produto, className, mascara = "ios" }: { produto: IconeAppProduto; className?: string; mascara?: "ios" | "android" | "nenhuma" }) {
  return (
    <img
      src={dataUriIconeApp(produto)}
      alt={`Ícone de app ${produto.produto}`}
      className={cn("block select-none", className)}
      style={{ borderRadius: mascara === "ios" ? RAIO_IOS : mascara === "android" ? "50%" : 0 }}
      draggable={false}
    />
  );
}

const botao = "flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border border-border text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors";

function Downloads({ produto }: { produto: IconeAppProduto }) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      <button className={botao} onClick={() => baixarSvgIconeApp(produto)} title="Baixar o master em SVG">
        <Download className="h-3 w-3" /> SVG
      </button>
      <button className={botao} onClick={() => baixarPngIconeApp(produto, 1024, `${produto.slug}-icon-1024.png`)} title="Baixar PNG 1024×1024">
        <FileImage className="h-3 w-3" /> 1024
      </button>
      <button className={botao} onClick={() => baixarPngIconeApp(produto, 180, `${produto.slug}-apple-touch-icon.png`)} title="Baixar apple-touch-icon 180×180">
        <FileImage className="h-3 w-3" /> 180
      </button>
      <button className={botao} onClick={() => downloadIcoFromSvg(svgIconeApp(produto), `${produto.slug}-favicon`)} title="Baixar favicon ICO">
        <FileImage className="h-3 w-3" /> ICO
      </button>
    </div>
  );
}

const FACA = [
  "Usar o olho oficial, sem redesenhar",
  `Centralizar o olho com ${pct(LARGURA_OLHO)} da largura, igual em todos os produtos`,
  "Fundo sólido, quadrado e opaco",
  "Diferenciar o produto pela cor de fundo",
  "Nomear o atalho pela função: Banking, Investimentos, Escola",
  "Exportar do master de 1024 px",
];

const NAO_FACA = [
  "Colorir o olho com a cor do produto",
  "Usar olhos de tamanhos diferentes entre produtos",
  "Repetir a mesma cor de fundo em dois produtos",
  "Chamar o app de \"AUVP\" embaixo do ícone",
  "Colocar texto, wordmark ou logo completa",
  "Arredondar os cantos ou deixar transparente",
  "Ampliar o favicon pequeno",
];

const REGRAS_APPS = [
  { titulo: "Olho branco, sempre", texto: "Nos apps nativos o olho é só branco. O amarelo fica reservado ao preto da Escola nos atalhos web." },
  { titulo: "Um verde por app", texto: "Banking no verde mais claro, o mesmo da tela de entrada do app; Investimentos no verde institucional da Capital." },
  { titulo: "Mesmo olho nos dois", texto: `Os dois ícones usam o olho a ${pct(LARGURA_OLHO)} da largura. Lado a lado na tela, só o fundo muda.` },
  { titulo: "Nome pela função", texto: "O nome embaixo do ícone diz o que o app faz: Banking e Investimentos. A marca já está no olho." },
];

function Card({ produto }: { produto: IconeAppProduto }) {
  return (
    <div className="border rounded-xl p-5 bg-muted/30 flex flex-col items-center gap-3">
      <Icone produto={produto} className="w-24 h-24" />
      <div className="text-center">
        <p className="text-sm font-bold">{produto.produto}</p>
        <p className="text-xs text-muted-foreground font-mono mt-1">fundo {produto.fundo}</p>
        <p className="text-xs text-muted-foreground">{NOME_OLHO[produto.olho]}</p>
      </div>
      {produto.observacao && (
        <p className="flex items-start gap-1.5 text-[11px] leading-snug text-amber-700 dark:text-amber-400 text-left">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-px" /> {produto.observacao}
        </p>
      )}
      <Downloads produto={produto} />
    </div>
  );
}

export function IconesApp() {
  const [ativo, setAtivo] = useState(SITES[0].slug);
  const produtoAtivo = SITES.find((p) => p.slug === ativo) ?? SITES[0];
  const inset = `${((1 - ZONA_SEGURA) / 2) * 100}%`;
  const margemOlho = `${((1 - LARGURA_OLHO) / 2) * 100}%`;

  return (
    <div className="space-y-12">
      {/* Família */}
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">Família de ícones</h3>
        <p className="text-muted-foreground mb-6">
          Um padrão para todos os produtos: o olho oficial no centro, sempre do mesmo tamanho, e a cor de fundo identificando o produto. Vale para os apps nativos e para o atalho que aparece quando o membro salva um site nosso na tela inicial do celular.
        </p>
        <div className="rounded-2xl p-6 md:p-8 mb-6" style={{ background: "#141414" }}>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 md:gap-6 max-w-3xl mx-auto">
            {ICONES_APP.map((p) => (
              <div key={p.slug} className="flex flex-col items-center gap-2 min-w-0">
                <Icone produto={p} className="w-full max-w-14 md:max-w-20 aspect-square" />
                <span className="text-[11px] md:text-sm text-center leading-tight truncate w-full" style={{ color: "#F5F5F5" }}>{p.nomeCurto}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Apps nativos */}
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">Apps nativos · Banking e Investimentos</h3>
        <p className="text-muted-foreground mb-6">
          Os dois apps publicados pelo BTG com a marca AUVP. Antes, apareciam como "Banking" e "AUVP", com olhos de tamanhos diferentes (o amarelo ~17% maior), uma combinação de verde com amarelo e dois fundos quase iguais. Agora seguem a família: olho branco no mesmo tamanho e só o fundo muda.
        </p>
        <div className="space-y-4 mb-4">
          <div className="rounded-2xl p-8 flex items-center justify-center gap-10" style={{ background: "linear-gradient(135deg, #D8C3CB, #C3BCD4)" }}>
            {APPS_NATIVOS.map((p) => (
              <div key={p.slug} className="flex flex-col items-center gap-2">
                <Icone produto={p} className="w-20 h-20 md:w-24 md:h-24 shadow-lg" />
                <span className="text-sm font-medium" style={{ color: "#FFFFFF", textShadow: "0 1px 2px rgba(0,0,0,.35)" }}>{p.nomeCurto}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {REGRAS_APPS.map((r) => (
              <div key={r.titulo} className="border rounded-xl p-4">
                <p className="text-sm font-bold mb-1">{r.titulo}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{r.texto}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {APPS_NATIVOS.map((p) => <Card key={p.slug} produto={p} />)}
        </div>
        <div className="mt-4 rounded-lg border bg-muted/40 px-4 py-3 flex items-start gap-2 text-sm text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
          <p>
            Os apps são publicados nas lojas pelo BTG. Entregue ao time do BTG o SVG e o PNG de 1024 px: a máscara e os tamanhos de cada loja saem desse master. A logo da tela de login segue a seção <a href="#logo-login" className="underline underline-offset-2 hover:text-foreground">Logo no login</a>.
          </p>
        </div>
      </div>

      {/* Sites */}
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">Sites · atalho na tela inicial</h3>
        <p className="text-muted-foreground mb-6">
          Os produtos web ganham o mesmo ícone quando o membro adiciona o site à tela inicial. O olho é branco em fundo escuro, preto em fundo claro e amarelo só sobre o preto da Escola.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SITES.map((p) => <Card key={p.slug} produto={p} />)}
        </div>
      </div>

      {/* Construção */}
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">Construção</h3>
        <p className="text-muted-foreground mb-6">
          O ícone é entregue quadrado e sem cantos arredondados: cada sistema aplica a própria máscara. Por isso o olho precisa caber na zona segura, o círculo de 80% que sobra visível no Android.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-8 items-center">
          <div className="relative w-56 h-56 mx-auto">
            <Icone produto={APPS_NATIVOS[0]} mascara="nenhuma" className="w-56 h-56" />
            <div className="absolute rounded-full border-2 border-dashed" style={{ inset, borderColor: "#FF5A5A" }} />
            <div className="absolute border-t" style={{ left: margemOlho, right: margemOlho, bottom: "14%", borderColor: "#FF5A5A" }}>
              <span className="block text-center text-[11px] font-bold mt-0.5" style={{ color: "#FF8A8A" }}>{pct(LARGURA_OLHO)}</span>
            </div>
          </div>
          <div className="space-y-6">
            <div className="flex items-end gap-6">
              {(["ios", "android"] as const).map((m) => (
                <div key={m} className="flex flex-col items-center gap-2">
                  <Icone produto={APPS_NATIVOS[0]} mascara={m} className="w-16 h-16" />
                  <span className="text-xs text-muted-foreground font-bold">{m === "ios" ? "Máscara iOS" : "Máscara Android"}</span>
                </div>
              ))}
            </div>
            <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
              <li><strong className="text-foreground">Master:</strong> 1024×1024 px, de onde saem todos os tamanhos.</li>
              <li><strong className="text-foreground">Olho:</strong> {pct(LARGURA_OLHO)} da largura, centralizado pelo desenho e não pelo arquivo. É o tamanho do ícone do Banking, adotado para a família inteira.</li>
              <li><strong className="text-foreground">Zona segura:</strong> nesse tamanho o desenho ocupa um círculo de ~69% do lado, dentro dos 80% que sobram na máscara circular.</li>
              <li><strong className="text-foreground">Cor do olho:</strong> branco em fundo escuro, preto em fundo claro, amarelo só sobre o preto da Escola. Nos apps nativos, sempre branco.</li>
              <li><strong className="text-foreground">Produto novo:</strong> a cor de fundo é definida pelo time de Design, não repete a de outro produto e é registrada neste Design System.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Faça / Não faça */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-xl p-5">
          <p className="text-sm font-bold mb-3 flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Faça</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {FACA.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
        <div className="border rounded-xl p-5">
          <p className="text-sm font-bold mb-3 flex items-center gap-2"><X className="h-4 w-4 text-destructive" /> Não faça</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {NAO_FACA.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>

      {/* Implantação */}
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">Implantação nos sites</h3>
        <p className="text-muted-foreground mb-4">
          Cada site publica os arquivos na raiz pública e declara as tags no <code className="bg-muted px-1 rounded text-sm font-mono">&lt;head&gt;</code>. Sem o <code className="bg-muted px-1 rounded text-sm font-mono">apple-touch-icon</code>, o iPhone amplia o favicon de 16 a 32 px e o atalho fica borrado.
        </p>
        <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Produto">
          {SITES.map((p) => (
            <button
              key={p.slug}
              role="tab"
              aria-selected={p.slug === ativo}
              onClick={() => setAtivo(p.slug)}
              className={cn(
                "flex items-center gap-2 text-sm px-3 py-1.5 rounded-full border transition-colors",
                p.slug === ativo ? "bg-foreground text-background border-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icone produto={p} className="w-5 h-5" />
              {p.nomeCurto}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="border rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr><th className="text-left font-bold p-3">Arquivo</th><th className="text-left font-bold p-3">Uso</th><th className="p-3" /></tr>
              </thead>
              <tbody>
                {ARQUIVOS_ICONE_APP.map((a) => (
                  <tr key={a.arquivo} className="border-t">
                    <td className="p-3 font-mono text-xs">{a.arquivo}</td>
                    <td className="p-3 text-muted-foreground">{a.uso}</td>
                    <td className="p-3 text-right">
                      <button className={botao} onClick={() => baixarPngIconeApp(produtoAtivo, a.tamanho, a.arquivo)} title={`Baixar ${a.arquivo}`}>
                        <Download className="h-3 w-3" /> PNG
                      </button>
                    </td>
                  </tr>
                ))}
                <tr className="border-t">
                  <td className="p-3 font-mono text-xs">favicon.svg / .ico</td>
                  <td className="p-3 text-muted-foreground">Aba do navegador</td>
                  <td className="p-3 text-right">
                    <span className="inline-flex flex-col sm:flex-row gap-1.5">
                      <button className={botao} onClick={() => baixarSvgIconeApp(produtoAtivo)} title="Baixar favicon SVG">SVG</button>
                      <button className={botao} onClick={() => downloadIcoFromSvg(svgIconeApp(produtoAtivo), "favicon")} title="Baixar favicon ICO">ICO</button>
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="space-y-4 min-w-0">
            <CodeBlock code={headIconeApp(produtoAtivo)} language="html" />
            <CodeBlock code={manifestIconeApp(produtoAtivo)} language="json" />
          </div>
        </div>
        <div className="mt-4 rounded-lg border bg-muted/40 px-4 py-3 flex items-start gap-2 text-sm text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
          <p>
            O iOS guarda o ícone do atalho em cache: para conferir a troca, apague o atalho e adicione de novo. A Comunidade roda no Invision, onde o ícone de tela inicial é enviado pelo painel administrativo; use o PNG de 1024 px.
          </p>
        </div>
      </div>
    </div>
  );
}
