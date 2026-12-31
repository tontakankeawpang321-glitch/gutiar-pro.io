import React from 'react';
import { ChordFingering } from '../data/chordFretDatabase';

interface HorizontalFingerboardProps {
  chordName: string;
  fingering: ChordFingering;
  onPluckStringFret: (stringIndex: number, fret: number) => void;
  vibratingStrings: boolean[];
  stringGauges: number[];
  stringColors: string[];
  stringTuningNames: string[];
}

// 6 Guitar strings: High E (idx 5) at top down to Low E (idx 0) at bottom
const STRINGS_DISPLAY_ORDER = [5, 4, 3, 2, 1, 0];

export const HorizontalFingerboard: React.FC<HorizontalFingerboardProps> = ({
  chordName,
  fingering,
  onPluckStringFret,
  vibratingStrings,
  stringGauges,
  stringColors,
  stringTuningNames,
}) => {
  const { frets, fingers = [], baseFret = 1 } = fingering;

  // Render 12 frets horizontally (1 to 12)
  const totalFrets = 12;
  const fretNumbers = Array.from({ length: totalFrets }, (_, i) => i + 1);

  // Inlay Dots (Single dot at 3, 5, 7, 9; Double dot at 12) matching user image
  const singleDotFrets = [3, 5, 7, 9];
  const doubleDotFret = 12;

  return (
    <div className="w-full select-none font-sans my-1">
      {/* Container with compact horizontal fit */}
      <div className="w-full bg-[#0a121e] border-2 border-[#3d1e08] rounded-2xl p-2 sm:p-3 shadow-2xl relative overflow-hidden flex flex-col gap-2">
        
        {/* Header Bar: Chord Name Badge & Fret Info */}
        <div className="flex items-center justify-between px-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-black text-xs sm:text-sm flex items-center gap-1">
              <span>🎸</span> ฟิงเกอร์บอร์ด (แนวนอน):
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs sm:text-sm shadow">
              {chordName}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            {baseFret > 1 && (
              <span className="px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-600/60 font-mono font-bold">
                เริ่มเฟรต {baseFret}
              </span>
            )}
            <span className="text-slate-400 hidden sm:inline text-[10px]">
              (แตะที่จุดกดหรือเฟรตเพื่อทดลองดีด)
            </span>
          </div>
        </div>

        {/* 
          ========================================================================
          MAIN HORIZONTAL GUITAR NECK & FRETBOARD (ตามภาพ image_9077cbf6.png)
          ========================================================================
        */}
        <div className="relative w-full overflow-x-auto scrollbar-none rounded-xl border border-[#4a260c] shadow-inner bg-[#120803]">
          <div className="min-w-[620px] sm:min-w-full flex items-center h-[160px] sm:h-[180px] relative">
            
            {/* 1. HEADSTOCK (หัวกีตาร์ด้านซ้าย) */}
            <div className="w-14 sm:w-16 h-full bg-gradient-to-r from-[#2a1307] via-[#42200d] to-[#1f0d04] border-r-4 border-[#0d0502] flex flex-col justify-around py-2 px-1 relative shrink-0 shadow-md">
              <span className="text-[9px] font-black text-amber-400/90 text-center tracking-tighter uppercase">
                Tuning
              </span>
              
              {STRINGS_DISPLAY_ORDER.map((strIdx) => {
                const fretVal = frets[strIdx];
                const isMuted = fretVal === -1;
                const isOpen = fretVal === 0;

                return (
                  <div key={strIdx} className="flex items-center justify-between gap-0.5">
                    <span className="text-[9px] font-mono font-bold text-slate-300 w-3">
                      {stringTuningNames[strIdx]?.split(' ')[0] || ''}
                    </span>

                    <button
                      onClick={() => onPluckStringFret(strIdx, fretVal >= 0 ? fretVal : 0)}
                      className={`w-4 h-4 rounded-full flex items-center justify-center font-black text-[9px] transition-transform active:scale-90 shadow ${
                        isMuted
                          ? 'bg-red-950 text-red-400 border border-red-700/80'
                          : isOpen
                          ? 'bg-emerald-500 text-slate-950 border border-white font-black animate-pulse'
                          : 'bg-amber-400 text-slate-950 border border-white font-bold'
                      }`}
                      title={isMuted ? 'สายถูกมิวท์ (✕)' : isOpen ? 'ดีดสายเปิด (○)' : `เฟรต ${fretVal}`}
                    >
                      {isMuted ? '✕' : isOpen ? '○' : fretVal}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* 2. BONE NUT BAR (หย่องคอกีตาร์) */}
            <div className="w-2.5 sm:w-3 h-full bg-gradient-to-r from-[#e2e8f0] via-[#ffffff] to-[#cbd5e1] border-x border-[#94a3b8] shadow-md shrink-0 relative z-10" />

            {/* 3. ROSEWOOD FRETBOARD & STRINGS CONTAINER */}
            <div className="flex-1 h-full relative bg-gradient-to-b from-[#2d180c] via-[#221108] to-[#170a04] flex overflow-hidden">
              
              {/* Rosewood Grain Subtle Texture */}
              <div 
                className="absolute inset-0 opacity-40 pointer-events-none mix-blend-overlay"
                style={{
                  backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(0,0,0,0.25) 4px, rgba(0,0,0,0.25) 6px),
                                    linear-gradient(90deg, rgba(0,0,0,0.4) 0%, transparent 15%, transparent 85%, rgba(0,0,0,0.4) 100%)`
                }}
              />

              {/* Fret Columns (1 to 12) */}
              <div className="w-full h-full grid grid-cols-12 relative z-10">
                {fretNumbers.map((fretNum) => {
                  const isSingleDot = singleDotFrets.includes(fretNum);
                  const isDoubleDot = fretNum === doubleDotFret;

                  return (
                    <div 
                      key={fretNum}
                      className="relative h-full border-r-2 border-r-slate-400/80 flex flex-col justify-between hover:bg-white/5 transition-colors cursor-pointer group"
                    >
                      {/* Fret Number Top Label */}
                      <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                        <span className="text-[8px] font-mono font-black text-amber-200/70">
                          {fretNum}
                        </span>
                      </div>

                      {/* Inlay Pearl Dot Markers (เหมือนในรูป image_9077cbf6.png) */}
                      {isSingleDot && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0">
                          <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-gradient-to-tr from-[#cbd5e1] via-[#ffffff] to-[#94a3b8] border border-[#64748b] shadow-md opacity-85" />
                        </div>
                      )}

                      {isDoubleDot && (
                        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 flex flex-col justify-around py-5 pointer-events-none z-0">
                          <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-gradient-to-tr from-[#cbd5e1] via-[#ffffff] to-[#94a3b8] border border-[#64748b] shadow-md opacity-85" />
                          <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-gradient-to-tr from-[#cbd5e1] via-[#ffffff] to-[#94a3b8] border border-[#64748b] shadow-md opacity-85" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* 6 HORIZONTAL STRINGS LAYER (Low E to High E) */}
              <div className="absolute inset-0 z-20 flex flex-col justify-around py-1 pointer-events-none">
                {STRINGS_DISPLAY_ORDER.map((strIdx) => {
                  const gauge = stringGauges[strIdx] || 2;
                  const color = stringColors[strIdx] || '#ffffff';
                  const isVibrating = vibratingStrings[strIdx];

                  return (
                    <div key={strIdx} className="relative w-full flex items-center h-5">
                      {/* String Line */}
                      <div 
                        style={{
                          height: `${gauge}px`,
                          background: color,
                        }}
                        className={`w-full shadow-sm transition-transform ${
                          isVibrating ? 'animate-bounce brightness-125' : ''
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* INTERACTIVE FINGERING DOTS OVERLAY (จุดกดโน้ตคอร์ดสีเขียวมรกตสดใส) */}
              <div className="absolute inset-0 z-30 grid grid-cols-12 pointer-events-auto">
                {fretNumbers.map((fretNum) => {
                  return (
                    <div key={fretNum} className="relative h-full flex flex-col justify-around py-1">
                      {STRINGS_DISPLAY_ORDER.map((strIdx) => {
                        const targetFret = frets[strIdx];
                        const fingerNum = fingers[strIdx];
                        const isActiveHere = targetFret === fretNum;

                        return (
                          <div 
                            key={strIdx}
                            onClick={() => onPluckStringFret(strIdx, fretNum)}
                            className="relative w-full h-5 flex items-center justify-center cursor-pointer group"
                            title={`ดีดสาย ${stringTuningNames[strIdx]?.split(' ')[0]} เฟรต ${fretNum}`}
                          >
                            {/* Hover highlight */}
                            <div className="absolute inset-0 group-hover:bg-amber-400/15 rounded transition-colors" />

                            {/* Active Chord Green/Gold Fingering Dot */}
                            {isActiveHere && (
                              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-400 to-green-300 border-2 border-white text-slate-950 font-black text-[10px] sm:text-xs flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.9)] transform scale-110 animate-pulse z-40">
                                {fingerNum > 0 ? fingerNum : fretNum}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

            </div>

            {/* 4. ACOUSTIC GUITAR BODY ROSETTE CONNECTION (ส่วนเชื่อมตัวกีตาร์ด้านขวา ตามภาพ) */}
            <div className="w-10 sm:w-14 h-full bg-gradient-to-r from-[#853e08] via-[#a14c0a] to-[#451c04] border-l-2 border-[#3d1a04] flex items-center justify-center shrink-0 relative overflow-hidden shadow-xl">
              {/* Rosette Arc Curve */}
              <div className="w-16 h-28 rounded-l-full border-4 border-[#291508] bg-[#1a0802] shadow-inner flex items-center justify-center">
                <div className="w-10 h-20 rounded-l-full bg-neutral-950 border border-amber-900" />
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
