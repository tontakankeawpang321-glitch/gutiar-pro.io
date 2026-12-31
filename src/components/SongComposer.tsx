import React, { useState, useEffect, useRef } from 'react';
import { GuitarChord, NoteEvent, SongProject } from '../types/guitar';
import { 
  Octave, 
  CHROMATIC_NOTES, 
  NoteDefinition, 
  DISPLAY_ROOTS, 
  DISPLAY_TYPES 
} from '../audio/guitarSoundBank';
import { globalGuitarEngine } from '../audio/GuitarAudioEngine';
import { 
  Play, Square, Trash2, Save, Download, 
  Music, Clock, X, RotateCcw, 
  ListMusic, Check, FileDown, Repeat, Columns3, Loader2
} from 'lucide-react';

interface SongComposerProps {
  currentProject: SongProject;
  onUpdateProject: (updated: Partial<SongProject>) => void;
  availableChords: GuitarChord[];
  onClose: () => void;
  onSaveCurrentProject?: () => void;
}

// Preset melody songs for instant note-based playback
const PRESET_SONGS: { name: string; bpm: number; notes: { octave: Octave; note: string; solfege: string; duration: number }[] }[] = [
  {
    name: 'หนูมาลี (Mary Lamb)',
    bpm: 95,
    notes: [
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 2 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 2 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'G', solfege: 'Sol', duration: 1 },
      { octave: 'Medium', note: 'G', solfege: 'Sol', duration: 2 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 3 },
    ]
  },
  {
    name: 'สุขสันต์วันเกิด (HBD)',
    bpm: 100,
    notes: [
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 0.75 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 0.25 },
      { octave: 'Low', note: 'A', solfege: 'La', duration: 1 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Low', note: 'B', solfege: 'Si', duration: 2 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 0.75 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 0.25 },
      { octave: 'Low', note: 'A', solfege: 'La', duration: 1 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 2 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 0.75 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 0.25 },
      { octave: 'Medium', note: 'G', solfege: 'Sol', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Low', note: 'B', solfege: 'Si', duration: 1 },
      { octave: 'Low', note: 'A', solfege: 'La', duration: 1 },
      { octave: 'Medium', note: 'F', solfege: 'Fa', duration: 0.75 },
      { octave: 'Medium', note: 'F', solfege: 'Fa', duration: 0.25 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 2.5 },
    ]
  },
  {
    name: 'คอร์ดอะคูสติก (Acoustic)',
    bpm: 90,
    notes: [
      { octave: 'Low', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'Medium', note: 'G', solfege: 'Sol', duration: 1 },
      { octave: 'High', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Low', note: 'A', solfege: 'La', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'Medium', note: 'E', solfege: 'Mi', duration: 1 },
      { octave: 'High', note: 'A', solfege: 'La', duration: 1 },
      { octave: 'Low', note: 'F', solfege: 'Fa', duration: 1 },
      { octave: 'Low', note: 'A', solfege: 'La', duration: 1 },
      { octave: 'Medium', note: 'C', solfege: 'Do', duration: 1 },
      { octave: 'High', note: 'F', solfege: 'Fa', duration: 1 },
      { octave: 'Low', note: 'G', solfege: 'Sol', duration: 1 },
      { octave: 'Low', note: 'B', solfege: 'Si', duration: 1 },
      { octave: 'Medium', note: 'D', solfege: 'Re', duration: 1 },
      { octave: 'High', note: 'G', solfege: 'Sol', duration: 2 },
    ]
  }
];

export const SongComposer: React.FC<SongComposerProps> = ({
  currentProject,
  onUpdateProject,
  availableChords,
  onClose,
  onSaveCurrentProject,
}) => {
  // Navigation tab: 'notes' (note-by-note composer) or 'chords' (132 chords composer)
  const [activeTab, setActiveTab] = useState<'notes' | 'chords'>('notes');
  
  // Note Builder states
  const [selectedOctave, setSelectedOctave] = useState<Octave>('Medium');
  const [selectedDuration, setSelectedDuration] = useState<number>(1.0); // 1 beat

  // 132 Chords Builder states
  const [selectedChordRoot, setSelectedChordRoot] = useState<string>('C');
  const [selectedChordDuration, setSelectedChordDuration] = useState<number>(4.0); // 4 beats (1 bar)
  const [chordViewMode, setChordViewMode] = useState<'single-key' | 'all-132'>('single-key');

  // Playback states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackTime, setPlaybackTime] = useState<number>(0);
  const [bpm, setBpm] = useState<number>(currentProject.bpm || 90);
  const [loopPlayback, setLoopPlayback] = useState<boolean>(false);

  // Save & Export states
  const [isExportingAudio, setIsExportingAudio] = useState<boolean>(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  const animFrameRef = useRef<number | null>(null);
  const playbackStartTimeRef = useRef<number>(0);
  const playedNoteIdsRef = useRef<Set<string>>(new Set());

  // Calculate total duration based on notes list
  const totalDuration = currentProject.events.reduce((max, e) => Math.max(max, e.time + e.duration), 0);

  // Play note sound preview strictly from authentic WAV file
  const previewNote = (octave: Octave, noteName: string) => {
    globalGuitarEngine.playNote(octave, noteName, 0.95);
  };

  // Add note to project
  const handleAddNote = (octave: Octave, noteDef: NoteDefinition, durationBeats: number = selectedDuration) => {
    previewNote(octave, noteDef.name);

    const secondsPerBeat = 60 / bpm;
    const durationSeconds = durationBeats * secondsPerBeat;

    let nextStartTime = 0;
    if (currentProject.events.length > 0) {
      const last = currentProject.events[currentProject.events.length - 1];
      nextStartTime = last.time + last.duration;
    }

    const newEvent: NoteEvent = {
      id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'note',
      octave,
      noteName: noteDef.name,
      solfege: noteDef.solfege,
      time: nextStartTime,
      duration: durationSeconds,
      velocity: 0.95,
    };

    onUpdateProject({
      events: [...currentProject.events, newEvent],
      bpm,
    });
  };

  // Add 132 Chord to project
  const handleAdd132Chord = (rootKey: string, type: string) => {
    const rootLabel = DISPLAY_ROOTS.find((r) => r.key === rootKey)?.label || rootKey;
    const chordFullName = `${rootKey}${type}`;
    const displayChordName = `${rootLabel}${type}`;

    // Play authentic WAV chord sound
    globalGuitarEngine.playChordSound(chordFullName, 0.95);

    const secondsPerBeat = 60 / bpm;
    const durationSeconds = selectedChordDuration * secondsPerBeat;

    let nextStartTime = 0;
    if (currentProject.events.length > 0) {
      const last = currentProject.events[currentProject.events.length - 1];
      nextStartTime = last.time + last.duration;
    }

    const newEvent: NoteEvent = {
      id: `chord_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'chord',
      chordName: displayChordName,
      time: nextStartTime,
      duration: durationSeconds,
      velocity: 0.95,
    };

    onUpdateProject({
      events: [...currentProject.events, newEvent],
      bpm,
    });
  };

  // Remove single note by index
  const handleRemoveEvent = (index: number) => {
    const updated = [...currentProject.events];
    updated.splice(index, 1);

    let runningTime = 0;
    const recalculated = updated.map((evt) => {
      const revised = { ...evt, time: runningTime };
      runningTime += evt.duration;
      return revised;
    });

    onUpdateProject({ events: recalculated });
  };

  // Clear all notes
  const handleClearAll = () => {
    stopPlayback();
    onUpdateProject({ events: [] });
  };

  // Load Preset Song
  const handleLoadPreset = (presetIndex: number) => {
    stopPlayback();
    const preset = PRESET_SONGS[presetIndex];
    if (!preset) return;

    const secondsPerBeat = 60 / preset.bpm;
    let runningTime = 0;

    const events: NoteEvent[] = preset.notes.map((n, idx) => {
      const durationSeconds = n.duration * secondsPerBeat;
      const evt: NoteEvent = {
        id: `preset_${idx}_${Date.now()}`,
        type: 'note',
        octave: n.octave,
        noteName: n.note,
        solfege: n.solfege,
        time: runningTime,
        duration: durationSeconds,
        velocity: 0.95,
      };
      runningTime += durationSeconds;
      return evt;
    });

    setBpm(preset.bpm);
    onUpdateProject({
      title: preset.name,
      bpm: preset.bpm,
      events,
    });
  };

  // Stop Playback
  const stopPlayback = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    globalGuitarEngine.stopAllVoices();
    setIsPlaying(false);
    setPlaybackTime(0);
    playedNoteIdsRef.current.clear();
  };

  // Playback Loop
  const togglePlayback = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    if (currentProject.events.length === 0) {
      handleLoadPreset(0);
      return;
    }

    setIsPlaying(true);
    playedNoteIdsRef.current.clear();
    const startTime = Date.now();
    playbackStartTimeRef.current = startTime;

    const tick = () => {
      const now = Date.now();
      const elapsed = (now - playbackStartTimeRef.current) / 1000;
      setPlaybackTime(elapsed);

      // Check if finished
      if (elapsed >= totalDuration + 0.3) {
        if (loopPlayback) {
          playedNoteIdsRef.current.clear();
          playbackStartTimeRef.current = Date.now();
          animFrameRef.current = requestAnimationFrame(tick);
        } else {
          stopPlayback();
        }
        return;
      }

      // Schedule notes that hit the playhead
      currentProject.events.forEach((evt) => {
        if (!playedNoteIdsRef.current.has(evt.id) && evt.time <= elapsed + 0.05) {
          playedNoteIdsRef.current.add(evt.id);
          const delay = Math.max(0, evt.time - elapsed);

          if (evt.type === 'chord' && evt.chordName) {
            globalGuitarEngine.playChordSound(evt.chordName, evt.velocity, delay);
          } else if (evt.octave && evt.noteName) {
            globalGuitarEngine.playNote(evt.octave, evt.noteName, evt.velocity, delay);
          } else if (evt.stringIndex !== undefined && evt.fret !== undefined) {
            globalGuitarEngine.playString(evt.stringIndex, evt.fret, evt.velocity, delay);
          }
        }
      });

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
  };

  // Save current project (บันทึกเพลง)
  const handleSaveProject = () => {
    if (onSaveCurrentProject) {
      onSaveCurrentProject();
    } else {
      try {
        const saved = localStorage.getItem('real_guitar_projects');
        const list: SongProject[] = saved ? JSON.parse(saved) : [];
        const exists = list.some((p) => p.id === currentProject.id);
        const updated = exists
          ? list.map((p) => (p.id === currentProject.id ? { ...currentProject, updatedAt: new Date().toISOString() } : p))
          : [{ ...currentProject, updatedAt: new Date().toISOString() }, ...list];
        localStorage.setItem('real_guitar_projects', JSON.stringify(updated));
      } catch (err) {
        console.error('Save failed', err);
      }
    }

    setSaveSuccessMessage('บันทึกสำเร็จ!');
    setTimeout(() => setSaveSuccessMessage(null), 2500);
  };

  // Export Project (.guitarproj JSON)
  const handleExportProjectJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(currentProject, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${currentProject.title.replace(/\s+/g, '_') || 'Song'}.guitarproj`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setSaveSuccessMessage('ดาวน์โหลดโปรเจกต์แล้ว!');
    setTimeout(() => setSaveSuccessMessage(null), 2500);
  };

  // Export Audio (.WAV)
  const handleExportAudioWav = async () => {
    if (currentProject.events.length === 0) {
      setSaveSuccessMessage('กรุณาเพิ่มโน้ตหรือคอร์ดก่อนส่งออก');
      setTimeout(() => setSaveSuccessMessage(null), 2500);
      return;
    }

    setIsExportingAudio(true);
    globalGuitarEngine.startAudioRecording();

    const maxTime = Math.max(...currentProject.events.map((e) => e.time + e.duration), 2);
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed > maxTime + 0.8) {
        clearInterval(interval);
        finishAudioExport();
        return;
      }

      currentProject.events.forEach((evt) => {
        if (Math.abs(evt.time - elapsed) < 0.035) {
          if (evt.type === 'chord' && evt.chordName) {
            globalGuitarEngine.playChordSound(evt.chordName, evt.velocity);
          } else if (evt.octave && evt.noteName) {
            globalGuitarEngine.playNote(evt.octave, evt.noteName, evt.velocity);
          } else if (evt.stringIndex !== undefined && evt.fret !== undefined) {
            globalGuitarEngine.playString(evt.stringIndex, evt.fret, evt.velocity);
          }
        }
      });
    }, 25);

    const finishAudioExport = async () => {
      const blob = await globalGuitarEngine.stopAudioRecording();
      setIsExportingAudio(false);

      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(currentProject.title || 'Song').replace(/\s+/g, '_')}_Audio.wav`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setSaveSuccessMessage('ส่งออกเสียง .WAV สำเร็จ!');
        setTimeout(() => setSaveSuccessMessage(null), 2500);
      }
    };
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      globalGuitarEngine.stopAllVoices();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#070e1a] flex flex-col w-full h-dvh overflow-hidden font-sans text-stone-100 select-none animate-fadeIn safe-px">
      
      {/* 1. TOP HEADER (เต็มจอ กระชับ บันทึก และ ส่งออก อยู่ในหน้านี้เลย) */}
      <div className="min-h-12 py-1.5 pt-[calc(env(safe-area-inset-top,0px)+0.375rem)] px-3 sm:px-4 bg-[#0d1626] border-b border-[#1e2f47] flex items-center justify-between shrink-0 gap-2">
        
        {/* Title and Song Name */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-xl bg-amber-500 text-slate-950 font-black shadow shrink-0">
            <Music className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={currentProject.title}
            onChange={(e) => onUpdateProject({ title: e.target.value })}
            className="bg-transparent font-black text-sm text-amber-300 border-b border-transparent hover:border-amber-500/50 focus:border-amber-400 focus:outline-none transition-all truncate max-w-[130px] sm:max-w-[200px]"
            title="แตะเพื่อแก้ไขชื่อเพลง"
            placeholder="ชื่อเพลง..."
          />
        </div>

        {/* Save & Export Actions (บันทึก และ ส่งออก อยู่ในหน้านี้) */}
        <div className="flex items-center gap-1.5 shrink-0">
          
          {/* Notification feedback */}
          {saveSuccessMessage && (
            <span className="hidden xs:inline-block text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-1 rounded-lg border border-emerald-700 animate-fadeIn">
              {saveSuccessMessage}
            </span>
          )}

          {/* Save Button */}
          <button
            onClick={handleSaveProject}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all active:scale-95"
            title="บันทึกเพลง (Save)"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="text-[11px] sm:text-xs">บันทึก</span>
          </button>

          {/* Export Audio WAV Button */}
          <button
            onClick={handleExportAudioWav}
            disabled={isExportingAudio}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow transition-all active:scale-95"
            title="ส่งออกไฟล์เสียง .WAV แท้"
          >
            {isExportingAudio ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="text-[11px] sm:text-xs">{isExportingAudio ? 'กำลังอัด...' : 'ส่งออก WAV'}</span>
          </button>

          {/* Export Project File (.guitarproj) */}
          <button
            onClick={handleExportProjectJson}
            className="p-1.5 rounded-xl bg-[#131f33] hover:bg-slate-700 text-slate-300 border border-[#26374f] transition-all active:scale-95 flex items-center justify-center"
            title="ดาวน์โหลดไฟล์โปรเจกต์ .guitarproj"
          >
            <FileDown className="w-4 h-4" />
          </button>

          {/* Close Modal */}
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#1b273b] hover:bg-red-900/80 hover:text-red-200 text-slate-300 transition-colors ml-1"
            title="ปิดหน้าจอ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* 2. COMPOSER TABS & PRESETS */}
      <div className="h-10 px-3 sm:px-4 bg-[#0a1220] border-b border-[#1b2b42] flex items-center justify-between gap-2 shrink-0">
        
        {/* Tab selector */}
        <div className="flex items-center gap-1 bg-[#060b13] p-0.5 rounded-xl border border-[#1b2b42]">
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-1 rounded-lg font-black text-xs transition-all flex items-center gap-1.5 ${
              activeTab === 'notes'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title="แต่งทีละโน้ต"
          >
            <Music className="w-3.5 h-3.5" />
            <span>โน้ต</span>
          </button>

          <button
            onClick={() => setActiveTab('chords')}
            className={`px-3 py-1 rounded-lg font-black text-xs transition-all flex items-center gap-1.5 ${
              activeTab === 'chords'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title="เพิ่มคอร์ด 132 คอร์ด"
          >
            <ListMusic className="w-3.5 h-3.5" />
            <span>132 คอร์ด</span>
          </button>
        </div>

        {/* Preset Songs */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {PRESET_SONGS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleLoadPreset(idx)}
              className="px-2 py-1 bg-[#131f33] hover:bg-sky-600 hover:text-white border border-[#26374f] text-slate-300 rounded-lg text-[10px] font-bold transition-all shrink-0"
              title={`โหลดเพลง: ${p.name}`}
            >
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>

      </div>

      {/* 3. MAIN WORKSPACE (Scrollable for maximum room) */}
      <div className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-2.5 scrollbar-thin scrollbar-thumb-slate-700">
        
        {/* TAB 1: NOTE INPUT PALETTE */}
        {activeTab === 'notes' && (
          <div className="bg-[#0f1b2d] border border-[#1e2f47] rounded-2xl p-2.5 sm:p-3 space-y-2 shadow-xl">
            
            {/* Octave & Duration Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#1e2f47]">
              
              {/* Octave Selection */}
              <div className="flex items-center gap-1">
                {(['Low', 'Medium', 'High'] as Octave[]).map((oct) => (
                  <button
                    key={oct}
                    onClick={() => setSelectedOctave(oct)}
                    className={`px-2.5 py-1 rounded-lg font-black text-xs transition-all ${
                      selectedOctave === oct
                        ? 'bg-sky-500 text-slate-950 shadow-md ring-1 ring-sky-300'
                        : 'bg-[#08101d] text-slate-300 hover:text-white border border-[#1e2f47]'
                    }`}
                    title={oct === 'Low' ? 'เสียงทุ้ม' : oct === 'Medium' ? 'เสียงกลาง' : 'เสียงสูง'}
                  >
                    {oct === 'Medium' ? 'Mid' : oct}
                  </button>
                ))}
              </div>

              {/* Duration / Beat Selector */}
              <div className="flex items-center gap-1">
                {[
                  { label: '1', val: 1.0, title: '1 จังหวะ' },
                  { label: '½', val: 0.5, title: 'ครึ่งจังหวะ' },
                  { label: '2', val: 2.0, title: '2 จังหวะ' },
                  { label: '4', val: 4.0, title: '4 จังหวะ' },
                ].map((dur) => (
                  <button
                    key={dur.val}
                    onClick={() => setSelectedDuration(dur.val)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      selectedDuration === dur.val
                        ? 'bg-amber-400 text-slate-950 font-black'
                        : 'bg-[#08101d] text-slate-400 hover:text-white border border-[#1e2f47]'
                    }`}
                    title={dur.title}
                  >
                    {dur.label}
                  </button>
                ))}
              </div>

            </div>

            {/* 12 Note Buttons with Authentic WAV Audio */}
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5 pt-0.5">
              {CHROMATIC_NOTES.map((noteDef) => {
                const isAccidental = noteDef.isSharp;
                return (
                  <button
                    key={noteDef.name}
                    onClick={() => handleAddNote(selectedOctave, noteDef, selectedDuration)}
                    className={`group flex flex-col items-center justify-center py-2 px-1 rounded-xl border transition-all transform active:scale-95 shadow-sm ${
                      isAccidental
                        ? 'bg-[#060c17] hover:bg-[#131f33] text-amber-300 border-[#26374f] hover:border-amber-400'
                        : 'bg-gradient-to-b from-[#131f33] to-[#0a1220] hover:from-[#1e2f47] hover:to-[#131f33] text-white border-sky-500/40 hover:border-sky-400'
                    }`}
                    title={`${noteDef.name} (${noteDef.solfege})`}
                  >
                    <span className="text-base sm:text-lg font-black leading-none">
                      {noteDef.name}
                    </span>
                    <span className="text-[10px] font-bold text-sky-300 mt-0.5">
                      {noteDef.solfege}
                    </span>
                  </button>
                );
              })}
            </div>

          </div>
        )}

        {/* TAB 2: 132 CHORDS INPUT PALETTE (สามารถเพิ่มคอร์ดในการแต่งเพลง 132 คอร์ดด้วย) */}
        {activeTab === 'chords' && (
          <div className="bg-[#0f1b2d] border border-[#1e2f47] rounded-2xl p-2.5 sm:p-3 space-y-2 shadow-xl">
            
            {/* Chord Header Controls: Duration & View Mode */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#1e2f47]">
              
              {/* Root Key Selector Bar (12 Roots: C, B, Bb, A, Ab, G, F#, F, E, Eb, D, Db) */}
              <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 max-w-full">
                {DISPLAY_ROOTS.map((root) => {
                  const isSelected = selectedChordRoot === root.key;
                  return (
                    <button
                      key={root.key}
                      onClick={() => setSelectedChordRoot(root.key)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all shrink-0 ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 shadow-md ring-1 ring-amber-300'
                          : 'bg-[#08101d] text-slate-300 hover:text-white border border-[#1e2f47]'
                      }`}
                    >
                      {root.label}
                    </button>
                  );
                })}
              </div>

              {/* Chord Duration & View Toggle */}
              <div className="flex items-center gap-1.5 shrink-0">
                
                {/* Chord Duration */}
                <div className="flex items-center gap-1">
                  {[
                    { label: '4จังหวะ', val: 4.0 },
                    { label: '2จังหวะ', val: 2.0 },
                    { label: '1จังหวะ', val: 1.0 },
                  ].map((dur) => (
                    <button
                      key={dur.val}
                      onClick={() => setSelectedChordDuration(dur.val)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all ${
                        selectedChordDuration === dur.val
                          ? 'bg-sky-500 text-slate-950 font-black'
                          : 'bg-[#08101d] text-slate-400 hover:text-white border border-[#1e2f47]'
                      }`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>

                {/* View Mode Toggle */}
                <button
                  onClick={() => setChordViewMode(chordViewMode === 'single-key' ? 'all-132' : 'single-key')}
                  className={`p-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
                    chordViewMode === 'all-132'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-[#08101d] text-slate-300 border-[#1e2f47]'
                  }`}
                  title={chordViewMode === 'single-key' ? 'แสดงทั้ง 132 คอร์ด' : 'แสดงคีย์เดียว'}
                >
                  <Columns3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{chordViewMode === 'all-132' ? '132 คอร์ด' : 'คีย์นี้'}</span>
                </button>
              </div>

            </div>

            {/* View Mode 1: Single Key's 11 Chords */}
            {chordViewMode === 'single-key' ? (
              <div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-1.5 pt-1">
                  {DISPLAY_TYPES.map((dt) => {
                    const activeRootLabel = DISPLAY_ROOTS.find((r) => r.key === selectedChordRoot)?.label || selectedChordRoot;
                    const chordDisplayName = `${activeRootLabel}${dt.type}`;

                    return (
                      <button
                        key={dt.type}
                        onClick={() => handleAdd132Chord(selectedChordRoot, dt.type)}
                        className="group flex flex-col items-center justify-center p-2 rounded-xl bg-gradient-to-b from-[#132238] to-[#0a1424] hover:from-[#1e3455] hover:to-[#132238] border border-[#233b5c] hover:border-amber-400 text-white shadow transition-all active:scale-95"
                        title={`เพิ่มคอร์ด ${chordDisplayName} (${dt.header})`}
                      >
                        <span className="text-sm sm:text-base font-black text-amber-300 group-hover:text-amber-200">
                          {chordDisplayName}
                        </span>
                        <span className="text-[10px] font-mono text-sky-400 mt-0.5">
                          {dt.header || 'Major'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* View Mode 2: All 132 Chords (12 Columns vertical bars) */
              <div className="overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-700 max-h-[220px]">
                <div className="flex gap-1.5 min-w-max">
                  {DISPLAY_ROOTS.map((root) => (
                    <div key={root.key} className="flex flex-col gap-1 w-[72px] bg-[#08101d] p-1 rounded-xl border border-[#1b2b42]">
                      <div className="text-center py-0.5 bg-amber-500/20 text-amber-300 font-black text-xs rounded border border-amber-500/30">
                        {root.label}
                      </div>
                      {DISPLAY_TYPES.map((dt) => {
                        const chordName = `${root.label}${dt.type}`;
                        return (
                          <button
                            key={dt.type}
                            onClick={() => handleAdd132Chord(root.key, dt.type)}
                            className="py-1 px-0.5 text-center rounded bg-[#101e33] hover:bg-amber-500 hover:text-slate-950 text-slate-200 border border-[#1d304a] text-[11px] font-bold transition-all active:scale-90"
                            title={`เพิ่มคอร์ด ${chordName}`}
                          >
                            {chordName}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* 4. SONG TIMELINE & NOTE SEQUENCE ("แต่งเพลงแบบโน็ต") */}
        <div className="bg-[#0c1524] border border-[#1e2f47] rounded-2xl p-3 sm:p-4 space-y-3 shadow-inner">
          
          {/* Header with Note Count and BPM (กระชับ ตัดข้อความไม่จำเป็น) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#1e2f47]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-amber-400">
                โน้ต/คอร์ด ({currentProject.events.length})
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {totalDuration.toFixed(1)}s
              </span>
            </div>

            {/* Tempo & Clear button */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono text-xs">{bpm}</span>
                <input
                  type="range"
                  min="50"
                  max="180"
                  value={bpm}
                  onChange={(e) => {
                    const newBpm = parseInt(e.target.value, 10);
                    setBpm(newBpm);
                    onUpdateProject({ bpm: newBpm });
                  }}
                  className="w-16 accent-amber-400 cursor-pointer"
                  title={`ความเร็ว: ${bpm} BPM`}
                />
              </div>

              {currentProject.events.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="p-1.5 rounded-lg bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 transition-all flex items-center justify-center active:scale-95"
                  title="ล้างโน้ตทั้งหมด"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Note Cards Timeline */}
          {currentProject.events.length === 0 ? (
            <div className="py-6 flex flex-col items-center justify-center text-center text-slate-500 space-y-1">
              <Music className="w-7 h-7 opacity-30" />
              <p className="text-xs font-semibold text-slate-400">แตะโน้ตหรือคอร์ดด้านบนเพื่อเริ่มแต่งเพลง</p>
            </div>
          ) : (
            <div className="flex items-center gap-2 overflow-x-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-700 min-h-[85px]">
              {currentProject.events.map((evt, idx) => {
                const isCurrentNote = isPlaying && playbackTime >= evt.time && playbackTime < evt.time + evt.duration;
                const isChord = evt.type === 'chord';

                return (
                  <div
                    key={evt.id}
                    onClick={() => {
                      if (isChord && evt.chordName) globalGuitarEngine.playChordSound(evt.chordName);
                      else if (evt.octave && evt.noteName) previewNote(evt.octave, evt.noteName);
                    }}
                    className={`relative shrink-0 flex flex-col items-center justify-between p-2 rounded-xl border transition-all cursor-pointer min-w-[62px] shadow-md group ${
                      isCurrentNote
                        ? 'bg-amber-400 text-slate-950 border-white ring-4 ring-amber-400/60 scale-105 z-10'
                        : isChord
                        ? 'bg-gradient-to-b from-indigo-950 to-indigo-900 text-indigo-200 border-indigo-700/60 hover:border-indigo-400'
                        : 'bg-[#131f33] text-white border-[#26374f] hover:border-sky-400'
                    }`}
                  >
                    {/* Delete button on hover */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveEvent(idx);
                      }}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow"
                      title="ลบโน้ตนี้"
                    >
                      ×
                    </button>

                    <span className="text-[9px] font-mono text-slate-400 leading-none">
                      #{idx + 1}
                    </span>

                    <span className="text-sm font-black my-0.5 leading-none">
                      {isChord ? evt.chordName : evt.noteName}
                    </span>

                    <span className={`text-[9px] font-bold ${isCurrentNote ? 'text-slate-900' : isChord ? 'text-indigo-300' : 'text-sky-300'}`}>
                      {isChord ? 'คอร์ด' : evt.solfege || 'โน้ต'}
                    </span>

                    <span className="text-[8px] font-mono mt-0.5 px-1 py-0.2 rounded bg-black/40 text-slate-300">
                      {evt.octave ? evt.octave[0] : ''} {evt.duration.toFixed(1)}s
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Playhead Scrubber */}
          <div className="space-y-1 pt-0.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>{playbackTime.toFixed(1)}s</span>
              <span>{totalDuration.toFixed(1)}s</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden relative">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-75"
                style={{ width: `${totalDuration > 0 ? (playbackTime / totalDuration) * 100 : 0}%` }}
              />
            </div>
          </div>

        </div>

      </div>

      {/* 5. MODAL FOOTER PLAYBACK CONTROLS (ปุ่มหลักไม่มีข้อความ เพื่อความกระชับ) */}
      <div className="min-h-14 py-2 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] px-4 bg-[#0d1626] border-t border-[#1e2f47] flex items-center justify-between gap-3 shrink-0">
        
        <div className="flex items-center gap-2">
          {/* Play / Stop Button (Icon-only) */}
          <button
            onClick={togglePlayback}
            className={`p-3 rounded-2xl font-black shadow-xl active:scale-95 transition-all flex items-center justify-center ${
              isPlaying
                ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse ring-2 ring-red-400'
                : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950'
            }`}
            title={isPlaying ? 'หยุดเล่นเพลง' : 'เล่นเพลงที่แต่ง'}
          >
            {isPlaying ? <Square className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          {/* Reset / Stop Sound (Icon-only) */}
          <button
            onClick={stopPlayback}
            className="p-3 rounded-2xl bg-[#131f33] hover:bg-[#1a2d48] text-slate-300 border border-[#26374f] transition-all active:scale-95 flex items-center justify-center"
            title="รีเซ็ตตำแหน่งเล่น"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Loop toggle */}
          <button
            onClick={() => setLoopPlayback(!loopPlayback)}
            className={`p-3 rounded-2xl border transition-all active:scale-95 flex items-center justify-center ${
              loopPlayback
                ? 'bg-sky-600 text-white border-sky-400'
                : 'bg-[#131f33] hover:bg-[#1a2d48] text-slate-400 border-[#26374f]'
            }`}
            title={loopPlayback ? 'เล่นวนซ้ำ: เปิด' : 'เล่นวนซ้ำ: ปิด'}
          >
            <Repeat className="w-5 h-5" />
          </button>
        </div>

        {/* Close Button (Icon-only) */}
        <button
          onClick={onClose}
          className="p-3 rounded-2xl bg-[#131f33] hover:bg-[#1a2d48] text-slate-200 border border-[#26374f] transition-all active:scale-95 flex items-center justify-center"
          title="ปิดหน้าจอแต่งเพลง"
        >
          <X className="w-5 h-5" />
        </button>

      </div>

    </div>
  );
};
