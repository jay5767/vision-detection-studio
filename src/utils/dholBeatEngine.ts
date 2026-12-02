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
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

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

  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.audioCtx) return null;
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.max(1, Math.floor(this.audioCtx.sampleRate * 0.15));
    const buf = this.audioCtx.createBuffer(1, len, this.audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  public init() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
        this.compressor = this.audioCtx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-12, this.audioCtx.currentTime);
        this.compressor.ratio.setValueAtTime(4, this.audioCtx.currentTime);

        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.setValueAtTime(0.88, this.audioCtx.currentTime);

        this.compressor.connect(this.masterGain);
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

  public strikeDagga(accent: boolean = true) {
    this.init();
    if (!this.audioCtx) return;
    this.playDagga(this.audioCtx.currentTime, accent);
  }

  public strikeTilli(accent: boolean = true) {
    this.init();
    if (!this.audioCtx) return;
    this.playTilli(this.audioCtx.currentTime, accent);
  }

  // 1. Acoustic Dagga (Goat-skin Bass Head: warm sub sweep + membrane body overtone + palm slap)
  public playDagga(time: number, accent: boolean = false) {
    if (!this.audioCtx || !this.compressor) return;

    // A. Deep fundamental skin pitch bend (175 Hz -> 62 Hz)
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 182 : 162, time);
    osc.frequency.exponentialRampToValueAtTime(78, time + 0.06);
    osc.frequency.exponentialRampToValueAtTime(56, time + 0.24);

    const peakVolume = accent ? 0.92 : 0.72;
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peakVolume, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.26);

    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(time);
    osc.stop(time + 0.27);

    // B. Wooden barrel / skin 2nd mode resonance (~195 Hz -> 115 Hz)
    const bodyOsc = this.audioCtx.createOscillator();
    const bodyGain = this.audioCtx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(accent ? 210 : 190, time);
    bodyOsc.frequency.exponentialRampToValueAtTime(112, time + 0.12);
    bodyGain.gain.setValueAtTime(accent ? 0.34 : 0.22, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(this.compressor);
    bodyOsc.start(time);
    bodyOsc.stop(time + 0.15);

    // C. Soft palm skin slap transient
    const noiseBuf = this.getNoiseBuffer();
    if (noiseBuf) {
      const slap = this.audioCtx.createBufferSource();
      slap.buffer = noiseBuf;
      const lp = this.audioCtx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.setValueAtTime(420, time);
      lp.Q.setValueAtTime(1.6, time);
      const slapGain = this.audioCtx.createGain();
      slapGain.gain.setValueAtTime(accent ? 0.38 : 0.24, time);
      slapGain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
      slap.connect(lp);
      lp.connect(slapGain);
      slapGain.connect(this.compressor);
      slap.start(time);
      slap.stop(time + 0.04);
    }
  }

  // 2. Acoustic Tilli (Tight Treble Head + Cane Stick Strike)
  public playTilli(time: number, accent: boolean = false) {
    if (!this.audioCtx || !this.compressor) return;

    // A. Crisp cane stick transient noise
    const noiseBuf = this.getNoiseBuffer();
    if (noiseBuf) {
      const noise = this.audioCtx.createBufferSource();
      noise.buffer = noiseBuf;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1850, time);
      filter.Q.setValueAtTime(2.8, time);

      const noiseGain = this.audioCtx.createGain();
      noiseGain.gain.setValueAtTime(accent ? 0.62 : 0.42, time);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.052);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.compressor);
      noise.start(time);
      noise.stop(time + 0.06);
    }

    // B. Tight treble membrane ring (dual drum-head overtones: 485 Hz + 860 Hz)
    const mode1 = this.audioCtx.createOscillator();
    const mode1Gain = this.audioCtx.createGain();
    mode1.type = 'triangle';
    mode1.frequency.setValueAtTime(510, time);
    mode1.frequency.exponentialRampToValueAtTime(365, time + 0.055);
    mode1Gain.gain.setValueAtTime(accent ? 0.42 : 0.28, time);
    mode1Gain.gain.exponentialRampToValueAtTime(0.001, time + 0.075);
    mode1.connect(mode1Gain);
    mode1Gain.connect(this.compressor);
    mode1.start(time);
    mode1.stop(time + 0.08);

    const mode2 = this.audioCtx.createOscillator();
    const mode2Gain = this.audioCtx.createGain();
    mode2.type = 'sine';
    mode2.frequency.setValueAtTime(890, time);
    mode2.frequency.exponentialRampToValueAtTime(720, time + 0.04);
    mode2Gain.gain.setValueAtTime(accent ? 0.22 : 0.14, time);
    mode2Gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    mode2.connect(mode2Gain);
    mode2Gain.connect(this.compressor);
    mode2.start(time);
    mode2.stop(time + 0.055);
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
