import type {
  ChordPlacement,
  Song,
  SongLine,
  SongSection,
  SongSectionType,
} from "./types";

/**
 * Catálogo inicial de músicas (semente de produção, #83).
 *
 * O texto das linhas usa acordes inline: `[Dm]Senhor, vem salvar`. A posição de
 * cada acorde é o índice do caractere da letra em que ele aparece.
 */

export const CATALOG_SEED_STORAGE_KEY = "cifrases:catalog-seed:v1";

export function parseInlineChords(source: string): {
  text: string;
  chords: ChordPlacement[];
} {
  const chords: ChordPlacement[] = [];
  let text = "";
  let last = 0;
  for (const match of source.matchAll(/\[([^\]]+)\]/g)) {
    text += source.slice(last, match.index);
    chords.push({ chord: match[1] ?? "", position: text.length });
    last = (match.index ?? 0) + match[0].length;
  }
  text += source.slice(last);
  return { text, chords };
}

/** Afasta acordes vizinhos para que os nomes não se sobreponham na tela. */
function spreadChords(chords: ChordPlacement[]): ChordPlacement[] {
  let minimum = 0;
  return chords.map((placement) => {
    const position = Math.max(placement.position, minimum);
    minimum = position + placement.chord.length + 1;
    return { ...placement, position };
  });
}

type SectionSource = {
  type: SongSectionType;
  label: string;
  /** Linha começando com `>` é só de acordes: `> Em D/F# G`. */
  lines: string[];
};

function buildSection(
  songId: string,
  index: number,
  source: SectionSource,
): SongSection {
  const lines: SongLine[] = source.lines.map((raw, lineIndex) => {
    const id = `${songId}-s${index + 1}-l${lineIndex + 1}`;
    if (raw.startsWith(">")) {
      const names = raw.slice(1).trim().split(/\s+/);
      let position = 0;
      const chords = names.map((chord) => {
        const placement = { chord, position };
        position += chord.length + 1;
        return placement;
      });
      return { id, text: "", chords };
    }
    const { text, chords } = parseInlineChords(raw);
    return { id, text, chords: spreadChords(chords) };
  });
  return {
    id: `${songId}-s${index + 1}`,
    type: source.type,
    label: source.label,
    lines,
  };
}

function defineSong(params: {
  id: string;
  slug: string;
  title: string;
  artist?: string;
  key: string;
  category: string;
  sections: SectionSource[];
}): Song {
  const { sections, ...rest } = params;
  return {
    ...rest,
    sections: sections.map((section, index) =>
      buildSection(params.id, index, section),
    ),
  };
}

