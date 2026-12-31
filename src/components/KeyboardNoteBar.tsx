import React, { useState } from 'react';
import { Octave } from '../audio/guitarSoundBank';
import { globalGuitarEngine } from '../audio/GuitarAudioEngine';
import { VolumeX, Music, Sparkles } from 'lucide-react';

interface KeyboardNoteBarProps {
  onAddNoteToComposer?: (octave: Octave, note: string, solfege: string) => void;
  isComposerOpen?: boolean;
}

// 8 Primary Diatonic Notes (4 columns x 2 rows: Do-Re-Mi-Fa / Sol-La-Si-Do)
export const DIATONIC_4X2_NOTES = [
  // Row 1 (4 columns)
  { name: 'C',  solfege: 'Do',  label: 'C (โด)',   color: '#ef4444' },
  { name: 'D',  solfege: 'Re',  label: 'D (เร)',   color: '#f97316' },
  { name: 'E',  solfege: 'Mi',  label: 'E (มี)',   color: '#eab308' },
  { name: 'F',  solfege: 'Fa',  label: 'F (ฟา)',   color: '#10b981' },
  // Row 2 (4 columns)
  { name: 'G',  solfege: 'Sol', label: 'G (ซอล)',  color: '#06b6d4' },
  { name: 'A',  solfege: 'La',  label: 'A (ลา)',   color: '#3b82f6' },
  { name: 'B',  solfege: 'Si',  label: 'B (ที)',   color: '#8b5cf6' },
  { name: 'C',  solfege: 'Do+', label: "C' (โดสูง)", octaveShift: 'High' as Octave, color: '#ec4899' },
];

// Chromatic Accidentals (ชาร์ป/แฟลต)
export const ACCIDENTAL_NOTES = [
  { name: 'Db', solfege: 'Di',  label: 'C# / Db' },
  { name: 'Eb', solfege: 'Ri',  label: 'D# / Eb' },
  { name: 'Gb', solfege: 'Fi',  label: 'F# / Gb' },
  { name: 'Ab', solfege: 'Si',  label: 'G# / Ab' },
  { name: 'Bb', solfege: 'Li',  label: 'A# / Bb' },
];

// 12 Chromatic Notes in 4 columns x 3 rows
export const CHROMATIC_4X3_NOTES = [
  // Row 1
  { name: 'C',  solfege: 'Do',  label: 'C (โด)',     isAccidental: false },
  { name: 'Db', solfege: 'Di',  label: 'C#/Db',      isAccidental: true },
  { name: 'D',  solfege: 'Re',  label: 'D (เร)',     isAccidental: false },
  { name: 'Eb', solfege: 'Ri',  label: 'D#/Eb',      isAccidental: true },
  // Row 2
  { name: 'E',  solfege: 'Mi',  label: 'E (มี)',     isAccidental: false },
  { name: 'F',  solfege: 'Fa',  label: 'F (ฟา)',     isAccidental: false },
  { name: 'Gb', solfege: 'Fi',  label: 'F#/Gb',      isAccidental: true },
  { name: 'G',  solfege: 'Sol', label: 'G (ซอล)',    isAccidental: false },
  // Row 3
  { name: 'Ab', solfege: 'Si',  label: 'G#/Ab',      isAccidental: true },
  { name: 'A',  solfege: 'La',  label: 'A (ลา)',     isAccidental: false },
  { name: 'Bb', solfege: 'Li',  label: 'A#/Bb',      isAccidental: true },
  { name: 'B',  solfege: 'Si',  label: 'B (ที)',     isAccidental: false },
];

