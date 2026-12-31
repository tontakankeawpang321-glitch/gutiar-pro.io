// guitarSoundBank.ts - Complete Audio Bank using ONLY user-provided audio files
// 36 Note files (Low, Medium, High across 12 chromatic pitches) + 132 Chord files (12 roots x 11 chord types)

export type Octave = 'Low' | 'Medium' | 'High';

export interface NoteDefinition {
  name: string;        // 'C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'
  solfege: string;     // 'Do', 'Di/Ra', 'Re', 'Ri/Me', 'Mi', 'Fa', 'Fi/Se', 'Sol', 'Si/Le', 'La', 'Li/Te', 'Si'
  isSharp: boolean;
}

export const CHROMATIC_NOTES: NoteDefinition[] = [
  { name: 'C',  solfege: 'Do',  isSharp: false },
  { name: 'Db', solfege: 'Di',  isSharp: true },
  { name: 'D',  solfege: 'Re',  isSharp: false },
  { name: 'Eb', solfege: 'Ri',  isSharp: true },
  { name: 'E',  solfege: 'Mi',  isSharp: false },
  { name: 'F',  solfege: 'Fa',  isSharp: false },
  { name: 'Gb', solfege: 'Fi',  isSharp: true },
  { name: 'G',  solfege: 'Sol', isSharp: false },
  { name: 'Ab', solfege: 'Si',  isSharp: true },
  { name: 'A',  solfege: 'La',  isSharp: false },
  { name: 'Bb', solfege: 'Li',  isSharp: true },
  { name: 'B',  solfege: 'Si',  isSharp: false },
];

export const NOTE_AUDIO_FILES: Record<Octave, Record<string, string>> = {
  High: {
    A: '/assets/aistudio/High_A_c4499908.wav',
    Ab: '/assets/aistudio/High_Ab_70cfdb7f.wav',
    B: '/assets/aistudio/High_B_c5e2431f.wav',
    Bb: '/assets/aistudio/High_Bb_27f28d5b.wav',
    C: '/assets/aistudio/High_C_55bdad3b.wav',
    D: '/assets/aistudio/High_D_0f01ef5b.wav',
    Db: '/assets/aistudio/High_Db_0ec08592.wav',
    E: '/assets/aistudio/High_E_57a7412e.wav',
    Eb: '/assets/aistudio/High_Eb_da9c70a2.wav',
    F: '/assets/aistudio/High_F_c58f3bf9.wav',
    G: '/assets/aistudio/High_G_a1d066fc.wav',
    Gb: '/assets/aistudio/High_Gb_560f59e6.wav',
  },
  Medium: {
    A: '/assets/aistudio/Medium_A_c694e4a0.wav',
    Ab: '/assets/aistudio/Medium_Ab_e29eecff.wav',
    B: '/assets/aistudio/Medium_B_540e3824.wav',
    Bb: '/assets/aistudio/Medium_Bb_95c7c54a.wav',
    C: '/assets/aistudio/Medium_C_8564867e.wav',
    D: '/assets/aistudio/Medium_D_a4c1845a.wav',
    Db: '/assets/aistudio/Medium_Db_6165ed83.wav',
    E: '/assets/aistudio/Medium_E_fc19c226.wav',
    Eb: '/assets/aistudio/Medium_Eb_c2b07fbf.wav',
    F: '/assets/aistudio/Medium_F_13a943a4.wav',
    G: '/assets/aistudio/Medium_G_53b876cb.wav',
    Gb: '/assets/aistudio/Medium_Gb_4147d618.wav',
  },
  Low: {
    A: '/assets/aistudio/Low_A_f15f4c85.wav',
    Ab: '/assets/aistudio/Low_Ab_1de9d9a9.wav',
    B: '/assets/aistudio/Low_B_232f9b4e.wav',
    Bb: '/assets/aistudio/Low_Bb_8ba2f59a.wav',
    C: '/assets/aistudio/Low_C_fdc69390.wav',
    D: '/assets/aistudio/Low_D_632016f8.wav',
    Db: '/assets/aistudio/Low_Db_62197aff.wav',
    E: '/assets/aistudio/Low_E_35fee1fa.wav',
    Eb: '/assets/aistudio/Low_Eb_0a8ca5d7.wav',
    F: '/assets/aistudio/Low_F_4c45097e.wav',
    G: '/assets/aistudio/Low_G_63811166.wav',
    Gb: '/assets/aistudio/Low_Gb_32d1df40.wav',
  },
};

