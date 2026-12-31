// GuitarAudioEngine.ts - High-performance Web Audio engine using ONLY local file-based WAV samples
// Preloaded buffers for instant, zero-latency response and rock-solid stability

import { AudioSettings } from '../types/guitar';
import { 
  Octave, 
  getNoteAudioUrl, 
  getChordAudioUrl, 
  getStringPitch,
  formatAudioUrl,
  NOTE_AUDIO_FILES,
  CHORD_AUDIO_FILES
} from './guitarSoundBank';

export class GuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bufferCache: Map<string, AudioBuffer> = new Map();
  private loadingPromises: Map<string, Promise<AudioBuffer | null>> = new Map();
  private activeSources: Set<AudioBufferSourceNode> = new Set();

  // Media recording destination
  private mediaStreamDestination: MediaStreamAudioDestinationNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private isRecordingAudio = false;

  private settings: AudioSettings = {
    masterVolume: 0.9,
    bodyPreset: 'dreadnought',
    reverbLevel: 0.2,
    bassLevel: 0,
    midLevel: 0,
    trebleLevel: 0,
    stringDamping: 0.9,
    pickHardness: 0.8,
    rimVolume: 0.9,
    capo: 0,
    chorusEffect: false,
  };

  constructor() {
    // Will lazily init or pre-fetch on user gesture
  }

  public init() {
    if (this.ctx && this.ctx.state !== 'closed') {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.settings.masterVolume, this.ctx.currentTime);

    this.mediaStreamDestination = this.ctx.createMediaStreamDestination();

    this.masterGain.connect(this.ctx.destination);
    this.masterGain.connect(this.mediaStreamDestination);

    // Warm up the context by unmuting
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private totalAudioFilesCount = 168;
  private loadedAudioFilesCount = 0;
  private isPreloadCompleted = false;
  private preloadProgressCallbacks: Set<(loaded: number, total: number) => void> = new Set();

  public onPreloadProgress(cb: (loaded: number, total: number) => void) {
    this.preloadProgressCallbacks.add(cb);
    cb(this.loadedAudioFilesCount, this.totalAudioFilesCount);
    return () => this.preloadProgressCallbacks.delete(cb);
  }

  public getLoadStatus() {
    return {
      loaded: this.loadedAudioFilesCount,
      total: this.totalAudioFilesCount,
      isComplete: this.isPreloadCompleted,
    };
  }

  /**
   * Preload all 168 audio files (36 notes + 132 chords) smoothly without freezing the browser
   */
  public async preloadAllAudioFiles() {
    this.init();
    const allUrls: string[] = [];

    // 1. All 36 Note URLs
    Object.values(NOTE_AUDIO_FILES).forEach(octMap => {
      Object.values(octMap).forEach(url => {
        if (!allUrls.includes(url)) allUrls.push(url);
      });
    });

    // 2. All 132 Chord URLs
    Object.values(CHORD_AUDIO_FILES).forEach(url => {
      if (!allUrls.includes(url)) allUrls.push(url);
    });

    this.totalAudioFilesCount = allUrls.length;
    this.loadedAudioFilesCount = 0;

    // Concurrency pool of 6 parallel requests to avoid socket starvation and audio thread lag
    const concurrency = 6;
    let index = 0;

    const worker = async () => {
      while (index < allUrls.length) {
        const currentIndex = index++;
        const url = allUrls[currentIndex];
        await this.loadBuffer(url);
        this.loadedAudioFilesCount++;
        this.preloadProgressCallbacks.forEach(cb => cb(this.loadedAudioFilesCount, this.totalAudioFilesCount));
      }
    };

    const workers = Array.from({ length: concurrency }, () => worker());
    await Promise.all(workers);

    this.isPreloadCompleted = true;
    this.preloadProgressCallbacks.forEach(cb => cb(this.loadedAudioFilesCount, this.totalAudioFilesCount));
  }

  /**
   * Backward compatibility
   */
  public async preloadEssentialBuffers(onProgress?: (loaded: number, total: number) => void) {
    if (onProgress) this.onPreloadProgress(onProgress);
    return this.preloadAllAudioFiles();
  }

  /**
   * Fetch and decode audio buffer from file path with memory caching
   */
  public async loadBuffer(url: string): Promise<AudioBuffer | null> {
    const resolvedUrl = formatAudioUrl(url) || url;

    if (this.bufferCache.has(resolvedUrl)) {
      return this.bufferCache.get(resolvedUrl)!;
    }

    if (this.loadingPromises.has(resolvedUrl)) {
      return this.loadingPromises.get(resolvedUrl)!;
    }

    const loadPromise = (async () => {
      try {
        const response = await fetch(resolvedUrl);
        if (!response.ok) {
          console.warn(`Failed to fetch audio file ${resolvedUrl}: ${response.statusText}`);
          return null;
        }
        const arrayBuffer = await response.arrayBuffer();
        this.init();
        if (!this.ctx) return null;

        const decoded = await this.ctx.decodeAudioData(arrayBuffer);
        this.bufferCache.set(resolvedUrl, decoded);
        return decoded;
      } catch (err) {
        console.warn(`Audio decode failed for ${resolvedUrl}:`, err);
        return null;
      } finally {
        this.loadingPromises.delete(resolvedUrl);
      }
    })();

    this.loadingPromises.set(resolvedUrl, loadPromise);
    return loadPromise;
  }

  /**
   * Play an AudioBuffer with polyphony, volume envelope, and automatic cleanup
   */
  private playBuffer(
    buffer: AudioBuffer, 
    volume: number = 0.9, 
    scheduledDelaySec: number = 0,
    pitchRate: number = 1.0
  ): AudioBufferSourceNode | null {
    this.init();
    if (!this.ctx || !this.masterGain) return null;

    const startTime = this.ctx.currentTime + Math.max(0, scheduledDelaySec);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = pitchRate;

    const gainNode = this.ctx.createGain();
    const effectiveVol = Math.max(0.01, Math.min(1.0, volume * this.settings.masterVolume));
    gainNode.gain.setValueAtTime(effectiveVol, startTime);

    source.connect(gainNode);
    gainNode.connect(this.masterGain);

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      try {
        source.disconnect();
        gainNode.disconnect();
      } catch {
        // Safe cleanup
      }
    };

    source.start(startTime);
    return source;
  }

  /**
   * Play single note by octave and note name (strictly from files)
   */
  public async playNote(
    octave: Octave, 
    note: string, 
    volume: number = 0.9, 
    scheduledDelaySec: number = 0
  ) {
    this.init();
    const url = getNoteAudioUrl(octave, note);
    if (!url) return;

    const buffer = await this.loadBuffer(url);
    if (buffer) {
      this.playBuffer(buffer, volume, scheduledDelaySec);
    }
  }

  /**
   * Play single guitar string at specific fret using file note sounds
   */
  public async playString(
    stringIndex: number, 
    fret: number = 0, 
    volume: number = 0.9, 
    scheduledDelaySec: number = 0
  ) {
    if (fret === -1) return; // Muted string

    // Apply capo
    const effectiveFret = fret + this.settings.capo;
    const target = getStringPitch(stringIndex, effectiveFret);

    await this.playNote(target.octave, target.note, volume, scheduledDelaySec);
  }

  /**
   * Play full guitar chord audio directly from the corresponding recorded chord file!
   */
  public async playChordSound(
    chordName: string, 
    volume: number = 0.95, 
    scheduledDelaySec: number = 0
  ) {
    this.init();
    const url = getChordAudioUrl(chordName);
    if (url) {
      const buffer = await this.loadBuffer(url);
      if (buffer) {
        this.playBuffer(buffer, volume, scheduledDelaySec);
        return;
      }
    }

    // Fallback: If not an exact match, try stripping extensions to root
    const root = chordName.replace(/[^A-Ga-g#b]/g, '');
    const fallbackUrl = getChordAudioUrl(root);
    if (fallbackUrl) {
      const buffer = await this.loadBuffer(fallbackUrl);
      if (buffer) {
        this.playBuffer(buffer, volume, scheduledDelaySec);
      }
    }
  }

  /**
   * Strum individual strings with guitar fretboard fingerings using sample files
   */
  public async playChordArpeggio(
    frets: number[], 
    isDownStrum: boolean = true, 
    durationMs: number = 60, 
    volume: number = 0.9
  ) {
    const indices = isDownStrum ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
    const delayPerString = (durationMs / 1000) / 6;

    indices.forEach((strIdx, step) => {
      const fret = frets[strIdx];
      if (fret !== -1) {
        const stringDelay = step * delayPerString;
        this.playString(strIdx, fret, volume * (0.85 + (step % 2) * 0.1), stringDelay);
      }
    });
  }

  /**
   * Stop all active sound voices immediately (Stop button)
   */
  public stopAllVoices() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.activeSources.forEach(source => {
      try {
        source.stop(now);
        source.disconnect();
      } catch {
        // Ignore already stopped
      }
    });
    this.activeSources.clear();
  }

  /**
   * Settings update
   */
  public updateSettings(newSettings: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    if (this.ctx && this.masterGain && newSettings.masterVolume !== undefined) {
      this.masterGain.gain.setValueAtTime(this.settings.masterVolume, this.ctx.currentTime);
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  // --- Audio Recording Controls ---
  public startAudioRecording() {
    this.init();
    if (!this.mediaStreamDestination) return;

    this.recordedChunks = [];
    try {
      this.mediaRecorder = new MediaRecorder(this.mediaStreamDestination.stream);
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };
      this.mediaRecorder.start();
      this.isRecordingAudio = true;
    } catch (err) {
      console.error('Failed to start MediaRecorder:', err);
    }
  }

  public stopAudioRecording(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || !this.isRecordingAudio) {
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
        const ext = mimeType.includes('wav') ? 'wav' : 'webm';
        const audioBlob = new Blob(this.recordedChunks, { type: mimeType });
        this.isRecordingAudio = false;
        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  public downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
  }

  public async downloadChordWav(chordName: string) {
    const url = getChordAudioUrl(chordName);
    if (!url) return;
    try {
      const resp = await fetch(url);
      const blob = await resp.blob();
      this.downloadBlob(blob, `Guitar_${chordName.replace('#', 'sharp')}_${Date.now()}.wav`);
    } catch (e) {
      console.error('Failed to export chord wav file', e);
    }
  }

  public isRecordingNow(): boolean {
    return this.isRecordingAudio;
  }
}

export const globalGuitarEngine = new GuitarAudioEngine();
