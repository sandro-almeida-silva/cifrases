import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const SONGS_KEY = "cifrases:songs:v1";
const openButtons = (page: Page) =>
  page.getByRole("button", { name: /^Abrir (?!menu)/ });

test.describe("Catálogo inicial", () => {
  test("lista as 8 músicas em uma biblioteca nova", async ({ page }) => {
    await page.goto("/");
    await expect(openButtons(page)).toHaveCount(8);
    for (const title of [
      "Senhor, vem salvar teu povo",
      "Kyrie Eleison",
      "Santo",
      "Dai-nos a Paz (40 Anos)",
      "Ó vem, ó vem, Emanuel",
    ]) {
      await expect(
        page.getByRole("button", { name: `Abrir ${title}` }),
      ).toBeVisible();
    }
  });

  test("abre uma música do catálogo no tom original", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("button", { name: "Abrir Dai-nos a Paz (40 Anos)" })
      .click();
    await page.getByRole("button", { name: "Tocar" }).click();
    await expect(
      page.getByText("Cordeiro de Deus, que tirais o pecado do mundo").first(),
    ).toBeVisible();
    await expect(
      page.locator(".text-chord").filter({ hasText: "Bb" }).first(),
    ).toBeVisible();
  });

  test("não duplica no reload nem recria música excluída", async ({ page }) => {
    await page.goto("/");
    await expect(openButtons(page)).toHaveCount(8);
    await page.evaluate((key) => {
      const songs = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(
        key,
        JSON.stringify(
          songs.filter((song: { slug: string }) => song.slug !== "santo"),
        ),
      );
    }, SONGS_KEY);
    await page.reload();
    await expect(openButtons(page)).toHaveCount(7);
    await expect(page.getByRole("button", { name: "Abrir Santo" })).toHaveCount(
      0,
    );
  });

  test("sobrevive a um service worker antigo com HTML em cache", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    await expect(openButtons(page)).toHaveCount(8);
    // Simula o cache-first antigo: HTML de "/" apontando para chunks inexistentes.
    await page.evaluate(async () => {
      const cache = await caches.open("cifrases-v1");
      await cache.put(
        "/",
        new Response(
          '<!doctype html><html><head><link rel="stylesheet" href="/_next/static/old.css"></head><body>velho</body></html>',
          {
            headers: { "content-type": "text/html" },
          },
        ),
      );
    });
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Suas músicas" }),
    ).toBeVisible();
    await expect(openButtons(page)).toHaveCount(8);
    await context.close();
  });
});
