import type { FinishPreset } from '../data/watches';

export interface AtelierScrollState {
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  explode: number;
  watchRotY: number;
  watchRotX: number;
}

export interface AtelierChapter {
  id: string;
  number: string;
  kicker: string;
  title: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
  cameraState: AtelierScrollState;
}

export interface AtelierFinishOption {
  id: FinishPreset;
  label: string;
  swatch: string;
}

export const ATELIER_FINISH_OPTIONS: AtelierFinishOption[] = [
  { id: 'cobalt-rose', label: 'Cobalt & Rose Gold', swatch: '#2C5191' },
  { id: 'rose-gold', label: 'Noir & Rose Gold', swatch: '#D99B6C' },
  { id: 'steel', label: '316L Brushed Steel', swatch: '#D0D5DC' },
  { id: 'champagne-gold', label: 'Champagne Gold', swatch: '#DCC180' },
];

export const ATELIER_CHAPTERS: AtelierChapter[] = [
  {
    id: 'dial-front',
    number: '01',
    kicker: 'Chapter I · Dial Architecture',
    title: 'Cobalt Chronograph & Applied Roman Numerals',
    description:
      'Satin royal-cobalt dial framed inside a stepped 18k rose-gold case with applied Roman numerals, 1/5th-second peripheral track, three recessed circular subdials, and a framed date aperture at 3 o’clock.',
    specs: [
      { label: 'Case Alloy', value: '18k Rose Gold' },
      { label: 'Dial', value: 'Royal Cobalt Sunray' },
    ],
    cameraState: {
      cameraX: 0.42,
      cameraY: 0.08,
      cameraZ: 6.75,
      targetX: -0.78,
      targetY: 0.0,
      targetZ: -0.25,
      explode: 0,
      watchRotY: 0.04,
      watchRotX: Math.PI / 2,
    },
  },
  {
    id: 'macro-bevel',
    number: '02',
    kicker: 'Chapter II · Rehaut & Hands',
    title: 'Luminous Sword Hands & Sculpted Lugs',
    description:
      'Angled metallic rehaut depth, luminous Super-LumiNova sword hands with slim central chronograph sweep, tapered beveled lugs, and flanking piston pushers around the fluted winding crown.',
    specs: [
      { label: 'Crystal', value: 'Domed Sapphire' },
      { label: 'Subdials', value: '1/10s · Sec · 60m' },
    ],
    cameraState: {
      cameraX: 3.18,
      cameraY: 1.75,
      cameraZ: 4.55,
      targetX: -0.62,
      targetY: -0.05,
      targetZ: 0.12,
      explode: 0,
      watchRotY: 0,
      watchRotX: Math.PI / 2,
    },
  },
  {
    id: 'lateral-profile',
    number: '03',
    kicker: 'Chapter III · Crown & Wrist Loop',
    title: 'Piston Pushers & Hand-Stitched Alligator Strap',
    description:
      'Viewed from 3 o’clock, examine the dual cylindrical pushers, deeply knurled stepped crown, continuous embossed brown alligator wrist loop, tan calfskin lining, white saddle stitching, and double keepers.',
    specs: [
      { label: 'Strap', value: 'Embossed Alligator' },
      { label: 'Clasp', value: '18k Rose-Gold Tang' },
    ],
    cameraState: {
      cameraX: 7.9,
      cameraY: 0.22,
      cameraZ: -0.78,
      targetX: -0.05,
      targetY: 0.0,
      targetZ: -0.32,
      explode: 0,
      watchRotY: 0,
      watchRotX: Math.PI / 2,
    },
  },
  {
    id: 'exploded-calibre',
    number: '04',
    kicker: 'Chapter IV · Calibre H-01 Strata',
    title: 'Coaxial Chronograph Dissection',
    description:
      'Scroll-driven separation exposes all seven coaxial strata inside the strap loop—domed sapphire, smooth bezel, sword hand stack, cobalt dial plate, Geneva-striped chronograph calibre, and 6-notch caseback.',
    specs: [
      { label: 'Movement', value: '248-Part Calibre' },
      { label: 'Power Reserve', value: '72 Hours' },
    ],
    cameraState: {
      cameraX: 4.55,
      cameraY: 1.65,
      cameraZ: 4.75,
      targetX: -0.72,
      targetY: 0.02,
      targetZ: 0.12,
      explode: 0.85,
      watchRotY: 0.06,
      watchRotX: Math.PI / 2,
    },
  },
  {
    id: 'caseback-engraving',
    number: '05',
    kicker: 'Chapter V · Engraved Caseback',
    title: '6-Notch Screw-Down Back & Pin Buckle',
    description:
      'Turned toward the rear profile, discover the 6-notch brushed rose-gold screw-down caseback engraved with Sapphire Crystal and Waterresistant 30M beside the curved alligator tail and rose-gold tang buckle.',
    specs: [
      { label: 'Caseback', value: '6-Notch Screw-Down' },
      { label: 'Water Rating', value: '30M / 3 ATM' },
    ],
    cameraState: {
      cameraX: 1.65,
      cameraY: 0.28,
      cameraZ: -8.95,
      targetX: 0.95,
      targetY: 0.0,
      targetZ: -1.0,
      explode: 0,
      watchRotY: 0,
      watchRotX: Math.PI / 2,
    },
  },
];

export function getInitialAtelierState(): AtelierScrollState {
  return { ...ATELIER_CHAPTERS[0].cameraState };
}

export function getActiveChapterIndex(
  progress: number,
  totalChapters: number = ATELIER_CHAPTERS.length
): number {
  if (totalChapters <= 1 || !Number.isFinite(progress)) {
    return 0;
  }
  const clamped = Math.min(Math.max(progress, 0), 1);
  return Math.min(totalChapters - 1, Math.floor(clamped * totalChapters * 0.9999));
}
