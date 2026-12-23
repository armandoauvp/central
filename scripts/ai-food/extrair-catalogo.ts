/**
 * Lê o JSX de src/pages/DesignSystem.tsx e devolve cada componente exibido em
 * /design-system (seção, título, descrição e código).
 *
 * É leitura estática de propósito: componente novo num <ComponentShowcase> ou
 * <SectionThemeToggle> entra sozinho no Montador e nos arquivos públicos, sem
 * uma segunda lista para manter.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import type { ComponenteCatalogo } from "../../src/lib/ai-food/tipos";

const MOLDURAS = new Set(["ComponentShowcase", "SectionThemeToggle"]);

interface Arquivo {
  sf: ts.SourceFile;
  texto: string;
  /** nome importado → caminho absoluto (e se veio com ?raw) */
  imports: Map<string, { caminho: string; raw: boolean }>;
  consts: Map<string, ts.Expression>;
  funcoes: Map<string, ts.Node>;
}

export function extrairCatalogo(raiz: string): { componentes: ComponenteCatalogo[]; arquivos: string[] } {
  const src = path.join(raiz, "src");
  const cache = new Map<string, Arquivo>();

  const resolver = (especificador: string, de: string) => {
    const semQuery = especificador.replace(/\?.*$/, "");
    const base = semQuery.startsWith("@/")
      ? path.join(src, semQuery.slice(2))
      : semQuery.startsWith(".")
        ? path.resolve(path.dirname(de), semQuery)
        : null;
    if (!base) return null;
    return [base, `${base}.tsx`, `${base}.ts`].find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) ?? null;
  };

  const abrir = (caminho: string): Arquivo => {
    const pronto = cache.get(caminho);
    if (pronto) return pronto;
    const texto = fs.readFileSync(caminho, "utf-8").replace(/\r\n/g, "\n");
    const sf = ts.createSourceFile(caminho, texto, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const arq: Arquivo = { sf, texto, imports: new Map(), consts: new Map(), funcoes: new Map() };
    for (const no of sf.statements) {
      if (ts.isImportDeclaration(no) && ts.isStringLiteral(no.moduleSpecifier)) {
        const alvo = resolver(no.moduleSpecifier.text, caminho);
        if (!alvo || !no.importClause) continue;
        const raw = no.moduleSpecifier.text.endsWith("?raw");
        if (no.importClause.name) arq.imports.set(no.importClause.name.text, { caminho: alvo, raw });
        const nomeados = no.importClause.namedBindings;
        if (nomeados && ts.isNamedImports(nomeados)) {
          for (const el of nomeados.elements) arq.imports.set(el.name.text, { caminho: alvo, raw });
        }
      } else if (ts.isFunctionDeclaration(no) && no.name) {
        arq.funcoes.set(no.name.text, no);
      } else if (ts.isVariableStatement(no)) {
        for (const d of no.declarationList.declarations) {
          if (ts.isIdentifier(d.name) && d.initializer) {
            arq.consts.set(d.name.text, d.initializer);
            arq.funcoes.set(d.name.text, d.initializer);
          }
        }
      }
    }
    cache.set(caminho, arq);
    return arq;
  };

  /** Valor de texto de uma expressão, ou erro: código ausente no prompt é pior que build quebrado. */
  const avaliar = (exp: ts.Expression, arq: Arquivo): string => {
    if (ts.isStringLiteralLike(exp)) return exp.text;
    if (ts.isParenthesizedExpression(exp) || ts.isAsExpression(exp)) return avaliar(exp.expression, arq);
    if (ts.isBinaryExpression(exp) && exp.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      return avaliar(exp.left, arq) + avaliar(exp.right, arq);
    }
    if (ts.isTemplateExpression(exp)) {
      return exp.head.text + exp.templateSpans.map((s) => avaliar(s.expression, arq) + s.literal.text).join("");
    }
    if (ts.isIdentifier(exp)) {
      const imp = arq.imports.get(exp.text);
      if (imp?.raw) return fs.readFileSync(imp.caminho, "utf-8").replace(/\r\n/g, "\n");
      const c = arq.consts.get(exp.text);
      if (c) return avaliar(c, arq);
      if (imp) {
        const externo = abrir(imp.caminho);
        const e = externo.consts.get(exp.text);
        if (e) return avaliar(e, externo);
      }
    }
    const { line } = arq.sf.getLineAndCharacterOfPosition(exp.getStart());
    throw new Error(`[ai-food] ${path.relative(raiz, arq.sf.fileName)}:${line + 1}: não sei ler "${exp.getText().slice(0, 60)}".`);
  };

  /**
   * Widgets auto-documentados passam o arquivo inteiro como código. Dentro dele
   * já existem as abas React e HTML de referência: usa só elas e deixa de fora
   * a página de documentação em volta.
   */
  const abasDeReferencia = (arq: Arquivo) => {
    const abas = { react: [] as string[], html: [] as string[] };
    const andar = (no: ts.Node) => {
      if (ts.isJsxAttribute(no) && no.name.getText() === "tabs" && no.initializer && ts.isJsxExpression(no.initializer)) {
        const lista = no.initializer.expression;
        if (lista && ts.isArrayLiteralExpression(lista)) {
          for (const item of lista.elements) {
            if (!ts.isObjectLiteralExpression(item)) continue;
            const campo = (n: string) => {
              const p = item.properties.find((x) => ts.isPropertyAssignment(x) && x.name.getText() === n);
              return p && ts.isPropertyAssignment(p) ? avaliar(p.initializer, arq) : "";
            };
            const alvo = campo("label").startsWith("React") ? abas.react : campo("label").startsWith("HTML") ? abas.html : null;
            alvo?.push(campo("code").trim());
          }
        }
      }
      ts.forEachChild(no, andar);
    };
    andar(arq.sf);
    return { react: abas.react.join("\n\n"), html: abas.html.join("\n\n") };
  };

  const componentes: ComponenteCatalogo[] = [];

  const lerMoldura = (el: ts.JsxOpeningLikeElement, arq: Arquivo, secao: string) => {
    const props: Record<string, string> = {};
    let aiFood = true;
    let referencia = { react: "", html: "" };
    for (const a of el.attributes.properties) {
      if (!ts.isJsxAttribute(a)) continue;
      const nome = a.name.getText();
      if (nome === "aiFood") aiFood = false;
      if (!["title", "label", "description", "code", "htmlCode"].includes(nome) || !a.initializer) continue;
      if (ts.isStringLiteral(a.initializer)) props[nome] = a.initializer.text;
      else if (ts.isJsxExpression(a.initializer) && a.initializer.expression) {
        const exp = a.initializer.expression;
        props[nome] = avaliar(exp, arq);
        const imp = ts.isIdentifier(exp) ? arq.imports.get(exp.text) : undefined;
        if (nome === "code" && imp?.raw && imp.caminho.endsWith(".tsx")) referencia = abasDeReferencia(abrir(imp.caminho));
      }
    }
    componentes.push({
      secao,
      titulo: props.title ?? props.label ?? "Componente",
      descricao: props.description ?? "",
      react: referencia.react || props.code || "",
      html: props.htmlCode || referencia.html,
      ...(aiFood ? {} : { documentadoNoWidget: true }),
    });
  };

  const visitar = (no: ts.Node, arq: Arquivo, secao: string | null, vistos: Set<string>) => {
    const abertura = ts.isJsxElement(no) ? no.openingElement : ts.isJsxSelfClosingElement(no) ? no : null;
    let atual = secao;
    if (abertura) {
      const tag = abertura.tagName.getText();
      if (tag === "section" && !secao) {
        for (const a of abertura.attributes.properties) {
          if (ts.isJsxAttribute(a) && a.name.getText() === "id" && a.initializer && ts.isStringLiteral(a.initializer)) {
            atual = a.initializer.text;
          }
        }
      }
      if (MOLDURAS.has(tag) && atual) {
        lerMoldura(abertura, arq, atual);
        return; // o que está dentro é a demonstração, não outro componente
      }
      if (atual && /^[A-Z]/.test(tag)) {
        const imp = arq.imports.get(tag);
        const alvo = imp && !imp.raw && imp.caminho.includes(`${path.sep}widgets${path.sep}`) ? abrir(imp.caminho) : arq;
        const corpo = alvo.funcoes.get(tag);
        const chave = `${alvo.sf.fileName}#${tag}`;
        if (corpo && !vistos.has(chave)) visitar(corpo, alvo, atual, new Set(vistos).add(chave));
      }
    }
    ts.forEachChild(no, (f) => visitar(f, arq, atual, vistos));
  };

  const pagina = path.join(src, "pages/DesignSystem.tsx");
  const ds = abrir(pagina);
  visitar(ds.funcoes.get("DesignSystem") ?? ds.sf, ds, null, new Set());

  return { componentes, arquivos: [...cache.keys()] };
}
