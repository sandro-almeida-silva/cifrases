import type { Page } from "@playwright/test";
import {
  CATALOG_SEED_STORAGE_KEY,
  catalogSongs,
} from "../../src/domain/songs/catalog";

/**
 * Marca o catálogo inicial como já semeado, para que cenários que preparam o
 * próprio estado não recebam as músicas do catálogo (#83).
 */
export async function disableCatalogSeed(page: Page) {
  await page.addInitScript(
    ({ key, ids }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(ids));
    },
    { key: CATALOG_SEED_STORAGE_KEY, ids: catalogSongs.map((song) => song.id) },
  );
}
