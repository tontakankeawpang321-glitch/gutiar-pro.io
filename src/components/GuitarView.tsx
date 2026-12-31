import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { globalGuitarEngine } from '../audio/GuitarAudioEngine';
import { GuitarChord, NoteEvent, SongProject } from '../types/guitar';
import { getChordFingering } from '../data/chordFretDatabase';
import { Octave, getStringPitch, formatAudioUrl } from '../audio/guitarSoundBank';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  EyeOff,
  Gauge,
  Music,
  Hand,
  Maximize2,
  RotateCcw,
} from 'lucide-react';

interface GuitarViewProps {
  activeChord: GuitarChord;
  onSelectChord: (chord: GuitarChord) => void;
  chordsList: GuitarChord[];
  isRecording: boolean;
  onToggleRecording: () => void;
  recordedEvents: NoteEvent[];
  onAddRecordedEvent: (event: NoteEvent) => void;
  recordingStartTime: number | null;
  capo: number;
  onOpenComposer: () => void;
  onOpenDemoSongs?: () => void;
  onOpenZoom132?: () => void;
  autoPlaySong?: SongProject | null;
  onStopAutoPlay?: () => void;
  isPortraitMode: boolean;
  onToggleOrientation: () => void;
}

// 12 Chromatic Notes (used for keyboard shortcuts, playback & Thai solfege labels)
export const VIRTUAL_KEYBOARD_NOTES = [
  { note: 'C', label: 'C', enharmonic: '', isSharp: false, solfege: 'Do', thaiSolfege: 'โด', key: 'a' },
  { note: 'Db', label: 'C#', enharmonic: 'Db', isSharp: true, solfege: 'Do#', thaiSolfege: 'โด#', key: 'w' },
  { note: 'D', label: 'D', enharmonic: '', isSharp: false, solfege: 'Re', thaiSolfege: 'เร', key: 's' },
  { note: 'Eb', label: 'D#', enharmonic: 'Eb', isSharp: true, solfege: 'Re#', thaiSolfege: 'เร#', key: 'e' },
  { note: 'E', label: 'E', enharmonic: '', isSharp: false, solfege: 'Mi', thaiSolfege: 'มี', key: 'd' },
  { note: 'F', label: 'F', enharmonic: '', isSharp: false, solfege: 'Fa', thaiSolfege: 'ฟา', key: 'f' },
  { note: 'Gb', label: 'F#', enharmonic: 'Gb', isSharp: true, solfege: 'Fa#', thaiSolfege: 'ฟา#', key: 't' },
  { note: 'G', label: 'G', enharmonic: '', isSharp: false, solfege: 'Sol', thaiSolfege: 'ซอล', key: 'g' },
  { note: 'Ab', label: 'G#', enharmonic: 'Ab', isSharp: true, solfege: 'Sol#', thaiSolfege: 'ซอล#', key: 'y' },
  { note: 'A', label: 'A', enharmonic: '', isSharp: false, solfege: 'La', thaiSolfege: 'ลา', key: 'h' },
  { note: 'Bb', label: 'Bb', enharmonic: 'A#', isSharp: true, solfege: 'Sib', thaiSolfege: 'ทีb', key: 'u' },
  { note: 'B', label: 'B', enharmonic: '', isSharp: false, solfege: 'Si', thaiSolfege: 'ที', key: 'j' },
];

// Complete 132-Chord Matrix in 6 Rows x 22 Columns
export const VIRTUAL_GUITAR_CHORD_MATRIX = [
  {
    rowKey: 'Row1_C_B',
    leftRoot: 'C',
    leftChords: ['C', 'Cm', 'C6', 'C7', 'C9', 'Cm6', 'Cm7', 'Cmaj7', 'Cdim', 'C+', 'Csus'],
    rightRoot: 'B',
    rightChords: ['B', 'Bm', 'B6', 'B7', 'B9', 'Bm6', 'Bm7', 'Bmaj7', 'Bdim', 'B+', 'Bsus'],
  },
  {
    rowKey: 'Row2_D_Db',
    leftRoot: 'D',
    leftChords: ['D', 'Dm', 'D6', 'D7', 'D9', 'Dm6', 'Dm7', 'Dmaj7', 'Ddim', 'D+', 'Dsus'],
    rightRoot: 'Db',
    rightChords: ['Db', 'C#m', 'Db6', 'Db7', 'Db9', 'C#m6', 'C#m7', 'Dbmaj7', 'C#dim', 'Db+', 'Dbsus'],
  },
  {
    rowKey: 'Row3_E_Eb',
    leftRoot: 'E',
    leftChords: ['E', 'Em', 'E6', 'E7', 'E9', 'Em6', 'Em7', 'Emaj7', 'Edim', 'E+', 'Esus'],
    rightRoot: 'Eb',
    rightChords: ['Eb', 'Ebm', 'Eb6', 'Eb7', 'Eb9', 'Ebm6', 'Ebm7', 'Ebmaj7', 'Ebdim', 'Eb+', 'Ebsus'],
  },
  {
    rowKey: 'Row4_F_Gb',
    leftRoot: 'F',
    leftChords: ['F', 'Fm', 'F6', 'F7', 'F9', 'Fm6', 'Fm7', 'Fmaj7', 'Fdim', 'F+', 'Fsus'],
    rightRoot: 'F#',
    rightChords: ['F#', 'F#m', 'Gb6', 'F#7', 'F#9', 'F#m6', 'F#m7', 'Gbmaj7', 'F#dim', 'Gb+', 'Gbsus'],
  },
  {
    rowKey: 'Row5_G_Ab',
    leftRoot: 'G',
    leftChords: ['G', 'Gm', 'G6', 'G7', 'G9', 'Gm6', 'Gm7', 'Gmaj7', 'Gdim', 'G+', 'Gsus'],
    rightRoot: 'Ab',
    rightChords: ['Ab', 'G#m', 'Ab6', 'Ab7', 'Ab9', 'G#m6', 'G#m7', 'Abmaj7', 'G#dim', 'Ab+', 'Absus'],
  },
  {
    rowKey: 'Row6_A_Bb',
    leftRoot: 'A',
    leftChords: ['A', 'Am', 'A6', 'A7', 'A9', 'Am6', 'Am7', 'Amaj7', 'Adim', 'A+', 'Asus'],
    rightRoot: 'Bb',
    rightChords: ['Bb', 'Bbm', 'Bb6', 'Bb7', 'Bb9', 'Bbm6', 'Bbm7', 'Bbmaj7', 'Bbdim', 'Bb+', 'Bbsus'],
  },
];

