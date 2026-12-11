import { BilingualText, PrecisionLevel } from '../landmarks';
import { SoundscapeMood } from '../../core/soundscape';

export interface Source {
  work: string;
  pages: string;
  author?: string;
  notebook?: string;
  note?: BilingualText;
}

export interface ScriptureVerse {
  verse: number;
  en: string; // World English Bible (WEB, public domain)
  'zh-Hant': string; // Chinese Union Version (和合本, 1919, public domain)
  highlight?: boolean;
}

export interface KeyTerm {
  term: string;
  translit: string;
  gloss: BilingualText;
}

/**
 * Imaginative first-person viewpoint clearly separated from historical/archaeological notes.
 */
export interface ImaginativeViewpoint {
  role: BilingualText;
  reflection: BilingualText;
}

/**
 * Two Claims comparison: what the city's architecture/social order claims vs. what the text answers.
 */
export interface TwoClaims {
  cityClaim: BilingualText;
  textAnswer: BilingualText;
  confidence: BilingualText;
  sources: Source[];
}

export interface StopLighting {
  hour: number; // Jerusalem local solar hour (0..24)
  label: BilingualText;
}

export interface Stop {
  id: string;
  shortLabel?: BilingualText;
  landmarkId: string;
  title: BilingualText;
  passageRef: BilingualText;
  passage: string; // e.g. 'JHN.9.1-11' or 'ACT.2.1-41'
  verses: ScriptureVerse[];
  keyTerms: KeyTerm[];
  position: [number, number, number];
  lookAt: [number, number, number];
  pathToNext?: [number, number, number][];
  of: BilingualText;
  behind: BilingualText;
  inFront: BilingualText[];
  sources: Source[];
  furtherReading: Source[];
  precision: PrecisionLevel;
  modelDiscrepancyNote?: BilingualText;
  // Phase 3 optional experience fields
  expectationPrompt?: BilingualText;
  viewpoint?: ImaginativeViewpoint;
  twoClaims?: TwoClaims;
  // Phase 4 optional light & ambient sound per stop
  lighting?: StopLighting;
  soundscape?: SoundscapeMood;
  reviewStatus: 'draft' | 'reviewed';
}

export interface Walk {
  id: string;
  shortTitle?: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  scriptureNotice: BilingualText;
  stops: Stop[];
}
