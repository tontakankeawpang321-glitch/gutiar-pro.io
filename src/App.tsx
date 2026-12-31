import React, { useState, useEffect } from 'react';
import { Music, ListMusic, PencilLine, FolderOpen } from 'lucide-react';
import { GuitarView } from './components/GuitarView';
import { SongComposer } from './components/SongComposer';
import { ProjectManager } from './components/ProjectManager';
import { DemoSongsModal } from './components/DemoSongsModal';
import { Zoom132Modal } from './components/Zoom132Modal';
import { GuitarChord, AudioSettings, SongProject, NoteEvent } from './types/guitar';
import { DEFAULT_CHORDS, DEMO_PROJECTS, TUNINGS } from './data/guitarData';
import { globalGuitarEngine } from './audio/GuitarAudioEngine';

export default function App() {
  // 1. Chords State
  const [chords, setChords] = useState<GuitarChord[]>(() => {
    const saved = localStorage.getItem('real_guitar_chords');
    return saved ? JSON.parse(saved) : DEFAULT_CHORDS;
  });
  const [activeChord, setActiveChord] = useState<GuitarChord>(chords[0] || DEFAULT_CHORDS[0]);

  // 2. Audio Engine Settings State
  const [audioSettings] = useState<AudioSettings>(globalGuitarEngine.getSettings());

  // 3. Orientation State (Default Vertical Portrait Mobile as requested)
  const [isPortraitMode, setIsPortraitMode] = useState<boolean>(true);

  // 4. Recording & Song Project State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingStartTime, setRecordingStartTime] = useState<number | null>(null);
  const [recordedEvents, setRecordedEvents] = useState<NoteEvent[]>([]);

  const [savedProjects, setSavedProjects] = useState<SongProject[]>(() => {
    const saved = localStorage.getItem('real_guitar_projects');
    return saved ? JSON.parse(saved) : DEMO_PROJECTS;
  });
  const [currentProject, setCurrentProject] = useState<SongProject>(savedProjects[0] || DEMO_PROJECTS[0]);

  // 5. Active Modal Windows State & Auto-play on main screen
  const [activeModal, setActiveModal] = useState<'composer' | 'projects' | 'demoSongs' | 'zoom132' | null>(null);
  const [autoPlaySong, setAutoPlaySong] = useState<SongProject | null>(null);

  // Preload all 168 audio files (36 notes + 132 chords) for instant zero-latency playback
  useEffect(() => {
    globalGuitarEngine.preloadAllAudioFiles().catch(() => {});
  }, []);

  // Save Chords to localStorage
  useEffect(() => {
    localStorage.setItem('real_guitar_chords', JSON.stringify(chords));
  }, [chords]);

  // Save Projects to localStorage
  useEffect(() => {
    localStorage.setItem('real_guitar_projects', JSON.stringify(savedProjects));
  }, [savedProjects]);


  // Toggle Live Recording
  const handleToggleRecording = () => {
    if (isRecording) {
      // Stop Recording
      setIsRecording(false);
      setRecordingStartTime(null);

      // Save recorded events to current project
      if (recordedEvents.length > 0) {
        const updatedProject: SongProject = {
          ...currentProject,
          events: [...currentProject.events, ...recordedEvents],
          updatedAt: new Date().toISOString(),
        };
        setCurrentProject(updatedProject);

        // Update in saved projects list
        setSavedProjects((prev) =>
          prev.map((p) => (p.id === updatedProject.id ? updatedProject : p))
        );
      }
    } else {
      // Start Recording
      setIsRecording(true);
      setRecordingStartTime(Date.now());
      setRecordedEvents([]);
    }
  };

  const handleAddRecordedEvent = (event: NoteEvent) => {
    setRecordedEvents((prev) => [...prev, event]);
  };

  // Project Actions
  const handleSaveCurrentProject = () => {
    const exists = savedProjects.some((p) => p.id === currentProject.id);
    let updatedList: SongProject[];

    if (exists) {
      updatedList = savedProjects.map((p) =>
        p.id === currentProject.id ? { ...currentProject, updatedAt: new Date().toISOString() } : p
      );
    } else {
      updatedList = [{ ...currentProject, updatedAt: new Date().toISOString() }, ...savedProjects];
    }

    setSavedProjects(updatedList);
  };

  const handleDeleteProject = (projId: string) => {
    setSavedProjects((prev) => prev.filter((p) => p.id !== projId));
    if (currentProject.id === projId) {
      setCurrentProject(savedProjects[0] || DEMO_PROJECTS[0]);
    }
  };

  const handleAddCustomChord = (newChord: GuitarChord) => {
    setChords((prev) => [...prev, newChord]);
    setActiveChord(newChord);
  };

  const handleDeleteChord = (chordId: string) => {
    setChords((prev) => prev.filter((c) => c.id !== chordId));
    if (activeChord.id === chordId) {
      setActiveChord(chords[0] || DEFAULT_CHORDS[0]);
    }
  };

  return (
    <div className="h-dvh w-full bg-gradient-to-b from-[#0a1d42] via-[#07132c] to-[#050c1b] text-stone-100 flex flex-col items-center overflow-hidden select-none font-sans">
      
      {/* Primary Guitar Instrument Screen (fits single viewport neatly above floating nav) */}
      <main className="flex-1 min-h-0 w-full max-w-[480px] sm:max-w-[520px] flex flex-col main-safe-pad overflow-y-auto overflow-x-hidden">
        <GuitarView
          activeChord={activeChord}
          onSelectChord={setActiveChord}
          chordsList={chords}
          isRecording={isRecording}
          onToggleRecording={handleToggleRecording}
          recordedEvents={recordedEvents}
          onAddRecordedEvent={handleAddRecordedEvent}
          recordingStartTime={recordingStartTime}
          capo={audioSettings.capo}
          onOpenComposer={() => setActiveModal('composer')}
          onOpenDemoSongs={() => setActiveModal('demoSongs')}
          onOpenZoom132={() => setActiveModal('zoom132')}
          autoPlaySong={autoPlaySong}
          onStopAutoPlay={() => setAutoPlaySong(null)}
          isPortraitMode={isPortraitMode}
          onToggleOrientation={() => setIsPortraitMode(!isPortraitMode)}
        />
      </main>

      {/* Floating Bottom Navigation Bar (ลอยเหนือขอบจอล่างและแถบ Gesture บน Android) */}
      <footer className="fixed safe-bottom-float left-1/2 -translate-x-1/2 z-40 w-[calc(100%-env(safe-area-inset-left,0px)-env(safe-area-inset-right,0px)-1.25rem)] max-w-[460px] bg-[#0a1c3f]/95 backdrop-blur-md border border-[#1d3a70] rounded-2xl shadow-[0_14px_34px_rgba(0,0,0,0.65)] px-2 py-1">
        <nav className="grid grid-cols-4 items-stretch gap-1">
          {[
            {
              id: 'player' as const,
              label: 'เครื่องเล่น',
              icon: Music,
              onClick: () => setActiveModal(null),
              isActive: activeModal === null,
            },
            {
              id: 'composer' as const,
              label: 'แต่งเพลง',
              icon: PencilLine,
              onClick: () => setActiveModal('composer'),
              isActive: activeModal === 'composer',
            },
            {
              id: 'demoSongs' as const,
              label: 'เพลงสาธิต',
              icon: ListMusic,
              onClick: () => setActiveModal('demoSongs'),
              isActive: activeModal === 'demoSongs',
            },
            {
              id: 'projects' as const,
              label: 'โปรเจกต์',
              icon: FolderOpen,
              onClick: () => setActiveModal('projects'),
              isActive: activeModal === 'projects',
            },
          ].map(({ id, label, icon: Icon, onClick, isActive }) => (
            <button
              key={id}
              onClick={onClick}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl transition-all active:scale-95 min-h-[50px] ${
                isActive
                  ? 'text-white'
                  : 'text-sky-200/65 hover:text-sky-100'
              }`}
              title={label}
            >
              {isActive && (
                <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full bg-[#10e898] shadow-[0_0_8px_rgba(16,232,152,0.85)]" />
              )}
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className={`text-[11px] leading-none whitespace-nowrap ${isActive ? 'font-bold text-white' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          ))}
        </nav>
      </footer>

      {/* MODALS */}

      {activeModal === 'composer' && (
        <SongComposer
          currentProject={currentProject}
          onUpdateProject={(updated) => setCurrentProject({ ...currentProject, ...updated })}
          availableChords={chords}
          onClose={() => setActiveModal(null)}
          onSaveCurrentProject={handleSaveCurrentProject}
        />
      )}

      {activeModal === 'projects' && (
        <ProjectManager
          currentProject={currentProject}
          onLoadProject={(proj) => {
            setCurrentProject(proj);
            setActiveModal(null);
          }}
          savedProjects={savedProjects}
          onSaveCurrentProject={handleSaveCurrentProject}
          onDeleteProject={handleDeleteProject}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'demoSongs' && (
        <DemoSongsModal
          onLoadSong={(song, autoPlay) => {
            setCurrentProject(song);
            if (song.chords && song.chords.length > 0) {
              setActiveChord(song.chords[0]);
              setChords(song.chords);
            }
            if (autoPlay) {
              setAutoPlaySong(song);
            }
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'zoom132' && (
        <Zoom132Modal
          activeChordName={activeChord.name}
          onSelectChord={(newChord) => {
            setActiveChord(newChord);
            if (!chords.some((c) => c.name === newChord.name)) {
              setChords((prev) => [newChord, ...prev.slice(0, 11)]);
            }
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

    </div>
  );
}
