export type DholPatternType = 'bhangra' | 'garba' | 'kaharwa';

export interface RhythmStep {
  dagga: boolean;
  tilli: boolean;
  accent?: boolean;
  syllable: string;
}

export const DHOL_PATTERNS: Record<DholPatternType, { name: string; steps: RhythmStep[] }> = {
  bhangra: {
    name: 'Bhangra (8-Beat Chaal)',
    steps: [
      { dagga: true, tilli: true, accent: true, syllable: 'Dha' },   // 1
      { dagga: false, tilli: true, syllable: 'Ti' },                 // &
      { dagga: true, tilli: false, syllable: 'Ghe' },                // 2
      { dagga: false, tilli: true, syllable: 'Na' },                 // &
      { dagga: true, tilli: true, accent: true, syllable: 'Dha' },   // 3
      { dagga: false, tilli: true, syllable: 'Ti' },                 // &
      { dagga: true, tilli: false, syllable: 'Ghe' },                // 4
      { dagga: false, tilli: true, syllable: 'Na' }                  // &
    ]
  },
  garba: {
    name: 'Garba (3-Taali / 8-Beat)',
    steps: [
      { dagga: true, tilli: true, accent: true, syllable: 'Taali 1' }, // 1
      { dagga: false, tilli: false, syllable: '—' },                  // &
      { dagga: false, tilli: true, syllable: 'Taali 2' },             // 2
      { dagga: true, tilli: false, syllable: 'Ge' },                  // &
      { dagga: true, tilli: true, accent: true, syllable: 'Taali 3' }, // 3
      { dagga: false, tilli: true, syllable: 'Tin' },                 // &
      { dagga: false, tilli: false, syllable: '—' },                  // 4
      { dagga: false, tilli: true, syllable: 'Ta' }                   // &
    ]
  },
  kaharwa: {
    name: 'Kaharwa (8-Beat Classical)',
    steps: [
      { dagga: true, tilli: true, accent: true, syllable: 'Dha' },   // 1
      { dagga: true, tilli: false, syllable: 'Ge' },                 // &
      { dagga: false, tilli: true, syllable: 'Na' },                 // 2
      { dagga: false, tilli: true, syllable: 'Ti' },                 // &
      { dagga: false, tilli: true, syllable: 'Na' },                 // 3
      { dagga: false, tilli: false, syllable: 'Ke' },                 // &
      { dagga: true, tilli: true, accent: true, syllable: 'Dhi' },   // 4
      { dagga: false, tilli: true, syllable: 'Na' }                  // &
    ]
  }
};

export class DholBeatEngine {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  public bpm: number = 105; // 60 - 160
  public isPlaying: boolean = false;
  public activePattern: DholPatternType = 'bhangra';

  // Lookahead audio scheduling
  private lookaheadInterval: any = null;
  private scheduleAheadTime: number = 0.12; // 120ms ahead
  private nextNoteTime: number = 0;
  private currentStepIndex: number = 0;

  // Visual beat subscription
  private onBeatCallbacks: Array<(step: number, syllable: string, pattern: DholPatternType) => void> = [];
  public currentBeat: number = 0;

  // Beat matching mini-game stats
  public score: number = 0;
  public streak: number = 0;
  public maxStreak: number = 0;
  private lastScheduledBeatTime: number = 0;

  public init() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.setValueAtTime(0.85, this.audioCtx.currentTime);
        this.masterGain.connect(this.audioCtx.destination);
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setPattern(pattern: DholPatternType) {
    this.activePattern = pattern;
    this.currentStepIndex = 0;
  }

  public subscribeBeat(cb: (step: number, syllable: string, pattern: DholPatternType) => void) {
    this.onBeatCallbacks.push(cb);
    return () => {
      this.onBeatCallbacks = this.onBeatCallbacks.filter((c) => c !== cb);
    };
  }

  // 1. Synthesize Dagga (Deep Resonant Bass Drum)
  // Sine wave dropping from 150 Hz to 55 Hz over 180ms
  public playDagga(time: number, accent: boolean = false) {
    if (!this.audioCtx || !this.masterGain) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    const startFreq = accent ? 165 : 150;
    const endFreq = 52;
    const duration = 0.20;

    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.18);