export const CHORD_ROOTS = ['C', 'B', 'Bb', 'A', 'Ab', 'G', 'Gb', 'F', 'E', 'Eb', 'D', 'Db'] as const;
export const CHORD_TYPES = ['', 'm', '6', '7', '9', 'm6', 'm7', 'maj7', 'dim', '+', 'sus'] as const;

export const DISPLAY_ROOTS: { key: string; label: string }[] = [
  { key: 'C',  label: 'C' },
  { key: 'B',  label: 'B' },
  { key: 'Bb', label: 'Bb' },
  { key: 'A',  label: 'A' },
  { key: 'Ab', label: 'Ab' },
  { key: 'G',  label: 'G' },
  { key: 'Gb', label: 'F#' }, // Gb is F#
  { key: 'F',  label: 'F' },
  { key: 'E',  label: 'E' },
  { key: 'Eb', label: 'Eb' },
  { key: 'D',  label: 'D' },
  { key: 'Db', label: 'Db' },
];

export const DISPLAY_TYPES: { type: string; header: string }[] = [
  { type: '',     header: 'Major' },
  { type: 'm',    header: 'm' },
  { type: '6',    header: '6' },
  { type: '7',    header: '7' },
  { type: '9',    header: '9' },
  { type: 'm6',   header: 'm6' },
  { type: 'm7',   header: 'm7' },
  { type: 'maj7', header: 'maj7' },
  { type: 'dim',  header: 'dim' },
  { type: '+',    header: '+' },
  { type: 'sus',  header: 'sus' },
];