export const catalogSongs: Song[] = [
  defineSong({
    id: "catalog-senhor-vem-salvar-teu-povo",
    slug: "senhor-vem-salvar-teu-povo",
    title: "Senhor, vem salvar teu povo",
    category: "Entrada",
    key: "Dm",
    sections: [
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "[Dm]Senhor, vem salvar teu povo, das trevas da [Gm]escravidão!",
          "Só [Bb]tu és nossa [C]esperança, és [Am]nossa liberta[Dm]ção!",
        ],
      },
      {
        type: "chorus",
        label: "Refrão",
        lines: [
          "[Dm7]Vem, [Gm]Senhor, [C]vem nos [F]salvar, [Dm]com teu [Gm]povo vem [A7]cami[Dm]nhar (2x)",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "[Dm]Contigo o deserto é fértil, a terra se abre em [Gm]flor",
          "Da [Bb]rocha brota [C]água viva, da [Am]treva nasce espl[Dm]endor!",
          "Tu marchas à nossa frente, és força, caminho e luz",
          "Vem logo salvar teu povo, não tardes, Senhor Jesus!",
        ],
      },
    ],
  }),
  defineSong({
    id: "catalog-aleluia-agora-e-o-senhor-quem-vai-falar",
    slug: "aleluia-agora-e-o-senhor-quem-vai-falar",
    title: "Aleluia (Agora é o Senhor quem vai falar)",
    artist: "Flavinho",
    category: "Aclamação",
    key: "F",
    sections: [
      {
        type: "chorus",
        label: "Aleluia",
        lines: [
          "[F]Aleluia, [Bb]ale[C]luia!",
          "[Gm]Aleluia, [Bb]ale[C]luia (bis)",
          "[F]Aleluia, [Bb]ale[C]luia!",
          "[Gm]Aleluia, [C]ale[F]luia (bis)",
        ],
      },
      {
        type: "verse",
        label: "Verso",
        lines: [
          "[F]Agora é o [Bb]Senhor quem vai [F]falar,",
          "[Dm]palavras que [Bb]transformam nossa [C]vida.",
          "[Gm]Aclamemos com [Bb]alegria e [C]louvor,",
          "[Gm]a palavra que [C]fecunda nossa [F]vida!",
        ],
      },
    ],
  }),
  defineSong({
    id: "catalog-a-nossa-oferta-apresentamos",
    slug: "a-nossa-oferta-apresentamos",
    title: "A nossa oferta apresentamos",
    category: "Ofertório",
    key: "C",
    sections: [
      {
        type: "chorus",
        label: "Refrão",
        lines: [
          "[C]A nossa [Em]oferta apresent[G]amos no [Am]altar",
          "E te pedimos [Dm]vem Senhor nos [Am]libert[Dm]a[G]r [C]",
        ],
      },
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "A [Dm]chuva molhou a [C]terra",
          "O [F]homem plantou um [G]grão",
          "[Dm]A planta deu flor e [F]frutos",
          "Do [G]trigo se fez o [C]pão",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "O [Dm]homem plantou [C]videiras",
          "Cer[F]cou-as com seu [G]carinho",
          "Da [Dm]vinha brotou a [F]uva",
          "Da [G7]uva se fez o [C]vinho",
        ],
      },
    ],
  }),
  defineSong({
    id: "catalog-kyrie-eleison",
    slug: "kyrie-eleison",
    title: "Kyrie Eleison",
    artist: "Carlos Tocco",
    category: "Ato penitencial",
    key: "G",
    sections: [
      { type: "intro", label: "Intro", lines: ["> G4 G D6 D Am7 Em7 D"] },
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "[C9]Senhor que [G/B]viestes salvar",
          "Os co[Am7]rações arre[Em7]pendi[D]dos",
        ],
      },
      {
        type: "chorus",
        label: "Kyrie",
        lines: [
          "[G4]Ky[G]rie Eleison, Kyrie [D6]Elei[D]son, Kyrie [Am7]Ele[Em7]i[D]son [D/C]",
          "[G/B]Kyrie [C7+]Eleison, Kyrie [D6]Elei[D]son, Kyrie [Am7]Ele[Em7]i[D]son",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "[C9]Ó, Cristo que [G/B]viestes chamar",
          "Os pe[Am7]cadores hu[Em7]milha[D]dos",
        ],
      },
      {
        type: "chorus",
        label: "Christe",
        lines: [
          "[G4]Chri[G]ste Eleison, Christe [D6]Elei[D]son, Christe [Am7]Ele[Em7]i[D]son [D/C]",
          "[G/B]Christe [C7+]Eleison, Christe [D6]Elei[D]son, Christe [Am7]Ele[Em7]i[D]son",
        ],
      },
      {
        type: "verse",
        label: "Verso 3",
        lines: [
          "[C9]Senhor que inter[G/B]cedeis por nós",
          "Junto a [Am7]Deus Pai que [Em7]nos per[D]doa",
        ],
      },
      {
        type: "chorus",
        label: "Kyrie",
        lines: [
          "[G4]Ky[G]rie Eleison, Kyrie [D6]Elei[D]son, Kyrie [Am7]Ele[Em7]i[D]son [D/C]",
          "[G/B]Kyrie [C7+]Eleison, Kyrie [D6]Elei[D]son, Kyrie [Am7]Ele[Em7]i[D]son",
        ],
      },
    ],
  }),
  defineSong({
    id: "catalog-dai-nos-a-paz",
    slug: "dai-nos-a-paz",
    title: "Dai-nos a Paz (40 Anos)",
    artist: "Comunidade Católica Shalom",
    category: "Cordeiro de Deus",
    key: "Bb",
    sections: [
      { type: "intro", label: "Intro", lines: ["> Bb Gm F/A Gm Am"] },
      {
        type: "verse",
        label: "Cordeiro 1",
        lines: [
          "[Bb]Cordeiro de Deus, que [G/B]tirais o pecado do [Bb]mundo",
          "[Gm]Tende piedade de [C]nós",
        ],
      },
      {
        type: "verse",
        label: "Cordeiro 2",
        lines: [
          "[Bb]Cordeiro de Deus, que [G/B]tirais o pecado do [Bb]mundo",
          "[Gm]Tende piedade de [A]nós",
        ],
      },
      {
        type: "chorus",
        label: "Dai-nos a paz",
        lines: [
          "[F]Cordeiro de Deus, [C/E]que tirais o [Eb]pecado do [G/B]mun[F/C]do",
          "[Gm]Dai-nos a [F/A]paz, dai-[C]nos a [F/A]pa[Bb]z",
        ],
      },
    ],
  }),
  defineSong({
    id: "catalog-santo",
    slug: "santo",
    title: "Santo",
    artist: "Samuel Ferreira",
    category: "Santo",
    key: "G",
    sections: [
      {
        type: "intro",
        label: "Intro",
        lines: ["> C D Em", "> Em D/F# G Em D"],
      },
      {
        type: "chorus",
        label: "Santo",
        lines: [
          "[Em]San[D/F#]...[G]to, [Am7]San[G/B]......to, Santo é o [Em]Senhor! [D] [D4] [D]",
          "[Em]San[D/F#]...[G]to, [Am7]Santo, [G/B]Senhor [D]Deus do [G]universo [G4] [G] [F9]",
        ],
      },
      {
        type: "verse",
        label: "Hosana",
        lines: [
          "[G]O céu e a [C/E]terra pro[D/F#]clamam",
          "[G]A vossa glória!",
          "[C/E]Hosana nas [D/F#]alturas, [G]",
          "[C]Bendito que [D/C]vem",
          "[Em]Em nome do [Bm7]Senhor [Em]",
          "[Am]Hosana nas [D4]altu[D]ras [G]",
        ],
      },
      {
        type: "chorus",
        label: "Santo (final)",
        lines: [
          "[Em]San[D/F#]...[G]to, [Am7]San[G/B]......to, Santo é o [Em]Senhor! [D] [D4] [D]",
          "[Em]San[D/F#]...[G]to, [Am7]Santo, [G/B]Senhor [D]Deus do [G]universo [G4] [G] [F9]",
        ],
      },
    ],
  }),
  defineSong({
    id: "catalog-o-vem-o-vem-emanuel",
    slug: "o-vem-o-vem-emanuel",
    title: "Ó vem, ó vem, Emanuel",
    category: "Advento",
    key: "D",
    sections: [
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "[D]Ó vem, ó [D+7/C#]vem, Ema[Bm]nuel! [Bm/A#]",
          "[Bm7/A]És es[E/G#]perança de [Asus4]Isra[A]el!",
          "[Em]Promessa de [Em7/D]liberta[A/C#]ção, [A]",
          "[Esus4]vem nos [E/G#]trazer a [Asus4]salvação.",
        ],
      },
      {
        type: "chorus",
        label: "Refrão",
        lines: [
          "[A]DAI GLÓRIA A [D]DEUS, LOU[Em7]VAI, [F#m7]POVO FI[Bm]EL.",
          "VI[A/C#]RÁ EM BREVE O [D]EMANUEL. (bis)",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "[D]Ó vem aqui [D+7/C#]nos ani[Bm]mar, [Bm/A#]",
          "[Bm7/A]as nossas [E/G#]vidas des[Asus4]per[A]tar.",
          "[Em]Dispersa as [Em7/D]sombras do [A/C#]temor, [A]",
          "[Esus4]vem pra teu [E/G#]povo, ó [Asus4]Salvador.",
        ],
      },
      {
        type: "verse",
        label: "Verso 3",
        lines: [
          "[D]Ó vem Re[D+7/C#]bento de [Bm]Jessé, [Bm/A#]",
          "[Bm7/A]e aos filhos [E/G#]teus renova a [Asus4]fé. [A]",
          "[Em]Que possam o [Em7/D]mal domi[A/C#]nar, [A]",
          "[Esus4]e sobre a [E/G#]morte triun[Asus4]far.",
        ],
      },
      {
        type: "verse",
        label: "Verso 4",
        lines: ["[D]Vem, espe[D+7/C#]rança das na[Bm]ções, [Bm/A#]"],
      },
    ],
  }),
  defineSong({
    id: "catalog-o-vem-senhor-nao-tardes-mais",
    slug: "o-vem-senhor-nao-tardes-mais",
    title: "Ó vem, Senhor, não tardes mais",
    category: "Advento",
    key: "Bm",
    sections: [
      {
        type: "chorus",
        label: "Refrão",
        lines: [
          "[Bm]Ó vem, Senhor, não [A]tardes [Bm]mais!",
          "[Em]Vem Saciar nossa [F#]Sede de [Bm]Paz!",
        ],
      },
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "[Bm]Ó vem, como [Em]chega a [A]brisa do [G]vento, [F#]",
          "[Em]Trazendo aos pobres [Bm]justiça e [C#7]bom [F#]tempo!",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "Ó vem, como a chuva no chão",
          "Trazendo fartura de vida e de pão!",
        ],
      },
      {
        type: "verse",
        label: "Verso 3",
        lines: [
          "Ó vem, como chega a luz que faltou",
          "Só tua palavra nos salva Senhor!",
        ],
      },
      {
        type: "verse",
        label: "Verso 4",
        lines: [
          "Ó vem, como chega a carta querida",
          "Bendito carteiro do Reino da Vida!",
        ],
      },
      {
        type: "verse",
        label: "Verso 5",
        lines: [
          "Ó vem, como chega o filho esperado",
          "Caminha conosco Jesus Bem amado!",
        ],
      },
      {
        type: "verse",
        label: "Verso 6",
        lines: [
          "Ó vem, como chega o Libertador",
          "Das mãos do inimigo nos salva Senhor",
        ],
      },
    ],
  }),
];

