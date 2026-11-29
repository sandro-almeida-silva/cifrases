import type { ChordPlacement } from "./types";

/**
 * Trecho de texto simples ou "âncora": o caractere da letra que carrega
 * os acordes de uma posição. O acorde acompanha o glifo real, então continua
 * sobre a sílaba certa qualquer que seja a fonte ou o ajuste de texto do
 * navegador (#92).
 */
export type LineSegment = { text: string } | { char: string; chords: string[] };

/**
 * Divide a linha em trechos de texto e âncoras de acorde.
 *
 * - `position` é o índice do caractere da letra sob o acorde;
 * - acordes depois do fim da letra completam a linha com espaços;
 * - acordes na mesma posição compartilham a âncora;
 * - posição negativa vira 0.
 */
export function buildLineSegments(text: string, chords: ChordPlacement[] | undefined): LineSegment[] {
  if (!chords || chords.length === 0) return [{ text }];

  const byPosition = new Map<number, string[]>();
  for (const placement of chords) {
    const position = Math.max(0, Math.trunc(placement.position));
    byPosition.set(position, [...(byPosition.get(position) ?? []), placement.chord]);
  }
  const positions = [...byPosition.keys()].sort((a, b) => a - b);
  const padded = text.padEnd((positions[positions.length - 1] ?? 0) + 1, " ");

  const segments: LineSegment[] = [];
  let cursor = 0;
  for (const position of positions) {
    if (position > cursor) segments.push({ text: padded.slice(cursor, position) });
    segments.push({ char: padded[position] ?? " ", chords: byPosition.get(position) ?? [] });
    cursor = position + 1;
  }
  if (cursor < padded.length) segments.push({ text: padded.slice(cursor) });
  return segments;
}
