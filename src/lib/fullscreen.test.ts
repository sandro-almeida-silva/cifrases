import { describe, expect, it } from "vitest";
import {
  detectFullscreenCapabilities,
  resolveFullscreenStrategy,
  shouldSuggestLandscape,
} from "./fullscreen";

describe("resolveFullscreenStrategy", () => {
  it("usa tela cheia nativa e trava paisagem quando o navegador permite", () => {
    expect(
      resolveFullscreenStrategy({
        nativeFullscreen: true,
        orientationLock: true,
      }),
    ).toEqual({
      mode: "native",
      lockLandscape: true,
    });
  });

  it("usa tela cheia nativa sem travar orientação quando o lock não existe", () => {
    expect(
      resolveFullscreenStrategy({
        nativeFullscreen: true,
        orientationLock: false,
      }),
    ).toEqual({
      mode: "native",
      lockLandscape: false,
    });
  });

  it("cai para tela cheia simulada quando não há Fullscreen API (ex.: iPhone)", () => {
    expect(
      resolveFullscreenStrategy({
        nativeFullscreen: false,
        orientationLock: true,
      }),
    ).toEqual({
      mode: "simulated",
      lockLandscape: false,
    });
  });
});

describe("shouldSuggestLandscape", () => {
  it("sugere girar o aparelho em retrato, em tela de toque, em tela cheia", () => {
    expect(
      shouldSuggestLandscape({ fullscreen: true, portrait: true, touch: true }),
    ).toBe(true);
  });

  it.each([
    { fullscreen: false, portrait: true, touch: true },
    { fullscreen: true, portrait: false, touch: true },
    { fullscreen: true, portrait: true, touch: false },
  ])("não sugere em %j", (state) => {
    expect(shouldSuggestLandscape(state)).toBe(false);
  });
});

describe("detectFullscreenCapabilities", () => {
  it("detecta Fullscreen API e orientation lock disponíveis", () => {
    const doc = {
      fullscreenEnabled: true,
      documentElement: { requestFullscreen: () => Promise.resolve() },
    };
    const scr = { orientation: { lock: () => Promise.resolve() } };
    expect(
      detectFullscreenCapabilities(
        doc as unknown as Document,
        scr as unknown as Screen,
      ),
    ).toEqual({
      nativeFullscreen: true,
      orientationLock: true,
    });
  });

  it("detecta ausência de Fullscreen API e de orientation lock", () => {
    const doc = { fullscreenEnabled: false, documentElement: {} };
    expect(
      detectFullscreenCapabilities(doc as unknown as Document, {} as Screen),
    ).toEqual({
      nativeFullscreen: false,
      orientationLock: false,
    });
  });
});
