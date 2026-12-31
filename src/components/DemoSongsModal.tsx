import React, { useState, useRef, useEffect } from 'react';
import { SongProject, GuitarChord } from '../types/guitar';
import { DEMO_PROJECTS } from '../data/guitarData';
import { globalGuitarEngine } from '../audio/GuitarAudioEngine';
import { Play, Pause, Check, Music, X, Disc, Sparkles } from 'lucide-react';

interface DemoSongsModalProps {
  onLoadSong: (song: SongProject, autoPlay?: boolean) => void;
  onClose: () => void;
}

export const DemoSongsModal: React.FC<DemoSongsModalProps> = ({
  onLoadSong,
  onClose,
}) => {
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);
  const [loadedSongId, setLoadedSongId] = useState<string | null>(null);
  const playbackTimerRef = useRef<number | null>(null);

  // Stop playback when unmounting
  useEffect(() => {
    return () => {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
      globalGuitarEngine.stopAllVoices();
    };
  }, []);

  // Play preview chord sequence
  const handlePlayPreview = (song: SongProject) => {
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }

    if (playingSongId === song.id) {
      setPlayingSongId(null);
      globalGuitarEngine.stopAllVoices();
      return;
    }

    setPlayingSongId(song.id);
    let step = 0;
    const chords = song.chords;
    if (!chords || chords.length === 0) return;

    // Play first chord immediately
    globalGuitarEngine.playChordSound(chords[0].name, 0.95);

    const intervalMs = Math.round((60 / song.bpm) * 1000 * 2); // 2 beats per chord
    playbackTimerRef.current = window.setInterval(() => {
      step = (step + 1) % chords.length;
      globalGuitarEngine.playChordSound(chords[step].name, 0.95);
    }, intervalMs);
  };

  const handleSelectSong = (song: SongProject) => {
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    setPlayingSongId(null);
    setLoadedSongId(song.id);
    // User requested: "เล่นเพลงสาธิตกลับมาหน้าแรกเล่นเครื่องดนตรีอัตโนมัติด้วย"
    onLoadSong(song, true);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center modal-safe-pad animate-in fade-in duration-100">
      <div className="bg-[#0f172a] border border-[#334155] rounded-2xl w-full max-w-lg max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden font-sans text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between p-3.5 border-b border-[#334155] bg-[#090f1d]">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎵</span>
            <div>
              <h3 className="text-sm font-black text-amber-300">
                เพลงสาธิต (Demo Songs 5 เพลง)
              </h3>
              <p className="text-[10px] text-slate-400">
                เลือกฟังตัวอย่างหรือโหลดมาเล่นบนกีตาร์ได้ทันที
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center active:scale-95 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Songs List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {DEMO_PROJECTS.map((song) => {
            const isPlaying = playingSongId === song.id;
            const isLoaded = loadedSongId === song.id;

            return (
              <div
                key={song.id}
                className={`p-3 rounded-xl border transition-all ${
                  isPlaying 
                    ? 'bg-[#182a47] border-amber-400/80 shadow-md ring-1 ring-amber-400/50' 
                    : 'bg-[#131d2e] border-[#223654] hover:border-slate-500'
                }`}
              >
                {/* Title & Artist */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      {song.title}
                    </h4>
                    <span className="text-[10px] text-slate-400">
                      ศิลปิน: {song.artist} • {song.bpm} BPM
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Preview Play/Stop */}
                    <button
                      onClick={() => handlePlayPreview(song)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all active:scale-95 ${
                        isPlaying 
                          ? 'bg-amber-400 text-slate-950 font-black shadow' 
                          : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700'
                      }`}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'หยุด' : 'ฟัง'}</span>
                    </button>

                    {/* Load Song */}
                    <button
                      onClick={() => handleSelectSong(song)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 transition-all active:scale-95 ${
                        isLoaded
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      }`}
                    >
                      {isLoaded ? <Check className="w-3.5 h-3.5" /> : null}
                      <span>{isLoaded ? 'โหลดแล้ว' : 'โหลดเล่น'}</span>
                    </button>
                  </div>
                </div>

                {/* Chords Sequence Badges */}
                <div className="flex items-center gap-1.5 pt-2 flex-wrap">
                  <span className="text-[10px] text-slate-400">คอร์ด:</span>
                  {song.chords.map((chord, cIdx) => (
                    <span
                      key={cIdx}
                      className="px-2 py-0.5 rounded text-[11px] font-black bg-[#0a1322] border border-[#263e63] text-yellow-300"
                    >
                      {chord.name}
                    </span>
                  ))}
                </div>

                {/* Lyrics snippet */}
                {song.lyrics && (
                  <p className="text-[10px] text-slate-400 font-mono mt-2 pt-1.5 border-t border-[#223654]/60 whitespace-pre-line leading-relaxed">
                    {song.lyrics}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#334155] bg-[#090f1d] flex items-center justify-between text-xs text-slate-400">
          <span>แตะ "โหลดเล่น" เพื่อฝึกดีดเพลงกับกีตาร์</span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold"
          >
            ปิด
          </button>
        </div>

      </div>
    </div>
  );
};
