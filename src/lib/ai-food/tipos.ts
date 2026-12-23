export type Marca = "capital" | "escola";
export type Tema = "claro" | "escuro";
export type TemaPrompt = Tema | "ambos";
export type TipoProjeto = "institucional" | "ferramentas" | "plataforma";
export type Formato = "react" | "html";

export interface ComponenteCatalogo {
  /** id da <section> em /design-system */
  secao: string;
  titulo: string;
  descricao: string;
  react: string;
  html: string;
  /** o widget mostra o próprio AI-Food (moldura com aiFood={false}) */
  documentadoNoWidget?: boolean;
}

/** Como um componente se comporta: o que o código sozinho não conta. */
export interface Ficha {
  /** quando este componente é a escolha certa */
  usar: string;
  comportamento: string[];
  teclado?: string[];
  estados: string[];
  celular?: string;
  evitar: string[];
}