export const CHORD_AUDIO_FILES: Record<string, string> = {
  // C Family
  'C': '/assets/aistudio/c_b222421b.wav',
  'Cm': '/assets/aistudio/cm_9c58f066.wav',
  'C6': '/assets/aistudio/c6_e1280b77.wav',
  'C7': '/assets/aistudio/c7_48eff7d0.wav',
  'C9': '/assets/aistudio/c9_ed3d86b1.wav',
  'Cm6': '/assets/aistudio/cm6_3ed3a70e.wav',
  'Cm7': '/assets/aistudio/cm7_2404fe35.wav',
  'Cmaj7': '/assets/aistudio/cmaj7_30555024.wav',
  'Cdim': '/assets/aistudio/cdim_9517f8ea.wav',
  'C+': '/assets/aistudio/caug_8613a3ed.wav',
  'Csus': '/assets/aistudio/csus_e79e6cc7.wav',

  // B Family
  'B': '/assets/aistudio/b_1fe86d6d.wav',
  'Bm': '/assets/aistudio/bm_f38a51f2.wav',
  'B6': '/assets/aistudio/b6_7703b435.wav',
  'B7': '/assets/aistudio/b7_c12e183d.wav',
  'B9': '/assets/aistudio/b9_c5bfe72d.wav',
  'Bm6': '/assets/aistudio/bm6_f74f40ea.wav',
  'Bm7': '/assets/aistudio/bm7_07f209f6.wav',
  'Bmaj7': '/assets/aistudio/bmaj7_772c75a8.wav',
  'Bdim': '/assets/aistudio/bdim_f324fb7c.wav',
  'B+': '/assets/aistudio/baug_e37b78d1.wav',
  'Bsus': '/assets/aistudio/bsus_63c87674.wav',

  // Bb Family
  'Bb': '/assets/aistudio/bb_e566676a.wav',
  'Bbm': '/assets/aistudio/bbm_a1974b65.wav',
  'Bb6': '/assets/aistudio/bb6_ba980379.wav',
  'Bb7': '/assets/aistudio/bb7_5c6c17aa.wav',
  'Bb9': '/assets/aistudio/bb9_7d4f1334.wav',
  'Bbm6': '/assets/aistudio/bbm6_2c045c48.wav',
  'Bbm7': '/assets/aistudio/bbm7_1f076bdd.wav',
  'Bbmaj7': '/assets/aistudio/bbmaj7_ce15277f.wav',
  'Bbdim': '/assets/aistudio/bbdim_c5453b1e.wav',
  'Bb+': '/assets/aistudio/bbplus_f9530ff5.wav',
  'Bbsus': '/assets/aistudio/bbsus_28265770.wav',

  // A Family
  'A': '/assets/aistudio/a_8758949a.wav',
  'Am': '/assets/aistudio/am_9ed55018.wav',
  'A6': '/assets/aistudio/a6_6b198cbe.wav',
  'A7': '/assets/aistudio/a7_68a36f61.wav',
  'A9': '/assets/aistudio/a9_ec907421.wav',
  'Am6': '/assets/aistudio/am6_cbc67395.wav',
  'Am7': '/assets/aistudio/am7_9b0b08e3.wav',
  'Amaj7': '/assets/aistudio/amaj7_e89858f8.wav',
  'Adim': '/assets/aistudio/adim_9fdfa0b5.wav',
  'A+': '/assets/aistudio/aplus_81284ecf.wav',
  'Asus': '/assets/aistudio/asus_d71ef694.wav',

  // Ab / G# Family
  'Ab': '/assets/aistudio/ab_1820c947.wav',
  'Abm': '/assets/aistudio/g_m_b1e8cc59.wav',
  'Ab6': '/assets/aistudio/ab6_331269aa.wav',
  'Ab7': '/assets/aistudio/ab7_a019abe3.wav',
  'Ab9': '/assets/aistudio/ab9_f7345ae8.wav',
  'Abm6': '/assets/aistudio/g_m6_b15fcf20.wav',
  'Abm7': '/assets/aistudio/g_m7_49ef0695.wav',
  'Abmaj7': '/assets/aistudio/abmaj7_4c70ae48.wav',
  'Abdim': '/assets/aistudio/g_dim_b71e7164.wav',
  'Ab+': '/assets/aistudio/ab__15cff178.wav',
  'Absus': '/assets/aistudio/absus_1c308fd3.wav',

  // G Family
  'G': '/assets/aistudio/g_4e04c1d4.wav',
  'Gm': '/assets/aistudio/gm_cfe612cf.wav',
  'G6': '/assets/aistudio/g6_64e65308.wav',
  'G7': '/assets/aistudio/g7_a6ccbdf0.wav',
  'G9': '/assets/aistudio/g9_b5889870.wav',
  'Gm6': '/assets/aistudio/gm6_1909cfa2.wav',
  'Gm7': '/assets/aistudio/gm7_882bc858.wav',
  'Gmaj7': '/assets/aistudio/gmaj7_dc5306f6.wav',
  'Gdim': '/assets/aistudio/gdim_0049b946.wav',
  'G+': '/assets/aistudio/g__6f58fdc7.wav',
  'Gsus': '/assets/aistudio/gsus_4326a596.wav',

  // Gb / F# Family
  'Gb': '/assets/aistudio/12_F__07c611df.wav',
  'Gbm': '/assets/aistudio/13_F_m_e557e566.wav',
  'Gb6': '/assets/aistudio/14_F_6_1c42e272.wav',
  'Gb7': '/assets/aistudio/15_F_7_d2d5a00e.wav',
  'Gb9': '/assets/aistudio/16_F_9_f742a4ed.wav',
  'Gbm6': '/assets/aistudio/17_F_m6_b91896cc.wav',
  'Gbm7': '/assets/aistudio/18_F_m7_b6b74dac.wav',
  'Gbmaj7': '/assets/aistudio/19_Gbmaj7_2c58e77f.wav',
  'Gbdim': '/assets/aistudio/20_F_dim_1eee2f57.wav',
  'Gb+': '/assets/aistudio/21_Gb__61a59f65.wav',
  'Gbsus': '/assets/aistudio/22_Gbsus_43acdac5.wav',

  // F Family
  'F': '/assets/aistudio/01_F_ee6f6cc9.wav',
  'Fm': '/assets/aistudio/02_Fm_c2c1f4a9.wav',
  'F6': '/assets/aistudio/03_F6_493b17e1.wav',
  'F7': '/assets/aistudio/04_F7_c861df34.wav',
  'F9': '/assets/aistudio/05_F9_55243e67.wav',
  'Fm6': '/assets/aistudio/06_Fm6_45112587.wav',
  'Fm7': '/assets/aistudio/07_Fm7_8c6f61d2.wav',
  'Fmaj7': '/assets/aistudio/08_Fmaj7_c694f21c.wav',
  'Fdim': '/assets/aistudio/09_Fdim_58f9aee4.wav',
  'F+': '/assets/aistudio/10_F__eefc6ee9.wav',
  'Fsus': '/assets/aistudio/11_Fsus_5e6e9f87.wav',

  // E Family
  'E': '/assets/aistudio/e_9a0241f1.wav',
  'Em': '/assets/aistudio/em_c156501f.wav',
  'E6': '/assets/aistudio/e6_91561842.wav',
  'E7': '/assets/aistudio/e7_f32aa6b9.wav',
  'E9': '/assets/aistudio/e9_b40cc720.wav',
  'Em6': '/assets/aistudio/em6_b33305b1.wav',
  'Em7': '/assets/aistudio/em7_b8851e0a.wav',
  'Emaj7': '/assets/aistudio/emaj7_41ffee9a.wav',
  'Edim': '/assets/aistudio/edim_7bdd504f.wav',
  'E+': '/assets/aistudio/eplus_7c2a0e11.wav',
  'Esus': '/assets/aistudio/esus_32e28872.wav',

  // Eb Family
  'Eb': '/assets/aistudio/eb_c3229deb.wav',
  'Ebm': '/assets/aistudio/ebm_4ece4a20.wav',
  'Eb6': '/assets/aistudio/eb6_00f67f18.wav',
  'Eb7': '/assets/aistudio/eb7_9e4dc6b8.wav',
  'Eb9': '/assets/aistudio/eb9_aae6dbf5.wav',
  'Ebm6': '/assets/aistudio/ebm6_e971ff3c.wav',
  'Ebm7': '/assets/aistudio/ebm7_b0b51515.wav',
  'Ebmaj7': '/assets/aistudio/ebmaj7_3e37d22b.wav',
  'Ebdim': '/assets/aistudio/ebdim_49b3aebd.wav',
  'Eb+': '/assets/aistudio/ebplus_e58e9444.wav',
  'Ebsus': '/assets/aistudio/ebsus_4d3a842e.wav',

  // D Family
  'D': '/assets/aistudio/d_7bffb110.wav',
  'Dm': '/assets/aistudio/dm_4c682aa5.wav',
  'D6': '/assets/aistudio/d6_1859a67b.wav',
  'D7': '/assets/aistudio/d7_cf4fe059.wav',
  'D9': '/assets/aistudio/d9_eb718daa.wav',
  'Dm6': '/assets/aistudio/dm6_494b4651.wav',
  'Dm7': '/assets/aistudio/dm7_e2b83099.wav',
  'Dmaj7': '/assets/aistudio/dmaj7_f10f5301.wav',
  'Ddim': '/assets/aistudio/ddim_16593f0c.wav',
  'D+': '/assets/aistudio/d_plus_02c56bb7.wav',
  'Dsus': '/assets/aistudio/dsus_857810cf.wav',

  // Db / C# Family
  'Db': '/assets/aistudio/db_a0099f1a.wav',
  'Dbm': '/assets/aistudio/csharp_m_79bbbe3f.wav',
  'Db6': '/assets/aistudio/db6_2a1d8716.wav',
  'Db7': '/assets/aistudio/db7_11658d44.wav',
  'Db9': '/assets/aistudio/db9_ecb8e253.wav',
  'Dbm6': '/assets/aistudio/csharp_m6_3965b686.wav',
  'Dbm7': '/assets/aistudio/csharp_m7_bec5c6f6.wav',
  'Dbmaj7': '/assets/aistudio/dbmaj7_04c5c30a.wav',
  'Dbdim': '/assets/aistudio/csharp_dim_2ed249d7.wav',
  'Db+': '/assets/aistudio/db_plus_05bf3708.wav',
  'Dbsus': '/assets/aistudio/dbsus_24c5f3b4.wav',
};

