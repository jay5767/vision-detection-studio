export type InstrumentType =
  | 'piano'
  | 'vibraphone'
  | 'organ'
  | 'rhodes'
  | 'harpsichord'
  | 'harmonium'
  | 'bansuri'
  | 'sitar'
  | 'synth';
export type ArpPatternType = 'up' | 'down' | 'random' | 'stabs';
export type DrumPadId =
  | 'kick'
  | 'snare'
  | 'hat_closed'
  | 'tom_hi'
  | 'tom_lo'
  | 'clap'
  | 'rim'
  | 'hat_open'
  | 'crash';

export interface DrumPadDef {
  id: DrumPadId;
  label: string;
  color: string;
}

export const DRUM_PADS: DrumPadDef[] = [
  { id: 'crash', label: 'CRASH', color: '#f59e0b' },
  { id: 'tom_hi', label: 'TOM HI', color: '#38bdf8' },
  { id: 'hat_open', label: 'OPEN HAT', color: '#22d3ee' },
  { id: 'tom_lo', label: 'TOM LO', color: '#60a5fa' },
  { id: 'snare', label: 'SNARE', color: '#a855f7' },
  { id: 'hat_closed', label: 'CL HAT', color: '#34d399' },
  { id: 'kick', label: 'KICK', color: '#ec4899' },
  { id: 'clap', label: 'CLAP', color: '#f472b6' },
  { id: 'rim', label: 'RIM', color: '#c084fc' }
];

export interface LoopEvent {
  offsetMs: number;
  kind: 'note' | 'chord' | 'drum';
  freq?: number;
  freqs?: number[];
  timbre?: InstrumentType;
  durationSec?: number;
  volume?: number;
  drumId?: DrumPadId;
}
export type ScaleType =
  | 'bilawal'
  | 'yaman'
  | 'bhupali'
  | 'bhairav'
  | 'kafi'
  | 'shivranjani'
  | 'pentatonic_minor';

export interface RootKeyOption {
  id: string;
  label: string;
  frequency: number;
}

export const ROOT_KEYS: RootKeyOption[] = [
  { id: 'C', label: 'C4 (Safed 1)', frequency: 261.63 },
  { id: 'C#', label: 'C#4 (Kali 1)', frequency: 277.18 },
  { id: 'D', label: 'D4 (Safed 2)', frequency: 293.66 },
  { id: 'Eb', label: 'D#4 / Eb4', frequency: 311.13 },
  { id: 'E', label: 'E4 (Safed 3)', frequency: 329.63 },
  { id: 'F', label: 'F4 (Safed 4)', frequency: 349.23 },
  { id: 'F#', label: 'F#4 (Kali 3)', frequency: 369.99 },
  { id: 'G', label: 'G4 (Safed 5)', frequency: 392.00 },
  { id: 'Ab', label: 'G#4 / Ab4', frequency: 415.30 },
  { id: 'A', label: 'A4 (Safed 6)', frequency: 440.00 },
  { id: 'Bb', label: 'A#4 / Bb4', frequency: 466.16 },
  { id: 'B', label: 'B4 (Safed 7)', frequency: 493.88 }
];

export interface ScaleDefinition {
  id: ScaleType;
  name: string;
  sargam: string[];
  western: string[];
  semitones: number[];
}

export const SCALES: Record<ScaleType, ScaleDefinition> = {
  bilawal: {
    id: 'bilawal',
    name: 'Bilawal (Major)',
    sargam: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'"],
    western: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    semitones: [0, 2, 4, 5, 7, 9, 11, 12]
  },
  yaman: {
    id: 'yaman',
    name: 'Raag Yaman (Tivra Ma)',
    sargam: ['Sa', 'Re', 'Ga', 'Ma#', 'Pa', 'Dha', 'Ni', "Sa'"],
    western: ['C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5'],
    semitones: [0, 2, 4, 6, 7, 9, 11, 12]
  },
  bhupali: {
    id: 'bhupali',
    name: 'Raag Bhupali (Pentatonic)',
    sargam: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', "Sa'", "Re'", "Ga'"],
    western: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'],
    semitones: [0, 2, 4, 7, 9, 12, 14, 16]
  },
  bhairav: {
    id: 'bhairav',
    name: 'Raag Bhairav (Morning Raga)',
    sargam: ['Sa', 're', 'Ga', 'Ma', 'Pa', 'dha', 'Ni', "Sa'"],
    western: ['C4', 'Db4', 'E4', 'F4', 'G4', 'Ab4', 'B4', 'C5'],
    semitones: [0, 1, 4, 5, 7, 8, 11, 12]
  },
  kafi: {
    id: 'kafi',
    name: 'Raag Kafi (Dorian)',
    sargam: ['Sa', 'Re', 'ga', 'Ma', 'Pa', 'Dha', 'ni', "Sa'"],
    western: ['C4', 'D4', 'Eb4', 'F4', 'G4', 'A4', 'Bb4', 'C5'],
    semitones: [0, 2, 3, 5, 7, 9, 10, 12]
  },
  shivranjani: {
    id: 'shivranjani',
    name: 'Raag Shivranjani (Soulful)',
    sargam: ['Sa', 'Re', 'ga', 'Pa', 'Dha', "Sa'", "Re'", "ga'"],
    western: ['C4', 'D4', 'Eb4', 'G4', 'A4', 'C5', 'D5', 'Eb5'],
    semitones: [0, 2, 3, 7, 9, 12, 14, 15]
  },
  pentatonic_minor: {
    id: 'pentatonic_minor',
    name: 'Pentatonic Minor',
    sargam: ['Sa', 'ga', 'Ma', 'Pa', 'ni', "Sa'", "ga'", "Ma'"],
    western: ['C4', 'Eb4', 'F4', 'G4', 'Bb4', 'C5', 'Eb5', 'F5'],
    semitones: [0, 3, 5, 7, 10, 12, 15, 17]
  }
};

// Polyphonic Finger-to-Chord Definitions
export interface ChordDefinition {
  fingers: number;
  name: string;
  notes: string[];
  frequencies: number[];
  color: string;
}

export const AIR_CHORDS: Record<number, ChordDefinition> = {
  1: {
    fingers: 1,
    name: 'C Major',
    notes: ['C4', 'E4', 'G4'],
    frequencies: [261.63, 329.63, 392.00],
    color: '#38bdf8' // sky
  },
  2: {
    fingers: 2,
    name: 'G Major',
    notes: ['G4', 'B4', 'D5'],
    frequencies: [392.00, 493.88, 587.33],
    color: '#22c55e' // emerald
  },
  3: {
    fingers: 3,
    name: 'A Minor',
    notes: ['A4', 'C5', 'E5'],
    frequencies: [440.00, 523.25, 659.25],
    color: '#a855f7' // purple
  },
  4: {
    fingers: 4,
    name: 'F Major',
    notes: ['F4', 'A4', 'C5'],
    frequencies: [349.23, 440.00, 523.25],
    color: '#f59e0b' // amber
  },
  5: {
    fingers: 5,
    name: 'D Minor',
    notes: ['D4', 'F4', 'A4'],
    frequencies: [293.66, 349.23, 440.00],
    color: '#ec4899' // pink
  }
};

export interface SongStep {
  noteIndex: number;
  label: string;
  beats?: number;
}

export interface SongDefinition {
  id: string;
  title: string;
  scale: ScaleType;
  tempoMs: number;
  steps: SongStep[];
}

export const SONG_LIBRARY: SongDefinition[] = [
  {
    id: 'twinkle',
    title: 'Twinkle Twinkle Little Star',
    scale: 'bilawal',
    tempoMs: 440,
    steps: [
      { noteIndex: 0, label: 'Sa', beats: 1 },
      { noteIndex: 0, label: 'Sa', beats: 1 },
      { noteIndex: 4, label: 'Pa', beats: 1 },
      { noteIndex: 4, label: 'Pa', beats: 1 },
      { noteIndex: 5, label: 'Dha', beats: 1 },
      { noteIndex: 5, label: 'Dha', beats: 1 },
      { noteIndex: 4, label: 'Pa', beats: 2 },
      { noteIndex: 3, label: 'Ma', beats: 1 },
      { noteIndex: 3, label: 'Ma', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 0, label: 'Sa', beats: 2 }
    ]
  },
  {
    id: 'happy_birthday',
    title: 'Happy Birthday',
    scale: 'bilawal',
    tempoMs: 400,
    steps: [
      { noteIndex: 0, label: 'Sa', beats: 0.75 },
      { noteIndex: 0, label: 'Sa', beats: 0.5 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 0, label: 'Sa', beats: 1 },
      { noteIndex: 3, label: 'Ma', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 2 },
      { noteIndex: 0, label: 'Sa', beats: 0.75 },
      { noteIndex: 0, label: 'Sa', beats: 0.5 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 0, label: 'Sa', beats: 1 },
      { noteIndex: 4, label: 'Pa', beats: 1 },
      { noteIndex: 3, label: 'Ma', beats: 2 }
    ]
  },
  {
    id: 'jana_gana_mana',
    title: 'Jana Gana Mana (Opening)',
    scale: 'bilawal',
    tempoMs: 420,
    steps: [
      { noteIndex: 0, label: 'Sa', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 3, label: 'Ma', beats: 2 }
    ]
  },
  {
    id: 'sargam_alankar',
    title: 'Sargam Aaroh & Avroh (Scale Run)',
    scale: 'bilawal',
    tempoMs: 360,
    steps: [
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 3, label: 'Ma' },
      { noteIndex: 4, label: 'Pa' },
      { noteIndex: 5, label: 'Dha' },
      { noteIndex: 6, label: 'Ni' },
      { noteIndex: 7, label: "Sa'" },
      { noteIndex: 7, label: "Sa'" },
      { noteIndex: 6, label: 'Ni' },
      { noteIndex: 5, label: 'Dha' },
      { noteIndex: 4, label: 'Pa' },
      { noteIndex: 3, label: 'Ma' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 0, label: 'Sa' }
    ]
  },
  {
    id: 'raag_yaman_alaap',
    title: 'Raag Yaman (Evening Classic)',
    scale: 'yaman',
    tempoMs: 450,
    steps: [
      { noteIndex: 0, label: 'Sa', beats: 1.5 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 3, label: 'Ma#', beats: 1 },
      { noteIndex: 4, label: 'Pa', beats: 1.5 },
      { noteIndex: 5, label: 'Dha', beats: 1 },
      { noteIndex: 6, label: 'Ni', beats: 1 },
      { noteIndex: 7, label: "Sa'", beats: 2 },
      { noteIndex: 6, label: 'Ni', beats: 1 },
      { noteIndex: 5, label: 'Dha', beats: 1 },
      { noteIndex: 4, label: 'Pa', beats: 1 },
      { noteIndex: 3, label: 'Ma#', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 0, label: 'Sa', beats: 2 }
    ]
  },
  {
    id: 'raag_bhupali_tune',
    title: 'Raag Bhupali (Peaceful Pentatonic)',
    scale: 'bhupali',
    tempoMs: 440,
    steps: [
      { noteIndex: 0, label: 'Sa', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1.5 },
      { noteIndex: 3, label: 'Pa', beats: 1 },
      { noteIndex: 4, label: 'Dha', beats: 1 },
      { noteIndex: 5, label: "Sa'", beats: 1.5 },
      { noteIndex: 4, label: 'Dha', beats: 1 },
      { noteIndex: 3, label: 'Pa', beats: 1 },
      { noteIndex: 2, label: 'Ga', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 0, label: 'Sa', beats: 2 }
    ]
  },
  {
    id: 'raag_shivranjani_melody',
    title: 'Raag Shivranjani (Soulful Theme)',
    scale: 'shivranjani',
    tempoMs: 440,
    steps: [
      { noteIndex: 0, label: 'Sa', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 2, label: 'ga', beats: 1.5 },
      { noteIndex: 3, label: 'Pa', beats: 1.5 },
      { noteIndex: 4, label: 'Dha', beats: 1 },
      { noteIndex: 5, label: "Sa'", beats: 2 },
      { noteIndex: 4, label: 'Dha', beats: 1 },
      { noteIndex: 3, label: 'Pa', beats: 1 },
      { noteIndex: 2, label: 'ga', beats: 1 },
      { noteIndex: 1, label: 'Re', beats: 1 },
      { noteIndex: 0, label: 'Sa', beats: 2 }
    ]
  }
];

