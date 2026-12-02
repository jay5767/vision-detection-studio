export type InstrumentType = 'piano' | 'harmonium' | 'bansuri' | 'synth';
export type ScaleType = 'bilawal' | 'yaman' | 'bhupali' | 'pentatonic_minor';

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
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 4, label: 'Pa' },
      { noteIndex: 4, label: 'Pa' },
      { noteIndex: 5, label: 'Dha' },
      { noteIndex: 5, label: 'Dha' },
      { noteIndex: 4, label: 'Pa' },
      { noteIndex: 3, label: 'Ma' },
      { noteIndex: 3, label: 'Ma' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 0, label: 'Sa' }
    ]
  },
  {
    id: 'happy_birthday',
    title: 'Happy Birthday',
    scale: 'bilawal',
    tempoMs: 420,
    steps: [
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 3, label: 'Ma' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 4, label: 'Pa' },
      { noteIndex: 3, label: 'Ma' }
    ]
  },
  {
    id: 'jana_gana_mana',
    title: 'Jana Gana Mana (Opening)',
    scale: 'bilawal',
    tempoMs: 430,
    steps: [
      { noteIndex: 0, label: 'Sa' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 1, label: 'Re' },
      { noteIndex: 2, label: 'Ga' },
      { noteIndex: 3, label: 'Ma' }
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
  }
];

export const TWINKLE_TWINKLE_TUNE = SONG_LIBRARY[0].steps.map((s) => ({
  sargam: s.label,
  index: s.noteIndex
}));

export interface RecordedNote {
  noteIndex: number;
  sargam: string;
  timeOffsetMs: number;
}

export class AirMusicEngine {
  private audioCtx: AudioContext | null = null;
  public analyser: AnalyserNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  public masterGain: GainNode | null = null;

  public activeInstrument: InstrumentType = 'piano';
  public activeScale: ScaleType = 'bilawal';
  public rootFrequency: number = 261.63; // C4
  public octaveShift: number = 0; // -1, 0, +1
  public smoothGlide: boolean = false;

  // Active playing keys for Air Piano
  public activeKeys: Set<number> = new Set();
  private lastTriggerTime: Map<string, number> = new Map();

  // Air Chord smoothing & debounce
  public lastDetectedFingerCount: number = 0;
  private lastChordTriggerTime: number = 0;
  private fingerHistory: number[] = [];
  public activeChord: ChordDefinition | null = null;

  // Air Scale Zone tracking (8 keys: Sa Re Ga Ma Pa Dha Ni Sa')
  private lastAirZoneIndex: number = -1;
  private lastAirZoneTime: number = 0;
  private wasPinched: boolean = false;

  // Recording
  public isRecording: boolean = false;
  private recordingStartTime: number = 0;
  public recordedNotes: RecordedNote[] = [];

  // Active Theremin Node
  private thereminOsc: OscillatorNode | null = null;
  private thereminGain: GainNode | null = null;

  public setInstrument(inst: InstrumentType) {
    this.activeInstrument = inst;
  }

  public setScale(scale: ScaleType) {
    this.activeScale = scale;
  }