export type CatalogSeedResult = {
  songs: Song[];
  seededIds: string[];
  changed: boolean;
};

/**
 * Adiciona à biblioteca as músicas do catálogo que ainda não foram semeadas.
 * Músicas já semeadas (mesmo que o usuário as tenha excluído) não são recriadas
 * e músicas existentes nunca são sobrescritas.
 */
export function seedCatalog(
  existing: Song[],
  seededIds: string[],
  catalog: Song[] = catalogSongs,
): CatalogSeedResult {
  const known = new Set(seededIds);
  const present = new Set(existing.map((song) => song.id));
  const slugs = new Set(existing.map((song) => song.slug));
  const added: Song[] = [];
  const nextSeeded = [...seededIds];

  for (const song of catalog) {
    if (known.has(song.id)) continue;
    nextSeeded.push(song.id);
    if (present.has(song.id) || slugs.has(song.slug)) continue;
    added.push(JSON.parse(JSON.stringify(song)) as Song);
  }

  return {
    songs: added.length ? [...existing, ...added] : existing,
    seededIds: nextSeeded,
    changed: nextSeeded.length !== seededIds.length,
  };
}

export function loadSeededIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(CATALOG_SEED_STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveSeededIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CATALOG_SEED_STORAGE_KEY, JSON.stringify(ids));
}
