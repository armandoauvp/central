import React from "react";
import { cn } from "@/lib/utils";
import { Check, X, Download, FileImage } from "lucide-react";

const GITHUB_RAW = "https://raw.githubusercontent.com/armandocustodio-ds/designsystemauvp/main";
const LOGO_BRANCA = `${GITHUB_RAW}/AUVP%20-%20HORIZONTAL%20BRANCO.svg`;
const LOGO_PRETA = `${GITHUB_RAW}/AUVP%20-%20HORIZONTAL%20PRETO.svg`;

/** Verde do app Banking — o mesmo do fundo do ícone (ver Ícones de App). */
const VERDE_BANKING = "#1A6141";

/** Referência para o AI-Food: só a logo nos dois tamanhos, sem a página de documentação. */
export const CODIGO_LOGO_LOGIN = `<!-- App: topo à esquerda, versão branca sobre fundo escuro -->
<img src="https://raw.githubusercontent.com/armandocustodio-ds/designsystemauvp/main/AUVP%20-%20HORIZONTAL%20BRANCO.svg" alt="AUVP" width="163">

<!-- Desktop: centralizada sobre o formulário, versão preta sobre fundo claro -->
<img src="https://raw.githubusercontent.com/armandocustodio-ds/designsystemauvp/main/AUVP%20-%20HORIZONTAL%20PRETO.svg" alt="AUVP" width="200">`;

interface EspecLogin {
  arquivo: string;
  src: string;
  /** Largura de referência: pt no app, px no desktop. */
  largura: number;
  unidade: "pt" | "px";
}

const MOBILE: EspecLogin = { arquivo: "auvp-horizontal-branco", src: LOGO_BRANCA, largura: 163, unidade: "pt" };
const DESKTOP: EspecLogin = { arquivo: "auvp-horizontal-preto", src: LOGO_PRETA, largura: 200, unidade: "px" };

function baixar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function baixarSvg(e: EspecLogin) {
  const resp = await fetch(e.src);
  baixar(await resp.blob(), `${e.arquivo}.svg`);
}

/** Rasteriza a logo na largura pedida, mantendo a proporção do SVG. */
async function baixarPng(e: EspecLogin, escala: 1 | 2 | 3) {
  const texto = await (await fetch(e.src)).text();
  const url = URL.createObjectURL(new Blob([texto], { type: "image/svg+xml;charset=utf-8" }));
  const img = new Image();
  img.onload = () => {
    const largura = e.largura * escala;
    const canvas = document.createElement("canvas");
    canvas.width = largura;
    canvas.height = Math.round((largura * img.naturalHeight) / img.naturalWidth);
    const ctx = canvas.getContext("2d");
    URL.revokeObjectURL(url);
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((png) => png && baixar(png, `${e.arquivo}@${escala}x.png`), "image/png");
  };
  img.src = url;
}

const botao = "flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border border-border text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors";

function Arquivos({ e }: { e: EspecLogin }) {
  return (
    <div className="border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Arquivo</p>
        <p className="font-mono text-sm mt-1">{e.arquivo}</p>
        <p className="text-xs text-muted-foreground mt-1">
          SVG + PNG @1x/@2x/@3x = {e.largura}/{e.largura * 2}/{e.largura * 3} px
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button className={botao} onClick={() => baixarSvg(e)} title="Baixar SVG">
          <Download className="h-3 w-3" /> SVG
        </button>
        {([1, 2, 3] as const).map((s) => (
          <button key={s} className={botao} onClick={() => baixarPng(e, s)} title={`Baixar PNG ${e.largura * s} px`}>
            <FileImage className="h-3 w-3" /> @{s}x
          </button>
        ))}
      </div>
    </div>
  );
}

function Rotulo({ children, tom }: { children: React.ReactNode; tom: "antes" | "depois" }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full",
      tom === "antes" ? "bg-destructive/10 text-destructive" : "bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
    )}>
      {tom === "antes" ? <X className="h-3 w-3" /> : <Check className="h-3 w-3" />} {children}
    </span>
  );
}

