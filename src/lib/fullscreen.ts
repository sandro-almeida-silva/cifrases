/**
 * Estratégia de tela cheia do player (#89).
 *
 * - Navegadores com Fullscreen API: tela cheia nativa + tentativa de travar
 *   a orientação em paisagem (Android/Chrome exige estar em tela cheia).
 * - Navegadores sem Fullscreen API em páginas (iOS Safari/iPhone): tela cheia
 *   simulada, em que o player cobre toda a viewport.
 */

export type FullscreenCapabilities = {
  nativeFullscreen: boolean;
  orientationLock: boolean;
};

export type FullscreenStrategy = {
  mode: "native" | "simulated";
  lockLandscape: boolean;
};

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: "landscape") => Promise<void>;
};

export function resolveFullscreenStrategy(
  capabilities: FullscreenCapabilities,
): FullscreenStrategy {
  if (!capabilities.nativeFullscreen)
    return { mode: "simulated", lockLandscape: false };
  return { mode: "native", lockLandscape: capabilities.orientationLock };
}

export function shouldSuggestLandscape(state: {
  fullscreen: boolean;
  portrait: boolean;
  touch: boolean;
}): boolean {
  return state.fullscreen && state.portrait && state.touch;
}

export function detectFullscreenCapabilities(
  doc: Document,
  scr: Screen,
): FullscreenCapabilities {
  const orientation = scr.orientation as LockableOrientation | undefined;
  return {
    nativeFullscreen:
      Boolean(doc.fullscreenEnabled) &&
      typeof doc.documentElement.requestFullscreen === "function",
    orientationLock: typeof orientation?.lock === "function",
  };
}

/** Trava paisagem; falhas (sem suporte, sem permissão) são ignoradas de propósito. */
export async function lockLandscape(scr: Screen): Promise<void> {
  try {
    await (scr.orientation as LockableOrientation | undefined)?.lock?.(
      "landscape",
    );
  } catch {
    // O bloqueio é um reforço: a tela cheia segue válida sem ele.
  }
}

export function unlockOrientation(scr: Screen): void {
  try {
    scr.orientation?.unlock?.();
  } catch {
    // Ignora navegadores que não permitem liberar o bloqueio.
  }
}
