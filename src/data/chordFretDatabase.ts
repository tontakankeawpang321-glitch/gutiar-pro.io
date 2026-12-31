// chordFretDatabase.ts - Authentic Guitar Chord Fingering Database for all 132 chords
// Each entry returns frets for strings 6 to 1: [string6, string5, string4, string3, string2, string1]
// -1 = Muted (X), 0 = Open (O), 1..12 = Fret number

export interface ChordFingering {
  frets: number[]; // [s6, s5, s4, s3, s2, s1] (Low E to High E)
  baseFret?: number; // Starting fret if barre chord up the neck
  barreFret?: number; // Fret to barre across strings if applicable
  fingers?: number[]; // [f6, f5, f4, f3, f2, f1] (1=Index, 2=Middle, 3=Ring, 4=Pinky, 0=None)
}

export const CHORD_FINGERINGS: Record<string, ChordFingering> = {
  // C Family
  'C': { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  'Cm': { frets: [-1, 3, 5, 5, 4, 3], baseFret: 3, barreFret: 3, fingers: [0, 1, 3, 4, 2, 1] },
  'C6': { frets: [-1, 3, 2, 2, 1, 0], fingers: [0, 3, 2, 2, 1, 0] },
  'C7': { frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] },
  'C9': { frets: [-1, 3, 2, 3, 3, 0], fingers: [0, 2, 1, 3, 4, 0] },
  'Cm6': { frets: [-1, 3, 1, 2, 1, 3], baseFret: 1, fingers: [0, 3, 1, 2, 1, 4] },
  'Cm7': { frets: [-1, 3, 5, 3, 4, 3], baseFret: 3, barreFret: 3, fingers: [0, 1, 3, 1, 2, 1] },
  'Cmaj7': { frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] },
  'Cdim': { frets: [-1, 3, 4, 2, 4, -1], baseFret: 2, fingers: [0, 2, 3, 1, 4, 0] },
  'C+': { frets: [-1, 3, 2, 1, 1, 0], fingers: [0, 3, 2, 1, 1, 0] },
  'Csus': { frets: [-1, 3, 3, 0, 1, 1], fingers: [0, 3, 4, 0, 1, 1] },

  // B Family
  'B': { frets: [-1, 2, 4, 4, 4, 2], baseFret: 2, barreFret: 2, fingers: [0, 1, 2, 3, 4, 1] },
  'Bm': { frets: [-1, 2, 4, 4, 3, 2], baseFret: 2, barreFret: 2, fingers: [0, 1, 3, 4, 2, 1] },
  'B6': { frets: [-1, 2, 4, 4, 4, 4], baseFret: 2, fingers: [0, 1, 3, 3, 3, 3] },
  'B7': { frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] },
  'B9': { frets: [-1, 2, 1, 2, 2, 2], baseFret: 1, fingers: [0, 2, 1, 3, 3, 3] },
  'Bm6': { frets: [-1, 2, 0, 1, 0, 2], fingers: [0, 2, 0, 1, 0, 3] },
  'Bm7': { frets: [-1, 2, 0, 2, 0, 2], fingers: [0, 2, 0, 3, 0, 4] },
  'Bmaj7': { frets: [-1, 2, 4, 3, 4, 2], baseFret: 2, barreFret: 2, fingers: [0, 1, 3, 2, 4, 1] },
  'Bdim': { frets: [-1, 2, 3, 1, 3, -1], baseFret: 1, fingers: [0, 2, 3, 1, 4, 0] },
  'B+': { frets: [-1, 2, 1, 0, 0, -1], fingers: [0, 2, 1, 0, 0, 0] },
  'Bsus': { frets: [-1, 2, 4, 4, 5, 2], baseFret: 2, barreFret: 2, fingers: [0, 1, 2, 3, 4, 1] },

  // Bb Family
  'Bb': { frets: [-1, 1, 3, 3, 3, 1], baseFret: 1, barreFret: 1, fingers: [0, 1, 2, 3, 4, 1] },
  'Bbm': { frets: [-1, 1, 3, 3, 2, 1], baseFret: 1, barreFret: 1, fingers: [0, 1, 3, 4, 2, 1] },
  'Bb6': { frets: [-1, 1, 3, 3, 3, 3], baseFret: 1, fingers: [0, 1, 2, 3, 4, 4] },
  'Bb7': { frets: [-1, 1, 3, 1, 3, 1], baseFret: 1, barreFret: 1, fingers: [0, 1, 3, 1, 4, 1] },
  'Bb9': { frets: [-1, 1, 0, 1, 1, 1], baseFret: 1, fingers: [0, 1, 0, 2, 3, 4] },
  'Bbm6': { frets: [-1, 1, 3, 0, 2, 1], baseFret: 1, fingers: [0, 1, 3, 0, 2, 1] },
  'Bbm7': { frets: [-1, 1, 3, 1, 2, 1], baseFret: 1, barreFret: 1, fingers: [0, 1, 3, 1, 2, 1] },
  'Bbmaj7': { frets: [-1, 1, 3, 2, 3, 1], baseFret: 1, barreFret: 1, fingers: [0, 1, 3, 2, 4, 1] },
  'Bbdim': { frets: [-1, 1, 2, 0, 2, -1], fingers: [0, 1, 2, 0, 3, 0] },
  'Bb+': { frets: [-1, 1, 0, 3, 3, 2], fingers: [0, 1, 0, 3, 4, 2] },
  'Bbsus': { frets: [-1, 1, 3, 3, 4, 1], baseFret: 1, barreFret: 1, fingers: [0, 1, 2, 3, 4, 1] },

  // A Family
  'A': { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  'Am': { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  'A6': { frets: [-1, 0, 2, 2, 2, 2], fingers: [0, 0, 1, 1, 1, 1] },
  'A7': { frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] },
  'A9': { frets: [-1, 0, 2, 4, 2, 0], fingers: [0, 0, 1, 4, 2, 0] },
  'Am6': { frets: [-1, 0, 2, 2, 1, 2], fingers: [0, 0, 2, 3, 1, 4] },
  'Am7': { frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0] },
  'Amaj7': { frets: [-1, 0, 2, 1, 2, 0], fingers: [0, 0, 2, 1, 3, 0] },
  'Adim': { frets: [-1, 0, 1, 2, 1, -1], fingers: [0, 0, 1, 3, 2, 0] },
  'A+': { frets: [-1, 0, 3, 2, 2, 1], fingers: [0, 0, 4, 2, 3, 1] },
  'Asus': { frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 4, 0] },

  // Ab (G#) Family
  'Ab': { frets: [4, 6, 6, 5, 4, 4], baseFret: 4, barreFret: 4, fingers: [1, 3, 4, 2, 1, 1] },
  'Abm': { frets: [4, 6, 6, 4, 4, 4], baseFret: 4, barreFret: 4, fingers: [1, 3, 4, 1, 1, 1] },
  'Ab6': { frets: [4, -1, 3, 5, 4, 4], baseFret: 3, fingers: [2, 0, 1, 4, 3, 3] },
  'Ab7': { frets: [4, 6, 4, 5, 4, 4], baseFret: 4, barreFret: 4, fingers: [1, 3, 1, 2, 1, 1] },
  'Ab9': { frets: [-1, -1, 1, 3, 1, 2], baseFret: 1, fingers: [0, 0, 1, 4, 2, 3] },
  'Abm6': { frets: [4, -1, 3, 4, 4, 4], baseFret: 3, fingers: [2, 0, 1, 3, 3, 3] },
  'Abm7': { frets: [4, 6, 4, 4, 4, 4], baseFret: 4, barreFret: 4, fingers: [1, 3, 1, 1, 1, 1] },
  'Abmaj7': { frets: [4, -1, 5, 5, 4, -1], baseFret: 4, fingers: [1, 0, 3, 4, 2, 0] },
  'Abdim': { frets: [-1, -1, 0, 1, 0, 1], fingers: [0, 0, 0, 1, 0, 2] },
  'Ab+': { frets: [-1, -1, 2, 1, 1, 0], fingers: [0, 0, 3, 1, 2, 0] },
  'Absus': { frets: [4, 6, 6, 6, 4, 4], baseFret: 4, barreFret: 4, fingers: [1, 2, 3, 4, 1, 1] },

  // G Family
  'G': { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
  'Gm': { frets: [3, 5, 5, 3, 3, 3], baseFret: 3, barreFret: 3, fingers: [1, 3, 4, 1, 1, 1] },
  'G6': { frets: [3, 2, 0, 0, 0, 0], fingers: [2, 1, 0, 0, 0, 0] },
  'G7': { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  'G9': { frets: [3, 0, 0, 2, 0, 1], fingers: [3, 0, 0, 2, 0, 1] },
  'Gm6': { frets: [3, -1, 0, 3, 3, 0], fingers: [2, 0, 0, 3, 4, 0] },
  'Gm7': { frets: [3, 5, 3, 3, 3, 3], baseFret: 3, barreFret: 3, fingers: [1, 3, 1, 1, 1, 1] },
  'Gmaj7': { frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, 0, 0, 0, 1] },
  'Gdim': { frets: [-1, -1, 2, 3, 2, 3], baseFret: 2, fingers: [0, 0, 1, 3, 2, 4] },
  'G+': { frets: [3, 2, 1, 0, 0, 3], fingers: [3, 2, 1, 0, 0, 4] },
  'Gsus': { frets: [3, 3, 0, 0, 1, 3], fingers: [2, 3, 0, 0, 1, 4] },

  // Gb (F#) Family
  'Gb': { frets: [2, 4, 4, 3, 2, 2], baseFret: 2, barreFret: 2, fingers: [1, 3, 4, 2, 1, 1] },
  'Gbm': { frets: [2, 4, 4, 2, 2, 2], baseFret: 2, barreFret: 2, fingers: [1, 3, 4, 1, 1, 1] },
  'Gb6': { frets: [2, -1, 1, 3, 2, 2], baseFret: 1, fingers: [2, 0, 1, 4, 3, 3] },
  'Gb7': { frets: [2, 4, 2, 3, 2, 2], baseFret: 2, barreFret: 2, fingers: [1, 3, 1, 2, 1, 1] },
  'Gb9': { frets: [2, 4, 2, 3, 2, 4], baseFret: 2, barreFret: 2, fingers: [1, 3, 1, 2, 1, 4] },
  'Gbm6': { frets: [2, -1, 1, 2, 2, 2], baseFret: 1, fingers: [2, 0, 1, 3, 3, 3] },
  'Gbm7': { frets: [2, 4, 2, 2, 2, 2], baseFret: 2, barreFret: 2, fingers: [1, 3, 1, 1, 1, 1] },
  'Gbmaj7': { frets: [2, -1, 3, 3, 2, -1], baseFret: 2, fingers: [1, 0, 3, 4, 2, 0] },
  'Gbdim': { frets: [-1, -1, 1, 2, 1, 2], baseFret: 1, fingers: [0, 0, 1, 3, 2, 4] },
  'Gb+': { frets: [2, -1, 0, 3, 3, 2], fingers: [1, 0, 0, 3, 4, 2] },
  'Gbsus': { frets: [2, 4, 4, 4, 2, 2], baseFret: 2, barreFret: 2, fingers: [1, 2, 3, 4, 1, 1] },

  // F Family
  'F': { frets: [1, 3, 3, 2, 1, 1], baseFret: 1, barreFret: 1, fingers: [1, 3, 4, 2, 1, 1] },
  'Fm': { frets: [1, 3, 3, 1, 1, 1], baseFret: 1, barreFret: 1, fingers: [1, 3, 4, 1, 1, 1] },
  'F6': { frets: [1, -1, 0, 2, 1, 1], fingers: [1, 0, 0, 3, 2, 2] },
  'F7': { frets: [1, 3, 1, 2, 1, 1], baseFret: 1, barreFret: 1, fingers: [1, 3, 1, 2, 1, 1] },
  'F9': { frets: [1, 0, 1, 0, 1, 1], fingers: [1, 0, 2, 0, 3, 4] },
  'Fm6': { frets: [1, -1, 0, 1, 1, 1], fingers: [1, 0, 0, 2, 3, 4] },
  'Fm7': { frets: [1, 3, 1, 1, 1, 1], baseFret: 1, barreFret: 1, fingers: [1, 3, 1, 1, 1, 1] },
  'Fmaj7': { frets: [-1, 3, 3, 2, 1, 0], fingers: [0, 3, 4, 2, 1, 0] },
  'Fdim': { frets: [-1, -1, 0, 1, 0, 1], fingers: [0, 0, 0, 1, 0, 2] },
  'F+': { frets: [-1, -1, 3, 2, 2, 1], fingers: [0, 0, 4, 2, 3, 1] },
  'Fsus': { frets: [1, 3, 3, 3, 1, 1], baseFret: 1, barreFret: 1, fingers: [1, 2, 3, 4, 1, 1] },

  // E Family
  'E': { frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  'Em': { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  'E6': { frets: [0, 2, 2, 1, 2, 0], fingers: [0, 2, 3, 1, 4, 0] },
  'E7': { frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  'E9': { frets: [0, 2, 0, 1, 0, 2], fingers: [0, 2, 0, 1, 0, 3] },
  'Em6': { frets: [0, 2, 2, 0, 2, 0], fingers: [0, 2, 3, 0, 4, 0] },
  'Em7': { frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0] },
  'Emaj7': { frets: [0, 2, 1, 1, 0, 0], fingers: [0, 3, 1, 2, 0, 0] },
  'Edim': { frets: [0, 1, 2, 0, -1, -1], fingers: [0, 1, 2, 0, 0, 0] },
  'E+': { frets: [0, 2, 2, 1, 1, 0], fingers: [0, 3, 4, 1, 2, 0] },
  'Esus': { frets: [0, 2, 2, 2, 0, 0], fingers: [0, 2, 3, 4, 0, 0] },

  // Eb Family
  'Eb': { frets: [-1, 6, 5, 3, 4, 3], baseFret: 3, fingers: [0, 4, 3, 1, 2, 1] },
  'Ebm': { frets: [-1, -1, 1, 3, 4, 2], baseFret: 1, fingers: [0, 0, 1, 3, 4, 2] },
  'Eb6': { frets: [-1, -1, 1, 3, 1, 3], baseFret: 1, fingers: [0, 0, 1, 3, 2, 4] },
  'Eb7': { frets: [-1, -1, 1, 3, 2, 3], baseFret: 1, fingers: [0, 0, 1, 3, 2, 4] },
  'Eb9': { frets: [-1, -1, 1, 0, 2, 1], fingers: [0, 0, 1, 0, 3, 2] },
  'Ebm6': { frets: [-1, -1, 1, 3, 1, 2], baseFret: 1, fingers: [0, 0, 1, 3, 1, 2] },
  'Ebm7': { frets: [-1, -1, 1, 3, 2, 2], baseFret: 1, fingers: [0, 0, 1, 4, 2, 3] },
  'Ebmaj7': { frets: [-1, 6, 5, 3, 3, 3], baseFret: 3, barreFret: 3, fingers: [0, 4, 3, 1, 1, 1] },
  'Ebdim': { frets: [-1, -1, 1, 2, 1, 2], baseFret: 1, fingers: [0, 0, 1, 3, 2, 4] },
  'Eb+': { frets: [-1, -1, 1, 0, 0, 3], fingers: [0, 0, 1, 0, 0, 3] },
  'Ebsus': { frets: [-1, -1, 1, 3, 4, 4], baseFret: 1, fingers: [0, 0, 1, 2, 3, 4] },

  // D Family
  'D': { frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
  'Dm': { frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },
  'D6': { frets: [-1, -1, 0, 2, 0, 2], fingers: [0, 0, 0, 1, 0, 2] },
  'D7': { frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
  'D9': { frets: [-1, -1, 0, 2, 1, 0], fingers: [0, 0, 0, 2, 1, 0] },
  'Dm6': { frets: [-1, -1, 0, 2, 0, 1], fingers: [0, 0, 0, 2, 0, 1] },
  'Dm7': { frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1] },
  'Dmaj7': { frets: [-1, -1, 0, 2, 2, 2], fingers: [0, 0, 0, 1, 2, 3] },
  'Ddim': { frets: [-1, -1, 0, 1, 0, 1], fingers: [0, 0, 0, 1, 0, 2] },
  'D+': { frets: [-1, -1, 0, 3, 3, 2], fingers: [0, 0, 0, 2, 3, 1] },
  'Dsus': { frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4] },

  // Db (C#) Family
  'Db': { frets: [-1, 4, 6, 6, 6, 4], baseFret: 4, barreFret: 4, fingers: [0, 1, 2, 3, 4, 1] },
  'Dbm': { frets: [-1, 4, 6, 6, 5, 4], baseFret: 4, barreFret: 4, fingers: [0, 1, 3, 4, 2, 1] },
  'Db6': { frets: [-1, 4, 6, 6, 6, 6], baseFret: 4, fingers: [0, 1, 2, 3, 4, 4] },
  'Db7': { frets: [-1, 4, 6, 4, 6, 4], baseFret: 4, barreFret: 4, fingers: [0, 1, 3, 1, 4, 1] },
  'Db9': { frets: [-1, 4, 3, 4, 4, 4], baseFret: 3, fingers: [0, 2, 1, 3, 3, 3] },
  'Dbm6': { frets: [-1, 4, 2, 3, 2, 4], baseFret: 2, fingers: [0, 3, 1, 2, 1, 4] },
  'Dbm7': { frets: [-1, 4, 6, 4, 5, 4], baseFret: 4, barreFret: 4, fingers: [0, 1, 3, 1, 2, 1] },
  'Dbmaj7': { frets: [-1, 4, 6, 5, 6, 4], baseFret: 4, barreFret: 4, fingers: [0, 1, 3, 2, 4, 1] },
  'Dbdim': { frets: [-1, -1, 2, 3, 2, 3], baseFret: 2, fingers: [0, 0, 1, 3, 2, 4] },
  'Db+': { frets: [-1, -1, 3, 2, 2, 1], baseFret: 1, fingers: [0, 0, 4, 2, 3, 1] },
  'Dbsus': { frets: [-1, 4, 6, 6, 7, 4], baseFret: 4, barreFret: 4, fingers: [0, 1, 2, 3, 4, 1] },
};

// Aliases lookup helper (e.g. C# -> Db, F# -> Gb, G# -> Ab)
export function getChordFingering(chordName: string): ChordFingering {
  let normalized = chordName.trim();
  normalized = normalized.replace(/^C#/, 'Db');
  normalized = normalized.replace(/^F#/, 'Gb');
  normalized = normalized.replace(/^G#/, 'Ab');
  normalized = normalized.replace(/^A#/, 'Bb');
  normalized = normalized.replace(/^D#/, 'Eb');
  normalized = normalized.replace(/aug$/, '+');

  if (CHORD_FINGERINGS[normalized]) {
    return CHORD_FINGERINGS[normalized];
  }

  // Fallback default C fingering
  return { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] };
}