const CHORD_ROOT_LIST = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
const CHORD_VARIATION_LABELS = ['Maj', 'm', '6', '7', '9', 'm6', 'm7', 'maj7', 'dim', '+', 'sus'] as const;
const SPEED_OPTIONS = [75, 100, 125, 150] as const;

const OCTAVE_CONFIG: Record<Octave, { num: string; title: string; range: string }> = {
  Low: { num: '2', title: 'ต่ำ (L)', range: 'C2-B2' },
  Medium: { num: '3', title: 'กลาง (M)', range: 'C3-B3' },
  High: { num: '4', title: 'สูง (H)', range: 'C4-B4' },
};

// Measured pixel coordinates for public/assets/guitar_horizontal.png (781x295)
// String order: 0 = Low E (bottom), 1 = A, 2 = D, 3 = G, 4 = B, 5 = High E (top)
const STRING_Y_PERCENTS = [55.2, 53.0, 50.8, 48.7, 46.5, 44.3];
const SOUNDHOLE_STRING_Y = [57.1, 54.2, 50.9, 48.8, 45.4, 42.5];

const FRET_X_PERCENTS: Record<number, number> = {
  1: 18.0,
  2: 20.9,
  3: 23.3,
  4: 25.6,
  5: 27.8,
  6: 29.8,
  7: 31.7,
  8: 33.6,
  9: 35.5,
  10: 37.5,
  11: 39.4,
  12: 41.4,
};

type ControlTab = 'notes' | 'chords' | 'all';

function getChordsByRoot(root: string): string[] {
  for (const row of VIRTUAL_GUITAR_CHORD_MATRIX) {
    if (row.leftRoot === root) return row.leftChords;
    if (row.rightRoot === root) return row.rightChords;
  }
  return VIRTUAL_GUITAR_CHORD_MATRIX[0].leftChords;
}

const NOTE_TO_SEMITONE: Record<string, number> = {
  C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11,
};

// Standard tuning open string MIDI pitches: E2, A2, D3, G3, B3, E4
const OPEN_STRING_MIDI = [40, 45, 50, 55, 59, 64];

// Map any (octave, note) from the pad onto the cleanest real guitar (stringIndex, fret 0..12)
function findNeckPositionForNote(octave: Octave, noteName: string): { stringIndex: number; fret: number } {
  const semitone = NOTE_TO_SEMITONE[noteName] ?? 0;
  const octBase = octave === 'Low' ? 36 : octave === 'Medium' ? 48 : 60;
  let midi = octBase + semitone;

  // Keep pitches within guitar neck range E2 (40) .. E5 (76)
  while (midi < 40) midi += 12;
  while (midi > 76) midi -= 12;

  let best = { stringIndex: 0, fret: 0 };
  let bestScore = Infinity;

  for (let s = 0; s < OPEN_STRING_MIDI.length; s++) {
    const fret = midi - OPEN_STRING_MIDI[s];
    if (fret >= 0 && fret <= 12) {
      // Prefer open strings and lower frets (natural guitar fingering)
      const score = fret === 0 ? -1 : fret;
      if (score < bestScore) {
        bestScore = score;
        best = { stringIndex: s, fret };
      }
    }
  }
  return best;
}

// Compute slightly tapered string Y% along fretboard X (matches real photo perspective)
function getFretStringY(strIdx: number, fret: number): number {
  const halfSpan = 5.1 + (Math.max(0, Math.min(12, fret)) / 12) * 0.9;
  return 49.8 + ((2.5 - strIdx) / 2.5) * halfSpan;
}

