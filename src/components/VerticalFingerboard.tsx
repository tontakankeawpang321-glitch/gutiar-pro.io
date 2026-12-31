import React from 'react';
import { ChordFingering } from '../data/chordFretDatabase';
import { getStringPitch } from '../audio/guitarSoundBank';

interface VerticalFingerboardProps {
  chordName: string;
  fingering: ChordFingering;
  onPluckStringFret: (stringIndex: number, fret: number) => void;
  vibratingStrings: boolean[];
  stringGauges: number[];
  stringColors: string[];
  stringTuningNames: string[];
}

export const VerticalFingerboard: React.FC<VerticalFingerboardProps> = ({
  chordName,
  fingering,
  onPluckStringFret,
  vibratingStrings,
  stringGauges,
  stringColors,
  stringTuningNames,
}) => {
  const { frets, fingers, baseFret = 1, barreFret } = fingering;

  // We display 5 frets vertically on the neck
  const displayFretsCount = 5;
  const startFret = baseFret > 1 ? baseFret : 1;
  const fretNumbers = Array.from({ length: displayFretsCount }, (_, i) => startFret + i);

  return (
    <div className="w-full flex flex-col items-center select-none font-sans">
      
      {/* 
        ========================================================================
        1. CLASSICAL GUITAR HEADSTOCK (หัวกีตาร์คลาสสิก เหมือนในรูป Virtual guitar online)
        ========================================================================
      */}
      <div className="w-full max-w-[340px] relative flex flex-col items-center">
        
        {/* Tuning pegs on left and right sides */}
        <div className="w-full relative flex items-center justify-between px-1">
          {/* Left 3 Tuning Pegs (E, A, D) */}
          <div className="flex flex-col gap-2 -ml-2 z-10">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="flex items-center">
                <div className="w-3.5 h-2 rounded-l-md bg-gradient-to-r from-neutral-300 via-amber-100 to-amber-200 border border-neutral-400 shadow-sm" />
                <div className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </div>
            ))}
          </div>

          {/* Wooden Headstock Body */}
          <div className="flex-1 mx-1 h-12 bg-gradient-to-b from-[#3a1d0d] via-[#4d2813] to-[#2e160a] rounded-t-2xl border-t-2 border-x-2 border-[#1a0a03] shadow-[0_4px_12px_rgba(0,0,0,0.8)] relative flex flex-col items-center justify-center overflow-hidden">
            {/* Slotted Headstock cutouts */}
            <div className="flex items-center justify-around w-4/5 h-6 bg-black/70 rounded-md border border-[#220d04] px-1 relative shadow-inner" />
          </div>

          {/* Right 3 Tuning Pegs (G, B, E) */}
          <div className="flex flex-col gap-2 -mr-2 z-10">
            {[3, 4, 5].map((idx) => (
              <div key={idx} className="flex items-center flex-row-reverse">
                <div className="w-3.5 h-2 rounded-r-md bg-gradient-to-l from-neutral-300 via-amber-100 to-amber-200 border border-neutral-400 shadow-sm" />
                <div className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </div>
            ))}
          </div>
        </div>

        {/* 
          ========================================================================
          2. STRING TUNINGS & STATUS ABOVE NUT (MUTE '✕', OPEN '○', PRESSED)
          ========================================================================
        */}
        <div className="w-full flex items-center justify-between px-6 py-1 bg-[#1a0c05] border-x-2 border-[#120703] text-xs">
          {frets.map((fret, strIdx) => {
            const isMuted = fret === -1;
            const isOpen = fret === 0;

            return (
              <div key={strIdx} className="flex flex-col items-center w-5">
                <span className="text-[8px] font-mono font-bold text-amber-300/80 mb-0.5">
                  {stringTuningNames[strIdx].split(' ')[0]}
                </span>

                <button
                  onClick={() => {
                    if (fret !== -1) onPluckStringFret(strIdx, fret);
                  }}
                  className={`w-5 h-5 rounded-full flex items-center justify-center font-black text-[10px] transition-transform active:scale-90 shadow-sm ${
                    isMuted 
                      ? 'bg-red-950/90 text-red-400 border border-red-700/80 cursor-default' 
                      : isOpen
                      ? 'bg-emerald-950/90 text-emerald-400 border border-emerald-500/80 ring-1 ring-emerald-500/40 animate-pulse'
                      : 'bg-green-600 text-white border border-white font-black'
                  }`}
                  title={isMuted ? 'Muted (ไม่ดีดสายนี้)' : isOpen ? 'Open String (สายเปิด)' : `Fret ${fret}`}
                >
                  {isMuted ? '✕' : isOpen ? '○' : fret}
                </button>
              </div>
            );
          })}
        </div>

        {/* 
          ========================================================================
          3. BONE NUT BAR (หย่องบนกีตาร์)
          ========================================================================
        */}
        <div className="w-full h-3 bg-gradient-to-r from-[#e2e8f0] via-[#f8fafc] to-[#cbd5e1] shadow-md border-y border-[#94a3b8] relative flex items-center justify-between px-6 z-10">
          {frets.map((_, i) => (
            <div key={i} className="w-0.5 h-full bg-[#64748b]/40" />
          ))}
          {baseFret > 1 && (
            <span className="absolute -left-6 text-[10px] font-black text-yellow-300 font-mono">
              {baseFret}fr
            </span>
          )}
        </div>

        {/* 
          ========================================================================
          4. ROSEWOOD FRETBOARD & GREEN FINGER POSITION DOTS (จุดกดเขียวเหมือนในรูป)
          ========================================================================
        */}
        <div 
          className="w-full relative border-x-4 border-[#1b0d06] shadow-[inset_0_15px_30px_rgba(0,0,0,0.9)] overflow-hidden bg-gradient-to-b from-[#2b170c] via-[#201007] to-[#150a04]"
          style={{ height: '220px' }}
        >
          {/* Rosewood Grain Subtle Texture */}
          <div 
            className="absolute inset-0 opacity-40 pointer-events-none mix-blend-overlay"
            style={{
              backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.2) 3px, rgba(0,0,0,0.2) 5px),
                                linear-gradient(90deg, rgba(0,0,0,0.5) 0%, transparent 20%, transparent 80%, rgba(0,0,0,0.5) 100%)`
            }}
          />

          {/* Inlay Position Dots (เฟรต 3, เฟรต 5) */}
          {fretNumbers.map((fretNum, fretIdx) => {
            const hasDot = fretNum === 3 || fretNum === 5 || fretNum === 7 || fretNum === 9 || fretNum === 12;
            if (!hasDot) return null;

            const topPercent = ((fretIdx + 0.5) / displayFretsCount) * 100;

            return (
              <div
                key={fretNum}
                style={{ top: `${topPercent}%` }}
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10"
              >
                <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-[#94a3b8] via-[#f1f5f9] to-[#ffffff] border border-[#64748b] shadow-inner opacity-80" />
              </div>
            );
          })}

          {/* Horizontal Metal Fret Wires (เฟรตโลหะ) */}
          {fretNumbers.map((fretNum, fretIdx) => {
            const topPercent = ((fretIdx + 1) / displayFretsCount) * 100;

            return (
              <div
                key={fretNum}
                style={{ top: `${topPercent}%` }}
                className="absolute left-0 right-0 h-1 bg-gradient-to-b from-[#e2e8f0] via-[#94a3b8] to-[#475569] shadow-[0_1px_2px_rgba(0,0,0,0.8)] z-10"
              >
                {/* Fret number badge on the left edge */}
                <span className="absolute -left-1 -top-3 text-[9px] font-mono font-bold text-amber-200/50">
                  {fretNum}
                </span>
              </div>
            );
          })}

          {/* Barre Chord Indicator (เส้นทาบคอร์ด บาร์) */}
          {barreFret && (
            (() => {
              const relativeBarreIdx = barreFret - startFret;
              if (relativeBarreIdx >= 0 && relativeBarreIdx < displayFretsCount) {
                const topPercent = ((relativeBarreIdx + 0.5) / displayFretsCount) * 100;
                return (
                  <div 
                    style={{ top: `${topPercent}%` }}
                    className="absolute left-4 right-4 h-6 -translate-y-1/2 rounded-full bg-gradient-to-r from-emerald-500/80 via-green-400/90 to-emerald-500/80 border-2 border-white shadow-[0_0_15px_rgba(34,197,94,0.8)] z-20 pointer-events-none flex items-center justify-center animate-pulse"
                  >
                    <span className="text-[8px] font-black text-slate-950 uppercase tracking-widest">
                      BARRE {barreFret}
                    </span>
                  </div>
                );
              }
              return null;
            })()
          )}

          {/* 6 Vertical Guitar Strings */}
          <div className="absolute inset-0 flex justify-between px-6 z-20 pointer-events-none">
            {stringGauges.map((thickness, strIdx) => {
              const isVibrating = vibratingStrings[strIdx];

              return (
                <div 
                  key={strIdx}
                  className="relative flex items-center justify-center h-full w-4"
                >
                  <div
                    style={{
                      width: `${thickness}px`,
                      background: stringColors[strIdx],
                      boxShadow: isVibrating
                        ? '0 0 12px #22c55e, 0 0 4px #ffffff'
                        : '0 1px 3px rgba(0,0,0,0.9)'
                    }}
                    className={`h-full transition-all duration-75 ${isVibrating ? 'animate-bounce scale-x-150' : ''}`}
                  />
                </div>
              );
            })}
          </div>

          {/* 
            ========================================================================
            AUTHENTIC GREEN FINGER POSITION DOTS (จุดกดนิ้วสีเขียวสดใส เหมือนในรูป)
            ========================================================================
          */}
          <div className="absolute inset-0 z-30 flex justify-between px-6 pointer-events-auto">
            {frets.map((fret, strIdx) => {
              if (fret <= 0) return <div key={strIdx} className="w-4 h-full" />;

              // Calculate vertical position of the finger dot
              const relativeFretIdx = fret - startFret;
              if (relativeFretIdx < 0 || relativeFretIdx >= displayFretsCount) {
                return <div key={strIdx} className="w-4 h-full" />;
              }

              const topPercent = ((relativeFretIdx + 0.5) / displayFretsCount) * 100;
              const fingerNum = fingers ? fingers[strIdx] : 0;
              const pitch = getStringPitch(strIdx, fret);

              return (
                <div key={strIdx} className="relative w-4 h-full flex justify-center">
                  <button
                    onClick={() => onPluckStringFret(strIdx, fret)}
                    style={{ top: `${topPercent}%` }}
                    className="absolute -translate-y-1/2 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-tr from-green-500 via-emerald-400 to-lime-300 border-2 border-white shadow-[0_0_12px_rgba(34,197,94,0.9)] flex flex-col items-center justify-center transform active:scale-90 hover:scale-115 transition-transform cursor-pointer animate-pulse"
                    title={`สาย ${6 - strIdx} (${stringTuningNames[strIdx].split(' ')[0]}) เฟรต ${fret} โน้ต ${pitch.note}`}
                  >
                    <span className="text-[10px] font-black text-slate-950 leading-none">
                      {fingerNum > 0 ? fingerNum : fret}
                    </span>
                    <span className="text-[6px] font-bold text-slate-900 leading-none">
                      {pitch.note}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

        </div>

        {/* 
          ========================================================================
          5. FINGERBOARD GUIDE LEGEND (ดูฟิงเกอร์แบบจริงไม่งง)
          ========================================================================
        */}
        <div className="w-full flex items-center justify-between text-[9px] text-amber-200/90 px-2 py-1 bg-[#150a04] border-x-2 border-b-2 border-[#120703] rounded-b-xl">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 border border-white" />
            <span>ตำแหน่งกดนิ้วคอร์ด {chordName}</span>
          </span>
          <span className="text-[8px] text-slate-400 font-mono">
            ○ = สายเปิด | ✕ = ปิดเสียง
          </span>
        </div>

      </div>

    </div>
  );
};
