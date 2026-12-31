import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DISPLAY_ROOTS, DISPLAY_TYPES } from '../audio/guitarSoundBank';
import { globalGuitarEngine } from '../audio/GuitarAudioEngine';
import { GuitarChord } from '../types/guitar';
import { VolumeX, CheckCircle, Disc, Columns3, Layers, ZoomIn, ZoomOut } from 'lucide-react';

export interface ChordMatrixBarProps {
  activeChordName: string;
  onSelectChord: (chord: GuitarChord) => void;
  onStopSound?: () => void;
}

export const ChordMatrixBar: React.FC<ChordMatrixBarProps> = ({
  activeChordName,
  onSelectChord,
  onStopSound,
}) => {
  // Selected root key (order: C, B, Bb, A, Ab, G, F#, F, E, Eb, D, Db)
  const [selectedRoot, setSelectedRoot] = useState<string>('C');

  // Track root tap count: 1st tap selects root SILENTLY, 2nd tap plays sound
  const lastTappedRootRef = useRef<string | null>('C');

  // Layout View Mode:
  // 'fit-screen': Ultra-lightweight default, 12 roots in compact grid + chords below (0 scroll, 100% fit)
  // 'stacked-vertical': 12 roots C, B, Bb... stacked vertically with zoomed-out compact chord chips
  // 'dense-132': Zoomed-out high-density overview of all 132 chords
  const [viewMode, setViewMode] = useState<'fit-screen' | 'stacked-vertical' | 'dense-132'>('fit-screen');

  const [loadProgress, setLoadProgress] = useState<{ loaded: number; total: number; isComplete: boolean }>(
    globalGuitarEngine.getLoadStatus()
  );
  const [selectedRhythm, setSelectedRhythm] = useState<number | 'none'>('none');
  const [isRhythmPlaying, setIsRhythmPlaying] = useState<boolean>(false);
  const rhythmTimerRef = useRef<number | null>(null);

  // Subscribe to audio preload progress
  useEffect(() => {
    const unsub = globalGuitarEngine.onPreloadProgress((loaded, total) => {
      setLoadProgress({
        loaded,
        total,
        isComplete: loaded >= total && total > 0,
      });
    });
    return unsub;
  }, []);

  /**
   * Root Key Click Handler
   * Requirement: "เมื่อคีย์หลัก ยังไม่ต้องมีเสียงสิ เว้นแต่กด คียหลัก อีกรอบ ในตระกูลตัวเอง"
   * - 1st tap on a new root: Selects family SILENTLY (No sound!).
   * - 2nd tap on the SAME active root: Plays root chord sound!
   */
  const handleRootClick = useCallback((rootKey: string) => {
    if (selectedRoot !== rootKey) {
      // 1st Tap: Switch family silently without sound
      setSelectedRoot(rootKey);
      lastTappedRootRef.current = rootKey;
    } else {
      // 2nd Tap on same root: Play root major chord WAV sound
      const rootLabel = DISPLAY_ROOTS.find(r => r.key === rootKey)?.label || rootKey;
      globalGuitarEngine.playChordSound(rootKey, 0.95);

      const newChordObj: GuitarChord = {
        id: rootKey.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: rootLabel,
        frets: [-1, 0, 2, 2, 1, 0],
        color: '#f59e0b',
      };
      onSelectChord(newChordObj);
    }
  }, [selectedRoot, onSelectChord]);

  /**
   * Chord Variation Click Handler (m, 6, 7, maj7, dim...)
   * Plays WAV file immediately and activates chord
   */
  const handleChordClick = useCallback((rootKey: string, type: string) => {
    const rootLabel = DISPLAY_ROOTS.find(r => r.key === rootKey)?.label || rootKey;
    const chordFullName = `${rootKey}${type}`;
    const displayChordName = `${rootLabel}${type}`;

    // Play WAV file directly
    globalGuitarEngine.playChordSound(chordFullName, 0.95);

    const newChordObj: GuitarChord = {
      id: chordFullName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      name: displayChordName,
      frets: [-1, 0, 2, 2, 1, 0],
      color: '#f59e0b',
    };

    onSelectChord(newChordObj);
  }, [onSelectChord]);

  // Stop all audio
  const handleStop = () => {
    globalGuitarEngine.stopAllVoices();
    if (rhythmTimerRef.current) {
      clearInterval(rhythmTimerRef.current);
      rhythmTimerRef.current = null;
    }
    setIsRhythmPlaying(false);
    if (onStopSound) onStopSound();
  };

  // Rhythm strum simulation
  const handleRhythmSelect = (rhythm: number | 'none') => {
    setSelectedRhythm(rhythm);
    if (rhythmTimerRef.current) {
      clearInterval(rhythmTimerRef.current);
      rhythmTimerRef.current = null;
    }

    if (rhythm === 'none') {
      setIsRhythmPlaying(false);
      return;
    }

    setIsRhythmPlaying(true);
    const intervalMs = Math.max(350, 1100 - rhythm * 95);
    rhythmTimerRef.current = window.setInterval(() => {
      globalGuitarEngine.playChordSound(activeChordName, 0.9);
    }, intervalMs);
  };

  useEffect(() => {
    return () => {
      if (rhythmTimerRef.current) clearInterval(rhythmTimerRef.current);
    };
  }, []);

  const activeRootObj = DISPLAY_ROOTS.find(r => r.key === selectedRoot) || DISPLAY_ROOTS[0];

  return (
    <div className="w-full bg-[#121b2a] border border-[#26374f] rounded-xl p-2 sm:p-3 text-stone-100 font-sans select-none space-y-2">
      
      {/* 
        ========================================================================
        HEADER: Title, Active Chord, Stop Sound & Layout Switcher (Ultra Lightweight)
        ========================================================================
      */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-[#26374f] text-xs">
        
        {/* Left: Title & Active Chord */}
        <div className="flex items-center gap-1.5">
          <span className="font-black text-amber-300 text-xs sm:text-sm flex items-center gap-1">
            <span>🎸</span> แท่งคอร์ด 132 พอดีจอ
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#08101d] border border-amber-500/50 font-black text-amber-300 text-xs">
            {activeChordName}
          </span>
        </div>

        {/* Center: View Mode Toggle */}
        <div className="flex items-center bg-[#09111c] p-0.5 rounded-lg border border-[#22334a]">
          <button
            onClick={() => setViewMode('fit-screen')}
            className={`px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-black transition-all ${
              viewMode === 'fit-screen'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
            title="12 คีย์พอดีจอมือถือ (กด 1 ครั้งเลือกคีย์, กดซ้ำมีเสียง)"
          >
            พอดีจอ (Fit)
          </button>

          <button
            onClick={() => setViewMode('stacked-vertical')}
            className={`px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-black transition-all ${
              viewMode === 'stacked-vertical'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
            title="แท่ง C, B, Bb... ซ้อนกันแนวตั้ง"
          >
            ซ้อนแนวตั้ง (C, B...)
          </button>

          <button
            onClick={() => setViewMode('dense-132')}
            className={`px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-black transition-all ${
              viewMode === 'dense-132'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
            title="ซูมออกเห็นครบ 132 คอร์ด"
          >
            ซูมออก 132
          </button>
        </div>

        {/* Right: Stop Sound & Strum Preview */}
        <div className="flex items-center gap-1.5">
          {/* Rhythm Strum */}
          <div className="hidden sm:flex items-center gap-0.5 bg-[#09111c] px-1.5 py-0.5 rounded-lg border border-[#22334a]">
            <Disc className={`w-3 h-3 ${isRhythmPlaying ? 'animate-spin text-amber-400' : 'text-slate-400'}`} />
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                onClick={() => handleRhythmSelect(num)}
                className={`w-4 h-4 rounded text-[9px] font-bold ${
                  selectedRhythm === num ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => handleRhythmSelect('none')}
              className={`px-1 text-[9px] ${selectedRhythm === 'none' ? 'text-amber-300 font-bold' : 'text-slate-500'}`}
            >
              Off
            </button>
          </div>

          {/* Stop Sound */}
          <button
            onClick={handleStop}
            className="flex items-center gap-1 px-2 py-1 bg-red-900/90 hover:bg-red-800 text-red-100 rounded-lg text-[11px] font-bold border border-red-700/60 active:scale-95"
            title="หยุดเสียงทั้งหมด"
          >
            <VolumeX className="w-3 h-3" />
            <span>หยุด</span>
          </button>
        </div>

      </div>

      {/* 
        ========================================================================
        MODE 1 (DEFAULT): FIT SCREEN (No scrollview, fits 100% mobile viewport)
        12 Roots stacked in 6 cols x 2 rows (C, B, Bb, A, Ab, G, F#, F, E, Eb, D, Db)
        Tapping root: 1st tap is SILENT, 2nd tap plays root chord WAV sound!
        ========================================================================
      */}
      {viewMode === 'fit-screen' && (
        <div className="space-y-2">
          
          {/* 1. 12 ROOTS GRID (6 cols x 2 rows = 12 roots) */}
          <div>
            <div className="flex items-center justify-between text-[10px] text-slate-300 mb-1">
              <span className="font-bold text-amber-300">
                1. คีย์หลัก (C, B, Bb, A... แตะ 1 ครั้งเลือกคีย์, แตะซ้ำมีเสียง):
              </span>
              <span className="text-[9px] text-slate-400">
                คีย์ที่เลือก: <strong className="text-amber-300 font-black">{activeRootObj.label}</strong>
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1 w-full">
              {DISPLAY_ROOTS.map(({ key: rootKey, label: rootLabel }) => {
                const isSelected = selectedRoot === rootKey;
                return (
                  <button
                    key={rootKey}
                    onClick={() => handleRootClick(rootKey)}
                    className={`py-1.5 px-1 rounded-lg font-black text-xs sm:text-sm text-center transition-all active:scale-95 border ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-white shadow-sm font-black'
                        : 'bg-[#0a1422] hover:bg-[#16273d] text-amber-200 border-[#22354c]'
                    }`}
                  >
                    <span>{rootLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 11 CHORDS IN THE SELECTED FAMILY (Zoomed-out compact grid, fits 100% screen) */}
          <div className="pt-1 border-t border-[#26374f]/70">
            <div className="flex items-center justify-between text-[10px] text-slate-300 mb-1">
              <span>
                2. คอร์ดตระกูล <strong className="text-amber-300">{activeRootObj.label}</strong> (แตะแล้วมีเสียงทันที):
              </span>
              <span className="text-[9px] text-slate-400">11 รูปแบบคอร์ด</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-1 w-full">
              {DISPLAY_TYPES.map(({ type, header }) => {
                const rootLabel = activeRootObj.label;
                const displayChordName = `${rootLabel}${type}`;
                const chordFullName = `${selectedRoot}${type}`;
                const isCurrent = 
                  activeChordName.toLowerCase() === chordFullName.toLowerCase() ||
                  activeChordName.toLowerCase() === displayChordName.toLowerCase();

                return (
                  <button
                    key={type}
                    onClick={() => handleChordClick(selectedRoot, type)}
                    className={`py-1.5 px-1 rounded-lg flex flex-col items-center justify-center transition-all active:scale-95 border ${
                      isCurrent
                        ? 'bg-yellow-400 text-slate-950 border-yellow-300 ring-2 ring-white font-black shadow-sm'
                        : 'bg-[#091524] hover:bg-[#152a42] text-amber-200 border-[#1f354e]'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-black leading-tight">
                      {displayChordName}
                    </span>
                    <span className={`text-[8px] sm:text-[9px] mt-0.5 leading-none ${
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

      {/* 
        ========================================================================
        MODE 2: STACKED VERTICAL (C, B, Bb, A... ซ้อนกันแนวตั้ง ไม่มี Scrollview หนัก)
        Lightweight vertical rows where keys stack, tapping root selects/plays,
        and its chords appear right there in a zoom-out mini layout
        ========================================================================
      */}
      {viewMode === 'stacked-vertical' && (
        <div className="space-y-1.5">
          <div className="text-[10px] text-slate-300 flex items-center justify-between px-1">
            <span>
              💡 <strong>แท่งแนวตั้ง C, B, Bb... ซ้อนกัน:</strong> แตะ 1 ครั้งเลือกคีย์ แตะซ้ำมีเสียง
            </span>
            <span className="text-amber-300 font-bold text-[9px]">เบา ไม่กระตุก</span>
          </div>

          <div className="space-y-1 max-h-[460px] overflow-y-auto pr-0.5 scrollbar-thin scrollbar-thumb-slate-700">
            {DISPLAY_ROOTS.map(({ key: rootKey, label: rootLabel }) => {
              const isSelected = selectedRoot === rootKey;

              return (
                <div
                  key={rootKey}
                  className={`rounded-lg p-1.5 transition-all border ${
                    isSelected
                      ? 'bg-[#18273d] border-amber-400/80'
                      : 'bg-[#0c1523] border-[#22354c]'
                  }`}
                >
                  {/* Root Row Bar */}
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <button
                      onClick={() => handleRootClick(rootKey)}
                      className={`px-3 py-1 rounded-md font-black text-xs flex items-center gap-1.5 transition-all active:scale-95 ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-[#08101a] hover:bg-[#16273d] text-amber-200 border border-[#22354c]'
                      }`}
                    >
                      <span>คีย์ {rootLabel}</span>
                      {isSelected && <span className="text-[9px] font-normal">(เลือกอยู่ - กดซ้ำเพื่อดีด)</span>}
                    </button>

                    <span className="text-[9px] text-slate-400">
                      11 คอร์ด
                    </span>
                  </div>

                  {/* 11 Chord mini-chips for this root (Zoomed-out, fits screen) */}
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-11 gap-1 w-full">
                    {DISPLAY_TYPES.map(({ type, header }) => {
                      const displayChordName = `${rootLabel}${type}`;
                      const chordFullName = `${rootKey}${type}`;
                      const isCurrent = 
                        activeChordName.toLowerCase() === chordFullName.toLowerCase() ||
                        activeChordName.toLowerCase() === displayChordName.toLowerCase();

                      return (
                        <button
                          key={type}
                          onClick={() => {
                            if (selectedRoot !== rootKey) setSelectedRoot(rootKey);
                            handleChordClick(rootKey, type);
                          }}
                          className={`py-1 px-1 rounded text-center transition-all active:scale-95 border ${
                            isCurrent
                              ? 'bg-yellow-400 text-slate-950 font-black border-white'
                              : 'bg-[#08121f] hover:bg-[#132439] text-amber-200 border-[#1c3048]'
                          }`}
                        >
                          <span className="text-[10px] sm:text-xs font-black block leading-none">
                            {displayChordName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 
        ========================================================================
        MODE 3: DENSE 132 OVERVIEW (Zoomed-out so all 132 chords fit)
        ========================================================================
      */}
      {viewMode === 'dense-132' && (
        <div className="space-y-1">
          <div className="text-[10px] text-slate-400 flex items-center justify-between px-1">
            <span>ซูมออก 132 คอร์ด (C, B, Bb, A...): แตะคอร์ดใดก็ได้เพื่อดีดทันที</span>
            <span className="text-amber-300 font-bold">{loadProgress.loaded}/168 WAV</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1 max-h-[460px] overflow-y-auto pr-0.5 scrollbar-thin scrollbar-thumb-slate-700">
            {DISPLAY_ROOTS.map(({ key: rootKey, label: rootLabel }) => (
              <div key={rootKey} className="bg-[#091320] border border-[#1e3046] rounded-lg p-1 space-y-0.5">
                <button
                  onClick={() => handleRootClick(rootKey)}
                  className="w-full text-center py-0.5 text-[10px] font-black text-amber-300 bg-[#060c14] rounded border border-[#22354c] mb-0.5"
                >
                  คีย์ {rootLabel}
                </button>

                <div className="grid grid-cols-2 gap-0.5">
                  {DISPLAY_TYPES.map(({ type }) => {
                    const displayChordName = `${rootLabel}${type}`;
                    const chordFullName = `${rootKey}${type}`;
                    const isCurrent = 
                      activeChordName.toLowerCase() === chordFullName.toLowerCase() ||
                      activeChordName.toLowerCase() === displayChordName.toLowerCase();

                    return (
                      <button
                        key={type}
                        onClick={() => handleChordClick(rootKey, type)}
                        className={`py-0.5 px-0.5 rounded text-[9px] font-black text-center truncate ${
                          isCurrent
                            ? 'bg-yellow-400 text-slate-950'
                            : 'bg-[#0f1d2e] hover:bg-[#1a2f47] text-slate-200'
                        }`}
                      >
                        {displayChordName}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Hint */}
      <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1 border-t border-[#26374f] px-0.5">
        <span>
          💡 <strong>คีย์หลัก (12 Roots):</strong> แตะ 1 ครั้งเลือกคีย์ (ไม่มีเสียง) • แตะซ้ำมีเสียง • คอร์ดดีดทันที
        </span>
        <span className="text-amber-300 font-bold">
          {activeChordName}
        </span>
      </div>

    </div>
  );
};
