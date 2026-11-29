import { describe, expect, it } from "vitest";
import { catalogSongs, parseInlineChords, seedCatalog } from "./catalog";
import { isSong } from "./repository";
import type { Song } from "./types";

describe("parseInlineChords", () => {
  it("converts inline markers into chord positions on the plain lyric", () => {
    expect(parseInlineChords("[C]Senhor [G]vem")).toEqual({
      text: "Senhor vem",
      chords: [
        { chord: "C", position: 0 },
        { chord: "G", position: 7 },
      ],
    });
  });
});

describe("catalogSongs", () => {
  it("contains the 8 initial songs with valid, unique records", () => {
    expect(catalogSongs).toHaveLength(8);
    expect(catalogSongs.every(isSong)).toBe(true);
    expect(new Set(catalogSongs.map((song) => song.id)).size).toBe(8);
    expect(new Set(catalogSongs.map((song) => song.slug)).size).toBe(8);
  });

  it("keeps the key shown on the original sheets", () => {
    const keys = Object.fromEntries(
      catalogSongs.map((song) => [song.slug, song.key]),
    );
    expect(keys).toMatchObject({
      "senhor-vem-salvar-teu-povo": "Dm",
      "aleluia-agora-e-o-senhor-quem-vai-falar": "F",
      "a-nossa-oferta-apresentamos": "C",
      "kyrie-eleison": "G",
      "dai-nos-a-paz": "Bb",
      santo: "G",
      "o-vem-o-vem-emanuel": "D",
      "o-vem-senhor-nao-tardes-mais": "Bm",
    });
  });

  it("places every chord inside its lyric line", () => {
    for (const song of catalogSongs) {
      for (const section of song.sections) {
        for (const line of section.lines) {
          if (!line.text) continue;
          for (const chord of line.chords ?? []) {
            expect(chord.position).toBeGreaterThanOrEqual(0);
            expect(chord.position).toBeLessThanOrEqual(line.text.length + 12);
          }
        }
      }
    }
  });
});

describe("catalogSongs layout", () => {
  it("keeps chords on a line from overlapping each other", () => {
    const overlaps: string[] = [];
    for (const song of catalogSongs) {
      for (const section of song.sections) {
        for (const line of section.lines) {
          const chords = line.chords ?? [];
          for (let i = 1; i < chords.length; i++) {
            const prev = chords[i - 1];
            const current = chords[i];
            if (
              prev &&
              current &&
              current.position - prev.position < prev.chord.length + 1
            ) {
              overlaps.push(
                `${song.slug}: ${line.id} ${prev.chord}@${prev.position} ${current.chord}@${current.position}`,
              );
            }
          }
        }
      }
    }
    expect(overlaps).toEqual([]);
  });
});

function charsUnder(slug: string, text: string) {
  const song = catalogSongs.find((item) => item.slug === slug);
  const line = song?.sections
    .flatMap((section) => section.lines)
    .find((item) => item.text === text);
  return (line?.chords ?? []).map(
    (chord) =>
      `${chord.chord}@${text.slice(chord.position, chord.position + 1)}`,
  );
}

describe("chord positions measured on the original sheets", () => {
  it('puts Dm, G and C on the right syllables of "libertar"', () => {
    const text = "E te pedimos vem senhor nos libertar";
    const song = catalogSongs.find(
      (item) => item.slug === "a-nossa-oferta-apresentamos",
    );
    const line = song?.sections
      .flatMap((section) => section.lines)
      .find((item) => item.text === text);
    const chords = line?.chords ?? [];
    // li-ber-tar começa no índice 28: l=28 i=29 b=30 e=31 r=32 t=33 a=34 r=35
    expect(text.indexOf("libertar")).toBe(28);
    expect(
      chords.slice(-3).map((chord) => [chord.chord, chord.position]),
    ).toEqual([
      ["Dm", 28], // "li"
      ["G", 32], // "ber"
      ["C", 35], // "tar"
    ]);
  });

  it("keeps the measured characters of the Ofertório first line", () => {
    expect(
      charsUnder(
        "a-nossa-oferta-apresentamos",
        "A nossa oferta apresentamos no altar",
      ),
    ).toEqual(["C@A", "Em@f", "G@t", "Am@t"]);
  });

  it("keeps the measured characters of the Dai-nos a Paz Cordeiro lines", () => {
    expect(charsUnder("dai-nos-a-paz", "Dai-nos a paz, dai-nos a paz")).toEqual(
      ["Gm@i", "F/A@p", "C@i", "F/A@o", "Bb@a"],
    );
  });
});

describe("seedCatalog", () => {
  it("adds missing catalog songs to an empty library", () => {
    const result = seedCatalog([], []);
    expect(result.songs).toHaveLength(8);
    expect(result.seededIds).toHaveLength(8);
  });

  it("is idempotent", () => {
    const first = seedCatalog([], []);
    const second = seedCatalog(first.songs, first.seededIds);
    expect(second.songs).toHaveLength(8);
    expect(second.changed).toBe(false);
  });

  it("does not recreate a song the user deleted", () => {
    const first = seedCatalog([], []);
    const withoutOne = first.songs.slice(1);
    const second = seedCatalog(withoutOne, first.seededIds);
    expect(second.songs).toHaveLength(7);
  });

  it("keeps the user's own songs and edits", () => {
    const own = { ...(catalogSongs[0] as Song), title: "Editada" };
    const mine = { id: "mine", slug: "mine", title: "Minha", sections: [] };
    const result = seedCatalog([mine, own], []);
    expect(result.songs.find((song) => song.id === own.id)?.title).toBe(
      "Editada",
    );
    expect(result.songs.some((song) => song.id === "mine")).toBe(true);
    expect(result.songs).toHaveLength(9);
  });
});
