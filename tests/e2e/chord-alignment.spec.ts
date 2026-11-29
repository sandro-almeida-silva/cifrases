import { expect, test } from "@playwright/test";
import { catalogSongs } from "../../src/domain/songs/catalog";

const song = catalogSongs.find(
  (item) => item.slug === "a-nossa-oferta-apresentamos",
);
const line = song?.sections
  .flatMap((section) => section.lines)
  .find((item) => item.text.endsWith("libertar"));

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

    // posição esquerda de cada acorde x posição esquerda do caractere indicado
    const offsets = await row.evaluate((element, chords) => {
      const paragraph = element.querySelector("p");
      const textNode = paragraph?.firstChild;
      if (!paragraph || !textNode) return [];
      const labels = Array.from(
        element.querySelectorAll<HTMLElement>(".text-chord"),
      );
      return chords.map((chord, index) => {
        const range = document.createRange();
        range.setStart(textNode, chord.position);
        range.setEnd(textNode, chord.position + 1);
        const charLeft = range.getBoundingClientRect().left;
        const labelLeft =
          labels[index]?.getBoundingClientRect().left ?? Number.NaN;
        return {
          chord: chord.chord,
          label: labels[index]?.textContent,
          diff: Math.abs(labelLeft - charLeft),
        };
      });
    }, line.chords ?? []);

    expect(offsets).toHaveLength(line.chords?.length ?? 0);
    for (const item of offsets) {
      expect(item.label).toBe(item.chord);
      expect(
        item.diff,
        `${item.chord} deve ficar sobre o caractere`,
      ).toBeLessThanOrEqual(1.5);
    }
  });
});
