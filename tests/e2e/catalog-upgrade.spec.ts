import { expect, test } from "@playwright/test";
import {
  CATALOG_BACKUP_STORAGE_KEY,
  CATALOG_SEED_STORAGE_KEY,
  catalogSongs,
} from "../../src/domain/songs/catalog";
import type { Song } from "../../src/domain/songs/types";

const current = catalogSongs.find(
  (item) => item.slug === "a-nossa-oferta-apresentamos",
) as Song;

/** Cópia como a semeada na primeira versão (#83): sem revisão e com acordes errados. */
function staleCopy(): Song {
  const copy = JSON.parse(JSON.stringify(current)) as Song;
  delete copy.catalogRevision;
  for (const section of copy.sections) {
    for (const line of section.lines) {
      if (line.text.startsWith("A planta deu flor")) {
        line.text = "A planta deu flor e frutos";
        line.chords = [
          { chord: "Dm", position: 0 },
          { chord: "F", position: 19 },
        ];
      }
    }
  }
  return copy;
}

test.describe("Atualização do catálogo no aparelho (#94)", () => {
  async function prepare(
    page: import("@playwright/test").Page,
    songs: Song[],
  ) {
    await page.addInitScript(
      ({ songsKey, seedKey, stored, ids }) => {
        // Só prepara o estado inicial; recargas preservam o que o app gravou.
        if (!localStorage.getItem(songsKey)) {
          localStorage.setItem(songsKey, JSON.stringify(stored));
          localStorage.setItem(seedKey, JSON.stringify(ids));
        }
      },
      {
        songsKey: "cifrases:songs:v1",
        seedKey: CATALOG_SEED_STORAGE_KEY,
        stored: songs,
        ids: catalogSongs.map((item) => item.id),
      },
    );
  }

  async function openSong(
    page: import("@playwright/test").Page,
    testInfo: import("@playwright/test").TestInfo,
  ) {
    await page.goto("/");
    if (testInfo.project.name === "mobile-chrome") {
      await page.getByRole("button", { name: "Abrir menu" }).click();
      await page.locator('button[title="Biblioteca"]').click();
    }
    await page.getByRole("button", { name: `Abrir ${current.title}` }).click();
    await page.getByRole("button", { name: "Tocar" }).click();
  }

  test("cópia antiga é substituída pela versão corrigida e vai para o backup", async ({
    page,
  }, testInfo) => {
    await prepare(page, [staleCopy()]);
    await openSong(page, testInfo);

    const line = page
      .locator("[data-player-line-id]")
      .filter({ hasText: "A planta deu flor" });
    await expect(line).toContainText("A planta deu flor e fru-tos");
    // Dm agora está sobre a sílaba "an" de "planta" (posição 4), e não no início da linha.
    await expect(line.locator('[data-chord="Dm"]')).toHaveText("a");

    const stored = await page.evaluate(
      ([songsKey, backupKey]) => ({
        songs: JSON.parse(localStorage.getItem(songsKey) ?? "[]"),
        backups: JSON.parse(localStorage.getItem(backupKey) ?? "[]"),
      }),
      ["cifrases:songs:v1", CATALOG_BACKUP_STORAGE_KEY],
    );
    expect(stored.songs[0].catalogRevision).toBe(current.catalogRevision);
    expect(stored.backups).toHaveLength(1);
    expect(JSON.stringify(stored.backups[0].song)).toContain("frutos");
  });

  test("não atualiza de novo nem duplica ao recarregar", async ({
    page,
  }, testInfo) => {
    await prepare(page, [staleCopy()]);
    await openSong(page, testInfo);
    await page.reload();
    const stored = await page.evaluate(
      ([songsKey, backupKey]) => ({
        songs: JSON.parse(localStorage.getItem(songsKey) ?? "[]"),
        backups: JSON.parse(localStorage.getItem(backupKey) ?? "[]"),
      }),
      ["cifrases:songs:v1", CATALOG_BACKUP_STORAGE_KEY],
    );
    expect(stored.songs).toHaveLength(1);
    expect(stored.backups).toHaveLength(1);
  });

  test("mantém a cópia que o usuário editou", async ({ page }, testInfo) => {
    const mine = staleCopy();
    mine.title = "A nossa oferta (minha versão)";
    mine.catalogCustomized = true;
    await prepare(page, [mine]);
    await page.goto("/");
    if (testInfo.project.name === "mobile-chrome") {
      await page.getByRole("button", { name: "Abrir menu" }).click();
      await page.locator('button[title="Biblioteca"]').click();
    }
    await expect(
      page.getByRole("button", { name: "Abrir A nossa oferta (minha versão)" }),
    ).toBeVisible();
    const stored = await page.evaluate(
      ([songsKey, backupKey]) => ({
        songs: JSON.parse(localStorage.getItem(songsKey) ?? "[]"),
        backups: localStorage.getItem(backupKey),
      }),
      ["cifrases:songs:v1", CATALOG_BACKUP_STORAGE_KEY],
    );
    expect(stored.songs[0].title).toBe("A nossa oferta (minha versão)");
    expect(stored.backups).toBeNull();
  });
});
