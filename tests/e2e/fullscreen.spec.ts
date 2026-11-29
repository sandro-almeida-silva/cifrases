import { expect, test } from "@playwright/test";
import { disableCatalogSeed } from "./helpers";

const song = {
  id: "fs-song",
  slug: "tela-cheia",
  title: "Canção Tela Cheia",
  artist: "Cifrases",
  key: "G",
  sections: [
    {
      id: "s1",
      type: "verse",
      label: "Verso",
      lines: [
        {
          id: "l1",
          text: "Letra para testar a tela cheia.",
          chords: [{ chord: "G", position: 0 }],
        },
      ],
    },
  ],
};

declare global {
  interface Window {
    __orientation: string[];
  }
}

test.describe("Tela cheia do player (#89)", () => {
  test.beforeEach(async ({ page }) => {
    await disableCatalogSeed(page);
    await page.addInitScript((seed) => {
      localStorage.setItem("cifrases:songs:v1", JSON.stringify([seed]));
    }, song);
  });

  async function openPlayer(
    page: import("@playwright/test").Page,
    testInfo: import("@playwright/test").TestInfo,
  ) {
    await page.goto("/");
    if (testInfo.project.name === "mobile-chrome") {
      await page.getByRole("button", { name: "Abrir menu" }).click();
      await page.locator('button[title="Biblioteca"]').click();
    }
    await page.getByRole("button", { name: "Abrir Canção Tela Cheia" }).click();
    await page.getByRole("button", { name: "Tocar" }).click();
  }

  test("simula tela cheia quando o navegador não tem Fullscreen API", async ({
    page,
  }, testInfo) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "fullscreenEnabled", {
        value: false,
        configurable: true,
      });
      delete (Element.prototype as { requestFullscreen?: unknown })
        .requestFullscreen;
    });
    await openPlayer(page, testInfo);

    const player = page.locator("section[data-fullscreen]");
    await expect(player).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Entrar em tela cheia" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Entrar em tela cheia" }).click();
    await expect(player).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Sair da tela cheia" }),
    ).toBeVisible();
    const viewport = page.viewportSize();
    const box = await player.boundingBox();
    expect(box).toMatchObject({
      x: 0,
      y: 0,
      width: viewport?.width,
      height: viewport?.height,
    });

    await page.getByRole("button", { name: "Sair da tela cheia" }).click();
    await expect(player).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Entrar em tela cheia" }),
    ).toBeVisible();
  });

  test("Esc sai da tela cheia simulada", async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "fullscreenEnabled", {
        value: false,
        configurable: true,
      });
    });
    await openPlayer(page, testInfo);
    await page.getByRole("button", { name: "Entrar em tela cheia" }).click();
    await expect(
      page.getByRole("button", { name: "Sair da tela cheia" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Entrar em tela cheia" }),
    ).toBeVisible();
  });

  test("tela cheia nativa trava paisagem e libera ao sair", async ({
    page,
  }, testInfo) => {
    await page.addInitScript(() => {
      window.__orientation = [];
      let current: Element | null = null;
      Object.defineProperty(document, "fullscreenEnabled", {
        value: true,
        configurable: true,
      });
      Object.defineProperty(document, "fullscreenElement", {
        get: () => current,
        configurable: true,
      });
      Element.prototype.requestFullscreen = async function (this: Element) {
        current = this;
        document.dispatchEvent(new Event("fullscreenchange"));
      };
      document.exitFullscreen = async () => {
        current = null;
        document.dispatchEvent(new Event("fullscreenchange"));
      };
      const fake = {
        lock: async (value: string) => {
          window.__orientation.push(`lock:${value}`);
        },
        unlock: () => {
          window.__orientation.push("unlock");
        },
      };
      Object.defineProperty(screen, "orientation", {
        value: fake,
        configurable: true,
      });
    });
    await openPlayer(page, testInfo);

    await page.getByRole("button", { name: "Entrar em tela cheia" }).click();
    await expect(
      page.getByRole("button", { name: "Sair da tela cheia" }),
    ).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => window.__orientation))
      .toContain("lock:landscape");

    await page.getByRole("button", { name: "Sair da tela cheia" }).click();
    await expect(
      page.getByRole("button", { name: "Entrar em tela cheia" }),
    ).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => window.__orientation))
      .toContain("unlock");
  });

  test("pede para girar o aparelho em retrato com tela de toque", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "mobile-chrome",
      "Aviso só se aplica a tela de toque.",
    );
    await page.addInitScript(() => {
      Object.defineProperty(document, "fullscreenEnabled", {
        value: false,
        configurable: true,
      });
    });
    await openPlayer(page, testInfo);
    await expect(
      page.getByRole("status").filter({ hasText: "Gire o aparelho" }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Entrar em tela cheia" }).click();
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: "Gire o aparelho para a horizontal" }),
    ).toBeVisible();
  });
});
