import { memo } from "react";
import { buildLineSegments } from "@/domain/songs/line-segments";
import { transposeChord } from "@/domain/songs/transpose";
import type { SongSection, SongSectionType } from "@/domain/songs/types";

const sectionLabels: Record<SongSectionType, string> = {
  intro: "Introdução",
  verse: "Verso",
  "pre-chorus": "Pré-refrão",
  chorus: "Refrão",
  bridge: "Ponte",
  instrumental: "Instrumental",
  outro: "Final",
};

export function sectionName(section: SongSection): string {
  return section.label ?? sectionLabels[section.type] ?? "Seção";
}

export const SongSections = memo(function SongSections({
  sections,
  transpose = 0,
  lineSpacing = 1.75,
  highContrast = false,
  activeLineId = null,
  idPrefix = "song-section-",
  compact = false,
}: {
  sections: SongSection[];
  transpose?: number;
  lineSpacing?: number;
  highContrast?: boolean;
  activeLineId?: string | null;
  idPrefix?: string;
  /** Espaçamento reduzido, para aproveitar a tela (ex.: tela cheia do player). */
  compact?: boolean;
}) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.id} id={`${idPrefix}${section.id}`}>
          <div className={`${compact ? "mb-2" : "mb-4"} flex items-center gap-3`}>
            <span className="h-px flex-1 bg-white/8" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-soft">{sectionName(section)}</span>
            <span className="h-px flex-1 bg-white/8" />
          </div>
          <div className={compact ? "space-y-1" : "space-y-4"}>
            {section.lines.map((item) => (
              <div key={item.id} data-player-line-id={item.id} className={`rounded-2xl ${compact ? "px-1 py-0.5" : "px-3 py-2"} ${activeLineId === item.id ? "bg-brand/10 ring-1 ring-brand/20" : ""} ${highContrast ? "border border-white/20" : ""}`}>
                {/*
                  O acorde é desenhado (::before) sobre o caractere da letra a que pertence
                  (`position`), então acompanha o glifo real e não depende de largura de
                  fonte, `ch` nem de ajuste de texto do navegador (#92). O texto da linha
                  continua puro (sem letras de acorde no meio das palavras). A linha rola
                  na horizontal em vez de quebrar, para o acorde nunca se separar da sílaba.
                */}
                <div className="overflow-x-auto pb-1">
                  <p className="w-max min-w-full whitespace-pre pt-[1.5em] font-mono text-[0.875em] font-medium sm:text-[1em]" style={{ lineHeight: lineSpacing }}>
                    {buildLineSegments(item.text || " ", item.chords).map((segment, index) =>
                      "char" in segment ? (
                        <span
                          key={index}
                          data-chord={segment.chords.map((chord) => transposeChord(chord, transpose)).join(" ")}
                          className={`relative before:pointer-events-none before:absolute before:bottom-full before:left-0 before:whitespace-nowrap before:text-[0.875em] before:font-semibold before:leading-none before:text-chord before:content-[attr(data-chord)] ${highContrast ? "before:underline before:decoration-2 before:underline-offset-4" : ""}`}
                        >
                          {segment.char}
                        </span>
                      ) : (
                        <span key={index}>{segment.text}</span>
                      ),
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
});