// Map guitar string index (0 = Low E ... 5 = High E) + fret (0..12) to exact audio note file
export interface StringPitchTarget {
  octave: Octave;
  note: string;
}

// Chromatic order: C, Db, D, Eb, E, F, Gb, G, Ab, A, Bb, B
const CHROMATIC_ORDER = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

// String base pitches (standard guitar tuning: E2, A2, D3, G3, B3, E4)
const STRING_BASE_PITCHES: { octave: Octave; noteIndex: number }[] = [
  { octave: 'Low', noteIndex: 4 },    // 0: Low E (E)
  { octave: 'Low', noteIndex: 9 },    // 1: Low A (A)
  { octave: 'Low', noteIndex: 2 },    // 2: Low D (D)
  { octave: 'Medium', noteIndex: 7 }, // 3: Medium G (G)
  { octave: 'Medium', noteIndex: 11 },// 4: Medium B (B)
  { octave: 'High', noteIndex: 4 },   // 5: High E (E)
];

export function getStringPitch(stringIndex: number, fret: number): StringPitchTarget {
  const base = STRING_BASE_PITCHES[stringIndex] || STRING_BASE_PITCHES[0];
  const totalOffset = base.noteIndex + fret;
  const noteIndex = totalOffset % 12;
  const note = CHROMATIC_ORDER[noteIndex];

  // Calculate octave shift
  let octave: Octave = base.octave;
  if (base.octave === 'Low') {
    if (totalOffset >= 12 && totalOffset < 24) octave = 'Medium';
    else if (totalOffset >= 24) octave = 'High';
  } else if (base.octave === 'Medium') {
    if (totalOffset >= 12) octave = 'High';
  } else {
    octave = 'High';
  }

  return { octave, note };
}

