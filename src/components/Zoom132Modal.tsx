import React, { useState } from 'react';
import { DISPLAY_ROOTS, DISPLAY_TYPES } from '../audio/guitarSoundBank';
import { globalGuitarEngine } from '../audio/GuitarAudioEngine';
import { GuitarChord } from '../types/guitar';
import { X, Grid, Columns3 } from 'lucide-react';

interface Zoom132ModalProps {
  activeChordName: string;
  onSelectChord: (chord: GuitarChord) => void;
  onClose: () => void;
}

export const Zoom132Modal: React.FC<Zoom132ModalProps> = ({
  activeChordName,
  onSelectChord,
  onClose,
}) => {
  // Selected root key (Order: C, B, Bb, A, Ab, G, F#, F, E, Eb, D, Db)
  const [selectedRootKey, setSelectedRootKey] = useState<string>('C');

  // Track root tap count: 1st tap selects root SILENTLY, 2nd tap plays sound
  const [lastRootTapped, setLastRootTapped] = useState<string>('C');

  // View Mode: default to 'vertical-columns' ("ส่วนแท่งแนวตั้งยุเหมือนดิม")
  const [viewMode, setViewMode] = useState<'vertical-columns' | 'key-fit'>('vertical-columns');

  // Root Key Click Handler
  const handleRootClick = (rootKey: string) => {
    if (selectedRootKey !== rootKey) {
      // 1st Tap: Switch family silently without sound
      setSelectedRootKey(rootKey);
      setLastRootTapped(rootKey);
    } else {
      // 2nd Tap on same root: Play root major chord WAV sound
      const rootLabel = DISPLAY_ROOTS.find((r) => r.key === rootKey)?.label || rootKey;
      globalGuitarEngine.playChordSound(rootKey, 0.95);

      const newChordObj: GuitarChord = {
        id: rootKey.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: rootLabel,
        frets: [-1, 0, 2, 2, 1, 0],
        color: '#f59e0b',
      };
      onSelectChord(newChordObj);
    }
  };

  // Chord Click Handler (Plays sound immediately and updates active chord)
  const handleChordClick = (rootKey: string, type: string) => {
    const rootLabel = DISPLAY_ROOTS.find((r) => r.key === rootKey)?.label || rootKey;
    const chordFullName = `${rootKey}${type}`;
    const displayChordName = `${rootLabel}${type}`;

    globalGuitarEngine.playChordSound(chordFullName, 0.95);

    const newChordObj: GuitarChord = {
      id: chordFullName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      name: displayChordName,
      frets: [-1, 0, 2, 2, 1, 0],
      color: '#f59e0b',
    };

    onSelectChord(newChordObj);
  };

  const activeRootObj = DISPLAY_ROOTS.find((r) => r.key === selectedRootKey) || DISPLAY_ROOTS[0];

  return (
    <div className="fixed inset-0 z-50 bg-[#070e1a] flex flex-col w-full h-dvh overflow-hidden font-sans text-stone-100 select-none animate-in fade-in duration-100 safe-pb safe-px">
      
      {/* 1. Header (ข้อความด้านบนเหลือ 132 คอร์ดพอ, ใช้ไอคอนแทนหน้าสลับ) */}
      <div className="min-h-10 sm:min-h-11 py-1 pt-[calc(env(safe-area-inset-top,0px)+0.25rem)] px-2.5 sm:px-3.5 border-b border-[#1b2f48] bg-[#050b14] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base">🔍</span>
          <span className="text-xs sm:text-sm font-black text-amber-300">132 คอร์ด</span>
          <span className="text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-black/70 border border-amber-500/60 text-yellow-300 font-mono font-black">
            {activeChordName}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* View Mode Toggle (ใช้ไอคอนแทน แนวตั้ง / พอดีจอ) */}
          <div className="flex items-center bg-[#071324] p-0.5 rounded-lg border border-[#1b2f48]">
            <button
              onClick={() => setViewMode('vertical-columns')}
              className={`p-1.5 sm:px-2 sm:py-1 rounded-md transition-all active:scale-95 flex items-center justify-center ${
                viewMode === 'vertical-columns'
                  ? 'bg-amber-400 text-slate-950 shadow font-black'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="แท่งแนวตั้ง"
            >
              <Columns3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('key-fit')}
              className={`p-1.5 sm:px-2 sm:py-1 rounded-md transition-all active:scale-95 flex items-center justify-center ${
                viewMode === 'key-fit'
                  ? 'bg-amber-400 text-slate-950 shadow font-black'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="พอดีจอ"
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-1 sm:p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 active:scale-95 transition-all ml-1"
            title="กลับไปหน้าหลัก"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* 2. BODY CONTENT (พอดีจอ 100% ห้ามล้นจอ) */}
      {viewMode === 'vertical-columns' ? (
        /* VERTICAL COLUMNS VIEW: 12 columns C, B, Bb... fitting screen 100% without overflowing */
        <div className="flex-1 p-0.5 sm:p-1.5 overflow-hidden flex flex-col min-h-0">
          <div className="flex-1 grid grid-cols-6 sm:grid-cols-12 gap-0.5 sm:gap-1 h-full min-h-0 overflow-hidden">
            {DISPLAY_ROOTS.map(({ key: rootKey, label: rootLabel }) => {
              const isCurrentRoot = selectedRootKey === rootKey;

              return (
                <div
                  key={rootKey}
                  className={`flex flex-col rounded-lg p-0.5 border overflow-hidden h-full min-h-0 ${
                    isCurrentRoot 
                      ? 'bg-[#0f233d] border-amber-400/80 ring-1 ring-amber-400/50 shadow-md' 
                      : 'bg-[#081320] border-[#1d334e]'
                  }`}
                >
                  {/* Column Header (คีย์หลัก) */}
                  <button
                    onClick={() => handleRootClick(rootKey)}
                    className={`w-full h-5 sm:h-6 shrink-0 rounded text-center text-[9px] sm:text-xs font-black truncate border flex items-center justify-center transition-all active:scale-95 leading-none ${
                      isCurrentRoot 
                        ? 'bg-amber-400 text-slate-950 border-white shadow' 
                        : 'bg-[#050c16] text-amber-300 border-[#223b5c] hover:bg-[#091729]'
                    }`}
                    title={`คีย์ ${rootLabel} (แตะ 1 ครั้งเลือก • แตะซ้ำมีเสียง)`}
                  >
                    {rootLabel}
                  </button>

                  {/* 11 Chords in Column (พอดีจอ ห้ามล้นจอ) */}
                  <div className="flex-1 flex flex-col justify-between gap-0.5 pt-0.5 min-h-0 overflow-hidden">
                    {DISPLAY_TYPES.map(({ type }) => {
                      const displayChordName = `${rootLabel}${type}`;
                      const chordFullName = `${rootKey}${type}`;
                      const isCurrent =
                        activeChordName.toLowerCase() === chordFullName.toLowerCase() ||
                        activeChordName.toLowerCase() === displayChordName.toLowerCase();

                      return (
                        <button
                          key={type}
                          onClick={() => {
                            setSelectedRootKey(rootKey);
                            handleChordClick(rootKey, type);
                          }}
                          className={`flex-1 min-h-0 py-0 px-0.5 rounded text-[8px] xs:text-[9px] sm:text-[11px] font-bold text-center truncate flex items-center justify-center transition-all active:scale-90 border shadow-sm leading-none ${
                            isCurrent
                              ? 'bg-yellow-400 text-slate-950 font-black border-white ring-1 ring-white shadow'
                              : 'bg-[#0b1b2d] hover:bg-[#163354] text-slate-200 border-[#1a314b] hover:border-amber-400/60'
                          }`}
                          title={`${displayChordName} (แตะเล่นเสียง WAV ทันที)`}
                        >
                          <span className="truncate max-w-full">{displayChordName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* KEY-FIT VIEW: 1 Key at a time filling 100% of the screen */
        <div className="flex-1 flex flex-col justify-between p-2 sm:p-3 overflow-hidden gap-2">
          
          {/* 12 Root Keys Selector */}
          <div className="shrink-0 bg-[#07111e] p-2 rounded-xl border border-[#1b2f48]">
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
              <span className="font-bold text-amber-300">
                คีย์หลัก 12 คีย์:
              </span>
              <span className="text-[10px] text-slate-400">
                กำลังเลือก: <strong className="text-amber-300 font-bold">{activeRootObj.label}</strong>
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1 w-full">
              {DISPLAY_ROOTS.map(({ key: rootKey, label: rootLabel }) => {
                const isSelected = selectedRootKey === rootKey;
                return (
                  <button
                    key={rootKey}
                    onClick={() => handleRootClick(rootKey)}
                    className={`py-1.5 px-0.5 rounded-lg font-black text-xs sm:text-sm text-center transition-all active:scale-95 border ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-white ring-2 ring-white shadow font-black scale-102'
                        : 'bg-[#0a1728] hover:bg-[#132742] text-amber-200 border-[#203654]'
                    }`}
                  >
                    {rootLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 11 Chord Variations for the Selected Key (Fills remaining height) */}
          <div className="flex-1 flex flex-col justify-between bg-[#07111e] p-2 sm:p-3 rounded-xl border border-[#1b2f48] overflow-hidden">
            <div className="flex items-center justify-between text-xs text-slate-300 pb-1 border-b border-[#1b2f48]">
              <span className="font-bold text-sky-300">
                คอร์ดตระกูล {activeRootObj.label} (11 คอร์ด - แตะแล้วเล่นเสียงทันที):
              </span>
              <span className="text-[11px] text-amber-300 font-mono font-bold">
                WAV แท้ 100%
              </span>
            </div>

            {/* 11 Chords Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 sm:gap-2 flex-1 pt-2">
              {DISPLAY_TYPES.map(({ type, header }) => {
                const rootLabel = activeRootObj.label;
                const displayChordName = `${rootLabel}${type}`;
                const chordFullName = `${selectedRootKey}${type}`;
                const isCurrent =
                  activeChordName.toLowerCase() === chordFullName.toLowerCase() ||
                  activeChordName.toLowerCase() === displayChordName.toLowerCase();

                return (
                  <button
                    key={type}
                    onClick={() => handleChordClick(selectedRootKey, type)}
                    className={`rounded-xl flex flex-col items-center justify-center p-2 transition-all active:scale-95 border shadow-sm ${
                      isCurrent
                        ? 'bg-amber-400 text-slate-950 font-black border-white ring-2 ring-white shadow-md'
                        : 'bg-[#0d1e34] hover:bg-[#163052] text-amber-200 border-[#233d60] hover:border-amber-400/70'
                    }`}
                  >
                    <span className="text-base sm:text-xl font-black leading-tight">
                      {displayChordName}
                    </span>
                    <span className={`text-[10px] mt-0.5 leading-none ${
                      isCurrent ? 'text-slate-950 font-bold' : 'text-slate-400'
                    }`}>
                      {header}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