export const GuitarView: React.FC<GuitarViewProps> = ({
  activeChord,
  onSelectChord,
  isRecording,
  onAddRecordedEvent,
  recordingStartTime,
  onOpenDemoSongs,
  onOpenZoom132,
  autoPlaySong,
  onStopAutoPlay,
}) => {
  const [vibratingStrings, setVibratingStrings] = useState<boolean[]>([false, false, false, false, false, false]);
  const [masterVolume, setMasterVolume] = useState<number>(85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [speedPercent, setSpeedPercent] = useState<number>(100);
  const [showNoteNames, setShowNoteNames] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ControlTab>('notes');
  const [selectedOctave, setSelectedOctave] = useState<Octave>('Medium');
  const [selectedRoot, setSelectedRoot] = useState<string>('C');
  const [activeNotePressed, setActiveNotePressed] = useState<string | null>(null);
  const [badgeLabel, setBadgeLabel] = useState<string>('C3');
  const [neckMode, setNeckMode] = useState<'chord' | 'note'>('chord');
  const [activeNeckNote, setActiveNeckNote] = useState<{
    stringIndex: number;
    fret: number;
    label: string;
  } | null>(null);

  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [isUpDownLoop, setIsUpDownLoop] = useState<boolean>(false);
  const [activeRhythm, setActiveRhythm] = useState<number | null>(null);

  // Up to 4 quick chord buttons
  const [selectedChords, setSelectedChords] = useState<GuitarChord[]>([
    { id: 'c', name: 'C', frets: [-1, 3, 2, 0, 1, 0], color: '#f59e0b' },
    { id: 'g', name: 'G', frets: [3, 2, 0, 0, 0, 3], color: '#10b981' },
    { id: 'am', name: 'Am', frets: [-1, 0, 2, 2, 1, 0], color: '#3b82f6' },
    { id: 'f', name: 'F', frets: [1, 3, 3, 2, 1, 1], color: '#ec4899' },
  ]);
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);

  const loopTimerRef = useRef<number | null>(null);
  const loopStepRef = useRef<number>(0);
  const activeChordRef = useRef<GuitarChord>(activeChord);
  const strumAreaRef = useRef<HTMLDivElement>(null);
  const activePointersRef = useRef<Map<number, { lastStringIdx: number | null }>>(new Map());
  const prevAutoPlaySongIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeChordRef.current = activeChord;
  }, [activeChord]);

  // Keep badge synced when user switches chord
  useEffect(() => {
    if (activeTab === 'chords') {
      setBadgeLabel(activeChord.name);
    }
  }, [activeChord.name, activeTab]);

  // Unlock AudioContext on first gesture
  useEffect(() => {
    const unlockAudio = () => {
      globalGuitarEngine.init();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  const clearPlaybackTimer = useCallback(() => {
    if (loopTimerRef.current !== null) {
      clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  const triggerStringAnimation = useCallback((stringIdx: number) => {
    setVibratingStrings((prev) => {
      const next = [...prev];
      next[stringIdx] = true;
      return next;
    });
    window.setTimeout(() => {
      setVibratingStrings((prev) => {
        const next = [...prev];
        next[stringIdx] = false;
        return next;
      });
    }, 420);
  }, []);

  const playChordVisualAndAudio = useCallback(
    (chordName: string, isDown: boolean = true) => {
      setNeckMode('chord');
      globalGuitarEngine.playChordSound(chordName, 0.95);
      const fingering = getChordFingering(chordName);
      const indices = isDown ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
      indices.forEach((strIdx, step) => {
        if (fingering.frets[strIdx] !== -1) {
          window.setTimeout(() => triggerStringAnimation(strIdx), step * 24);
        }
      });
    },
    [triggerStringAnimation]
  );

  const handlePluckString = useCallback(
    (stringIndex: number, specificFret?: number, e?: React.MouseEvent | React.TouchEvent | PointerEvent) => {
      if (e && 'stopPropagation' in e) e.stopPropagation();
      const fingering = getChordFingering(activeChordRef.current.name);
      const fret = specificFret !== undefined ? specificFret : fingering.frets[stringIndex];
      if (fret === -1) return;

      globalGuitarEngine.playString(stringIndex, fret, 0.95);
      triggerStringAnimation(stringIndex);
      const pitch = getStringPitch(stringIndex, fret);
      setBadgeLabel(pitch.note);
      setNeckMode('note');
      setActiveNeckNote({ stringIndex, fret, label: pitch.note });

      if (isRecording && recordingStartTime) {
        onAddRecordedEvent({
          id: `evt_${Date.now()}_${stringIndex}`,
          type: 'string',
          stringIndex,
          fret,
          time: (Date.now() - recordingStartTime) / 1000,
          duration: 0.8,
          velocity: 0.9,
          chordName: activeChordRef.current.name,
        });
      }
    },
    [isRecording, recordingStartTime, onAddRecordedEvent, triggerStringAnimation]
  );

  const handleStrumChord = useCallback(
    (isDown: boolean = true) => {
      const chordName = activeChordRef.current.name;
      setNeckMode('chord');
      playChordVisualAndAudio(chordName, isDown);
      setBadgeLabel(chordName);

      if (isRecording && recordingStartTime) {
        onAddRecordedEvent({
          id: `evt_strum_${Date.now()}`,
          type: 'chord',
          time: (Date.now() - recordingStartTime) / 1000,
          duration: 1.2,
          velocity: 0.95,
          chordName,
        });
      }
    },
    [playChordVisualAndAudio, isRecording, recordingStartTime, onAddRecordedEvent]
  );

  const handleStopAllSound = useCallback(() => {
    clearPlaybackTimer();
    globalGuitarEngine.stopAllVoices();
    setIsAutoPlaying(false);
    setIsUpDownLoop(false);
    setActiveRhythm(null);
    if (autoPlaySong && onStopAutoPlay) {
      onStopAutoPlay();
    }
  }, [clearPlaybackTimer, autoPlaySong, onStopAutoPlay]);

  // Start song auto-play automatically when a new demo song is chosen
  useEffect(() => {
    if (autoPlaySong && autoPlaySong.id !== prevAutoPlaySongIdRef.current) {
      prevAutoPlaySongIdRef.current = autoPlaySong.id;
      setIsUpDownLoop(false);
      setActiveRhythm(null);
      setIsAutoPlaying(true);
    } else if (!autoPlaySong) {
      prevAutoPlaySongIdRef.current = null;
    }
  }, [autoPlaySong]);

  // Central interval driver for Play (demo song / chord groove), Strum ขึ้น-ลง, and Rhythm 1–7
  useEffect(() => {
    clearPlaybackTimer();
    const speedFactor = speedPercent / 100;

    if (isAutoPlaying && autoPlaySong && autoPlaySong.chords.length > 0) {
      const songChords = autoPlaySong.chords;
      const msPerBeat = Math.max(220, Math.round((60000 / Math.max(50, autoPlaySong.bpm || 96)) / speedFactor));
      loopStepRef.current = 0;

      const tick = () => {
        const idx = Math.floor(loopStepRef.current / 2) % songChords.length;
        const isDown = loopStepRef.current % 2 === 0;
        const chordObj = songChords[idx];
        onSelectChord(chordObj);
        setBadgeLabel(chordObj.name);
        playChordVisualAndAudio(chordObj.name, isDown);
        loopStepRef.current += 1;
      };

      tick();
      loopTimerRef.current = window.setInterval(tick, msPerBeat);
      return () => clearPlaybackTimer();
    }

    if (isUpDownLoop || isAutoPlaying) {
      const intervalMs = Math.max(200, Math.round(420 / speedFactor));
      loopStepRef.current = 0;

      const tick = () => {
        const isDown = loopStepRef.current % 2 === 0;
        playChordVisualAndAudio(activeChordRef.current.name, isDown);
        setBadgeLabel(activeChordRef.current.name);
        loopStepRef.current += 1;
      };

      tick();
      loopTimerRef.current = window.setInterval(tick, intervalMs);
      return () => clearPlaybackTimer();
    }

    if (activeRhythm !== null) {
      const baseMs = Math.max(180, Math.round((500 - activeRhythm * 35) / speedFactor));
      loopStepRef.current = 0;

      const tick = () => {
        const isDown = loopStepRef.current % 2 === 0;
        playChordVisualAndAudio(activeChordRef.current.name, isDown);
        setBadgeLabel(activeChordRef.current.name);
        loopStepRef.current += 1;
      };

      tick();
      loopTimerRef.current = window.setInterval(tick, baseMs);
      return () => clearPlaybackTimer();
    }

    return undefined;
  }, [
    isAutoPlaying,
    isUpDownLoop,
    activeRhythm,
    autoPlaySong,
    speedPercent,
    clearPlaybackTimer,
    onSelectChord,
    playChordVisualAndAudio,
  ]);

  const handleTogglePlay = () => {
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
    } else {
      setIsUpDownLoop(false);
      setActiveRhythm(null);
      setIsAutoPlaying(true);
    }
  };

  const handleToggleUpDownStrum = () => {
    if (isUpDownLoop) {
      setIsUpDownLoop(false);
    } else {
      setIsAutoPlaying(false);
      setActiveRhythm(null);
      setIsUpDownLoop(true);
    }
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(speedPercent as (typeof SPEED_OPTIONS)[number]);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setSpeedPercent(next);
  };

  const handleVolumeChange = (val: number) => {
    setMasterVolume(val);
    setIsMuted(val === 0);
    globalGuitarEngine.updateSettings({ masterVolume: val / 100 });
  };

  const handleToggleMute = () => {
    if (isMuted) {
      const restored = masterVolume > 0 ? masterVolume : 80;
      setIsMuted(false);
      setMasterVolume(restored);
      globalGuitarEngine.updateSettings({ masterVolume: restored / 100 });
    } else {
      setIsMuted(true);
      globalGuitarEngine.updateSettings({ masterVolume: 0 });
    }
  };

  const handlePlayNote = useCallback(
    (noteName: string, targetOctave?: Octave) => {
      const oct = targetOctave || selectedOctave;
      const meta = VIRTUAL_KEYBOARD_NOTES.find((n) => n.note === noteName);
      const octNum = OCTAVE_CONFIG[oct].num;
      const label = `${meta ? meta.label : noteName}${octNum}`;
      const neckPos = findNeckPositionForNote(oct, noteName);

      setActiveNotePressed(noteName);
      setBadgeLabel(label);
      setNeckMode('note');
      setActiveNeckNote({ ...neckPos, label });
      triggerStringAnimation(neckPos.stringIndex);

      globalGuitarEngine.playNote(oct, noteName, 0.95);
      window.setTimeout(() => setActiveNotePressed(null), 220);
    },
    [selectedOctave, triggerStringAnimation]
  );

  const handleSelectChordFromMatrix = (chordName: string) => {
    const fingering = getChordFingering(chordName);
    const newChordObj: GuitarChord = {
      id: chordName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      name: chordName,
      frets: fingering.frets,
      color: '#f59e0b',
    };
    onSelectChord(newChordObj);
    setNeckMode('chord');
    setBadgeLabel(chordName);
    playChordVisualAndAudio(chordName, true);

    setSelectedChords((prev) => {
      const existingIdx = prev.findIndex((c) => c.name.toLowerCase() === chordName.toLowerCase());
      if (existingIdx !== -1) {
        setActiveSlotIdx(existingIdx);
        return prev;
      }
      if (prev.length < 4) {
        const next = [...prev, newChordObj];
        setActiveSlotIdx(next.length - 1);
        return next;
      }
      const next = [...prev];
      next[activeSlotIdx] = newChordObj;
      return next;
    });
  };

  const handleSelect4ChordSlot = (slotIdx: number) => {
    const chord = selectedChords[slotIdx];
    if (!chord) return;
    setActiveSlotIdx(slotIdx);
    onSelectChord(chord);
    setNeckMode('chord');
    setBadgeLabel(chord.name);
    playChordVisualAndAudio(chord.name, true);
  };

  const handleClearSelectedChords = () => {
    setSelectedChords([activeChord]);
    setActiveSlotIdx(0);
  };

  const handleRimSlap = useCallback(() => {
    globalGuitarEngine.playNote('Low', 'E', 0.85);
  }, []);

  const handleSelectRhythm = (num: number | null) => {
    if (num === null || activeRhythm === num) {
      setActiveRhythm(null);
      return;
    }
    setIsAutoPlaying(false);
    setIsUpDownLoop(false);
    setActiveRhythm(num);
  };

  // Keyboard shortcuts: a w s e d f t g y h u j, 4/5/6, 1, Arrows, Space
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      const key = e.key.toLowerCase();

      if (key === '1') {
        handleStopAllSound();
        return;
      }
      if (key === '4') {
        setSelectedOctave('Low');
        return;
      }
      if (key === '5') {
        setSelectedOctave('Medium');
        return;
      }
      if (key === '6') {
        setSelectedOctave('High');
        return;
      }
      const matched = VIRTUAL_KEYBOARD_NOTES.find((n) => n.key === key);
      if (matched) {
        handlePlayNote(matched.note);
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'Space') {
        e.preventDefault();
        handleStrumChord(true);
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        handleStrumChord(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleStopAllSound, handleStrumChord, handlePlayNote]);

  // Vertical multi-touch drag-strum across soundhole strings
  const handleStrumMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!strumAreaRef.current) return;
    const rect = strumAreaRef.current.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height;
    // Top = string 5 (High E), bottom = string 0 (Low E)
    const strIdx = Math.min(5, Math.max(0, 5 - Math.floor(relY * 6)));
    const state = activePointersRef.current.get(e.pointerId);
    if (!state || state.lastStringIdx !== strIdx) {
      activePointersRef.current.set(e.pointerId, { lastStringIdx: strIdx });
      handlePluckString(strIdx);
    }
  };

  const handlePointerDownStrum = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.set(e.pointerId, { lastStringIdx: null });
    handleStrumMove(e);
  };

  const handlePointerUpStrum = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
  };

  const currentFingering = useMemo(() => getChordFingering(activeChord.name), [activeChord.name]);
  const rootChords = useMemo(() => getChordsByRoot(selectedRoot), [selectedRoot]);
  const guitarImgUrl = formatAudioUrl('/assets/guitar_horizontal.png') || './assets/guitar_horizontal.png';
  const stringTuningNames = ['E', 'A', 'D', 'G', 'B', 'E'];
  const octNum = OCTAVE_CONFIG[selectedOctave].num;

  const all36Notes = useMemo(() => {
    const octaves: Octave[] = ['Low', 'Medium', 'High'];
    return octaves.flatMap((oct) =>
      VIRTUAL_KEYBOARD_NOTES.map((item) => ({
        ...item,
        octave: oct,
        octNum: OCTAVE_CONFIG[oct].num,
        uid: `${oct}_${item.note}`,
      }))
    );
  }, []);

  return (
    <div className="w-full min-h-full flex flex-col bg-[#0a1a3b] text-white select-none overflow-x-hidden sm:rounded-3xl sm:border sm:border-[#1c366b] sm:shadow-2xl">
      {/* ====================================================================
          1. TOP PLAYER HEADER (2 compact rows inside deep midnight navy)
          ==================================================================== */}
      <header className="shrink-0 bg-[#0a1d42] sm:rounded-t-3xl px-3 pt-2 pb-2 flex flex-col gap-1.5">
        {/* Row 1: Song Icon | Title & Subtitle | Play & Stop */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onOpenDemoSongs}
            className="w-10 h-10 shrink-0 rounded-xl bg-[#163166] hover:bg-[#1e3f80] border border-[#2c4d8f] text-sky-100 flex items-center justify-center active:scale-95 transition-all"
            title="เลือกเพลงสาธิต"
          >
            <Music className="w-5 h-5" />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-[17px] font-bold leading-tight text-white truncate">
              {autoPlaySong ? autoPlaySong.title : 'Real Acoustic Guitar'}
            </h1>
            <p className="text-[12px] leading-tight text-sky-200/80 truncate mt-0.5">
              {autoPlaySong
                ? `${autoPlaySong.artist} · ${autoPlaySong.bpm} BPM`
                : `คอร์ด ${activeChord.name} · กีตาร์โปร่ง 132 คอร์ด`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleTogglePlay}
              className="h-10 px-4 rounded-xl bg-white hover:bg-sky-50 text-[#081838] font-bold text-sm flex items-center gap-1.5 shadow-sm active:scale-95 transition-all whitespace-nowrap shrink-0"
              title={isAutoPlaying ? 'พัก' : 'เล่น'}
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current shrink-0" />
                  <span>พัก</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>เล่น</span>
                </>
              )}
            </button>

            <button
              onClick={handleStopAllSound}
              className="w-10 h-10 rounded-xl bg-[#163166] hover:bg-[#234385] border border-[#2c4d8f] text-white flex items-center justify-center active:scale-95 transition-all shrink-0"
              title="หยุดเสียงทั้งหมด"
            >
              <Square className="w-4 h-4 fill-white" />
            </button>
          </div>
        </div>

        {/* Row 2: Speed | Volume Slider | Note Names Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleCycleSpeed}
            className="h-9 px-3 rounded-xl bg-[#132957] hover:bg-[#1a3773] border border-[#284785] text-white text-xs font-bold flex items-center gap-1.5 tabular-nums whitespace-nowrap shrink-0 active:scale-95 transition-all"
            title="ปรับความเร็วจังหวะ"
          >
            <Gauge className="w-3.5 h-3.5 text-sky-200 shrink-0" />
            <span>{speedPercent}%</span>
          </button>

          <div className="flex-1 flex items-center gap-2 min-w-0">
            <button
              onClick={handleToggleMute}
              className="p-1 text-sky-100 hover:text-white shrink-0"
              title={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
            >
              {isMuted || masterVolume === 0 ? (
                <VolumeX className="w-4 h-4 text-sky-300/70" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={isMuted ? 0 : masterVolume}
              onChange={(e) => handleVolumeChange(parseInt(e.target.value, 10))}
              className="player-slider flex-1 min-w-0"
              aria-label="ความดังเสียง"
            />
          </div>

          <button
            onClick={() => setShowNoteNames((v) => !v)}
            className={`h-9 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 transition-all ${
              showNoteNames
                ? 'bg-[#21468f] border-sky-300/70 text-white'
                : 'bg-[#132957] hover:bg-[#1a3773] border-[#284785] text-sky-100'
            }`}
            title="แสดง/ซ่อนชื่อโซลเฟจ (โด เร มี...)"
          >
            {showNoteNames ? (
              <Eye className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>ชื่อโน้ต</span>
          </button>
        </div>
      </header>

      {/* ====================================================================
          2. MIDDLE ROYAL BLUE GUITAR STAGE
          ==================================================================== */}
      <section className="shrink-0 bg-gradient-to-b from-[#0063e8] via-[#0056d6] to-[#0044b3] px-3 pt-1.5 pb-2 flex flex-col gap-1.5">
        {/* Real Horizontal Classical Acoustic Guitar */}
        <div className="relative w-full max-w-[330px] sm:max-w-[355px] mx-auto select-none">
          <div className="relative w-full" style={{ aspectRatio: '781 / 295' }}>
            <img
              src={guitarImgUrl}
              alt="Real Classical Acoustic Guitar"
              className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_12px_18px_rgba(0,15,58,0.48)]"
              draggable={false}
            />

            {/* Vibrating string glow overlay (only visible when plucked/strummed) */}
            {STRING_Y_PERCENTS.map((strY, strIdx) => {
              const isVib = vibratingStrings[strIdx];
              if (!isVib) return null;
              return (
                <div
                  key={`vib_${strIdx}`}
                  style={{
                    top: `${SOUNDHOLE_STRING_Y[strIdx]}%`,
                    left: '16.4%',
                    right: '16.2%',
                    height: strIdx < 3 ? '2.5px' : '1.8px',
                    transform: 'translateY(-50%)',
                  }}
                  className="absolute z-10 pointer-events-none bg-emerald-300 shadow-[0_0_8px_#34d399]"
                />
              );
            })}

            {/* CHORD MODE: Compact non-overlapping nut & fret dots */}
            {neckMode === 'chord' && (
              <>
                {currentFingering.frets.map((fret, strIdx) => {
                  if (fret > 0) return null;
                  const isMuted = fret === -1;
                  return (
                    <button
                      key={`nut_${strIdx}`}
                      onClick={() => handlePluckString(strIdx, 0)}
                      style={{
                        left: '15.4%',
                        top: `${getFretStringY(strIdx, 0)}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`absolute z-20 w-[6px] h-[6px] sm:w-[7px] sm:h-[7px] rounded-full flex items-center justify-center transition-transform active:scale-90 ${
                        isMuted
                          ? 'bg-red-500 border border-white/80'
                          : 'bg-emerald-400 border border-white/90 shadow-[0_0_4px_rgba(16,232,152,0.9)]'
                      }`}
                      title={`สาย ${stringTuningNames[strIdx]}: ${isMuted ? 'Mute (X)' : 'Open (O)'}`}
                    />
                  );
                })}

                {currentFingering.frets.map((fret, strIdx) => {
                  if (fret <= 0 || !FRET_X_PERCENTS[fret]) return null;
                  const fingerNum = currentFingering.fingers ? currentFingering.fingers[strIdx] : 0;
                  const pitch = getStringPitch(strIdx, fret);

                  return (
                    <button
                      key={`dot_${strIdx}_${fret}`}
                      onClick={() => handlePluckString(strIdx, fret)}
                      style={{
                        left: `${FRET_X_PERCENTS[fret]}%`,
                        top: `${getFretStringY(strIdx, fret)}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute z-30 w-[8px] h-[8px] sm:w-[9px] sm:h-[9px] rounded-full bg-emerald-400 text-[#042412] border border-white shadow-[0_0_5px_rgba(16,232,152,0.9)] flex items-center justify-center active:scale-125 transition-transform"
                      title={`สาย ${stringTuningNames[strIdx]} เฟรต ${fret} นิ้ว ${fingerNum || '-'} (${pitch.note})`}
                    />
                  );
                })}
              </>
            )}

            {/* NOTE MODE: Single glowing dot positioned exactly on the played note */}
            {neckMode === 'note' && activeNeckNote && (
              <button
                onClick={() => handlePluckString(activeNeckNote.stringIndex, activeNeckNote.fret)}
                style={{
                  left: `${activeNeckNote.fret === 0 ? 15.6 : FRET_X_PERCENTS[activeNeckNote.fret] || 18.0}%`,
                  top: `${getFretStringY(activeNeckNote.stringIndex, activeNeckNote.fret)}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-30 w-[12px] h-[12px] rounded-full bg-amber-300 border-2 border-white shadow-[0_0_10px_rgba(253,224,71,0.95)] flex items-center justify-center transition-all duration-150"
                title={`โน้ต ${activeNeckNote.label} • สาย ${stringTuningNames[activeNeckNote.stringIndex]} ${activeNeckNote.fret === 0 ? 'สายเปล่า' : `เฟรต ${activeNeckNote.fret}`}`}
              />
            )}

            {/* Vertical Multi-Touch Drag Strum Zone over the Soundhole */}
            <div
              ref={strumAreaRef}
              onPointerDown={handlePointerDownStrum}
              onPointerMove={(e) => {
                if (activePointersRef.current.has(e.pointerId)) {
                  handleStrumMove(e);
                }
              }}
              onPointerUp={handlePointerUpStrum}
              onPointerCancel={handlePointerUpStrum}
              style={{
                left: '62%',
                width: '15%',
                top: '36%',
                height: '28%',
                touchAction: 'none',
              }}
              className="absolute z-40 rounded-full cursor-grab active:cursor-grabbing hover:bg-white/10 transition-colors"
              title="ลากนิ้วขึ้น-ลงตรงช่องเสียงเพื่อดีดสาย"
            />

            {/* Wood Knock target on lower body */}
            <div
              onClick={handleRimSlap}
              style={{ left: '78%', right: '5%', top: '26%', bottom: '20%' }}
              className="absolute z-20 cursor-pointer rounded-full"
              title="แตะตัวกีตาร์เพื่อเคาะเสียงไม้"
            />
          </div>
        </div>

        {/* Single Clean Strum Control Row */}
        <div className="flex items-center gap-1.5">
          <div
            className="h-10 min-w-[46px] px-2.5 rounded-xl bg-[#0d3385] border border-[#2c5cb8] text-[#fde047] font-black text-xs flex items-center justify-center shrink-0 tabular-nums"
            title="โน้ต/คอร์ดล่าสุด"
          >
            <span className="truncate max-w-[60px]">{badgeLabel}</span>
          </div>

          <button
            onClick={() => handleStrumChord(true)}
            className="h-10 px-3 rounded-xl bg-[#0d3385] hover:bg-[#1442a6] border border-[#2c5cb8] text-white font-bold text-xs flex items-center justify-center gap-1 whitespace-nowrap shrink-0 active:scale-95 transition-all"
          >
            <ArrowDown className="w-3.5 h-3.5 shrink-0" />
            <span>ดีดลง</span>
          </button>

          <button
            onClick={handleToggleUpDownStrum}
            className={`h-10 flex-1 min-w-0 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shadow active:scale-95 transition-all ${
              isUpDownLoop
                ? 'bg-emerald-300 text-[#052e16] ring-2 ring-white'
                : 'bg-white hover:bg-sky-50 text-[#081838]'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5 shrink-0" />
            <span>Strum ขึ้น-ลง</span>
          </button>

          <button
            onClick={() => handleStrumChord(false)}
            className="h-10 px-3 rounded-xl bg-[#0d3385] hover:bg-[#1442a6] border border-[#2c5cb8] text-white font-bold text-xs flex items-center justify-center gap-1 whitespace-nowrap shrink-0 active:scale-95 transition-all"
          >
            <ArrowUp className="w-3.5 h-3.5 shrink-0" />
            <span>ดีดขึ้น</span>
          </button>
        </div>

        {/* Subtle 1-line helper hint + hairline divider */}
        <p className="text-[11px] text-sky-100/85 leading-snug pt-0.5">
          แตะโน้ตหรือคอร์ดด้านล่างเพื่อดีดกีตาร์โปร่ง
        </p>
        <div className="h-px w-full bg-white/30 rounded-full" />
      </section>

      {/* ====================================================================
          3. LOWER DARK NAVY CONTROL PANEL (Tabs + Octave + Note Pad / Chords)
          ==================================================================== */}
      <section className="flex-1 flex flex-col gap-2 bg-[#0a1a3b] sm:rounded-b-3xl px-3 pt-2 pb-3">
        {/* 3-Tab Segmented Switcher */}
        <div className="shrink-0 bg-[#061128] p-1 rounded-2xl grid grid-cols-3 gap-1 border border-[#193263]">
          {(
            [
              { id: 'notes', label: '12 โน้ต (L/M/H)' },
              { id: 'chords', label: 'คอร์ด (132)' },
              { id: 'all', label: 'รวมทุกเสียง' },
            ] as { id: ControlTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`h-8 rounded-xl text-[12px] whitespace-nowrap transition-all active:scale-95 ${
                  active
                    ? 'bg-white text-[#081838] font-bold shadow'
                    : 'text-sky-100/80 hover:text-white font-semibold'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: 12 NOTES (L/M/H) - Always shows all 3 rows neatly without clipping */}
        {activeTab === 'notes' && (
          <div className="flex-1 flex flex-col gap-2">
            {/* 3-Column Octave Switcher */}
            <div className="shrink-0 bg-[#061128] p-1 rounded-2xl grid grid-cols-3 gap-1 border border-[#193263]">
              {(['Low', 'Medium', 'High'] as Octave[]).map((oct) => {
                const active = selectedOctave === oct;
                const cfg = OCTAVE_CONFIG[oct];
                return (
                  <button
                    key={oct}
                    onClick={() => setSelectedOctave(oct)}
                    className={`py-1 rounded-xl flex flex-col items-center justify-center transition-all active:scale-95 ${
                      active
                        ? 'bg-white text-[#081838] shadow'
                        : 'text-sky-100/80 hover:text-white'
                    }`}
                  >
                    <span className="text-[11px] font-bold leading-tight">{cfg.title}</span>
                    <span
                      className={`text-[9.5px] leading-tight tabular-nums ${
                        active ? 'text-[#1c3d7a] font-semibold' : 'text-sky-200/60'
                      }`}
                    >
                      {cfg.range}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 4x3 Piano-Style Note Pad Grid */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {VIRTUAL_KEYBOARD_NOTES.map((item) => {
                const isPressed = activeNotePressed === item.note;
                const isSharp = item.isSharp;

                return (
                  <button
                    key={item.note}
                    onClick={() => handlePlayNote(item.note)}
                    className={`h-[48px] sm:h-[52px] rounded-xl flex flex-col items-center justify-center transition-all active:scale-95 tabular-nums ${
                      isPressed
                        ? 'bg-amber-300 text-[#081838] ring-2 ring-white shadow-lg scale-[0.98]'
                        : isSharp
                        ? 'bg-[#16377a] hover:bg-[#1e4696] border border-[#2c56a8] text-white shadow-sm'
                        : 'bg-white hover:bg-sky-50 text-[#081838] shadow-sm'
                    }`}
                    title={`${item.label}${octNum} (${item.thaiSolfege}) · ปุ่มลัด ${item.key}`}
                  >
                    <div className="flex items-baseline justify-center leading-none">
                      <span className="text-[18px] sm:text-[20px] font-extrabold tracking-tight">
                        {item.label}
                      </span>
                      <span
                        className={`text-[11px] font-bold ml-0.5 translate-y-[1px] ${
                          isPressed
                            ? 'text-[#081838]'
                            : isSharp
                            ? 'text-sky-100'
                            : 'text-[#1c3d7a]'
                        }`}
                      >
                        {octNum}
                      </span>
                    </div>

                    {(isSharp || showNoteNames) && (
                      <span
                        className={`text-[9.5px] leading-none mt-0.5 font-medium ${
                          isPressed
                            ? 'text-[#081838]/85'
                            : isSharp
                            ? 'text-sky-200/85'
                            : 'text-[#1c3d7a]/75'
                        }`}
                      >
                        {showNoteNames ? item.thaiSolfege : `${item.enharmonic}${octNum}`}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CHORDS (132) + 4 Quick Chord Slots */}
        {activeTab === 'chords' && (
          <div className="flex-1 flex flex-col gap-2">
            {/* 4-Slot Quick Chord Bar */}
            <div className="flex items-center gap-1.5">
              <div className="grid grid-cols-4 gap-1.5 flex-1 min-w-0">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const chord = selectedChords[slotIdx];
                  const isActive = chord && activeChord.name.toLowerCase() === chord.name.toLowerCase();
                  return (
                    <button
                      key={slotIdx}
                      onClick={() => chord && handleSelect4ChordSlot(slotIdx)}
                      disabled={!chord}
                      className={`h-10 rounded-xl px-1 flex flex-col items-center justify-center transition-all active:scale-95 border ${
                        isActive
                          ? 'bg-white text-[#081838] font-bold border-white shadow'
                          : chord
                          ? 'bg-[#16377a] hover:bg-[#1e4696] text-white border-[#2c56a8]'
                          : 'bg-[#061128] text-sky-300/35 border-dashed border-[#24417a] cursor-default'
                      }`}
                    >
                      <span className="text-[9px] leading-none opacity-70">ปุ่ม {slotIdx + 1}</span>
                      <span className="text-xs font-extrabold leading-tight truncate max-w-full">
                        {chord ? chord.name : '+'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={handleClearSelectedChords}
                className="w-9 h-10 shrink-0 rounded-xl bg-[#061128] hover:bg-[#132957] border border-[#24417a] text-sky-200 flex items-center justify-center active:scale-95"
                title="ล้างปุ่มคอร์ดเหลือ 1 คอร์ด"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 12 Root Keys */}
            <div className="grid grid-cols-6 gap-1">
              {CHORD_ROOT_LIST.map((root) => {
                const active = selectedRoot === root;
                return (
                  <button
                    key={root}
                    onClick={() => setSelectedRoot(root)}
                    className={`h-8 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                      active
                        ? 'bg-white text-[#081838] shadow'
                        : 'bg-[#061128] hover:bg-[#16377a] text-sky-100 border border-[#1d3970]'
                    }`}
                  >
                    {root}
                  </button>
                );
              })}
            </div>

            {/* 11 Chord Variations + Full-Screen 132 Button */}
            <div className="grid grid-cols-4 gap-1.5">
              {rootChords.map((chordName, i) => {
                const isSelected = activeChord.name.toLowerCase() === chordName.toLowerCase();
                return (
                  <button
                    key={chordName}
                    onClick={() => handleSelectChordFromMatrix(chordName)}
                    className={`h-[40px] rounded-xl px-1 flex flex-col items-center justify-center transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-amber-300 text-[#081838] font-black shadow ring-2 ring-white'
                        : 'bg-[#16377a] hover:bg-[#1e4696] border border-[#2c56a8] text-white font-bold'
                    }`}
                  >
                    <span className="text-xs leading-tight truncate max-w-full">{chordName}</span>
                    <span
                      className={`text-[9px] leading-none ${
                        isSelected ? 'text-[#081838]/80' : 'text-sky-200/70'
                      }`}
                    >
                      {CHORD_VARIATION_LABELS[i]}
                    </span>
                  </button>
                );
              })}

              <button
                onClick={onOpenZoom132}
                className="h-[40px] rounded-xl bg-[#0d3385] hover:bg-[#1442a6] border border-sky-300/45 text-sky-100 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all"
                title="เปิดตาราง 132 คอร์ดแบบเต็มจอ"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold leading-none whitespace-nowrap">เต็มจอ 132</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: ALL SOUNDS (6-column crisp note grid matching 2nd reference image + chords/rhythm below) */}
        {activeTab === 'all' && (
          <div className="flex flex-col gap-2">
            {/* All 36 Acoustic Guitar Notes (C2–B4) in 6 neat columns × 6 full rows */}
            <div className="grid grid-cols-6 gap-1.5">
              {all36Notes.map((item) => {
                const isPressed =
                  activeNotePressed === item.note && selectedOctave === item.octave;
                const isSharp = item.isSharp;

                return (
                  <button
                    key={item.uid}
                    onClick={() => {
                      setSelectedOctave(item.octave);
                      handlePlayNote(item.note, item.octave);
                    }}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all active:scale-95 tabular-nums ${
                      isPressed
                        ? 'bg-amber-300 text-[#081838] ring-2 ring-white shadow-lg'
                        : isSharp
                        ? 'bg-[#16377a] hover:bg-[#1e4696] border border-[#2c56a8] text-white shadow-sm'
                        : 'bg-white hover:bg-sky-50 text-[#081838] shadow-sm'
                    }`}
                    title={`${item.label}${item.octNum} (${item.thaiSolfege})`}
                  >
                    <span className="text-[12.5px] sm:text-[13px] font-extrabold leading-none">
                      {item.label}
                      {item.octNum}
                    </span>
                    <span
                      className={`text-[9.5px] leading-none mt-1 font-medium ${
                        isPressed
                          ? 'text-[#081838]/85'
                          : isSharp
                          ? 'text-sky-200/85'
                          : 'text-[#1c3d7a]/75'
                      }`}
                    >
                      {item.thaiSolfege}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 4 Quick Chord Buttons */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[0, 1, 2, 3].map((slotIdx) => {
                const chord = selectedChords[slotIdx];
                const isActive = chord && activeChord.name.toLowerCase() === chord.name.toLowerCase();
                return (
                  <button
                    key={slotIdx}
                    onClick={() => chord && handleSelect4ChordSlot(slotIdx)}
                    disabled={!chord}
                    className={`h-9 rounded-xl flex items-center justify-center font-extrabold text-xs transition-all active:scale-95 border ${
                      isActive
                        ? 'bg-white text-[#081838] border-white shadow'
                        : chord
                        ? 'bg-[#16377a] hover:bg-[#1e4696] text-white border-[#2c56a8]'
                        : 'bg-[#061128] text-sky-300/35 border-dashed border-[#24417a]'
                    }`}
                  >
                    {chord ? chord.name : '+'}
                  </button>
                );
              })}
            </div>

            {/* Rhythm Strum Selector (1..7 / No strum) */}
            <div className="bg-[#061128] border border-[#193263] rounded-2xl p-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-sky-200">จังหวะดีด (Rhythm)</span>
                <button
                  onClick={() => handleSelectRhythm(null)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                    activeRhythm === null
                      ? 'bg-white text-[#081838]'
                      : 'bg-[#132957] text-sky-200'
                  }`}
                >
                  No strum
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleSelectRhythm(num)}
                    className={`h-8 rounded-lg text-xs font-bold tabular-nums transition-all active:scale-95 ${
                      activeRhythm === num
                        ? 'bg-emerald-300 text-[#052e16] shadow ring-1 ring-white'
                        : 'bg-[#16377a] hover:bg-[#1e4696] text-white border border-[#2c56a8]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Knock & Stop Row */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={handleRimSlap}
                className="h-9 rounded-xl bg-[#16377a] hover:bg-[#1e4696] border border-[#2c56a8] text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Hand className="w-3.5 h-3.5" />
                <span>เคาะไม้ (Knock)</span>
              </button>
              <button
                onClick={handleStopAllSound}
                className="h-9 rounded-xl bg-red-600/90 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>หยุดเสียงทั้งหมด</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