  public getWaveformData(): Uint8Array | null {
    if (!this.analyser) return null;
    const buffer = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(buffer);
    return buffer;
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

      // Dynamics compressor prevents polyphonic clipping & digital crackling
      this.compressor = this.audioCtx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.audioCtx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.audioCtx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.audioCtx.currentTime);
      this.compressor.attack.setValueAtTime(0.005, this.audioCtx.currentTime);
      this.compressor.release.setValueAtTime(0.15, this.audioCtx.currentTime);

      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.audioCtx.currentTime);

      this.analyser.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);
    }
  }

  public stop() {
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
    this.lastAirZoneIndex = -1;
    this.lastDetectedFingerCount = 0;
    this.wasPinched = false;
  }

  public getFrequency(noteIndex: number, extraOctave: number = 0): number {
    const scale = SCALES[this.activeScale];
    const idx = ((noteIndex % scale.semitones.length) + scale.semitones.length) % scale.semitones.length;
    const semitones = scale.semitones[idx];
    const octaves = Math.floor(noteIndex / scale.semitones.length) + this.octaveShift + extraOctave;
    return this.rootFrequency * Math.pow(2, semitones / 12) * Math.pow(2, octaves);
  }

  // Play a single note cleanly on the active scale
  public playNote(noteIndex: number, extraOctave: number = 0, durationSec: number = 0.55) {
    this.init();
    if (!this.audioCtx || !this.analyser) return;

    const freq = this.getFrequency(noteIndex, extraOctave);
    const now = this.audioCtx.currentTime;

    const scale = SCALES[this.activeScale];
    const sargamName = scale.sargam[noteIndex % scale.sargam.length] || 'Sa';

    if (this.isRecording) {
      this.recordedNotes.push({
        noteIndex,
        sargam: sargamName,
        timeOffsetMs: Date.now() - this.recordingStartTime
      });
    }

    this.playTone(freq, this.activeInstrument, now, durationSec, 0.48);
  }

  // Generic polyphonic tone synthesizer with smooth clickless ADSR
  public playTone(freq: number, timbre: InstrumentType, startTime: number, durationSec: number, volume: number = 0.45) {
    if (!this.audioCtx || !this.analyser) return;

    const gainNode = this.audioCtx.createGain();
    gainNode.connect(this.analyser);

    switch (timbre) {
      case 'piano': {
        const osc1 = this.audioCtx.createOscillator();
        const osc2 = this.audioCtx.createOscillator();
        const overtoneGain = this.audioCtx.createGain();
        const filter = this.audioCtx.createBiquadFilter();

        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, startTime);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 2, startTime);
        overtoneGain.gain.setValueAtTime(0.18, startTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(Math.min(5000, freq * 6), startTime);
        filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), startTime + durationSec);

        // Soft 12ms attack avoids digital pop/glitch
        gainNode.gain.setValueAtTime(0.0001, startTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.85, startTime + 0.012);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

        osc1.connect(filter);
        osc2.connect(overtoneGain);
        overtoneGain.connect(filter);
        filter.connect(gainNode);

        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + durationSec + 0.02);
        osc2.stop(startTime + durationSec + 0.02);
        break;
      }

      case 'harmonium': {
        const osc1 = this.audioCtx.createOscillator();
        const osc2 = this.audioCtx.createOscillator();
        const filter = this.audioCtx.createBiquadFilter();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 1.0035, startTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1900, startTime);

        gainNode.gain.setValueAtTime(0.0001, startTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.42, startTime + 0.04);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.08);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gainNode);

        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + durationSec + 0.1);
        osc2.stop(startTime + durationSec + 0.1);
        break;
      }

      case 'bansuri': {
        const osc = this.audioCtx.createOscillator();
        const lfo = this.audioCtx.createOscillator();
        const lfoGain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        lfo.frequency.setValueAtTime(5.2, startTime);
        lfoGain.gain.setValueAtTime(2.2, startTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        gainNode.gain.setValueAtTime(0.0001, startTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.65, startTime + 0.06);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.12);

        osc.connect(gainNode);
        lfo.start(startTime);
        osc.start(startTime);
        lfo.stop(startTime + durationSec + 0.15);
        osc.stop(startTime + durationSec + 0.15);
        break;
      }

      case 'synth': {
        const osc = this.audioCtx.createOscillator();
        const filter = this.audioCtx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, startTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, startTime);
        filter.frequency.exponentialRampToValueAtTime(450, startTime + durationSec);

        gainNode.gain.setValueAtTime(0.0001, startTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.4, startTime + 0.015);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

        osc.connect(filter);
        filter.connect(gainNode);
        osc.start(startTime);
        osc.stop(startTime + durationSec + 0.02);
        break;
      }
    }
  }

  // Scale-aware chord progression mapped cleanly to the current scale
  public getScaleChord(fingerCount: number): ChordDefinition | null {
    const baseChord = AIR_CHORDS[fingerCount];
    if (!baseChord) return null;

    const scale = SCALES[this.activeScale];
    // For Bilawal (default Major), keep classic C/G/Am/F/Dm; for Ragas, build scale triads (root, 3rd, 5th degree)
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

  // Play full 3-note polyphonic chord simultaneously
  public playPolyphonicChord(fingerCount: number, timbre: InstrumentType = 'piano', durationSec: number = 0.85): ChordDefinition | null {
    const chord = this.getScaleChord(fingerCount);
    if (!chord) return null;

    this.init();
    if (!this.audioCtx) return null;

    const now = this.audioCtx.currentTime;
    const noteVolume = 0.28; // Balanced for 3 simultaneous voices with zero clipping

    chord.frequencies.forEach((freq) => {
      this.playTone(freq, timbre, now, durationSec, noteVolume);
    });

    this.activeChord = chord;
    return chord;
  }

  // Raised fingers geometry detection on HandLandmarker (21 landmarks)
  public static detectRaisedFingers(landmarks: any[]): {
    count: number;
    extended: { thumb: boolean; index: boolean; middle: boolean; ring: boolean; pinky: boolean };
  } {
    if (!landmarks || landmarks.length < 21) {
      return { count: 0, extended: { thumb: false, index: false, middle: false, ring: false, pinky: false } };
    }

    const wrist = landmarks[0];
    const dist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y);

    // Fingers: tip farther from wrist than PIP (tight reliable margin)
    const isIndexExtended = dist(landmarks[8], wrist) > 1.12 * dist(landmarks[6], wrist);
    const isMiddleExtended = dist(landmarks[12], wrist) > 1.12 * dist(landmarks[10], wrist);
    const isRingExtended = dist(landmarks[16], wrist) > 1.12 * dist(landmarks[14], wrist);
    const isPinkyExtended = dist(landmarks[20], wrist) > 1.12 * dist(landmarks[18], wrist);

    // Thumb: tip (4) to pinky MCP (17) vs IP (3) to pinky MCP (17) AND tip far from index MCP (5)
    const palmWidth = Math.max(0.03, dist(landmarks[5], landmarks[17]));
    const isThumbExtended =
      dist(landmarks[4], landmarks[17]) > 1.18 * dist(landmarks[3], landmarks[17]) &&
      dist(landmarks[4], landmarks[5]) > 0.45 * palmWidth;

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

  // 3-frame temporal smoothing so finger count never jitters 2<->3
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

  // Debounced finger chord trigger with 300ms window & zero-finger reset
  public handleFingerChordTrigger(
    rawFingerCount: number,
    timbre: InstrumentType = 'piano',
    onChordPlayed?: (chord: ChordDefinition | null) => void
  ): number {
    const stableCount = this.stabilizeFingerCount(rawFingerCount);

    if (stableCount === 0) {
      this.lastDetectedFingerCount = 0;
      return 0;
    }

    if (stableCount < 1 || stableCount > 5) return stableCount;

    const now = Date.now();
    const isCountChange = stableCount !== this.lastDetectedFingerCount;
    const timeSinceLast = now - this.lastChordTriggerTime;

    if (isCountChange && timeSinceLast > 280) {
      this.lastDetectedFingerCount = stableCount;
      this.lastChordTriggerTime = now;

      const chord = this.playPolyphonicChord(stableCount, timbre, 0.85);
      if (chord && onChordPlayed) {
        onChordPlayed(chord);
      }
    }

    return stableCount;
  }

  // Detect 8-key scale zone (0..7) from Index fingertip (landmark 8) with boundary hysteresis
  public detectAirPianoZone(landmarks: any[], isMirrored: boolean = true): {
    zoneIndex: number;
    screenX: number;
    screenY: number;
    isPinched: boolean;
  } {
    if (!landmarks || landmarks.length < 21) {
      return { zoneIndex: -1, screenX: 0.5, screenY: 0.5, isPinched: false };
    }

    const indexTip = landmarks[8];
    const thumbTip = landmarks[4];
    const palmSize = Math.max(0.04, Math.hypot(landmarks[5].x - landmarks[17].x, landmarks[5].y - landmarks[17].y));

    const screenX = Math.min(1, Math.max(0, isMirrored ? 1 - indexTip.x : indexTip.x));
    const screenY = Math.min(1, Math.max(0, indexTip.y));

    const pinchDist = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
    const isPinched = pinchDist < palmSize * 0.55;

    // Map [0.04 .. 0.96] across 8 keys cleanly
    const normX = Math.min(0.999, Math.max(0, (screenX - 0.04) / 0.92));
    const rawFloat = normX * 8;
    let zoneIndex = Math.min(7, Math.max(0, Math.floor(rawFloat)));

    // Hysteresis around boundaries (+-0.16 of a key width) prevents border chattering
    if (this.lastAirZoneIndex >= 0 && this.lastAirZoneIndex <= 7 && zoneIndex !== this.lastAirZoneIndex) {
      const distFromOldCenter = Math.abs(rawFloat - (this.lastAirZoneIndex + 0.5));
      if (distFromOldCenter < 0.64) {
        zoneIndex = this.lastAirZoneIndex;
      }
    }

    return { zoneIndex, screenX, screenY, isPinched };
  }

  // Trigger Air Piano scale note cleanly (touchless glide OR pinch-to-pluck)
  public handleAirScaleTrigger(
    zoneIndex: number,
    isPinched: boolean,
    triggerMode: 'glide' | 'pinch',
    onNotePlayed?: (noteIndex: number) => void
  ) {
    if (zoneIndex < 0 || zoneIndex > 7) {
      this.lastAirZoneIndex = -1;
      this.wasPinched = false;
      return;
    }

    const now = Date.now();
    if (triggerMode === 'glide') {
      if (zoneIndex !== this.lastAirZoneIndex && now - this.lastAirZoneTime > 90) {
        this.lastAirZoneIndex = zoneIndex;
        this.lastAirZoneTime = now;
        this.playNote(zoneIndex, 0, 0.55);
        this.activeKeys.add(zoneIndex);
        setTimeout(() => this.activeKeys.delete(zoneIndex), 280);
        onNotePlayed?.(zoneIndex);
      }
    } else {
      // Pinch trigger: plays whenever user pinches Thumb+Index over a key (or drags while pinched across keys)
      const justPinched = isPinched && !this.wasPinched;
      const movedWhilePinched = isPinched && zoneIndex !== this.lastAirZoneIndex;
      this.wasPinched = isPinched;
      this.lastAirZoneIndex = zoneIndex;

      if ((justPinched || movedWhilePinched) && now - this.lastAirZoneTime > 100) {
        this.lastAirZoneTime = now;
        this.playNote(zoneIndex, 0, 0.55);
        this.activeKeys.add(zoneIndex);
        setTimeout(() => this.activeKeys.delete(zoneIndex), 280);
        onNotePlayed?.(zoneIndex);
      }
    }
  }

  // Update Theremin pitch & volume continuously
  public updateTheremin(xNorm: number, yNorm: number, isMuted: boolean) {
    this.init();
    if (!this.audioCtx || !this.analyser) return;

    const now = this.audioCtx.currentTime;

    if (!this.thereminOsc) {
      this.thereminOsc = this.audioCtx.createOscillator();
      this.thereminGain = this.audioCtx.createGain();

      this.thereminOsc.type = 'sine';
      this.thereminGain.gain.setValueAtTime(0.001, now);

      this.thereminOsc.connect(this.thereminGain);
      this.thereminGain.connect(this.analyser);
      this.thereminOsc.start(now);
    }

    if (isMuted) {
      this.thereminGain?.gain.setTargetAtTime(0.0001, now, 0.03);
      return;
    }

    const scale = SCALES[this.activeScale];
    let targetFreq = 261.63;

    if (this.smoothGlide) {
      targetFreq = 130 + xNorm * 750;
    } else {
      const stepIndex = Math.min(scale.semitones.length - 1, Math.max(0, Math.floor(xNorm * scale.semitones.length)));
      targetFreq = this.getFrequency(stepIndex);
    }

    const volume = Math.min(0.7, Math.max(0, (1 - yNorm) * 0.7));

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
    if (now - last > 150) {
      this.lastTriggerTime.set(key, now);
      this.playNote(keyIndex, 0, 0.45);
      this.activeKeys.add(keyIndex);
      setTimeout(() => this.activeKeys.delete(keyIndex), 300);
    }
  }

  // Recording controls
  public startRecording() {
    this.isRecording = true;
    this.recordingStartTime = Date.now();
    this.recordedNotes = [];
  }

  public stopRecording() {
    this.isRecording = false;
  }

  public playRecording(onProgress?: (index: number) => void) {
    if (this.recordedNotes.length === 0) return;
    this.init();

    this.recordedNotes.forEach((note, idx) => {
      setTimeout(() => {
        this.playNote(note.noteIndex, 0, 0.4);
        onProgress?.(idx);
      }, note.timeOffsetMs);
    });
  }
}

export const airMusicEngine = new AirMusicEngine();