    const peakVolume = accent ? 0.95 : 0.78;
    gain.gain.setValueAtTime(peakVolume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + duration);
  }

  // 2. Synthesize Tilli (Sharp Treble Stick Strike)
  // Bandpass-filtered white noise burst (1200 Hz) + short 400 Hz triangle transient
  public playTilli(time: number, accent: boolean = false) {
    if (!this.audioCtx || !this.masterGain) return;

    // A. Noise burst
    const bufferSize = Math.max(1, Math.floor(this.audioCtx.sampleRate * 0.055));
    const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, time);
    filter.Q.setValueAtTime(3.8, time);

    const noiseGain = this.audioCtx.createGain();
    const noiseVol = accent ? 0.65 : 0.45;
    noiseGain.gain.setValueAtTime(noiseVol, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(time);

    // B. Triangle punch transient (400 Hz)
    const tri = this.audioCtx.createOscillator();
    const triGain = this.audioCtx.createGain();

    tri.type = 'triangle';
    tri.frequency.setValueAtTime(400, time);
    tri.frequency.exponentialRampToValueAtTime(180, time + 0.04);

    triGain.gain.setValueAtTime(accent ? 0.38 : 0.25, time);
    triGain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

    tri.connect(triGain);
    triGain.connect(this.masterGain);
    tri.start(time);
    tri.stop(time + 0.05);
  }

  // Lookahead Scheduler
  private scheduler = () => {
    if (!this.isPlaying || !this.audioCtx) return;

    const pattern = DHOL_PATTERNS[this.activePattern];
    const steps = pattern.steps;
    const secondsPerStep = (60 / this.bpm) / 2; // 8-beat pattern (eighth notes)

    while (this.nextNoteTime < this.audioCtx.currentTime + this.scheduleAheadTime) {
      const step = steps[this.currentStepIndex];
      const time = this.nextNoteTime;

      if (step.dagga) {
        this.playDagga(time, step.accent);
      }
      if (step.tilli) {
        this.playTilli(time, step.accent);
      }

      // Schedule visual notification
      const scheduledStep = this.currentStepIndex;
      const scheduledSyllable = step.syllable;
      const timeUntilVisual = Math.max(0, (time - this.audioCtx.currentTime) * 1000);

      setTimeout(() => {
        if (!this.isPlaying) return;
        this.currentBeat = scheduledStep;
        this.lastScheduledBeatTime = Date.now();
        this.onBeatCallbacks.forEach((cb) => cb(scheduledStep, scheduledSyllable, this.activePattern));
      }, timeUntilVisual);

      this.nextNoteTime += secondsPerStep;
      this.currentStepIndex = (this.currentStepIndex + 1) % steps.length;
    }
  };

  public start() {
    this.init();
    if (!this.audioCtx) return;
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.currentStepIndex = 0;
    this.nextNoteTime = this.audioCtx.currentTime + 0.05;

    // Run scheduler every 25ms to look ahead and schedule audio events
    this.lookaheadInterval = setInterval(this.scheduler, 25);
  }

  public stop() {
    this.isPlaying = false;
    if (this.lookaheadInterval) {
      clearInterval(this.lookaheadInterval);
      this.lookaheadInterval = null;
    }
  }

  public setBpm(newBpm: number) {
    this.bpm = Math.min(160, Math.max(60, newBpm));
  }

  // Beat matching tap/hit registration for mini-game
  public registerTap(): { accuracy: 'PERFECT' | 'GREAT' | 'MISS'; points: number } {
    if (!this.isPlaying) return { accuracy: 'MISS', points: 0 };

    const now = Date.now();
    const diff = Math.abs(now - this.lastScheduledBeatTime);
    const stepDurationMs = ((60 / this.bpm) / 2) * 1000;
    const deviation = Math.min(diff, Math.abs(stepDurationMs - diff));

    if (deviation < 75) {
      this.score += 100;
      this.streak++;
      this.maxStreak = Math.max(this.maxStreak, this.streak);
      return { accuracy: 'PERFECT', points: 100 };
    } else if (deviation < 140) {
      this.score += 50;
      this.streak++;
      this.maxStreak = Math.max(this.maxStreak, this.streak);
      return { accuracy: 'GREAT', points: 50 };
    } else {
      this.streak = 0;
      return { accuracy: 'MISS', points: 0 };
    }
  }

  public registerHit(): { rating: 'PERFECT' | 'GREAT' | 'MISS'; points: number } {
    const res = this.registerTap();
    return { rating: res.accuracy, points: res.points };
  }

  public resetGame() {
    this.score = 0;
    this.streak = 0;
    this.maxStreak = 0;
  }
}

export const dholBeatEngine = new DholBeatEngine();
