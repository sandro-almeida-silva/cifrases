import { describe, expect, it } from "vitest";
import {
  appendCatalogBackups,
  CATALOG_REVISION,
  catalogSongs,
  parseInlineChords,
  seedCatalog,
} from "./catalog";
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

describe("catalog revision (#94)", () => {
  const current = catalogSongs[0] as Song;

  it("stamps every catalog song with the current revision", () => {
    expect(
      catalogSongs.every((song) => song.catalogRevision === CATALOG_REVISION),
    ).toBe(true);
  });

  it("replaces a stale copy (no revision) and reports the previous version", () => {
    const { catalogRevision: _revision, ...legacy } = current;
    const stale = {
      ...legacy,
      sections: [{ id: "old", type: "verse", lines: [{ id: "l", text: "antiga", chords: [] }] }],
    } as Song;
    const result = seedCatalog([stale], catalogSongs.map((song) => song.id));
    const updated = result.songs.find((song) => song.id === current.id);
    expect(updated?.sections).toEqual(current.sections);
    expect(updated?.catalogRevision).toBe(CATALOG_REVISION);
    expect(result.replaced).toEqual([stale]);
    expect(result.changed).toBe(true);
  });

  it("replaces a copy from an older revision", () => {
    const older = { ...current, catalogRevision: CATALOG_REVISION - 1, title: "Antiga" };
    const result = seedCatalog([older], catalogSongs.map((song) => song.id));
    expect(result.songs.find((song) => song.id === current.id)?.title).toBe(current.title);
    expect(result.replaced).toHaveLength(1);
  });

  it("keeps a copy the user customized", () => {
    const { catalogRevision: _revision, ...legacy } = current;
    const mine = { ...legacy, title: "Minha versão", catalogCustomized: true } as Song;
    const result = seedCatalog([mine], catalogSongs.map((song) => song.id));
    expect(result.songs.find((song) => song.id === current.id)?.title).toBe("Minha versão");
    expect(result.replaced).toHaveLength(0);
  });

  it("does not touch a copy that is already on the current revision", () => {
    const result = seedCatalog([current], catalogSongs.map((song) => song.id));
    expect(result.songs[0]).toBe(current);
    expect(result.replaced).toHaveLength(0);
    expect(result.changed).toBe(false);
  });

  it("does not recreate a deleted song and leaves the user's songs alone", () => {
    const mine = { id: "mine", slug: "mine", title: "Minha", sections: [] } as Song;
    const ids = catalogSongs.map((song) => song.id);
    const result = seedCatalog([mine], ids);
    expect(result.songs).toEqual([mine]);
    expect(result.replaced).toHaveLength(0);
  });

  it("is idempotent after an upgrade", () => {
    const { catalogRevision: _revision, ...legacy } = current;
    const ids = catalogSongs.map((song) => song.id);
    const first = seedCatalog([legacy as Song], ids);
    const second = seedCatalog(first.songs, first.seededIds);
    expect(second.changed).toBe(false);
    expect(second.replaced).toHaveLength(0);
  });

  it("does not leak the catalog object into the library (copies on replace)", () => {
    const { catalogRevision: _revision, ...legacy } = current;
    const result = seedCatalog([legacy as Song], catalogSongs.map((song) => song.id));
    expect(result.songs[0]).not.toBe(current);
  });
});

describe("appendCatalogBackups", () => {
  it("appends replaced songs with a timestamp and keeps the newest 20", () => {
    const base = Array.from({ length: 20 }, (_, index) => ({
      replacedAt: `2026-01-${String(index + 1).padStart(2, "0")}`,
      song: { id: `s${index}`, slug: `s${index}`, title: "x", sections: [] } as Song,
    }));
    const added = { id: "new", slug: "new", title: "n", sections: [] } as Song;
    const next = appendCatalogBackups(base, [added], "2026-11-29T00:00:00.000Z");
    expect(next).toHaveLength(20);
    expect(next[next.length - 1]).toEqual({ replacedAt: "2026-11-29T00:00:00.000Z", song: added });
    expect(next[0]?.song.id).toBe("s1");
  });

  it("returns the same list when nothing was replaced", () => {
    const base = [{ replacedAt: "x", song: { id: "a", slug: "a", title: "a", sections: [] } as Song }];
    expect(appendCatalogBackups(base, [], "now")).toBe(base);
  });
});