export const TWINKLE_TWINKLE_TUNE = SONG_LIBRARY[0].steps.map((s) => ({
  sargam: s.label,
  index: s.noteIndex
}));

export interface RecordedNote {
  noteIndex: number;
  sargam: string;
  instrument: InstrumentType;
  scale: ScaleType;
  timeOffsetMs: number;
}

const WESTERN_PITCH_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

function freqToNoteLabel(freq: number): string {
  const midi = Math.round(69 + 12 * Math.log2(freq / 440));
  const name = WESTERN_PITCH_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

export class AirMusicEngine {
  private audioCtx: AudioContext | null = null;
  public analyser: AnalyserNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  public masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public activeInstrument: InstrumentType = 'piano';
  public activeScale: ScaleType = 'bilawal';
  public rootFrequency: number = 261.63; // C4
  public octaveShift: number = 0; // -1, 0, +1
  public reverbAmount: number = 0.28; // 0..0.75
  public smoothGlide: boolean = false;

  // Active playing keys for Air Piano
  public activeKeys: Set<number> = new Set();
  private lastTriggerTime: Map<string, number> = new Map();

  // Air Chord smoothing & debounce
  public lastDetectedFingerCount: number = 0;
  private lastChordTriggerTime: number = 0;
  private fingerHistory: number[] = [];
  public activeChord: ChordDefinition | null = null;

  // Air Scale Zone tracking per hand slot (0 = primary/right, 1 = secondary/left)
  private handZoneState: Record<
    0 | 1,
    {
      lastZone: number;
      lastTime: number;
      wasPinched: boolean;
      smoothX: number | null;
      smoothY: number | null;
    }
  > = {
    0: { lastZone: -1, lastTime: 0, wasPinched: false, smoothX: null, smoothY: null },
    1: { lastZone: -1, lastTime: 0, wasPinched: false, smoothX: null, smoothY: null }
  };

  // Repeating / Continuous Chord Latch (holds smoothly until the next chord is played)
  public chordRepeatEnabled: boolean = true;
  public continuousChordSustain: boolean = true;
  public chordRepeatIntervalMs: number = 850;
  public repeatingChordFingers: number | null = null;
  public repeatingChordTimbre: InstrumentType = 'organ';
  private chordRepeatTimer: any = null;
  private sustainedStoppers: Array<() => void> = [];
  private onChordPulseCallback?: (chord: ChordDefinition | null) => void;

  // Tanpura Drone state
  public isTanpuraPlaying: boolean = false;
  public tanpuraVolume: number = 0.26;
  private tanpuraTimer: any = null;
  private tanpuraGain: GainNode | null = null;
  private tanpuraStringIdx: number = 0;

  // Custom Backing Audio Loop
  private backingAudioEl: HTMLAudioElement | null = null;
  private backingUrl: string | null = null;
  public isBackingPlaying: boolean = false;

  // Real Recorded Sample Overrides & Multi-Zone FluidR3_GM + Drum SoundFont Banks
  private customSamples: Partial<Record<InstrumentType, { buffer: AudioBuffer; baseFreq: number; name: string }>> = {};
  private sampleBanks: Partial<Record<InstrumentType, Array<{ buffer: AudioBuffer; baseFreq: number; name: string }>>> = {};
  private drumSamples: Partial<Record<DrumPadId, AudioBuffer>> = {};
  private samplesPreloaded: boolean = false;
  public samplesLoadedCount: number = 0;

  // Arp Machine & Jam Band Clock
  public studioBpm: number = 96;
  public arpPattern: ArpPatternType = 'up';
  public isArpPlaying: boolean = false;
  public isJamPlaying: boolean = false;
  private arpTimer: any = null;
  private arpStepIdx: number = 0;
  private jamTimer: any = null;
  private jamStepIdx: number = 0;
  public activeVoicingIndex: number = 1; // 1=Triad, 2=Add9, 3=Maj7, 4=Sus4
  public activeChordDegree: number = 1; // 1..7 (I..VII)
  public activeChordQuality: 'major' | 'minor' = 'major';
  public activeFilterCutoff: number = 2200;

  // Bar-Synced Looper (with Undo layers & non-recorded Metronome)
  public looperBars: number = 2;
  public isLoopPlaying: boolean = false;
  public isLoopRecording: boolean = false;
  public metronomeEnabled: boolean = true;
  public loopLayers: LoopEvent[][] = [];
  private activeRecordingLayer: LoopEvent[] = [];
  private loopCycleStartMs: number = 0;
  private loopTickTimer: any = null;
  private loopLastTickOffsetMs: number = 0;
  private loopLastBeatIdx: number = -1;

  // Recording
  public isRecording: boolean = false;
  private recordingStartTime: number = 0;
  public recordedNotes: RecordedNote[] = [];
  private playbackTimers: any[] = [];

  // Active Theremin Node
  private thereminOsc: OscillatorNode | null = null;
  private thereminGain: GainNode | null = null;

  public setInstrument(inst: InstrumentType) {
    this.activeInstrument = inst;
  }

  public setScale(scale: ScaleType) {
    this.activeScale = scale;
  }

  public setRootFrequency(freq: number) {
    this.rootFrequency = freq;
  }

  public setOctaveShift(shift: number) {
    this.octaveShift = Math.max(-1, Math.min(1, shift));
  }

  public setReverbAmount(amount: number) {
    this.reverbAmount = Math.max(0, Math.min(0.8, amount));
    if (this.wetGain && this.dryGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.wetGain.gain.setTargetAtTime(this.reverbAmount, now, 0.03);
      this.dryGain.gain.setTargetAtTime(1 - this.reverbAmount * 0.25, now, 0.03);
    }
  }

  public getWaveformData(): Uint8Array | null {
    if (!this.analyser) return null;
    const buffer = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(buffer);
    return buffer;
  }

  private buildStudioImpulseResponse(ctx: AudioContext, durationSec: number = 1.6, decay: number = 2.6): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        // One-pole lowpass softens high-frequency metallic shimmer for natural warm room decay
        lp = lp * 0.55 + white * 0.45;
        data[i] = lp * env * 0.45;
      }
    }
    return impulse;
  }

  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.audioCtx) return null;
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.floor(this.audioCtx.sampleRate * 1.0);
    const buf = this.audioCtx.createBuffer(1, len, this.audioCtx.sampleRate);
    const ch = buf.getChannelData(0);
    // Gentle pink-ish noise
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      ch[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  public init() {
    if (this.audioCtx) {
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      this.audioCtx = new AudioContextClass();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;

      this.dryGain = this.audioCtx.createGain();
      this.dryGain.gain.setValueAtTime(1 - this.reverbAmount * 0.25, this.audioCtx.currentTime);

      this.wetGain = this.audioCtx.createGain();
      this.wetGain.gain.setValueAtTime(this.reverbAmount, this.audioCtx.currentTime);

      this.convolver = this.audioCtx.createConvolver();
      this.convolver.buffer = this.buildStudioImpulseResponse(this.audioCtx, 1.55, 2.7);

      // Dynamics compressor prevents polyphonic clipping & digital crackling
      this.compressor = this.audioCtx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.audioCtx.currentTime);
      this.compressor.knee.setValueAtTime(16, this.audioCtx.currentTime);
      this.compressor.ratio.setValueAtTime(5, this.audioCtx.currentTime);
      this.compressor.attack.setValueAtTime(0.004, this.audioCtx.currentTime);
      this.compressor.release.setValueAtTime(0.16, this.audioCtx.currentTime);

      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.88, this.audioCtx.currentTime);

      // Bus: instrument -> dryGain -> analyser & instrument -> convolver -> wetGain -> analyser
      this.dryGain.connect(this.analyser);
      this.convolver.connect(this.wetGain);
      this.wetGain.connect(this.analyser);

      this.analyser.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);
    }
    this.preloadBundledSamples();
  }

  private async preloadBundledSamples() {
    if (this.samplesPreloaded || !this.audioCtx) return;
    this.samplesPreloaded = true;

    const ctx = this.audioCtx;
    const fetchDecode = async (url: string): Promise<AudioBuffer | null> => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        return await ctx.decodeAudioData(arr);
      } catch {
        return null;
      }
    };

    const instZones: Array<{ inst: InstrumentType; url: string; baseFreq: number; name: string }> = [
      { inst: 'piano', url: '/samples/piano_c3.wav', baseFreq: 130.81, name: 'FluidR3 Grand C3' },
      { inst: 'piano', url: '/samples/piano_c4.wav', baseFreq: 261.63, name: 'FluidR3 Grand C4' },
      { inst: 'piano', url: '/samples/piano_c5.wav', baseFreq: 523.25, name: 'FluidR3 Grand C5' },
      { inst: 'rhodes', url: '/samples/rhodes_c4.wav', baseFreq: 261.63, name: 'FluidR3 Rhodes C4' },
      { inst: 'rhodes', url: '/samples/rhodes_c5.wav', baseFreq: 523.25, name: 'FluidR3 Rhodes C5' },
      { inst: 'harpsichord', url: '/samples/harpsichord_c4.wav', baseFreq: 261.63, name: 'FluidR3 Harpsichord C4' }
    ];

    const drumFiles: Array<{ id: DrumPadId; url: string }> = [
      { id: 'kick', url: '/samples/drum_kick.wav' },
      { id: 'snare', url: '/samples/drum_snare.wav' },
      { id: 'hat_closed', url: '/samples/drum_hat_closed.wav' },
      { id: 'hat_open', url: '/samples/drum_hat_open.wav' },
      { id: 'tom_hi', url: '/samples/drum_tom_hi.wav' },
      { id: 'tom_lo', url: '/samples/drum_tom_lo.wav' },
      { id: 'clap', url: '/samples/drum_clap.wav' },
      { id: 'rim', url: '/samples/drum_rim.wav' },
      { id: 'crash', url: '/samples/drum_crash.wav' }
    ];

    await Promise.all([
      ...instZones.map(async (z) => {
        const buf = await fetchDecode(z.url);
        if (buf) {
          if (!this.sampleBanks[z.inst]) this.sampleBanks[z.inst] = [];
          this.sampleBanks[z.inst]!.push({ buffer: buf, baseFreq: z.baseFreq, name: z.name });
          this.samplesLoadedCount++;
        }
      }),
      ...drumFiles.map(async (d) => {
        const buf = await fetchDecode(d.url);
        if (buf) {
          this.drumSamples[d.id] = buf;
          this.samplesLoadedCount++;
        }
      })
    ]);
  }

  public stop() {
    this.stopTanpura();
    this.stopRepeatingChord();
    this.stopArp();
    this.stopJamBand();
    this.stopLooper();
    this.stopPlayback();
    if (this.thereminOsc) {
      try {
        this.thereminOsc.stop();
        this.thereminOsc.disconnect();
      } catch {}
      this.thereminOsc = null;
    }
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      try {
        this.audioCtx.suspend();
      } catch {}
    }
    this.activeKeys.clear();
    this.activeChord = null;
    this.fingerHistory = [];
    this.lastDetectedFingerCount = 0;
    ([0, 1] as const).forEach((slot) => {
      this.handZoneState[slot] = { lastZone: -1, lastTime: 0, wasPinched: false, smoothX: null, smoothY: null };
    });
  }

  public getFrequency(noteIndex: number, extraOctave: number = 0): number {
    const scale = SCALES[this.activeScale];
    const idx = ((noteIndex % scale.semitones.length) + scale.semitones.length) % scale.semitones.length;
    const semitones = scale.semitones[idx];
    const octaves = Math.floor(noteIndex / scale.semitones.length) + this.octaveShift + extraOctave;
    return this.rootFrequency * Math.pow(2, semitones / 12) * Math.pow(2, octaves);
  }

  public getWesternLabel(noteIndex: number, extraOctave: number = 0): string {
    return freqToNoteLabel(this.getFrequency(noteIndex, extraOctave));
  }

  // Play a single note cleanly on the active scale with optional timbre override
  public playNote(
    noteIndex: number,
    extraOctave: number = 0,
    durationSec: number = 0.65,
    timbreOverride?: InstrumentType
  ) {
    this.init();
    if (!this.audioCtx || !this.dryGain) return;

    const timbre = timbreOverride || this.activeInstrument;
    const freq = this.getFrequency(noteIndex, extraOctave);
    const now = this.audioCtx.currentTime;
    const scale = SCALES[this.activeScale];
    const sargamName = scale.sargam[noteIndex % scale.sargam.length] || 'Sa';

    if (this.isRecording) {
      this.recordedNotes.push({
        noteIndex,
        sargam: sargamName,
        instrument: timbre,
        scale: this.activeScale,
        timeOffsetMs: Date.now() - this.recordingStartTime
      });
    }

    if (this.isLoopRecording) {
      this.recordLoopEvent({
        kind: 'note',
        freq,
        timbre,
        durationSec,
        volume: 0.52
      });
    }

    this.playTone(freq, timbre, now, durationSec, 0.52, this.activeFilterCutoff);
  }

  private routeVoice(node: AudioNode) {
    if (this.dryGain) node.connect(this.dryGain);
    if (this.convolver) node.connect(this.convolver);
  }

  // Karplus-Strong plucked string synthesis for ultra-realistic acoustic sitar/string tone
  private playKarplusStrong(freq: number, startTime: number, durationSec: number, volume: number, bright: number = 0.72) {
    if (!this.audioCtx || !this.dryGain) return;

    const sampleRate = this.audioCtx.sampleRate;
    const totalSamples = Math.max(1024, Math.floor(sampleRate * (durationSec + 0.35)));
    const period = Math.max(8, Math.round(sampleRate / freq));
    const buffer = this.audioCtx.createBuffer(1, totalSamples, sampleRate);
    const out = buffer.getChannelData(0);

    // Excite delay line with rich harmonic pluck burst
    const delayLine = new Float32Array(period);
    for (let i = 0; i < period; i++) {
      const env = Math.sin((Math.PI * i) / period);
      const saw = (2 * i) / period - 1;
      delayLine[i] = (Math.random() * 2 - 1) * 0.68 + saw * 0.32 * env;
    }

    // Damping & sympathetic jawari-style nonlinear shimmer
    const decay = Math.min(0.9965, Math.max(0.975, 0.9955 - freq * 0.000004));
    let ptr = 0;
    let prev = 0;

    for (let i = 0; i < totalSamples; i++) {
      const curr = delayLine[ptr];
      // Weighted two-point lowpass string loop
      const filtered = (curr * bright + prev * (1 - bright)) * decay;
      prev = curr;
      delayLine[ptr] = filtered;
      ptr = (ptr + 1) % period;
      out[i] = curr;
    }

    const src = this.audioCtx.createBufferSource();
    src.buffer = buffer;

    // Resonant gourd / soundboard formant filter for authentic sitar body tone
    const bodyFilter = this.audioCtx.createBiquadFilter();
    bodyFilter.type = 'peaking';
    bodyFilter.frequency.setValueAtTime(Math.min(1800, freq * 2.4), startTime);
    bodyFilter.Q.setValueAtTime(2.6, startTime);
    bodyFilter.gain.setValueAtTime(6.5, startTime);

    const highTame = this.audioCtx.createBiquadFilter();
    highTame.type = 'lowpass';
    highTame.frequency.setValueAtTime(4600, startTime);
    highTame.frequency.exponentialRampToValueAtTime(Math.max(850, freq * 2.2), startTime + durationSec + 0.2);

    const voiceGain = this.audioCtx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, startTime);
    voiceGain.gain.linearRampToValueAtTime(volume * 0.95, startTime + 0.005);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.3);

    src.connect(bodyFilter);
    bodyFilter.connect(highTame);
    highTame.connect(voiceGain);
    this.routeVoice(voiceGain);

    src.start(startTime);
    src.stop(startTime + durationSec + 0.34);
  }

  // Acoustic multi-layered polyphonic synthesizer with studio reverb & real sample override
  public playTone(
    freq: number,
    timbre: InstrumentType,
    startTime: number,
    durationSec: number,
    volume: number = 0.48,
    filterCutoffOverride?: number
  ) {
    if (!this.audioCtx || !this.dryGain) return;

    // Use user-uploaded sample override OR nearest-octave FluidR3_GM SoundFont sample zone
    const customSample = this.customSamples[timbre];
    const bank = this.sampleBanks[timbre];
    let chosenSample = customSample;
    if (!chosenSample && bank && bank.length > 0) {
      chosenSample = bank.reduce((best, curr) =>
        Math.abs(Math.log2(freq / curr.baseFreq)) < Math.abs(Math.log2(freq / best.baseFreq)) ? curr : best
      );
    }

    if (chosenSample) {
      const src = this.audioCtx.createBufferSource();
      src.buffer = chosenSample.buffer;
      src.playbackRate.setValueAtTime(Math.max(0.25, Math.min(4, freq / chosenSample.baseFreq)), startTime);

      const env = this.audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume * 0.95, startTime + 0.008);
      env.gain.setValueAtTime(volume * 0.9, startTime + Math.max(0.02, durationSec * 0.8));
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.25);

      if (filterCutoffOverride) {
        const lpf = this.audioCtx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(filterCutoffOverride, startTime);
        src.connect(lpf);
        lpf.connect(env);
      } else {
        src.connect(env);
      }
      this.routeVoice(env);
      src.start(startTime);
      src.stop(startTime + durationSec + 0.28);
      return;
    }

    switch (timbre) {
      case 'vibraphone': {
        // Acoustic Vibraphone: metallic bar partials (1x, 4x, 10x) + motor tremolo (5.2 Hz) + soft yarn mallet
        const voiceGain = this.audioCtx.createGain();
        const tremoloGain = this.audioCtx.createGain();
        tremoloGain.gain.setValueAtTime(0.88, startTime);

        const motorLfo = this.audioCtx.createOscillator();
        const motorDepth = this.audioCtx.createGain();
        motorLfo.frequency.setValueAtTime(5.2, startTime);
        motorDepth.gain.setValueAtTime(0.14, startTime);
        motorLfo.connect(motorDepth);
        motorDepth.connect(tremoloGain.gain);

        // Fundamental bar + 2nd tuned metallic overtone (4x decays quickly)
        const fund = this.audioCtx.createOscillator();
        const bar4 = this.audioCtx.createOscillator();
        const bar4Gain = this.audioCtx.createGain();

        fund.type = 'sine';
        fund.frequency.setValueAtTime(freq, startTime);
        bar4.type = 'sine';
        bar4.frequency.setValueAtTime(freq * 4, startTime);
        bar4Gain.gain.setValueAtTime(0.24, startTime);
        bar4Gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

        // Soft felt/yarn mallet click
        const noiseBuf = this.getNoiseBuffer();
        if (noiseBuf) {
          const mallet = this.audioCtx.createBufferSource();
          mallet.buffer = noiseBuf;
          const mFilt = this.audioCtx.createBiquadFilter();
          mFilt.type = 'bandpass';
          mFilt.frequency.setValueAtTime(Math.min(2600, freq * 2.5), startTime);
          mFilt.Q.setValueAtTime(2.5, startTime);
          const mGain = this.audioCtx.createGain();
          mGain.gain.setValueAtTime(volume * 0.2, startTime);
          mGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.018);
          mallet.connect(mFilt);
          mFilt.connect(mGain);
          mGain.connect(voiceGain);
          mallet.start(startTime);
          mallet.stop(startTime + 0.025);
        }

        const totalDur = durationSec + 0.65;
        voiceGain.gain.setValueAtTime(0.0001, startTime);
        voiceGain.gain.linearRampToValueAtTime(volume * 0.85, startTime + 0.006);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + totalDur);

        fund.connect(tremoloGain);
        bar4.connect(bar4Gain);
        bar4Gain.connect(tremoloGain);
        tremoloGain.connect(voiceGain);
        this.routeVoice(voiceGain);

        motorLfo.start(startTime);
        fund.start(startTime);
        bar4.start(startTime);
        motorLfo.stop(startTime + totalDur + 0.04);
        fund.stop(startTime + totalDur + 0.04);
        bar4.stop(startTime + totalDur + 0.04);
        break;
      }
      case 'piano': {
        // Acoustic Grand Piano: harmonic partials + detuned stereo strings + felt hammer transient
        const voiceGain = this.audioCtx.createGain();
        const bodyFilter = this.audioCtx.createBiquadFilter();
        bodyFilter.type = 'lowpass';
        bodyFilter.frequency.setValueAtTime(Math.min(7200, freq * 9), startTime);
        bodyFilter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 1.9), startTime + durationSec + 0.25);

        voiceGain.gain.setValueAtTime(0.0001, startTime);
        voiceGain.gain.linearRampToValueAtTime(volume * 0.92, startTime + 0.008);
        voiceGain.gain.exponentialRampToValueAtTime(volume * 0.36, startTime + 0.14);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.32);

        const partials: Array<{ ratio: number; amp: number; type: OscillatorType; detune: number }> = [
          { ratio: 1, amp: 0.62, type: 'triangle', detune: -3.5 },
          { ratio: 1, amp: 0.62, type: 'sine', detune: 3.5 },
          { ratio: 2, amp: 0.28, type: 'sine', detune: 0 },
          { ratio: 3, amp: 0.14, type: 'sine', detune: 1.5 },
          { ratio: 4, amp: 0.06, type: 'sine', detune: -1.5 }
        ];

        partials.forEach((p) => {
          const osc = this.audioCtx!.createOscillator();
          const pg = this.audioCtx!.createGain();
          osc.type = p.type;
          osc.frequency.setValueAtTime(freq * p.ratio, startTime);
          osc.detune.setValueAtTime(p.detune, startTime);
          pg.gain.setValueAtTime(p.amp, startTime);
          osc.connect(pg);
          pg.connect(bodyFilter);
          osc.start(startTime);
          osc.stop(startTime + durationSec + 0.35);
        });

        // Felt hammer strike thump (18ms)
        const noiseBuf = this.getNoiseBuffer();
        if (noiseBuf) {
          const hammer = this.audioCtx.createBufferSource();
          hammer.buffer = noiseBuf;
          const hFilter = this.audioCtx.createBiquadFilter();
          hFilter.type = 'bandpass';
          hFilter.frequency.setValueAtTime(Math.min(2800, freq * 3.2), startTime);
          hFilter.Q.setValueAtTime(1.8, startTime);
          const hGain = this.audioCtx.createGain();
          hGain.gain.setValueAtTime(volume * 0.26, startTime);
          hGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.022);
          hammer.connect(hFilter);
          hFilter.connect(hGain);
          hGain.connect(voiceGain);
          hammer.start(startTime);
          hammer.stop(startTime + 0.028);
        }

        bodyFilter.connect(voiceGain);
        this.routeVoice(voiceGain);
        break;
      }

      case 'harmonium': {
        // Indian Harmonium: dual coupled brass reeds + wooden box formant + soft bellows swell
        const voiceGain = this.audioCtx.createGain();
        const formant1 = this.audioCtx.createBiquadFilter();
        formant1.type = 'peaking';
        formant1.frequency.setValueAtTime(680, startTime);
        formant1.Q.setValueAtTime(2.2, startTime);
        formant1.gain.setValueAtTime(5.5, startTime);

        const formant2 = this.audioCtx.createBiquadFilter();
        formant2.type = 'lowpass';
        formant2.frequency.setValueAtTime(2350, startTime);
        formant2.Q.setValueAtTime(1.1, startTime);

        const oscMain = this.audioCtx.createOscillator();
        const oscDetune = this.audioCtx.createOscillator();
        const oscOctave = this.audioCtx.createOscillator();
        const octGain = this.audioCtx.createGain();

        oscMain.type = 'sawtooth';
        oscDetune.type = 'sawtooth';
        oscOctave.type = 'triangle';

        oscMain.frequency.setValueAtTime(freq, startTime);
        oscDetune.frequency.setValueAtTime(freq, startTime);
        oscDetune.detune.setValueAtTime(7.5, startTime); // warm reed beating
        oscOctave.frequency.setValueAtTime(freq * 2, startTime);
        octGain.gain.setValueAtTime(0.22, startTime);

        voiceGain.gain.setValueAtTime(0.0001, startTime);
        voiceGain.gain.linearRampToValueAtTime(volume * 0.44, startTime + 0.032);
        voiceGain.gain.setValueAtTime(volume * 0.42, startTime + Math.max(0.04, durationSec * 0.72));
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.14);

        oscMain.connect(formant1);
        oscDetune.connect(formant1);
        oscOctave.connect(octGain);
        octGain.connect(formant1);
        formant1.connect(formant2);
        formant2.connect(voiceGain);
        this.routeVoice(voiceGain);

        oscMain.start(startTime);
        oscDetune.start(startTime);
        oscOctave.start(startTime);
        oscMain.stop(startTime + durationSec + 0.16);
        oscDetune.stop(startTime + durationSec + 0.16);
        oscOctave.stop(startTime + durationSec + 0.16);
        break;
      }

      case 'bansuri': {
        // Bamboo Flute (Bansuri): pitch-scoop onset + breath air-jet noise + delayed vibrato + 2nd harmonic
        const voiceGain = this.audioCtx.createGain();
        const osc1 = this.audioCtx.createOscillator();
        const osc2 = this.audioCtx.createOscillator();
        const harm2Gain = this.audioCtx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';

        // Gentle Gamak/Meend-like onset scoop up into target pitch
        osc1.frequency.setValueAtTime(freq * 0.972, startTime);
        osc1.frequency.exponentialRampToValueAtTime(freq, startTime + 0.055);
        osc2.frequency.setValueAtTime(freq * 2, startTime);
        harm2Gain.gain.setValueAtTime(0.14, startTime);

        // Natural delayed vibrato
        const lfo = this.audioCtx.createOscillator();
        const lfoGain = this.audioCtx.createGain();
        lfo.frequency.setValueAtTime(5.1, startTime);
        lfoGain.gain.setValueAtTime(0, startTime);
        lfoGain.gain.linearRampToValueAtTime(freq * 0.011, startTime + 0.22);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);

        // Airy bamboo breath layer
        const noiseBuf = this.getNoiseBuffer();
        if (noiseBuf) {
          const breath = this.audioCtx.createBufferSource();
          breath.buffer = noiseBuf;
          const bFilter = this.audioCtx.createBiquadFilter();
          bFilter.type = 'bandpass';
          bFilter.frequency.setValueAtTime(Math.min(3400, freq * 2.1), startTime);
          bFilter.Q.setValueAtTime(2.4, startTime);
          const bGain = this.audioCtx.createGain();
          bGain.gain.setValueAtTime(0.0001, startTime);
          bGain.gain.linearRampToValueAtTime(volume * 0.16, startTime + 0.025);
          bGain.gain.exponentialRampToValueAtTime(volume * 0.045, startTime + 0.18);
          bGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.12);
          breath.connect(bFilter);
          bFilter.connect(bGain);
          bGain.connect(voiceGain);
          breath.start(startTime);
          breath.stop(startTime + durationSec + 0.15);
        }

        voiceGain.gain.setValueAtTime(0.0001, startTime);
        voiceGain.gain.linearRampToValueAtTime(volume * 0.72, startTime + 0.065);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.18);

        osc1.connect(voiceGain);
        osc2.connect(harm2Gain);
        harm2Gain.connect(voiceGain);
        this.routeVoice(voiceGain);

        lfo.start(startTime);
        osc1.start(startTime);
        osc2.start(startTime);
        lfo.stop(startTime + durationSec + 0.22);
        osc1.stop(startTime + durationSec + 0.22);
        osc2.stop(startTime + durationSec + 0.22);
        break;
      }

      case 'sitar': {
        // Physical Karplus-Strong plucked string + subtle octave sympathetic resonance
        this.playKarplusStrong(freq, startTime, durationSec + 0.25, volume * 0.85, 0.74);
        this.playKarplusStrong(freq * 2, startTime + 0.008, durationSec * 0.65, volume * 0.22, 0.62);
        break;
      }

      case 'organ': {
        // Warm Silky Drawbar Organ: soothing 16'/8'/4' sine+triangle harmonics + warm 1350 Hz cabinet lowpass (no harsh grit)
        const voiceGain = this.audioCtx.createGain();
        const cabinetFilter = this.audioCtx.createBiquadFilter();
        cabinetFilter.type = 'lowpass';
        cabinetFilter.frequency.setValueAtTime(Math.min(filterCutoffOverride || 1450, freq * 4.5), startTime);
        cabinetFilter.Q.setValueAtTime(0.6, startTime);

        const leslieLfo = this.audioCtx.createOscillator();
        const lesliePitchGain = this.audioCtx.createGain();
        leslieLfo.frequency.setValueAtTime(4.4, startTime);
        lesliePitchGain.gain.setValueAtTime(freq * 0.0035, startTime);
        leslieLfo.connect(lesliePitchGain);

        const drawbars: Array<{ ratio: number; amp: number; type: OscillatorType }> = [
          { ratio: 0.5, amp: 0.30, type: 'sine' },
          { ratio: 1, amp: 0.65, type: 'sine' },
          { ratio: 1.5, amp: 0.12, type: 'sine' },
          { ratio: 2, amp: 0.24, type: 'triangle' }
        ];

        drawbars.forEach((d) => {
          const osc = this.audioCtx!.createOscillator();
          const dg = this.audioCtx!.createGain();
          osc.type = d.type;
          osc.frequency.setValueAtTime(freq * d.ratio, startTime);
          lesliePitchGain.connect(osc.frequency);
          dg.gain.setValueAtTime(d.amp, startTime);
          osc.connect(dg);
          dg.connect(cabinetFilter);
          osc.start(startTime);
          osc.stop(startTime + durationSec + 0.18);
        });

        voiceGain.gain.setValueAtTime(0.0001, startTime);
        voiceGain.gain.linearRampToValueAtTime(volume * 0.5, startTime + 0.035);
        voiceGain.gain.setValueAtTime(volume * 0.48, startTime + Math.max(0.05, durationSec * 0.85));
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.16);

        cabinetFilter.connect(voiceGain);
        this.routeVoice(voiceGain);
        leslieLfo.start(startTime);
        leslieLfo.stop(startTime + durationSec + 0.18);
        break;
      }

      case 'rhodes':
      case 'harpsichord':
      case 'synth': {
        // Warm stereo analog poly-synth
        const voiceGain = this.audioCtx.createGain();
        const filter = this.audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(2.8, startTime);
        filter.frequency.setValueAtTime(Math.min(5400, freq * 7.5), startTime);
        filter.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.4), startTime + durationSec + 0.1);

        [-8, 0, 8].forEach((detuneCents) => {
          const osc = this.audioCtx!.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, startTime);
          osc.detune.setValueAtTime(detuneCents, startTime);
          osc.connect(filter);
          osc.start(startTime);
          osc.stop(startTime + durationSec + 0.16);
        });

        voiceGain.gain.setValueAtTime(0.0001, startTime);
        voiceGain.gain.linearRampToValueAtTime(volume * 0.28, startTime + 0.02);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.14);

        filter.connect(voiceGain);
        this.routeVoice(voiceGain);
        break;
      }
    }
  }

  // ================= TANPURA DRONE (Sa - Pa - Sa - Sa_low) =================
  private pluckTanpuraString(freq: number) {
    if (!this.audioCtx || !this.tanpuraGain) return;
    const now = this.audioCtx.currentTime;
    const dur = 2.6;

    const osc1 = this.audioCtx.createOscillator();
    const osc2 = this.audioCtx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    // Sweeping formant mimics the iconic buzzing 'jawari' bridge shimmer
    const formant = this.audioCtx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.setValueAtTime(3.2, now);
    formant.frequency.setValueAtTime(freq * 2.2, now);
    formant.frequency.exponentialRampToValueAtTime(freq * 5.8, now + 0.9);
    formant.frequency.exponentialRampToValueAtTime(freq * 1.8, now + dur);

    const g = this.audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(formant);
    osc2.connect(formant);
    formant.connect(g);
    g.connect(this.tanpuraGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  public startTanpura() {
    this.init();
    if (!this.audioCtx || !this.dryGain) return;
    if (this.isTanpuraPlaying) return;

    if (!this.tanpuraGain) {
      this.tanpuraGain = this.audioCtx.createGain();
      this.tanpuraGain.gain.setValueAtTime(this.tanpuraVolume, this.audioCtx.currentTime);
      this.routeVoice(this.tanpuraGain);
    }

    this.isTanpuraPlaying = true;
    this.tanpuraStringIdx = 0;

    const tick = () => {
      if (!this.isTanpuraPlaying) return;
      const saLow = this.rootFrequency * 0.5;
      const paLow = saLow * 1.4983; // Just fifth (Pa)
      const saMid = this.rootFrequency;
      const pattern = [paLow, saMid, saMid, saLow];
      this.pluckTanpuraString(pattern[this.tanpuraStringIdx % pattern.length]);
      this.tanpuraStringIdx++;
    };

    tick();
    this.tanpuraTimer = setInterval(tick, 950);
  }

  public stopTanpura() {
    this.isTanpuraPlaying = false;
    if (this.tanpuraTimer) {
      clearInterval(this.tanpuraTimer);
      this.tanpuraTimer = null;
    }
  }

  public setTanpuraVolume(vol: number) {
    this.tanpuraVolume = Math.max(0, Math.min(0.6, vol));
    if (this.tanpuraGain && this.audioCtx) {
      this.tanpuraGain.gain.setTargetAtTime(this.tanpuraVolume, this.audioCtx.currentTime, 0.05);
    }
  }

  // ================= CUSTOM BACKING LOOP UPLOAD =================
  public loadBackingTrack(file: File): string {
    this.stopBackingTrack();
    if (this.backingUrl) {
      URL.revokeObjectURL(this.backingUrl);
    }
    this.backingUrl = URL.createObjectURL(file);
    this.backingAudioEl = new Audio(this.backingUrl);
    this.backingAudioEl.loop = true;
    this.backingAudioEl.volume = 0.5;
    return file.name;
  }

  public toggleBackingTrack(): boolean {
    if (!this.backingAudioEl) return false;
    if (this.backingAudioEl.paused) {
      this.backingAudioEl.play().catch(() => {});
      this.isBackingPlaying = true;
    } else {
      this.backingAudioEl.pause();
      this.isBackingPlaying = false;
    }
    return this.isBackingPlaying;
  }

  public stopBackingTrack() {
    if (this.backingAudioEl) {
      this.backingAudioEl.pause();
      this.backingAudioEl.currentTime = 0;
    }
    this.isBackingPlaying = false;
  }

  public setBackingVolume(vol: number) {
    if (this.backingAudioEl) {
      this.backingAudioEl.volume = Math.max(0, Math.min(1, vol));
    }
  }

  // Scale-aware chord progression mapped cleanly to the current scale
  public getScaleChord(fingerCount: number): ChordDefinition | null {
    const baseChord = AIR_CHORDS[fingerCount];
    if (!baseChord) return null;

    const scale = SCALES[this.activeScale];
    if (this.activeScale === 'bilawal' && this.octaveShift === 0 && Math.abs(this.rootFrequency - 261.63) < 1) {
      return baseChord;
    }

    const degreeOffsets: Record<number, number> = { 1: 0, 2: 4, 3: 5, 4: 3, 5: 1 };
    const startDeg = degreeOffsets[fingerCount] ?? 0;
    const triad = [startDeg, startDeg + 2, startDeg + 4];
    const freqs = triad.map((d) => this.getFrequency(d % 7, Math.floor(d / 7)));
    const noteNames = triad.map((d) => scale.sargam[d % scale.sargam.length]);

    return {
      fingers: fingerCount,
      name: `${noteNames[0]} Triad`,
      notes: noteNames,
      frequencies: freqs,
      color: baseChord.color
    };
  }

  // Play full 3-note polyphonic chord simultaneously with warm non-harsh filtering
  public playPolyphonicChord(fingerCount: number, timbre: InstrumentType = 'organ', durationSec: number = 1.1): ChordDefinition | null {
    const chord = this.getScaleChord(fingerCount);
    if (!chord) return null;

    this.init();
    if (!this.audioCtx) return null;

    const now = this.audioCtx.currentTime;
    const noteVolume = 0.21;
    const warmChordCutoff = Math.min(this.activeFilterCutoff || 1800, timbre === 'organ' ? 1350 : 2000);

    chord.frequencies.forEach((freq, idx) => {
      // Gentle 16ms strum stagger + warm filter prevents harsh overlapping spikes
      this.playTone(freq, timbre, now + idx * 0.016, durationSec, noteVolume, warmChordCutoff);
    });

    if (this.isLoopRecording) {
      this.recordLoopEvent({
        kind: 'chord',
        freqs: chord.frequencies,
        timbre,
        durationSec,
        volume: noteVolume
      });
    }

    this.activeChord = chord;
    return chord;
  }

  // Joint-angle + wrist-ratio geometry detection (tilt-resilient on 21 hand landmarks)
  public static detectRaisedFingers(landmarks: any[]): {
    count: number;
    extended: { thumb: boolean; index: boolean; middle: boolean; ring: boolean; pinky: boolean };
  } {
    if (!landmarks || landmarks.length < 21) {
      return { count: 0, extended: { thumb: false, index: false, middle: false, ring: false, pinky: false } };
    }

    const wrist = landmarks[0];
    const dist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y, ((a.z ?? 0) - (b.z ?? 0)) * 0.6);
    const angleDeg = (a: any, b: any, c: any) => {
      const v1x = a.x - b.x;
      const v1y = a.y - b.y;
      const v2x = c.x - b.x;
      const v2y = c.y - b.y;
      const mag1 = Math.hypot(v1x, v1y);
      const mag2 = Math.hypot(v2x, v2y);
      if (mag1 < 1e-6 || mag2 < 1e-6) return 0;
      const cos = Math.min(1, Math.max(-1, (v1x * v2x + v1y * v2y) / (mag1 * mag2)));
      return (Math.acos(cos) * 180) / Math.PI;
    };

    const isFingerStraight = (mcpIdx: number, pipIdx: number, dipIdx: number, tipIdx: number) => {
      const pipAngle = angleDeg(landmarks[mcpIdx], landmarks[pipIdx], landmarks[dipIdx]);
      const dipAngle = angleDeg(landmarks[pipIdx], landmarks[dipIdx], landmarks[tipIdx]);
      const tipDist = dist(landmarks[tipIdx], wrist);
      const pipDist = dist(landmarks[pipIdx], wrist);
      return pipAngle > 142 && dipAngle > 142 && tipDist > pipDist * 1.06;
    };

    const isIndexExtended = isFingerStraight(5, 6, 7, 8);
    const isMiddleExtended = isFingerStraight(9, 10, 11, 12);
    const isRingExtended = isFingerStraight(13, 14, 15, 16);
    const isPinkyExtended = isFingerStraight(17, 18, 19, 20);

    // Thumb: requires both straight IP joint and clear separation from index knuckle & palm
    const palmWidth = Math.max(0.03, dist(landmarks[5], landmarks[17]));
    const thumbIpAngle = angleDeg(landmarks[2], landmarks[3], landmarks[4]);
    const isThumbExtended =
      thumbIpAngle > 140 &&
      dist(landmarks[4], landmarks[17]) > 1.15 * dist(landmarks[3], landmarks[17]) &&
      dist(landmarks[4], landmarks[5]) > 0.52 * palmWidth;

    let count = 0;
    if (isThumbExtended) count++;
    if (isIndexExtended) count++;
    if (isMiddleExtended) count++;
    if (isRingExtended) count++;
    if (isPinkyExtended) count++;

    return {
      count,
      extended: {
        thumb: isThumbExtended,
        index: isIndexExtended,
        middle: isMiddleExtended,
        ring: isRingExtended,
        pinky: isPinkyExtended
      }
    };
  }

  // 4-frame temporal smoothing so finger count never jitters 2<->3
  public stabilizeFingerCount(rawCount: number): number {
    this.fingerHistory.push(rawCount);
    if (this.fingerHistory.length > 4) {
      this.fingerHistory.shift();
    }
    const counts = new Map<number, number>();
    for (const c of this.fingerHistory) {
      counts.set(c, (counts.get(c) || 0) + 1);
    }
    let best = rawCount;
    let bestFreq = 0;
    for (const [k, v] of counts.entries()) {
      if (v > bestFreq) {
        best = k;
        bestFreq = v;
      }
    }
    return bestFreq >= 2 ? best : this.lastDetectedFingerCount;
  }

  // Continuous seamless chord sustain (never stops or gaps until next chord is played)
  private startSustainedChordVoices(chord: ChordDefinition, timbre: InstrumentType) {
    this.init();
    if (!this.audioCtx || !this.dryGain) return;

    this.stopSustainedVoicesOnly();

    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const master = ctx.createGain();
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(timbre === 'organ' ? 1180 : timbre === 'harmonium' ? 1400 : 1550, now);
    lpf.Q.setValueAtTime(0.6, now);

    // Gentle chorus shimmer
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(4.2, now);
    lfoGain.gain.setValueAtTime(1.6, now);
    lfo.connect(lfoGain);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 0.09);

    lpf.connect(master);
    this.routeVoice(master);
    lfo.start(now);

    const oscs: OscillatorNode[] = [];
    chord.frequencies.forEach((freq) => {
      const ratios = timbre === 'organ' ? [0.5, 1, 2] : [1, 2];
      const amps = timbre === 'organ' ? [0.22, 0.58, 0.16] : [0.55, 0.18];
      ratios.forEach((ratio, rIdx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = timbre === 'harmonium' && rIdx === 0 ? 'sawtooth' : rIdx === 2 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq * ratio, now);
        lfoGain.connect(osc.frequency);
        g.gain.setValueAtTime(amps[rIdx] / Math.max(1, chord.frequencies.length), now);
        osc.connect(g);
        g.connect(lpf);
        osc.start(now);
        oscs.push(osc);
      });
    });

    this.sustainedStoppers.push(() => {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {}
        });
        try {
          lfo.stop();
          lfo.disconnect();
          master.disconnect();
        } catch {}
      }, 140);
    });
  }

  private stopSustainedVoicesOnly() {
    const prev = this.sustainedStoppers;
    this.sustainedStoppers = [];
    prev.forEach((fn) => fn());
  }

  // Start continuous or repeating chord until the next chord is played or stopped
  public startRepeatingChord(
    fingerCount: number,
    timbre: InstrumentType = 'organ',
    onChordPulse?: (chord: ChordDefinition | null) => void
  ): ChordDefinition | null {
    const chord = this.getScaleChord(fingerCount);
    if (!chord) return null;

    this.stopRepeatingChord();
    this.repeatingChordFingers = fingerCount;
    this.repeatingChordTimbre = timbre;
    this.onChordPulseCallback = onChordPulse;

    const isContinuousVoice =
      this.continuousChordSustain && (timbre === 'organ' || timbre === 'harmonium' || timbre === 'synth');

    if (isContinuousVoice) {
      this.startSustainedChordVoices(chord, timbre);
      this.activeChord = chord;
      onChordPulse?.(chord);
      return chord;
    }

    // Overlapping pulse mode for plucked/percussive instruments (zero silent gap)
    const overlapDurSec = Math.max(1.15, (this.chordRepeatIntervalMs / 1000) * 1.42);
    const first = this.playPolyphonicChord(fingerCount, timbre, overlapDurSec);
    onChordPulse?.(first);

    this.chordRepeatTimer = setInterval(() => {
      if (this.repeatingChordFingers === null) return;
      const dur = Math.max(1.15, (this.chordRepeatIntervalMs / 1000) * 1.42);
      const played = this.playPolyphonicChord(this.repeatingChordFingers, this.repeatingChordTimbre, dur);
      this.onChordPulseCallback?.(played);
    }, this.chordRepeatIntervalMs);

    return first;
  }

  public stopRepeatingChord() {
    if (this.chordRepeatTimer) {
      clearInterval(this.chordRepeatTimer);
      this.chordRepeatTimer = null;
    }
    this.stopSustainedVoicesOnly();
    this.repeatingChordFingers = null;
    this.onChordPulseCallback = undefined;
  }

  public setChordRepeatInterval(ms: number) {
    this.chordRepeatIntervalMs = Math.max(380, Math.min(1800, ms));
    if (this.repeatingChordFingers !== null && !this.continuousChordSustain) {
      const f = this.repeatingChordFingers;
      const t = this.repeatingChordTimbre;
      const cb = this.onChordPulseCallback;
      this.startRepeatingChord(f, t, cb);
    }
  }

  public setRepeatingChordTimbre(timbre: InstrumentType) {
    this.repeatingChordTimbre = timbre;
    if (this.repeatingChordFingers !== null) {
      this.startRepeatingChord(this.repeatingChordFingers, timbre, this.onChordPulseCallback);
    }
  }

  // Debounced finger chord trigger with repeating-chord latch (repeats until next chord)
  public handleFingerChordTrigger(
    rawFingerCount: number,
    timbre: InstrumentType = 'organ',
    onChordPlayed?: (chord: ChordDefinition | null) => void,
    repeatUntilNext: boolean = this.chordRepeatEnabled
  ): number {
    const stableCount = this.stabilizeFingerCount(rawFingerCount);

    if (stableCount === 0) {
      this.lastDetectedFingerCount = 0;
      return 0;
    }

    if (stableCount < 1 || stableCount > 5) return stableCount;

    const now = Date.now();
    const isCountChange = stableCount !== this.lastDetectedFingerCount;
    const isDifferentLatched = repeatUntilNext && stableCount !== this.repeatingChordFingers;
    const timeSinceLast = now - this.lastChordTriggerTime;

    if ((isCountChange || isDifferentLatched) && timeSinceLast > 260) {
      this.lastDetectedFingerCount = stableCount;
      this.lastChordTriggerTime = now;

      if (repeatUntilNext) {
        this.startRepeatingChord(stableCount, timbre, onChordPlayed);
      } else {
        const chord = this.playPolyphonicChord(stableCount, timbre, 0.95);
        if (chord && onChordPlayed) {
          onChordPlayed(chord);
        }
      }
    }

    return stableCount;
  }

  // Detect 8-key scale zone (0..7) from Index fingertip (landmark 8) per hand slot (0 or 1)
  public detectAirPianoZone(
    landmarks: any[],
    isMirrored: boolean = true,
    handSlot: 0 | 1 = 0
  ): {
    zoneIndex: number;
    screenX: number;
    screenY: number;
    isPinched: boolean;
  } {
    const state = this.handZoneState[handSlot];
    if (!landmarks || landmarks.length < 21) {
      state.smoothX = null;
      state.smoothY = null;
      return { zoneIndex: -1, screenX: 0.5, screenY: 0.5, isPinched: false };
    }

    const indexTip = landmarks[8];
    const thumbTip = landmarks[4];
    const palmSize = Math.max(0.04, Math.hypot(landmarks[5].x - landmarks[17].x, landmarks[5].y - landmarks[17].y));

    const rawX = Math.min(1, Math.max(0, isMirrored ? 1 - indexTip.x : indexTip.x));
    const rawY = Math.min(1, Math.max(0, indexTip.y));

    // Exponential Moving Average smoothing eliminates hand landmark micro-jitter
    state.smoothX = state.smoothX === null ? rawX : state.smoothX * 0.55 + rawX * 0.45;
    state.smoothY = state.smoothY === null ? rawY : state.smoothY * 0.55 + rawY * 0.45;

    const screenX = state.smoothX;
    const screenY = state.smoothY;

    const pinchDist = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
    // Schmitt-trigger hysteresis prevents rapid double triggers at pinch boundary
    const isPinched = state.wasPinched ? pinchDist < palmSize * 0.56 : pinchDist < palmSize * 0.40;

    // Map [0.04 .. 0.96] across 8 keys cleanly
    const normX = Math.min(0.999, Math.max(0, (screenX - 0.04) / 0.92));
    const rawFloat = normX * 8;
    let zoneIndex = Math.min(7, Math.max(0, Math.floor(rawFloat)));

    // Boundary hysteresis (+-0.18 of a key width) prevents border chattering
    if (state.lastZone >= 0 && state.lastZone <= 7 && zoneIndex !== state.lastZone) {
      const distFromOldCenter = Math.abs(rawFloat - (state.lastZone + 0.5));
      if (distFromOldCenter < 0.68) {
        zoneIndex = state.lastZone;
      }
    }

    return { zoneIndex, screenX, screenY, isPinched };
  }

  // Trigger Air Piano scale note cleanly per hand slot with custom timbre & octave offset
  public handleAirScaleTrigger(
    zoneIndex: number,
    isPinched: boolean,
    triggerMode: 'glide' | 'pinch',
    onNotePlayed?: (noteIndex: number) => void,
    handSlot: 0 | 1 = 0,
    timbreOverride?: InstrumentType,
    extraOctave: number = 0
  ) {
    const state = this.handZoneState[handSlot];
    if (zoneIndex < 0 || zoneIndex > 7) {
      state.lastZone = -1;
      state.wasPinched = false;
      return;
    }

    const now = Date.now();
    if (triggerMode === 'glide') {
      if (zoneIndex !== state.lastZone && now - state.lastTime > 95) {
        state.lastZone = zoneIndex;
        state.lastTime = now;
        this.playNote(zoneIndex, extraOctave, 0.65, timbreOverride);
        this.activeKeys.add(zoneIndex);
        setTimeout(() => this.activeKeys.delete(zoneIndex), 280);
        onNotePlayed?.(zoneIndex);
      }
    } else {
      const justPinched = isPinched && !state.wasPinched;
      const movedWhilePinched = isPinched && zoneIndex !== state.lastZone;
      state.wasPinched = isPinched;
      state.lastZone = zoneIndex;

      if ((justPinched || movedWhilePinched) && now - state.lastTime > 110) {
        state.lastTime = now;
        this.playNote(zoneIndex, extraOctave, 0.65, timbreOverride);
        this.activeKeys.add(zoneIndex);
        setTimeout(() => this.activeKeys.delete(zoneIndex), 280);
        onNotePlayed?.(zoneIndex);
      }
    }
  }

  // Update Theremin pitch & volume continuously
  public updateTheremin(xNorm: number, yNorm: number, isMuted: boolean) {
    this.init();
    if (!this.audioCtx || !this.dryGain) return;

    const now = this.audioCtx.currentTime;

    if (!this.thereminOsc) {
      this.thereminOsc = this.audioCtx.createOscillator();
      this.thereminGain = this.audioCtx.createGain();

      this.thereminOsc.type = 'sine';
      this.thereminGain.gain.setValueAtTime(0.001, now);

      this.thereminOsc.connect(this.thereminGain);
      this.routeVoice(this.thereminGain);
      this.thereminOsc.start(now);
    }

    if (isMuted) {
      this.thereminGain?.gain.setTargetAtTime(0.0001, now, 0.03);
      return;
    }

    const scale = SCALES[this.activeScale];
    let targetFreq = this.rootFrequency;

    if (this.smoothGlide) {
      targetFreq = 130 + xNorm * 750;
    } else {
      const stepIndex = Math.min(scale.semitones.length - 1, Math.max(0, Math.floor(xNorm * scale.semitones.length)));
      targetFreq = this.getFrequency(stepIndex);
    }

    const volume = Math.min(0.65, Math.max(0, (1 - yNorm) * 0.65));

    this.thereminOsc.frequency.setTargetAtTime(targetFreq, now, 0.04);
    this.thereminGain?.gain.setTargetAtTime(volume, now, 0.04);
  }

  public stopTheremin() {
    if (this.thereminGain && this.audioCtx) {
      this.thereminGain.gain.setTargetAtTime(0.0001, this.audioCtx.currentTime, 0.05);
    }
  }

  // Debounced note trigger for Air Piano keys
  public triggerKeyWithDebounce(keyIndex: number) {
    const key = `key_${keyIndex}`;
    const now = Date.now();
    const last = this.lastTriggerTime.get(key) || 0;
    if (now - last > 120) {
      this.lastTriggerTime.set(key, now);
      this.playNote(keyIndex, 0, 0.65);
      this.activeKeys.add(keyIndex);
      setTimeout(() => this.activeKeys.delete(keyIndex), 300);
    }
  }

  // Recording controls
  public startRecording() {
    this.stopPlayback();
    this.isRecording = true;
    this.recordingStartTime = Date.now();
    this.recordedNotes = [];
  }

  public stopRecording() {
    this.isRecording = false;
  }

  public clearRecording() {
    this.stopPlayback();
    this.isRecording = false;
    this.recordedNotes = [];
  }

  public stopPlayback() {
    this.playbackTimers.forEach((t) => clearTimeout(t));
    this.playbackTimers = [];
  }

  public playRecording(onProgress?: (index: number, note: RecordedNote) => void, onComplete?: () => void) {
    if (this.recordedNotes.length === 0) return;
    this.stopPlayback();
    this.init();

    this.recordedNotes.forEach((note, idx) => {
      const timer = setTimeout(() => {
        const prevInst = this.activeInstrument;
        const prevScale = this.activeScale;
        this.activeInstrument = note.instrument;
        this.activeScale = note.scale;
        const freq = this.getFrequency(note.noteIndex, 0);
        if (this.audioCtx) {
          this.playTone(freq, note.instrument, this.audioCtx.currentTime, 0.55, 0.52);
        }
        this.activeInstrument = prevInst;
        this.activeScale = prevScale;
        onProgress?.(idx, note);
        if (idx === this.recordedNotes.length - 1) {
          onComplete?.();
        }
      }, note.timeOffsetMs);
      this.playbackTimers.push(timer);
    });
  }

  // ================= REAL RECORDED SAMPLE LOADER =================
  public async loadInstrumentSample(inst: InstrumentType, file: File, baseFreq: number = 261.63): Promise<string> {
    this.init();
    if (!this.audioCtx) throw new Error('AudioContext unavailable');
    const arrayBuf = await file.arrayBuffer();
    const audioBuf = await this.audioCtx.decodeAudioData(arrayBuf);
    this.customSamples[inst] = { buffer: audioBuf, baseFreq, name: file.name };
    return file.name;
  }

  public clearInstrumentSample(inst: InstrumentType) {
    delete this.customSamples[inst];
  }

  public getLoadedSampleName(inst: InstrumentType): string | null {
    return this.customSamples[inst]?.name ?? null;
  }

  // ================= 9-PAD STUDIO DRUM KIT + BASS =================
  public playDrumPad(padId: DrumPadId, velocity: number = 0.9, skipLoopRecord: boolean = false) {
    this.init();
    if (!this.audioCtx || !this.dryGain) return;
    const now = this.audioCtx.currentTime;
    const vel = Math.max(0.15, Math.min(1.0, velocity));

    if (!skipLoopRecord && this.isLoopRecording) {
      this.recordLoopEvent({ kind: 'drum', drumId: padId, volume: vel });
    }

    // Play real SoundFont drum WAV when loaded (layer sub punch on kick for deep body)
    const drumBuf = this.drumSamples[padId];
    if (drumBuf) {
      const src = this.audioCtx.createBufferSource();
      src.buffer = drumBuf;
      const g = this.audioCtx.createGain();
      g.gain.setValueAtTime(vel * 0.95, now);
      src.connect(g);
      this.routeVoice(g);
      src.start(now);
      return;
    }

    const noiseBuf = this.getNoiseBuffer();

    switch (padId) {
      case 'kick': {
        const osc = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(vel * 0.95, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(g);
        this.routeVoice(g);
        osc.start(now);
        osc.stop(now + 0.36);
        break;
      }
      case 'snare': {
        const body = this.audioCtx.createOscillator();
        const bGain = this.audioCtx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(210, now);
        body.frequency.exponentialRampToValueAtTime(120, now + 0.08);
        bGain.gain.setValueAtTime(vel * 0.52, now);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        body.connect(bGain);
        this.routeVoice(bGain);
        body.start(now);
        body.stop(now + 0.16);

        if (noiseBuf) {
          const sn = this.audioCtx.createBufferSource();
          sn.buffer = noiseBuf;
          const hp = this.audioCtx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(1400, now);
          const nGain = this.audioCtx.createGain();
          nGain.gain.setValueAtTime(vel * 0.65, now);
          nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
          sn.connect(hp);
          hp.connect(nGain);
          this.routeVoice(nGain);
          sn.start(now);
          sn.stop(now + 0.2);
        }
        break;
      }
      case 'hat_closed':
      case 'hat_open': {
        if (noiseBuf) {
          const hat = this.audioCtx.createBufferSource();
          hat.buffer = noiseBuf;
          const hp = this.audioCtx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(6200, now);
          const dur = padId === 'hat_open' ? 0.34 : 0.065;
          const g = this.audioCtx.createGain();
          g.gain.setValueAtTime(vel * 0.42, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
          hat.connect(hp);
          hp.connect(g);
          this.routeVoice(g);
          hat.start(now);
          hat.stop(now + dur + 0.02);
        }
        break;
      }
      case 'tom_hi':
      case 'tom_lo': {
        const osc = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        const startF = padId === 'tom_hi' ? 195 : 125;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startF, now);
        osc.frequency.exponentialRampToValueAtTime(startF * 0.55, now + 0.22);
        g.gain.setValueAtTime(vel * 0.72, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.connect(g);
        this.routeVoice(g);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }
      case 'clap': {
        if (noiseBuf) {
          [0, 0.012, 0.024].forEach((delay, idx) => {
            const c = this.audioCtx!.createBufferSource();
            c.buffer = noiseBuf;
            const bp = this.audioCtx!.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(1600, now + delay);
            bp.Q.setValueAtTime(1.8, now + delay);
            const g = this.audioCtx!.createGain();
            const dur = idx === 2 ? 0.18 : 0.025;
            g.gain.setValueAtTime(vel * 0.48, now + delay);
            g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
            c.connect(bp);
            bp.connect(g);
            this.routeVoice(g);
            c.start(now + delay);
            c.stop(now + delay + dur + 0.02);
          });
        }
        break;
      }
      case 'rim': {
        const osc = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(410, now + 0.03);
        g.gain.setValueAtTime(vel * 0.5, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g);
        this.routeVoice(g);
        osc.start(now);
        osc.stop(now + 0.055);
        break;
      }
      case 'crash': {
        if (noiseBuf) {
          const cr = this.audioCtx.createBufferSource();
          cr.buffer = noiseBuf;
          const hp = this.audioCtx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.setValueAtTime(4800, now);
          hp.Q.setValueAtTime(0.7, now);
          const g = this.audioCtx.createGain();
          g.gain.setValueAtTime(vel * 0.48, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
          cr.connect(hp);
          hp.connect(g);
          this.routeVoice(g);
          cr.start(now);
          cr.stop(now + 0.98);
        }
        break;
      }
    }
  }

  public playBassNote(freq: number, startTime: number, dur: number = 0.35, volume: number = 0.42) {
    if (!this.audioCtx || !this.dryGain) return;
    const osc = this.audioCtx.createOscillator();
    const sub = this.audioCtx.createOscillator();
    const lpf = this.audioCtx.createBiquadFilter();
    const g = this.audioCtx.createGain();

    osc.type = 'sawtooth';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    sub.frequency.setValueAtTime(freq * 0.5, startTime);

    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(640, startTime);
    lpf.frequency.exponentialRampToValueAtTime(220, startTime + dur);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(lpf);
    sub.connect(lpf);
    lpf.connect(g);
    this.routeVoice(g);
    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + dur + 0.03);
    sub.stop(startTime + dur + 0.03);
  }

  // ================= 7-DEGREE DIATONIC CHORDS + VOICING (I..VII) =================
  public static detectLeftHandChordGesture(landmarks: any[]): {
    degree: number; // 0 = none, 1..7 = I..VII
    quality: 'major' | 'minor';
  } {
    const res = AirMusicEngine.detectRaisedFingers(landmarks);
    const { count, extended } = res;

    let degree = 0;
    if (extended.index && extended.pinky && !extended.middle && !extended.ring) {
      degree = 6; // VI (rock sign)
    } else if (extended.thumb && !extended.index && !extended.middle && !extended.ring && !extended.pinky) {
      degree = 7; // VII (thumb only)
    } else if (count >= 1 && count <= 5) {
      degree = count; // I..V
    }

    // Hand tilt determines Major vs Minor (compare index knuckle Y vs pinky knuckle Y)
    const tiltDelta = (landmarks[17]?.y ?? 0) - (landmarks[5]?.y ?? 0);
    const quality: 'major' | 'minor' = tiltDelta > 0.03 ? 'minor' : 'major';

    return { degree, quality };
  }

  public static detectRightHandVoicing(landmarks: any[]): {
    voicing: number; // 1=Triad, 2=Add9, 3=Maj7, 4=Sus4
    volume: number; // 0.25..0.95
    filterCutoff: number; // 650..6500
    octaveDown: boolean;
  } {
    const res = AirMusicEngine.detectRaisedFingers(landmarks);
    let fingers = (res.extended.index ? 1 : 0) + (res.extended.middle ? 1 : 0) + (res.extended.ring ? 1 : 0) + (res.extended.pinky ? 1 : 0);
    fingers = Math.max(1, Math.min(4, fingers || 1));

    const wristY = landmarks[0]?.y ?? 0.5;
    const volume = Math.max(0.22, Math.min(0.95, (1 - wristY) * 1.05));

    const tiltX = Math.abs((landmarks[5]?.x ?? 0.5) - (landmarks[17]?.x ?? 0.5));
    const filterCutoff = Math.round(800 + Math.min(1, tiltX * 6) * 5600);

    return {
      voicing: fingers,
      volume,
      filterCutoff,
      octaveDown: res.extended.thumb
    };
  }

  public getVoicedChord(
    degree: number,
    quality: 'major' | 'minor' = 'major',
    voicing: number = 1,
    octaveDown: boolean = false
  ): ChordDefinition | null {
    if (degree < 1 || degree > 7) return null;
    const scale = SCALES[this.activeScale];
    const degIdx = degree - 1;
    const rootFreq = this.getFrequency(degIdx, octaveDown ? -1 : 0);

    const thirdSemi = quality === 'major' ? 4 : 3;
    let intervals = [0, thirdSemi, 7];
    let voicingLabel = quality === 'major' ? 'Major' : 'Minor';
    if (voicing === 2) {
      intervals = [0, thirdSemi, 7, 14];
      voicingLabel = `${quality === 'major' ? 'Maj' : 'Min'} add9`;
    } else if (voicing === 3) {
      intervals = [0, thirdSemi, 7, quality === 'major' ? 11 : 10];
      voicingLabel = quality === 'major' ? 'Maj 7th' : 'Min 7th';
    } else if (voicing === 4) {
      intervals = [0, 5, 7, 12];
      voicingLabel = 'Sus 4';
    }

    const freqs = intervals.map((s) => rootFreq * Math.pow(2, s / 12));
    const notes = freqs.map((f) => freqToNoteLabel(f));
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][degIdx];
    const colors = ['#38bdf8', '#22c55e', '#a855f7', '#f59e0b', '#ec4899', '#06b6d4', '#f43f5e'];

    return {
      fingers: degree,
      name: `${roman} • ${scale.sargam[degIdx]} ${voicingLabel}`,
      notes,
      frequencies: freqs,
      color: colors[degIdx % colors.length]
    };
  }

  public playVoicedChord(
    degree: number,
    quality: 'major' | 'minor',
    voicing: number,
    timbre: InstrumentType = 'organ',
    volume: number = 0.3,
    filterCutoff: number = 4800,
    octaveDown: boolean = false,
    durationSec: number = 0.9
  ): ChordDefinition | null {
    const chord = this.getVoicedChord(degree, quality, voicing, octaveDown);
    if (!chord) return null;
    this.init();
    if (!this.audioCtx) return null;

    this.activeChordDegree = degree;
    this.activeChordQuality = quality;
    this.activeVoicingIndex = voicing;
    this.activeFilterCutoff = filterCutoff;

    const now = this.audioCtx.currentTime;
    chord.frequencies.forEach((f, idx) => {
      this.playTone(f, timbre, now + idx * 0.012, durationSec, volume * 0.5, filterCutoff);
    });

    if (this.isLoopRecording) {
      this.recordLoopEvent({
        kind: 'chord',
        freqs: chord.frequencies,
        timbre,
        durationSec,
        volume: volume * 0.5
      });
    }

    this.activeChord = chord;
    return chord;
  }

  // ================= ARP MACHINE & JAM BAND =================
  public setStudioBpm(bpm: number) {
    this.studioBpm = Math.max(55, Math.min(165, bpm));
    if (this.isArpPlaying) {
      this.stopArp();
      this.startArp(this.repeatingChordTimbre);
    }
    if (this.isJamPlaying) {
      this.stopJamBand();
      this.startJamBand(this.repeatingChordTimbre);
    }
  }

  public setArpPattern(pattern: ArpPatternType) {
    this.arpPattern = pattern;
  }

  public startArp(timbre: InstrumentType = 'vibraphone') {
    this.init();
    this.stopArp();
    this.isArpPlaying = true;
    this.arpStepIdx = 0;

    const stepMs = Math.round((60000 / this.studioBpm) / 2); // eighth-note arp
    this.arpTimer = setInterval(() => {
      if (!this.isArpPlaying || !this.audioCtx) return;
      const chord = this.getVoicedChord(
        this.activeChordDegree || 1,
        this.activeChordQuality,
        this.activeVoicingIndex
      );
      if (!chord) return;
      const freqs = chord.frequencies;
      const now = this.audioCtx.currentTime;

      if (this.arpPattern === 'stabs') {
        freqs.forEach((f) => this.playTone(f, timbre, now, 0.24, 0.24, this.activeFilterCutoff));
      } else {
        let idx = this.arpStepIdx % freqs.length;
        if (this.arpPattern === 'down') {
          idx = freqs.length - 1 - (this.arpStepIdx % freqs.length);
        } else if (this.arpPattern === 'random') {
          idx = Math.floor(Math.random() * freqs.length);
        }
        this.playTone(freqs[idx], timbre, now, Math.max(0.2, stepMs / 1000), 0.42, this.activeFilterCutoff);
      }
      this.arpStepIdx++;
    }, stepMs);
  }

  public stopArp() {
    this.isArpPlaying = false;
    if (this.arpTimer) {
      clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
  }

  public startJamBand(keysTimbre: InstrumentType = 'organ') {
    this.init();
    this.stopJamBand();
    this.isJamPlaying = true;
    this.jamStepIdx = 0;

    const eighthMs = Math.round((60000 / this.studioBpm) / 2);
    this.jamTimer = setInterval(() => {
      if (!this.isJamPlaying || !this.audioCtx) return;
      const step = this.jamStepIdx % 8;
      const now = this.audioCtx.currentTime;
      const chord = this.getVoicedChord(
        this.activeChordDegree || 1,
        this.activeChordQuality,
        this.activeVoicingIndex
      );

      // Drums: kick on 0,3,4; snare on 2,6; closed hat every eighth
      this.playDrumPad('hat_closed', step % 2 === 0 ? 0.55 : 0.35, true);
      if (step === 0 || step === 3 || step === 4) {
        this.playDrumPad('kick', 0.85, true);
      }
      if (step === 2 || step === 6) {
        this.playDrumPad('snare', 0.78, true);
      }

      // Bass + Keys follow active chord
      if (chord) {
        if (step === 0 || step === 3 || step === 4) {
          this.playBassNote(chord.frequencies[0] * 0.5, now, 0.28, 0.46);
        } else if (step === 6) {
          this.playBassNote((chord.frequencies[2] ?? chord.frequencies[0]) * 0.5, now, 0.22, 0.38);
        }

        if (step === 0 || step === 4) {
          chord.frequencies.forEach((f) => {
            this.playTone(f, keysTimbre, now, 0.36, 0.22, this.activeFilterCutoff);
          });
        }
      }

      this.jamStepIdx++;
    }, eighthMs);
  }

  public stopJamBand() {
    this.isJamPlaying = false;
    if (this.jamTimer) {
      clearInterval(this.jamTimer);
      this.jamTimer = null;
    }
  }

  // ================= BAR-SYNCED LOOPER (UNDO + METRONOME) =================
  public getLoopDurationMs(): number {
    return this.looperBars * 4 * (60000 / this.studioBpm);
  }

  private recordLoopEvent(ev: Omit<LoopEvent, 'offsetMs'>) {
    if (!this.isLoopRecording || this.loopCycleStartMs === 0) return;
    const dur = this.getLoopDurationMs();
    const offsetMs = (Date.now() - this.loopCycleStartMs) % dur;
    this.activeRecordingLayer.push({ ...ev, offsetMs });
  }

  private ensureLooperTick() {
    if (this.loopTickTimer) return;
    this.loopCycleStartMs = Date.now();
    this.loopLastTickOffsetMs = 0;
    this.loopLastBeatIdx = -1;

    this.loopTickTimer = setInterval(() => {
      if (!this.isLoopPlaying && !this.isLoopRecording) return;
      const dur = this.getLoopDurationMs();
      const nowMs = Date.now();
      const currentOffset = (nowMs - this.loopCycleStartMs) % dur;
      const wrapped = currentOffset < this.loopLastTickOffsetMs;

      // Metronome click (never recorded)
      const beatMs = 60000 / this.studioBpm;
      const beatIdx = Math.floor(currentOffset / beatMs);
      if (beatIdx !== this.loopLastBeatIdx) {
        this.loopLastBeatIdx = beatIdx;
        if (this.metronomeEnabled && this.audioCtx) {
          const isDownbeat = beatIdx % 4 === 0;
          const osc = this.audioCtx.createOscillator();
          const g = this.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(isDownbeat ? 1250 : 880, this.audioCtx.currentTime);
          g.gain.setValueAtTime(isDownbeat ? 0.16 : 0.09, this.audioCtx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.04);
          osc.connect(g);
          g.connect(this.audioCtx.destination); // bypasses recording/reverb
          osc.start(this.audioCtx.currentTime);
          osc.stop(this.audioCtx.currentTime + 0.045);
        }
      }

      // Commit active recording layer cleanly on cycle wrap if any events were recorded
      if (wrapped && this.isLoopRecording && this.activeRecordingLayer.length > 0) {
        this.loopLayers.push([...this.activeRecordingLayer]);
        this.activeRecordingLayer = [];
      }

      // Play stored loop events in window
      const triggerIfInWindow = (ev: LoopEvent) => {
        const hit = wrapped
          ? ev.offsetMs >= this.loopLastTickOffsetMs || ev.offsetMs < currentOffset
          : ev.offsetMs >= this.loopLastTickOffsetMs && ev.offsetMs < currentOffset;
        if (!hit || !this.audioCtx) return;

        if (ev.kind === 'note' && ev.freq && ev.timbre) {
          this.playTone(ev.freq, ev.timbre, this.audioCtx.currentTime, ev.durationSec ?? 0.5, ev.volume ?? 0.45);
        } else if (ev.kind === 'chord' && ev.freqs && ev.timbre) {
          ev.freqs.forEach((f, idx) => {
            this.playTone(f, ev.timbre!, this.audioCtx!.currentTime + idx * 0.01, ev.durationSec ?? 0.7, ev.volume ?? 0.25);
          });
        } else if (ev.kind === 'drum' && ev.drumId) {
          this.playDrumPad(ev.drumId, ev.volume ?? 0.85, true);
        }
      };

      this.loopLayers.forEach((layer) => layer.forEach(triggerIfInWindow));
      this.loopLastTickOffsetMs = currentOffset;
    }, 25);
  }

  public toggleLoopRecord(): { isRecording: boolean; isPlaying: boolean; layerCount: number } {
    this.init();
    if (this.isLoopRecording) {
      if (this.activeRecordingLayer.length > 0) {
        this.loopLayers.push([...this.activeRecordingLayer]);
        this.activeRecordingLayer = [];
      }
      this.isLoopRecording = false;
      this.isLoopPlaying = this.loopLayers.length > 0;
      if (!this.isLoopPlaying) {
        this.stopLooper();
      }
    } else {
      this.isLoopRecording = true;
      this.isLoopPlaying = true;
      this.activeRecordingLayer = [];
      this.ensureLooperTick();
    }
    return {
      isRecording: this.isLoopRecording,
      isPlaying: this.isLoopPlaying,
      layerCount: this.loopLayers.length
    };
  }

  public undoLastLoopLayer(): number {
    if (this.activeRecordingLayer.length > 0) {
      this.activeRecordingLayer = [];
    } else {
      this.loopLayers.pop();
    }
    if (this.loopLayers.length === 0 && !this.isLoopRecording) {
      this.stopLooper();
    }
    return this.loopLayers.length;
  }

  public clearLooper() {
    this.loopLayers = [];
    this.activeRecordingLayer = [];
    this.isLoopRecording = false;
    this.stopLooper();
  }

  public stopLooper() {
    this.isLoopPlaying = false;
    this.isLoopRecording = false;
    if (this.loopTickTimer) {
      clearInterval(this.loopTickTimer);
      this.loopTickTimer = null;
    }
  }
}

export const airMusicEngine = new AirMusicEngine();
