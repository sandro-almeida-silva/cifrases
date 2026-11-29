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
export const CATALOG_BACKUP_STORAGE_KEY = "cifrases:catalog-backups:v1";

/**
 * Revisão do conteúdo do catálogo. **Incremente sempre que a letra ou os
 * acordes de qualquer música do catálogo mudarem**: as cópias já gravadas nos
 * aparelhos com revisão menor são substituídas pela versão atual (#94).
 */
export const CATALOG_REVISION = 2;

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
    catalogRevision: CATALOG_REVISION,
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
          "[Dm]Senhor, vem salvar teu povo, das trevas da esc[Gm]ravidão!",
          "Só [Bb]tu és nossa espera[C]nça, és nos[Am]sa libertaç[Dm]ão!",
        ],
      },
      {
        type: "chorus",
        label: "Refrão",
        lines: [
          "[Dm7]Vem, Sen[Gm]hor, v[C]em nos sal[F]var, [Dm]com teu [Gm]povo [A7]vem cami[Dm]nhar(2x)",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "Con[Dm]tigo o deserto é fértil, a terra se abre em f[Gm]lor",
          "Da r[Bb]ocha brota água vi[C]va, da tr[Am]eva nasce esplend[Dm]or!",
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
        type: "intro",
        label: "Intro",
        lines: ["> F Bb C"],
      },
      {
        type: "chorus",
        label: "Aleluia",
        lines: [
          "[F]Aleluia, a[Bb]leluia![C]",
          "[Gm]Aleluia, al[Bb]eluia [C](bis)",
          "[F]Aleluia, [Bb]alelui[C]a!",
          "[Gm]Aleluia, a[C]leluia ([F]bis)",
        ],
      },
      {
        type: "verse",
        label: "Verso",
        lines: [
          "Ago[F]ra é o Senhor [Bb]quem vai fala[F]r,",
          "pala[Dm]vras que transf[Bb]ormam nossa vi[C]da.",
          "[Gm]Aclamemos com ale[Bb]gria e louvo[C]r,",
          "[Gm]a palavra que fecun[C]da nossa vida![F]",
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
          "[C]A nossa o[Em]ferta apresen[G]tamos no al[Am]tar",
          "E [Dm]te pedimos v[Am]em senhor nos [Dm]libe[G]rta[C]r",
        ],
      },
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "A chu[Dm]va molhou a [C]terra",
          "O hom[F]em plantou um [G]grão",
          "A pl[Dm]anta deu flor e f[F]ru-tos",
          "Do tr[G]igo se fez o [C]pão",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "O hom[Dm]em plantou vid[C]eiras",
          "Cerco[F]u-as com seu ca[G]rinho",
          "Da v[Dm]inha brotou a u[F]va",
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
      {
        type: "intro",
        label: "Intro",
        lines: ["> G4 G D6 D Am7 Em7 D"],
      },
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "[C9]Senhor que vi[G/B]estes salvar",
          "Os c[Am7]orações a[Em7]rrependid[D]os",
        ],
      },
      {
        type: "chorus",
        label: "Kyrie",
        lines: [
          "Kyrie [G4]Eleis[G]on, Kyrie [D6]Eleis[D]on, Kyri[Am7]e [Em7]Eleiso[D]n[D/C]",
          "Kyrie [G/B]Eleis[C7+]on, Kyrie [D6]Eleis[D]on, [Am7]Kyrie [Em7]Eleis[D]on",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "Ó, [C9]Cristo que vi[G/B]estes chamar",
          "Os [Am7]pecadores [Em7]humilha[D]dos",
        ],
      },
      {
        type: "chorus",
        label: "Christe",
        lines: [
          "Christe [G4]Eleis[G]on, Christe [D6]Eleis[D]on, Chr[Am7]iste [Em7]Eleiso[D]n[D/C]",
          "Christe [G/B]Eleiso[C7+]n, Christe [D6]Eleis[D]on, C[Am7]hriste [Em7]Eleis[D]on",
        ],
      },
      {
        type: "verse",
        label: "Verso 3",
        lines: [
          "Sen[C9]hor que in[G/B]tercedeis por nós",
          "Junto a De[Am7]us Pai que [Em7]nos perd[D]oa",
        ],
      },
      {
        type: "chorus",
        label: "Kyrie",
        lines: [
          "Kyrie [G4]Eleis[G]on, Kyrie [D6]Eleis[D]on, Kyri[Am7]e [Em7]Eleiso[D]n[D/C]",
          "Kyrie [G/B]Eleis[C7+]on, Kyrie [D6]Eleis[D]on, [Am7]Kyrie [Em7]Eleis[D]on",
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
      {
        type: "intro",
        label: "Intro",
        lines: ["> Bb Gm F/A Gm Am"],
      },
      {
        type: "verse",
        label: "Cordeiro 1",
        lines: [
          "Co[Bb]rdeiro de Deus, que ti[G/B]rais o pecado do mu[Bb]ndo",
          "Ten[Gm]de piedade de n[C]ós",
        ],
      },
      {
        type: "verse",
        label: "Cordeiro 2",
        lines: [
          "Cor[Bb]deiro de Deus, que t[G/B]irais o pecado do mu[Bb]ndo",
          "Te[Gm]nde piedade de n[A]ós",
        ],
      },
      {
        type: "chorus",
        label: "Dai-nos a paz",
        lines: [
          "Co[F]rdeiro de D[C/E]eus, que ti[Eb]rais o pe[G/B]cado do m[F/C]undo",
          "Da[Gm]i-nos a [F/A]paz, da[C]i-n[F/A]os a p[Bb]az",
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
          "[Em]Sa[D/F#]n.....t[G]o, [Am7]San.[G/B].....to, Sa[Em]nto é o Sen[D]hor![D4][D]",
          "[Em]Sa[D/F#]n......[G]to, [Am7]Santo[G/B], Sen[D]hor Deus do univ[G]ers[G4]o[G][F9]",
        ],
      },
      {
        type: "verse",
        label: "Hosana",
        lines: [
          "O [G]céu e a [C/E]terra procl[D/F#]amam",
          "A vossa g[G]lória!",
          "[C/E]Hosana n[D/F#]as altura[G]s,",
          "Ben[C]dito que [D/C]vem",
          "Em n[Bm7]ome do Se[Em]nhor",
          "H[Am]osana nas al[D4]tura[D]s[G]",
        ],
      },
      {
        type: "chorus",
        label: "Santo (final)",
        lines: [
          "[Em]Sa[D/F#]n.....t[G]o, [Am7]San.[G/B].....to, Sa[Em]nto é o Sen[D]hor![D4][D]",
          "[Em]Sa[D/F#]n......[G]to, [Am7]Santo[G/B], Sen[D]hor Deus do univ[G]ers[G4]o[G][F9]",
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
          "[D]Ó vem, [D+7/C#]ó vem, Eman[Bm]uel![Bm/A#]",
          "[Bm7/A]És esp[E/G#]erança de Isra[Asus4]el![A]",
          "[Em]Promessa [Em7/D]de libertaç[A/C#]ão,[A]",
          "[Esus4]vem nos tr[E/G#]azer a salvaç[Asus4]ão.",
        ],
      },
      {
        type: "chorus",
        label: "Refrão",
        lines: [
          "[A]DAI GLÓRIA A [D]DEUS, LO[Em7]UVAI, POVO F[F#m7]IEL.[Bm]",
          "VIRÁ EM B[A/C#]REVE O EMANU[D]EL. (bis)",
        ],
      },
      {
        type: "verse",
        label: "Verso 2",
        lines: [
          "[D]Ó vem aq[D+7/C#]ui nos anima[Bm]r,[Bm/A#]",
          "[Bm7/A]as nossas [E/G#]vidas desper[Asus4]tar.[A]",
          "[Em]Dispersa as [Em7/D]sombras do temo[A/C#]r,[A]",
          "[Esus4]vem pra teu [E/G#]povo, ó Salva[Asus4]dor.",
        ],
      },
      {
        type: "verse",
        label: "Verso 3",
        lines: [
          "[D]Ó vem R[D+7/C#]ebento de Je[Bm]ssé,[Bm/A#]",
          "[Bm7/A]e aos filhos t[E/G#]eus renova [Asus4]a fé.[A]",
          "[Em]Que possam [Em7/D]o mal domi[A/C#]nar[A]",
          "[Esus4]e sobre a [E/G#]morte triunf[Asus4]ar.",
        ],
      },
      {
        type: "verse",
        label: "Verso 4",
        lines: ["[D]Vem, esp[D+7/C#]erança das naç[Bm]ões,[Bm/A#]"],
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
          "[Bm]Ó vem, Senhor, não [A]tardes m[Bm]ais!",
          "Vem Sa[Em]ciar nossa S[F#]ede de P[Bm]az!",
        ],
      },
      {
        type: "verse",
        label: "Verso 1",
        lines: [
          "[Bm]Ó vem, como c[A]hega a b[G]risa do v[F#]ento,",
          "Traz[Em]endo aos p[Bm]obres just[C#7]iça e bom t[F#]empo!",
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
  /** Cópias antigas substituídas pela versão atual do catálogo (para backup). */
  replaced: Song[];
  changed: boolean;
};

function cloneCatalogSong(song: Song): Song {
  return JSON.parse(JSON.stringify(song)) as Song;
}

/**
 * Sincroniza a biblioteca com o catálogo.
 *
 * - Adiciona as músicas do catálogo que ainda não foram semeadas. Músicas já
 *   semeadas e excluídas pelo usuário não são recriadas.
 * - Substitui a cópia de uma música do catálogo cuja revisão é anterior à do
 *   catálogo (cópias sem `catalogRevision` contam como revisão 0), para que as
 *   correções de letra e de acordes cheguem aos aparelhos que já a tinham.
 *   Cópias editadas pelo usuário (`catalogCustomized`) e músicas do usuário
 *   nunca são alteradas. A versão anterior é devolvida em `replaced`.
 */
export function seedCatalog(
  existing: Song[],
  seededIds: string[],
  catalog: Song[] = catalogSongs,
): CatalogSeedResult {
  const known = new Set(seededIds);
  const catalogById = new Map(catalog.map((song) => [song.id, song]));
  const replaced: Song[] = [];

  let songs = existing.map((song) => {
    const latest = catalogById.get(song.id);
    if (!latest || song.catalogCustomized) return song;
    if ((song.catalogRevision ?? 0) >= (latest.catalogRevision ?? 0)) return song;
    replaced.push(song);
    return cloneCatalogSong(latest);
  });

  const present = new Set(songs.map((song) => song.id));
  const slugs = new Set(songs.map((song) => song.slug));
  const added: Song[] = [];
  const nextSeeded = [...seededIds];

  for (const song of catalog) {
    if (known.has(song.id)) continue;
    nextSeeded.push(song.id);
    if (present.has(song.id) || slugs.has(song.slug)) continue;
    added.push(cloneCatalogSong(song));
  }

  if (added.length) songs = [...songs, ...added];

  return {
    songs: added.length || replaced.length ? songs : existing,
    seededIds: nextSeeded,
    replaced,
    changed: nextSeeded.length !== seededIds.length || replaced.length > 0,
  };
}

export type CatalogBackup = { replacedAt: string; song: Song };

const MAX_CATALOG_BACKUPS = 20;

/** Acrescenta cópias substituídas ao backup, mantendo as 20 mais recentes. */
export function appendCatalogBackups(
  current: CatalogBackup[],
  replaced: Song[],
  replacedAt: string,
): CatalogBackup[] {
  if (replaced.length === 0) return current;
  return [
    ...current,
    ...replaced.map((song) => ({ replacedAt, song })),
  ].slice(-MAX_CATALOG_BACKUPS);
}

export function loadCatalogBackups(): CatalogBackup[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(CATALOG_BACKUP_STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(parsed) ? (parsed as CatalogBackup[]) : [];
  } catch {
    return [];
  }
}

export function saveCatalogBackups(backups: CatalogBackup[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CATALOG_BACKUP_STORAGE_KEY,
      JSON.stringify(backups),
    );
  } catch {
    // Backup é melhor esforço: cota cheia não impede a atualização.
  }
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
