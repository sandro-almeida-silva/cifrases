import { describe, expect, it } from "vitest";
import { buildLineSegments } from "./line-segments";

describe("buildLineSegments", () => {
  it("devolve só texto quando não há acordes", () => {
    expect(buildLineSegments("Senhor vem", [])).toEqual([{ text: "Senhor vem" }]);
    expect(buildLineSegments("Senhor vem", undefined)).toEqual([{ text: "Senhor vem" }]);
  });

  it("ancora o acorde no caractere da posição 0", () => {
    expect(buildLineSegments("Senhor", [{ chord: "C", position: 0 }])).toEqual([
      { char: "S", chords: ["C"] },
      { text: "enhor" },
    ]);
  });

  it("ancora o acorde no meio da letra, preservando o texto antes e depois", () => {
    expect(buildLineSegments("Senhor vem", [{ chord: "G", position: 3 }])).toEqual([
      { text: "Sen" },
      { char: "h", chords: ["G"] },
      { text: "or vem" },
    ]);
  });

  it("preserva acentos e espaços no texto", () => {
    expect(buildLineSegments("coração aberto", [{ chord: "Am", position: 4 }])).toEqual([
      { text: "cora" },
      { char: "ç", chords: ["Am"] },
      { text: "ão aberto" },
    ]);
  });

  it("ordena acordes fora de ordem", () => {
    const segments = buildLineSegments("abcdef", [
      { chord: "D", position: 4 },
      { chord: "C", position: 1 },
    ]);
    expect(segments).toEqual([
      { text: "a" },
      { char: "b", chords: ["C"] },
      { text: "cd" },
      { char: "e", chords: ["D"] },
      { text: "f" },
    ]);
  });

  it("agrupa acordes na mesma posição em uma única âncora", () => {
    expect(
      buildLineSegments("ab", [
        { chord: "C", position: 1 },
        { chord: "G", position: 1 },
      ]),
    ).toEqual([{ text: "a" }, { char: "b", chords: ["C", "G"] }]);
  });

  it("completa com espaços quando o acorde vem depois do fim da letra", () => {
    expect(buildLineSegments("ab", [{ chord: "C", position: 4 }])).toEqual([
      { text: "ab  " },
      { char: " ", chords: ["C"] },
    ]);
  });

  it("ancora em um espaço quando a letra está vazia", () => {
    expect(buildLineSegments("", [{ chord: "C", position: 0 }])).toEqual([{ char: " ", chords: ["C"] }]);
  });

  it("trata posição negativa como início da linha", () => {
    expect(buildLineSegments("ab", [{ chord: "C", position: -2 }])).toEqual([
      { char: "a", chords: ["C"] },
      { text: "b" },
    ]);
  });

  it("não perde nenhum caractere da letra original", () => {
    const text = "E te pedimos vem senhor nos libertar";
    const segments = buildLineSegments(text, [
      { chord: "Dm", position: 2 },
      { chord: "Am", position: 13 },
      { chord: "C", position: 36 },
    ]);
    const rebuilt = segments.map((segment) => ("char" in segment ? segment.char : segment.text)).join("");
    expect(rebuilt.trimEnd()).toBe(text);
  });
});
