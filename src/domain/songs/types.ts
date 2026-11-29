export type SongSectionType =
  | "intro"
  | "verse"
  | "pre-chorus"
  | "chorus"
  | "bridge"
  | "instrumental"
  | "outro";

export type ChordPlacement = {
  chord: string;
  position: number;
  ocrConfidence?: number;
  ocrNeedsReview?: boolean;
};

export type SongLine = {
  id: string;
  text: string;
  chords?: ChordPlacement[];
  ocrConfidence?: number;
};

export type SongSection = {
  id: string;
  type: SongSectionType;
  label?: string;
  lines: SongLine[];
};

export type SongMediaKind = "audio" | "cover" | "original";

export type SongMediaRef = {
  id: string;
  kind: SongMediaKind;
  path: string;
  mimeType: string;
  size: number;
  name?: string;
};

export type SongMediaLegacy = {
  audioUrl?: string;
  coverUrl?: string;
  originalImageUrl?: string;
};

export type SongMedia = SongMediaLegacy & {
  audio?: SongMediaRef;
  cover?: SongMediaRef;
  original?: SongMediaRef;
};

export type SongTimelineEvent = {
  atMs: number;
  sectionId: string;
  lineId?: string;
  chord?: string;
  beat?: number;
  measure?: number;
};

export type SongTimeline = {
  bpm?: number;
  timeSignature?: [number, number];
  events: SongTimelineEvent[];
};

export type SongOcrMetadata = {
  confidence: number;
  lowConfidenceCount: number;
  chordReviewCount?: number;
  processedAt: string;
  source: "image" | "pdf";
};

export type Song = {
  id: string;
  slug: string;
  title: string;
  artist?: string;
  category?: string;
  key?: string;
  bpm?: number;
  sections: SongSection[];
  media?: SongMedia;
  timeline?: SongTimeline;
  ocr?: SongOcrMetadata;
  /** Revisão do catálogo de onde esta cópia veio (ausente = cópia anterior às revisões). */
  catalogRevision?: number;
  /** O usuário editou a cópia: o catálogo não a substitui mais. */
  catalogCustomized?: boolean;
};
