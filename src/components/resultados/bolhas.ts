export interface Circulo {
  x: number;
  y: number;
  r: number;
}

/**
 * Junta círculos com área proporcional ao valor e ajusta o conjunto ao espaço.
 * Cada um encosta em dois já colocados, no ponto livre mais perto do centro.
 */
export function empacotar(valores: number[], largura: number, altura: number): Circulo[] {
  const postos: Circulo[] = [];
  const livre = (c: Circulo) => postos.every((p) => Math.hypot(p.x - c.x, p.y - c.y) >= p.r + c.r - 1e-6);

  for (const valor of valores) {
    const r = Math.sqrt(Math.max(valor, 0));
    if (postos.length === 0) {
      postos.push({ x: 0, y: 0, r });
      continue;
    }
    if (postos.length === 1) {
      postos.push({ x: postos[0].r + r, y: 0, r });
      continue;
    }
    let melhor: Circulo | null = null;
    for (const a of postos) {
      for (const b of postos) {
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        const ra = a.r + r;
        const rb = b.r + r;
        if (a === b || d === 0 || d > ra + rb) continue;
        const base = (ra * ra - rb * rb + d * d) / (2 * d);
        const lado = Math.sqrt(Math.max(ra * ra - base * base, 0));
        const candidato = {
          x: a.x + (base * (b.x - a.x) - lado * (b.y - a.y)) / d,
          y: a.y + (base * (b.y - a.y) + lado * (b.x - a.x)) / d,
          r,
        };
        // A folga lateral pesa menos que a vertical: a área é mais larga que alta.
        const distancia = (c: Circulo) => Math.hypot(c.x / Math.max(largura / altura, 0.5), c.y);
        if (livre(candidato) && (!melhor || distancia(candidato) < distancia(melhor))) melhor = candidato;
      }
    }
    postos.push(melhor ?? { x: Math.max(...postos.map((p) => p.x + p.r)) + r, y: 0, r });
  }

  const minX = Math.min(...postos.map((p) => p.x - p.r));
  const maxX = Math.max(...postos.map((p) => p.x + p.r));
  const minY = Math.min(...postos.map((p) => p.y - p.r));
  const maxY = Math.max(...postos.map((p) => p.y + p.r));
  const escala = Math.min(largura / (maxX - minX || 1), altura / (maxY - minY || 1));
  return postos.map((p) => ({
    x: largura / 2 + (p.x - (minX + maxX) / 2) * escala,
    y: altura / 2 + (p.y - (minY + maxY) / 2) * escala,
    r: p.r * escala,
  }));
}
