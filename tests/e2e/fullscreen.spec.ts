import { expect, test } from "@playwright/test";
import { disableCatalogSeed } from "./helpers";

const song = {
  id: "fs-song",
  slug: "tela-cheia",
  title: "Canção Tela Cheia",
  artist: "Cifrases",
  key: "G",
  media: { audioUrl: "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=" },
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

  test("em tela cheia mostra somente a música (#91)", async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "fullscreenEnabled", { value: false, configurable: true });
    });
    await openPlayer(page, testInfo);
    await expect(page.getByRole("heading", { name: "Canção Tela Cheia" })).toBeVisible();
    await expect(page.locator("audio[data-song-id]")).toHaveCount(1);

    await page.getByRole("button", { name: "Entrar em tela cheia" }).click();

    // Interface ao redor oculta.
    await expect(page.getByRole("heading", { name: "Canção Tela Cheia" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Alto contraste" })).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Navegação entre seções" })).toBeHidden();
    await expect(page.getByText("Rolagem automática", { exact: true })).toBeHidden();
    // O áudio continua montado (não é interrompido).
    await expect(page.locator("audio[data-song-id]")).toHaveCount(1);

    // Só a música + controles mínimos.
    await expect(page.getByText("Letra para testar a tela cheia.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Controles" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sair da tela cheia" })).toBeVisible();

    // O bloco da música fica dentro da viewport (a centralização é testada à parte).
    const viewport = page.viewportSize();
    const lineBox = await page.locator("[data-player-line-id]").first().boundingBox();
    expect(lineBox?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((lineBox?.x ?? 0) + (lineBox?.width ?? 0)).toBeLessThanOrEqual(viewport?.width ?? 0);

    // Sair restaura a interface completa.
    await page.getByRole("button", { name: "Sair da tela cheia" }).click();
    await expect(page.getByRole("heading", { name: "Canção Tela Cheia" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Alto contraste" })).toBeVisible();
  });

  test("centraliza o bloco da música na tela em tela cheia (#95)", async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "fullscreenEnabled", { value: false, configurable: true });
    });
    await openPlayer(page, testInfo);
    await page.getByRole("button", { name: "Entrar em tela cheia" }).click();

    const viewport = page.viewportSize();
    const block = await page.locator("[data-song-block]").boundingBox();
    expect(block).not.toBeNull();
    const left = block?.x ?? 0;
    const right = (viewport?.width ?? 0) - left - (block?.width ?? 0);
    // Margens esquerda e direita iguais (±2px).
    expect(Math.abs(left - right)).toBeLessThanOrEqual(2);
    // Música curta: centralizada também na vertical (±4px).
    const top = block?.y ?? 0;
    const bottom = (viewport?.height ?? 0) - top - (block?.height ?? 0);
    expect(Math.abs(top - bottom)).toBeLessThanOrEqual(4);
  });

  test("a página usa a área do recorte da tela (viewport-fit=cover) (#95)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /viewport-fit=cover/);
  });

  test("painel de controles ajusta fonte e transposição sem sair da tela cheia (#91)", async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "fullscreenEnabled", { value: false, configurable: true });
    });
    await openPlayer(page, testInfo);
    await page.getByRole("button", { name: "Entrar em tela cheia" }).click();

    const controls = page.getByRole("group", { name: "Controles da tela cheia" });
    await expect(controls).toBeHidden();
    await page.getByRole("button", { name: "Controles" }).click();
    await expect(controls).toBeVisible();

    const lyric = page.getByText("Letra para testar a tela cheia.");
    const before = await lyric.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
    await controls.getByRole("button", { name: "A+" }).click();
    await expect.poll(() => lyric.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThan(before);

    await controls.getByRole("button", { name: "+ ½" }).click();
    await expect(page.locator('[data-chord="G#"]').first()).toBeVisible();

    await expect(page.getByRole("button", { name: "Sair da tela cheia" })).toBeVisible();
    await expect(page.locator("section[data-fullscreen]")).toBeVisible();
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