/** Tela de entrada do app num celular de 375 pt de largura, em escala. */
function TelaApp({ antes = false }: { antes?: boolean }) {
  // 375 pt → 240 px: a logo de 163 pt vira 104 px, mantendo a proporção real.
  const escala = 240 / 375;
  return (
    <div className="rounded-[28px] p-2 mx-auto" style={{ width: 256, background: "#0E0E0E" }}>
      <div className="rounded-[22px] overflow-hidden flex flex-col text-left" style={{ height: 440, background: VERDE_BANKING, color: "#FFFFFF" }}>
        <div className="flex justify-between px-5 pt-3 text-[10px] font-semibold opacity-90">
          <span>10:48</span><span>●●● ▮</span>
        </div>
        <div className="px-5 pt-8 pb-6 flex items-center justify-between" style={{ minHeight: 64 }}>
          {antes ? (
            <>
              <img src={LOGO_BRANCA} alt="Logo AUVP pequena" style={{ width: 56 * escala }} />
              <span className="text-[9px] px-2 py-0.5 rounded-full" style={{ border: "1px solid rgba(255,255,255,.6)" }}>logo BTG</span>
            </>
          ) : (
            <img src={LOGO_BRANCA} alt="Logo AUVP" style={{ width: MOBILE.largura * escala }} />
          )}
        </div>
        <div className="px-5 space-y-3">
          <div className="h-7 w-7 rounded-full" style={{ background: "rgba(255,255,255,.25)" }} />
          <p className="text-[15px] leading-snug">Que bom te ver por aqui!</p>
          <span className="inline-block text-[10px] font-semibold px-3 py-1.5 rounded" style={{ background: "#FFFFFF", color: "#111" }}>Entrar</span>
          <p className="text-[9px] opacity-80">Entrar com outra conta ›</p>
          <p className="text-[9px] opacity-80">Iniciar novo cadastro ›</p>
        </div>
      </div>
    </div>
  );
}

/** Formulário de login desktop: 400 px de largura em escala real reduzida. */
function TelaDesktop({ antes = false }: { antes?: boolean }) {
  // Formulário de 400 px → 280 px: a logo de 200 px vira 140 px (metade do formulário).
  const escala = 280 / 400;
  return (
    <div className="rounded-xl py-8 px-4 flex justify-center" style={{ background: "#F2F2F2", color: "#141414" }}>
      <div style={{ width: 280 }} className="flex flex-col items-center">
        <img src={LOGO_PRETA} alt="Logo AUVP" style={{ width: (antes ? 75 : DESKTOP.largura) * escala }} />
        <p className="text-[13px] mt-4 mb-4">Faça o login para acessar a sua conta</p>
        <div className="w-full flex text-[10px] mb-4 text-left" style={{ borderBottom: "1px solid #CFCFCF" }}>
          <span className="pb-1.5 px-3" style={{ borderBottom: "2px solid #141414" }}>Acesso com CPF</span>
          <span className="pb-1.5 px-3" style={{ color: "#8A8A8A" }}>Acesso personalizado</span>
        </div>
        {["CPF", "Senha"].map((c) => (
          <div key={c} className="w-full text-[10px] pb-1.5 mb-3 text-left" style={{ borderBottom: "1px solid #CFCFCF", color: "#8A8A8A" }}>{c}</div>
        ))}
        <div className="w-full text-center text-[10px] font-semibold py-2 rounded mt-1" style={{ background: "#023619", color: "#FFFFFF" }}>Acessar AUVP</div>
      </div>
    </div>
  );
}

const REGRAS = [
  "Só a logo AUVP na tela de login, sem a logo do BTG ao lado",
  "Logo horizontal, na cor que contrasta com o fundo: branca sobre o verde do app, preta sobre o fundo claro do desktop",
  "Tamanho fixo por plataforma: 163 pt no app e 200 px no desktop, sempre maior que o título logo abaixo",
  "Mesma posição em todos os apps: topo à esquerda no app, centralizada sobre o formulário no desktop",
  "Respeitar a área de segurança da logo (ver Marca & Logos)",
];

export function LogoLogin() {
  return (
    <div className="space-y-12">
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">Regras para qualquer tela de login</h3>
        <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
          {REGRAS.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>

      {/* App */}
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">App · tela de entrada</h3>
        <p className="text-muted-foreground mb-6">
          O Banking mostrava duas logos no topo: a da AUVP bem pequena (~56 pt) e a do BTG. O Investimentos já mostra só a logo da AUVP, e esse passa a ser o padrão dos dois apps: a logo AUVP sozinha, com {MOBILE.largura} pt de largura, no mesmo tamanho e posição.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start mb-4">
          <div className="space-y-3 text-center">
            <Rotulo tom="antes">Antes · AUVP + BTG</Rotulo>
            <TelaApp antes />
          </div>
          <div className="space-y-3 text-center">
            <Rotulo tom="depois">Padrão · {MOBILE.largura} pt</Rotulo>
            <TelaApp />
          </div>
        </div>
        <Arquivos e={MOBILE} />
      </div>

      {/* Desktop */}
      <div>
        <h3 className="text-lg font-bold mb-2 font-anek">Desktop · login</h3>
        <p className="text-muted-foreground mb-6">
          A logo tinha ~75 px de largura, menor que o título logo abaixo. Passa a ter {DESKTOP.largura} px, cerca de metade da largura do formulário, preta sobre o fundo claro e centralizada.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start mb-4">
          <div className="space-y-3 text-center">
            <Rotulo tom="antes">Antes · ~75 px</Rotulo>
            <TelaDesktop antes />
          </div>
          <div className="space-y-3 text-center">
            <Rotulo tom="depois">Padrão · {DESKTOP.largura} px</Rotulo>
            <TelaDesktop />
          </div>
        </div>
        <Arquivos e={DESKTOP} />
      </div>
    </div>
  );
}
