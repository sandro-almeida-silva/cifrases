import { expect, test } from "@playwright/test";
import { catalogSongs } from "../../src/domain/songs/catalog";
import { disableCatalogSeed } from "./helpers";

const song = catalogSongs.find(
  (item) => item.slug === "a-nossa-oferta-apresentamos",
);
const line = song?.sections
  .flatMap((section) => section.lines)
  .find((item) => item.text.endsWith("libertar"));

type Measured = {
  chord: string;
  label: string | undefined;
  diff: number;
  overlay: boolean;
};

/**
 * Mede, no navegador, a distância horizontal entre a âncora de cada acorde e o
 * caractere real da letra no índice `position` (o texto da linha é puro: o
 * acorde é desenhado por ::before sobre a âncora).
 */
async function measureChords(
  row: import("@playwright/test").Locator,
  chords: { chord: string; position: number }[],
): Promise<Measured[]> {
  return row.evaluate((element, placements) => {
    const paragraph = element.querySelector("p");
    if (!paragraph) return [];
    const anchors = Array.from(
      element.querySelectorAll<HTMLElement>("[data-chord]"),
    );
    const letters: Text[] = [];
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode())
      letters.push(node as Text);
    function glyphLeft(index: number): number {
      let remaining = index;
      for (const node of letters) {
        const length = node.data.length;
        if (remaining < length) {
          const range = document.createRange();
          range.setStart(node, remaining);
          range.setEnd(node, remaining + 1);
          return range.getBoundingClientRect().left;
        }
        remaining -= length;
      }
      return Number.NaN;
    }
    const sorted = [...placements].sort((a, b) => a.position - b.position);
    return sorted.map((placement, index) => {
      const anchor = anchors[index];
      const overlay = anchor ? getComputedStyle(anchor, "::before") : null;
      return {
        chord: placement.chord,
        label: anchor?.dataset.chord,
        diff: Math.abs(
          (anchor?.getBoundingClientRect().left ?? Number.NaN) -
            glyphLeft(placement.position),
        ),
        overlay: overlay?.position === "absolute" && overlay.left === "0px",
      };
    });
  }, chords);
}

test.describe("Alinhamento dos acordes no player", () => {
  test("cada acorde fica exatamente sobre o caractere da letra", async ({
    page,
  }) => {
    if (!song || !line) throw new Error("fixture de catálogo ausente");

    await page.goto("/");
    await page.getByRole("button", { name: `Abrir ${song.title}` }).click();
    await page.getByRole("button", { name: "Tocar" }).click();

    const row = page.locator(`[data-player-line-id="${line.id}"]`);
    await expect(row).toBeVisible();

    const offsets = await measureChords(row, line.chords ?? []);

    expect(offsets).toHaveLength(line.chords?.length ?? 0);
    for (const item of offsets) {
      expect(item.label).toBe(item.chord);
      expect(item.overlay, "acorde desenhado sobre a âncora").toBe(true);
      expect(
        item.diff,
        `${item.chord} deve ficar sobre o caractere`,
      ).toBeLessThanOrEqual(1.5);
    }
  });

  test("acordes acompanham letras acentuadas mesmo com fonte proporcional (#92)", async ({
    page,
  }, testInfo) => {
    const accented = {
      id: "accent-song",
      slug: "acentos",
      title: "Canção Acentuada",
      artist: "Cifrases",
      key: "C",
      sections: [
        {
          id: "s1",
          type: "verse",
          label: "Verso",
          lines: [
            {
              id: "l1",
              text: "Coração aberto à gratidão",
              chords: [
                { chord: "C", position: 0 },
                { chord: "Am", position: 4 },
                { chord: "F", position: 11 },
                { chord: "G", position: 19 },
                { chord: "C", position: 25 },
              ],
            },
          ],
        },
      ],
    };
    await disableCatalogSeed(page);
    await page.addInitScript((seed) => {
      localStorage.setItem("cifrases:songs:v1", JSON.stringify([seed]));
    }, accented);
    await page.goto("/");
    if (testInfo.project.name === "mobile-chrome") {
      await page.getByRole("button", { name: "Abrir menu" }).click();
      await page.locator('button[title="Biblioteca"]').click();
    }
    await page.getByRole("button", { name: "Abrir Canção Acentuada" }).click();
    await page.getByRole("button", { name: "Tocar" }).click();
    // Simula aparelho em que a fonte monoespaçada é substituída por uma proporcional.
    await page.addStyleTag({
      content:
        '[data-player-line-id] p { font-family: Georgia, "Times New Roman", serif !important; }',
    });

    const row = page.locator('[data-player-line-id="l1"]');
    await expect(row).toBeVisible();
    const offsets = await measureChords(row, accented.sections[0].lines[0].chords);

    expect(offsets).toHaveLength(5);
    for (const item of offsets) {
      expect(item.label).toBe(item.chord);
      expect(item.overlay, "acorde desenhado sobre a âncora").toBe(true);
      expect(
        item.diff,
        `${item.chord} deve ficar sobre o caractere`,
      ).toBeLessThanOrEqual(1.5);
    }
  });
});