// Helper to resolve audio/image URL respecting Vite BASE_URL (idempotent: safe if called more than once)
export function formatAudioUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const metaEnv = (import.meta as unknown as { env?: { BASE_URL?: string } })?.env;
  const rawBase = metaEnv?.BASE_URL || './';
  const baseUrl = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  // Prevent double-prefixing on GitHub Pages subpaths (e.g. /gutiar-pro.io/gutiar-pro.io/...)
  if (baseUrl !== './' && baseUrl !== '/' && url.startsWith(baseUrl)) {
    return url;
  }
  if (baseUrl === './' && url.startsWith('./')) {
    return url;
  }

  const cleanPath = url.replace(/^\.\//, '').replace(/^\/+/, '');
  return `${baseUrl}${cleanPath}`;
}

// Convert chord name aliases (e.g., C# -> Db, F# -> Gb)
export function normalizeChordKey(name: string): string {
  let normalized = name.trim();
  normalized = normalized.replace(/^C#/, 'Db');
  normalized = normalized.replace(/^F#/, 'Gb');
  normalized = normalized.replace(/^G#/, 'Ab');
  normalized = normalized.replace(/^A#/, 'Bb');
  normalized = normalized.replace(/^D#/, 'Eb');
  normalized = normalized.replace(/aug$/, '+');
  return normalized;
}

export function getChordAudioUrl(chordName: string): string | null {
  const normalized = normalizeChordKey(chordName);
  const raw = CHORD_AUDIO_FILES[normalized];
  return formatAudioUrl(raw);
}

export function getNoteAudioUrl(octave: Octave, note: string): string | null {
  let normalizedNote = note.trim();
  normalizedNote = normalizedNote.replace('C#', 'Db');
  normalizedNote = normalizedNote.replace('F#', 'Gb');
  normalizedNote = normalizedNote.replace('G#', 'Ab');
  normalizedNote = normalizedNote.replace('A#', 'Bb');
  normalizedNote = normalizedNote.replace('D#', 'Eb');

  const raw = NOTE_AUDIO_FILES[octave]?.[normalizedNote];
  return formatAudioUrl(raw);
}