export const KeyboardNoteBar: React.FC<KeyboardNoteBarProps> = ({
  onAddNoteToComposer,
  isComposerOpen = false
}) => {
  const [selectedOctave, setSelectedOctave] = useState<Octave>('Medium');
  const [activeNote, setActiveNote] = useState<string | null>(null);
  // User requested: "ปรับ 4 คอลัมน์ 2 แถว ซ้อนกัน ปุ่มเล็กลงอีก ไม่ลงล้นจอ"
  const [noteLayoutMode, setNoteLayoutMode] = useState<'4x2_diatonic' | '4x3_chromatic'>('4x2_diatonic');

  const handlePlayNote = (noteName: string, solfege: string, targetOctave?: Octave) => {
    const octaveToPlay = targetOctave || selectedOctave;
    setActiveNote(`${noteName}_${octaveToPlay}`);
    // Play strictly from local WAV audio file
    globalGuitarEngine.playNote(octaveToPlay, noteName, 0.95);
    setTimeout(() => setActiveNote(null), 250);

    if (onAddNoteToComposer) {
      onAddNoteToComposer(octaveToPlay, noteName, solfege);
    }
  };

  const handleStopAll = () => {
    globalGuitarEngine.stopAllVoices();
  };

  return (
    <div className="w-full bg-[#142036]/95 backdrop-blur-md border border-[#2b4168] rounded-2xl p-2 sm:p-2.5 shadow-xl text-stone-100 transition-all font-sans select-none">
      
      {/* Top Header: Octave Selection & Layout Toggle (Very compact height) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1.5 border-b border-[#2b4168]/80 text-[11px]">
        
        {/* Octave Selector (Low, Med, High) */}
        <div className="flex items-center gap-1 bg-[#091529] p-0.5 rounded-xl border border-[#233857]">
          <span className="text-[10px] font-bold text-sky-400 px-1 flex items-center gap-1 shrink-0">
            <Music className="w-3 h-3" /> ระดับ:
          </span>

          {(['Low', 'Medium', 'High'] as Octave[]).map((oct) => (
            <button
              key={oct}
              onClick={() => setSelectedOctave(oct)}
              className={`px-2 py-0.5 rounded-lg font-black text-[10px] sm:text-[11px] shrink-0 transition-all ${
                selectedOctave === oct
                  ? 'bg-sky-500 text-slate-950 shadow-sm font-black'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {oct === 'Low' ? 'ทุ้ม (Low)' : oct === 'Medium' ? 'กลาง (Med)' : 'สูง (High)'}
            </button>
          ))}
        </div>

        {/* Layout Switcher: 4 Columns x 2 Rows (User Request) vs 4 Columns x 3 Rows */}
        <div className="flex items-center gap-1">
          <div className="flex items-center bg-[#091529] p-0.5 rounded-xl border border-[#233857]">
            <button
              onClick={() => setNoteLayoutMode('4x2_diatonic')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-black transition-all ${
                noteLayoutMode === '4x2_diatonic'
                  ? 'bg-amber-400 text-slate-950 font-black shadow-sm'
                  : 'text-sky-300 hover:text-white'
              }`}
              title="4 คอลัมน์ 2 แถว ซ้อนกัน (โด เร มี ฟา / ซอล ลา ที โด)"
            >
              4 คอลัมน์ 2 แถว
            </button>

            <button
              onClick={() => setNoteLayoutMode('4x3_chromatic')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-black transition-all ${
                noteLayoutMode === '4x3_chromatic'
                  ? 'bg-amber-400 text-slate-950 font-black shadow-sm'
                  : 'text-sky-300 hover:text-white'
              }`}
              title="4 คอลัมน์ 3 แถว (ครบ 12 ครึ่งเสียง)"
            >
              ครบ 12 โน้ต
            </button>
          </div>

          {/* Stop Sound */}
          <button
            onClick={handleStopAll}
            className="flex items-center gap-0.5 px-2 py-0.5 bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-200 rounded-lg text-[10px] font-bold transition-all shadow-sm active:scale-95"
            title="หยุดเสียงทั้งหมด"
          >
            <VolumeX className="w-3 h-3" />
            <span>หยุด</span>
          </button>
        </div>
      </div>

      {/* 
        ========================================================================
        MODE 1: 4 COLUMNS X 2 ROWS (User Requested: "ปรับ 4 คอมลัม 2 แถว ซ้อนกัน ปุ่มเล็กลงอีก ไม่ลงล้นจอ")
        ========================================================================
      */}
      {noteLayoutMode === '4x2_diatonic' && (
        <div className="pt-1.5 space-y-1.5">
          {/* Main 4 Columns x 2 Stacked Rows Grid */}
          <div className="grid grid-cols-4 gap-1 sm:gap-1.5 w-full">
            {DIATONIC_4X2_NOTES.map((noteItem, idx) => {
              const oct = noteItem.octaveShift || selectedOctave;
              const isPlaying = activeNote === `${noteItem.name}_${oct}`;

              return (
                <button
                  key={`${noteItem.name}_${idx}`}
                  onClick={() => handlePlayNote(noteItem.name, noteItem.solfege, noteItem.octaveShift)}
                  className={`relative flex flex-col items-center justify-center py-1 sm:py-1.5 px-1 rounded-xl border transition-all duration-75 active:scale-95 shadow-sm min-h-[34px] sm:min-h-[38px] ${
                    isPlaying
                      ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-white scale-102 z-10'
                      : 'bg-[#0a182e] hover:bg-[#14284b] text-sky-100 border-[#223d68] hover:border-sky-400'
                  }`}
                >
                  <div className="flex items-center gap-1 leading-none">
                    <span 
                      className="w-1.5 h-1.5 rounded-full shrink-0" 
                      style={{ backgroundColor: noteItem.color }}
                    />
                    <span className="text-xs sm:text-sm font-black tracking-tight leading-none">
                      {noteItem.name}
                    </span>
                  </div>

                  <span className={`text-[9px] sm:text-[10px] font-semibold mt-0.5 leading-none ${
                    isPlaying ? 'text-slate-950 font-bold' : 'text-sky-300/80'
                  }`}>
                    {noteItem.solfege}
                  </span>

                  {isComposerOpen && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 text-slate-950 text-[7px] font-black flex items-center justify-center shadow">
                      +
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Compact Accidental Notes Strip (C#, D#, F#, G#, A#) */}
          <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#2b4168]/50 overflow-x-auto scrollbar-none">
            <span className="text-[9px] font-bold text-amber-300 shrink-0 uppercase tracking-tighter">
              ครึ่งเสียง:
            </span>
            <div className="flex items-center gap-1 w-full justify-between">
              {ACCIDENTAL_NOTES.map((acc) => {
                const isPlaying = activeNote === `${acc.name}_${selectedOctave}`;
                return (
                  <button
                    key={acc.name}
                    onClick={() => handlePlayNote(acc.name, acc.solfege)}
                    className={`flex-1 py-1 px-1 rounded-lg border text-[10px] font-black text-center transition-all duration-75 active:scale-95 ${
                      isPlaying
                        ? 'bg-amber-400 text-slate-950 border-white ring-1 ring-white'
                        : 'bg-[#061224] hover:bg-[#112444] text-amber-300 border-[#283e63]'
                    }`}
                  >
                    {acc.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 
        ========================================================================
        MODE 2: 4 COLUMNS X 3 ROWS (12 Chromatic Notes)
        ========================================================================
      */}
      {noteLayoutMode === '4x3_chromatic' && (
        <div className="pt-1.5">
          <div className="grid grid-cols-4 gap-1 sm:gap-1.5 w-full">
            {CHROMATIC_4X3_NOTES.map((noteItem) => {
              const isPlaying = activeNote === `${noteItem.name}_${selectedOctave}`;
              const isAccidental = noteItem.isAccidental;

              return (
                <button
                  key={noteItem.name}
                  onClick={() => handlePlayNote(noteItem.name, noteItem.solfege)}
                  className={`relative flex flex-col items-center justify-center py-1 sm:py-1.5 px-1 rounded-xl border transition-all duration-75 active:scale-95 shadow-sm min-h-[34px] sm:min-h-[38px] ${
                    isPlaying
                      ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-white scale-102 z-10'
                      : isAccidental
                      ? 'bg-[#09152b] hover:bg-[#13264c] text-amber-300 border-[#2f4b7a]'
                      : 'bg-[#0a182e] hover:bg-[#14284b] text-sky-100 border-[#223d68] hover:border-sky-400'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-black tracking-tight leading-none">
                    {noteItem.name}
                  </span>
                  <span className={`text-[9px] font-semibold mt-0.5 leading-none ${
                    isPlaying ? 'text-slate-950 font-bold' : isAccidental ? 'text-amber-400/80' : 'text-sky-300/80'
                  }`}>
                    {noteItem.solfege}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtle Hint Bar */}
      <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-slate-400 pt-1 px-0.5">
        <span className="truncate">
          💡 ปุ่มขนาดกะทัดรัด <strong>4 คอลัมน์ 2 แถว</strong> พอดีจอมือถือ ไม่ล้นจอ
        </span>
        <span className="text-sky-300 font-bold shrink-0 ml-1">
          {selectedOctave} Octave
        </span>
      </div>

    </div>
  );
};
