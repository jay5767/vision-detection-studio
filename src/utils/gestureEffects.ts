export interface GestureParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  symbol?: string;
  kind: 'heart' | 'star' | 'spark' | 'ring' | 'bolt' | 'symbol';
  rotation: number;
  vRot: number;
}

export interface GestureEffectMeta {
  key: string;
  label: string;
  emoji: string;
  fxName: string;
  color: string;
  bannerText: string;
}

export const GESTURE_EFFECT_CATALOG: GestureEffectMeta[] = [
  { key: 'heart', label: 'Heart (Two Hands)', emoji: '🫶', fxName: 'Romantic Hearts & Harp', color: '#ec4899', bannerText: '💖 Romantic Heart Aura!' },
  { key: 'i_love_you', label: 'I Love You (🤟)', emoji: '🤟', fxName: 'Love Sparks & Arpeggio', color: '#f43f5e', bannerText: '💘 Love Sparks Activated!' },
  { key: 'thumbs_up', label: 'Thumbs Up (👍)', emoji: '👍', fxName: 'Golden Stars & Victory Fanfare', color: '#f59e0b', bannerText: '🏆 Awesome! Victory Burst!' },
  { key: 'thumbs_down', label: 'Thumbs Down (👎)', emoji: '👎', fxName: 'Crimson Drop & Wah Synth', color: '#ef4444', bannerText: '👎 Thumbs Down Drop' },
  { key: 'peace', label: 'Peace / Victory (✌️)', emoji: '✌️', fxName: 'Rainbow Prism & Wind Chime', color: '#38bdf8', bannerText: '🌈 Peace & Harmony Chime' },
  { key: 'rock_on', label: 'Rock On (🤘)', emoji: '🤘', fxName: 'Electric Lightning & Power Riff', color: '#a855f7', bannerText: '⚡ Rock On Power Chord!' },
  { key: 'open_palm', label: 'Open Palm (✋)', emoji: '✋', fxName: 'Cosmic Ripple & Zen Bowl', color: '#22d3ee', bannerText: '🌊 Zen Shockwave Ripple' },
  { key: 'closed_fist', label: 'Closed Fist (✊)', emoji: '✊', fxName: 'Power Punch & 808 Boom', color: '#f97316', bannerText: '💥 Power Punch Impact!' },
  { key: 'namaste', label: 'Namaste (🙏)', emoji: '🙏', fxName: 'Lotus Mandala & Temple Bell', color: '#fbbf24', bannerText: '🪷 Namaste Temple Resonance' },
  { key: 'ok_sign', label: 'OK Sign (👌)', emoji: '👌', fxName: 'Emerald Rings & Crystal Ding', color: '#10b981', bannerText: '💎 Crisp OK Sparkle!' },
  { key: 'call_me', label: 'Call Me (🤙)', emoji: '🤙', fxName: 'Neon Waves & Synth Trill', color: '#8b5cf6', bannerText: '📞 Neon Call Signal!' },
  { key: 'pointing_up', label: 'Pointing Up (☝️)', emoji: '☝️', fxName: 'Starlight Beam & Cosmic Shimmer', color: '#60a5fa', bannerText: '✨ Starlight Laser Burst!' },
  { key: 'pinch', label: 'Pinch (🤏)', emoji: '🤏', fxName: 'Magic Snap & Pop Pluck', color: '#e879f9', bannerText: '💫 Magic Pinch Spark!' },
  { key: 'three', label: 'Three / Four (3️⃣/4️⃣)', emoji: '3️⃣', fxName: 'Kalimba Orbs', color: '#34d399', bannerText: '🎶 Geometric Kalimba Burst' },
  { key: 'middle_finger', label: 'Middle Finger (🖕)', emoji: '🖕', fxName: 'Censored Abusive Symbols', color: '#ef4444', bannerText: '🤬 #@!$% Defiance Burst!' }
];

class GestureEffectsEngine {
  private audioCtx: AudioContext | null = null;
  private romanceAudio: HTMLAudioElement | null = null;
  private particles: GestureParticle[] = [];
  private activeBanner: { text: string; color: string; expiresAt: number } | null = null;
  private screenGlow: { color: string; alpha: number } = { color: '#ec4899', alpha: 0 };
  private lastPlayedKey: string = '';
  private lastPlayedAt: number = 0;

  constructor() {
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      this.romanceAudio = new Audio('/audio/romance-heart.mp3');
      this.romanceAudio.preload = 'auto';
    }
  }

  private ensureAudio(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public clear() {
    this.particles = [];
    this.activeBanner = null;
    this.screenGlow.alpha = 0;
    this.lastPlayedKey = '';
    if (this.romanceAudio) {
      this.romanceAudio.pause();
      this.romanceAudio.currentTime = 0;
    }
  }

  public getActiveBanner() {
    if (this.activeBanner && Date.now() < this.activeBanner.expiresAt) {
      return this.activeBanner;
    }
    return null;
  }

  /**
   * Triggers visual particles + synthesized sound when gesture changes (or re-triggers after 1400ms).
   */
  public trigger(
    gestureKey: string,
    anchorX: number,
    anchorY: number,
    soundEnabled: boolean = true,
    familyFriendlyMode: boolean = false,
    force: boolean = false
  ): GestureEffectMeta | null {
    const normalizedKey = gestureKey === 'four' ? 'three' : gestureKey;
    const now = Date.now();
    const isSame = normalizedKey === this.lastPlayedKey;

    if (!force) {
      if (isSame && now - this.lastPlayedAt < 1400) return null;
      if (!isSame && now - this.lastPlayedAt < 250) return null;
    }

    this.lastPlayedKey = normalizedKey;
    this.lastPlayedAt = now;

    const meta = GESTURE_EFFECT_CATALOG.find((m) => m.key === normalizedKey);
    if (normalizedKey === 'middle_finger') {
      this.activeBanner = {
        text: familyFriendlyMode ? '🛡️ Rude Sign Censored (#@!$%)' : '🤬 #@!$% 🖕 Fu#k You!',
        color: '#ef4444',
        expiresAt: now + 1800
      };
    } else if (meta) {
      this.activeBanner = { text: meta.bannerText, color: meta.color, expiresAt: now + 1800 };
    }

    this.spawnParticles(normalizedKey, anchorX, anchorY);

    if (soundEnabled) {
      this.playSound(normalizedKey, familyFriendlyMode);
    }

    return meta || null;
  }

  private spawnParticles(key: string, cx: number, cy: number) {
    // Cap total particles so canvas stays silky 60fps
    if (this.particles.length > 140) {
      this.particles = this.particles.slice(-90);
    }

    switch (key) {
      case 'heart':
      case 'i_love_you': {
        this.screenGlow = { color: '#ec4899', alpha: 0.35 };
        const symbols = ['❤️', '💖', '💕', '💘', '✨'];
        for (let i = 0; i < 26; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
          const speed = 1.6 + Math.random() * 3.8;
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 70,
            y: cy + (Math.random() - 0.5) * 40,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            size: 16 + Math.random() * 18,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.008,
            color: i % 2 === 0 ? '#f43f5e' : '#ec4899',
            symbol: symbols[i % symbols.length],
            kind: i % 3 === 0 ? 'heart' : 'symbol',
            rotation: (Math.random() - 0.5) * 0.5,
            vRot: (Math.random() - 0.5) * 0.03
          });
        }
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 18, alpha: 0.9, decay: 0.025,
          color: '#f472b6', kind: 'ring', rotation: 0, vRot: 0
        });
        break;
      }

      case 'thumbs_up': {
        this.screenGlow = { color: '#f59e0b', alpha: 0.28 };
        const symbols = ['👍', '⭐', '🏆', '✨', '🚀'];
        for (let i = 0; i < 28; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.5 + Math.random() * 5.2;
          this.particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.0,
            size: 12 + Math.random() * 14,
            alpha: 1,
            decay: 0.015 + Math.random() * 0.008,
            color: i % 2 === 0 ? '#fbbf24' : '#34d399',
            symbol: i % 2 === 0 ? symbols[i % symbols.length] : undefined,
            kind: i % 2 === 0 ? 'symbol' : 'star',
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.1
          });
        }
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 16, alpha: 0.95, decay: 0.03,
          color: '#fbbf24', kind: 'ring', rotation: 0, vRot: 0
        });
        break;
      }

      case 'thumbs_down': {
        this.screenGlow = { color: '#ef4444', alpha: 0.25 };
        for (let i = 0; i < 16; i++) {
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 80,
            y: cy,
            vx: (Math.random() - 0.5) * 2.5,
            vy: 2 + Math.random() * 3.5,
            size: 16 + Math.random() * 10,
            alpha: 1,
            decay: 0.018,
            color: '#ef4444',
            symbol: i % 2 === 0 ? '👎' : '❌',
            kind: 'symbol',
            rotation: 0,
            vRot: 0
          });
        }
        break;
      }

      case 'peace': {
        this.screenGlow = { color: '#38bdf8', alpha: 0.25 };
        const colors = ['#f43f5e', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'];
        const symbols = ['✌️', '🌈', '🕊️', '✨'];
        for (let i = 0; i < 24; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.8 + Math.random() * 3.6;
          this.particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.2,
            size: 14 + Math.random() * 12,
            alpha: 1,
            decay: 0.014,
            color: colors[i % colors.length],
            symbol: i % 2 === 0 ? symbols[i % symbols.length] : undefined,
            kind: i % 2 === 0 ? 'symbol' : 'spark',
            rotation: 0,
            vRot: 0.05
          });
        }
        break;
      }

      case 'rock_on': {
        this.screenGlow = { color: '#a855f7', alpha: 0.32 };
        for (let i = 0; i < 20; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 3 + Math.random() * 5.5;
          this.particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 16 + Math.random() * 14,
            alpha: 1,
            decay: 0.022,
            color: i % 2 === 0 ? '#c084fc' : '#22d3ee',
            symbol: i % 3 === 0 ? '🤘' : i % 3 === 1 ? '⚡' : '🔥',
            kind: i % 2 === 0 ? 'bolt' : 'symbol',
            rotation: angle,
            vRot: 0.08
          });
        }
        break;
      }

      case 'open_palm': {
        this.screenGlow = { color: '#22d3ee', alpha: 0.22 };
        for (let r = 0; r < 3; r++) {
          this.particles.push({
            x: cx, y: cy, vx: 0, vy: 0, size: 12 + r * 22, alpha: 0.9 - r * 0.2, decay: 0.022,
            color: r === 0 ? '#22d3ee' : '#a855f7', kind: 'ring', rotation: 0, vRot: 0
          });
        }
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * 3.5, vy: Math.sin(a) * 3.5, size: 12,
            alpha: 1, decay: 0.02, color: '#67e8f9', kind: 'spark', rotation: 0, vRot: 0
          });
        }
        break;
      }

      case 'closed_fist': {
        this.screenGlow = { color: '#f97316', alpha: 0.35 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 22, alpha: 1, decay: 0.035,
          color: '#fb923c', kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 20; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 3.5 + Math.random() * 5;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            size: 16, alpha: 1, decay: 0.025, color: '#fb923c',
            symbol: i % 2 === 0 ? '💥' : '⚡', kind: 'symbol', rotation: 0, vRot: 0.1
          });
        }
        break;
      }

      case 'namaste': {
        this.screenGlow = { color: '#fbbf24', alpha: 0.32 };
        const syms = ['🙏', '🪷', '✨', '🕉️'];
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * Math.PI * 2;
          this.particles.push({
            x: cx + Math.cos(a) * 18,
            y: cy + Math.sin(a) * 18,
            vx: Math.cos(a) * 2.1,
            vy: Math.sin(a) * 2.1 - 0.8,
            size: 18,
            alpha: 1,
            decay: 0.013,
            color: '#fbbf24',
            symbol: syms[i % syms.length],
            kind: 'symbol',
            rotation: 0,
            vRot: 0
          });
        }
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 20, alpha: 0.95, decay: 0.02,
          color: '#fbbf24', kind: 'ring', rotation: 0, vRot: 0
        });
        break;
      }

      case 'middle_finger': {
        this.screenGlow = { color: '#ef4444', alpha: 0.38 };
        const abusiveSymbols = ['🤬', '🖕', '#@!$%', '💢', '$#!%', '💀', '🔥', '⚠️', '&%@!'];
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 20, alpha: 1, decay: 0.03,
          color: '#ef4444', kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 28; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.4 + Math.random() * 4.8;
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 40,
            y: cy + (Math.random() - 0.5) * 40,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.4,
            size: 15 + Math.random() * 12,
            alpha: 1,
            decay: 0.013 + Math.random() * 0.008,
            color: i % 2 === 0 ? '#ef4444' : '#f97316',
            symbol: abusiveSymbols[i % abusiveSymbols.length],
            kind: 'symbol',
            rotation: (Math.random() - 0.5) * 0.35,
            vRot: (Math.random() - 0.5) * 0.04
          });
        }
        break;
      }

      case 'ok_sign':
      case 'call_me':
      case 'pointing_up':
      case 'pinch':
      case 'three':
      default: {
        const meta = GESTURE_EFFECT_CATALOG.find((m) => m.key === key);
        const color = meta?.color || '#c084fc';
        const emoji = meta?.emoji || '✨';
        this.screenGlow = { color, alpha: 0.22 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 15, alpha: 0.9, decay: 0.028,
          color, kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 2 + Math.random() * 4;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
            size: 14 + Math.random() * 10, alpha: 1, decay: 0.018, color,
            symbol: i % 2 === 0 ? emoji : '✨',
            kind: i % 3 === 0 ? 'star' : 'symbol',
            rotation: 0, vRot: 0.05
          });
        }
        break;
      }
    }
  }

  /**
   * Renders and advances active visual particle effects on the canvas.
   */
  public renderParticles(ctx: CanvasRenderingContext2D, width: number, height: number, isMirrored: boolean) {
    // Soft ambient screen glow
    if (this.screenGlow.alpha > 0.01) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        width / 2, height / 2, width * 0.15,
        width / 2, height / 2, width * 0.72
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, this.screenGlow.color);
      ctx.globalAlpha = this.screenGlow.alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      this.screenGlow.alpha *= 0.94;
    }

    if (this.particles.length === 0) return;

    const alive: GestureParticle[] = [];

    for (const p of this.particles) {
      p.alpha -= p.decay;
      if (p.alpha <= 0.02) continue;

      if (p.kind === 'ring') {
        p.size += 7.5;
      } else {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03; // gentle gravity
        p.rotation += p.vRot;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'heart') {
        ctx.translate(p.x, p.y);
        if (isMirrored) ctx.scale(-1, 1);
        ctx.rotate(p.rotation);
        const s = p.size * 0.55;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.4);
        ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.15, 0, -s * 0.45);
        ctx.bezierCurveTo(s * 0.5, -s * 1.15, s, -s * 0.4, 0, s * 0.4);
        ctx.fill();
      } else if (p.kind === 'star' || p.kind === 'spark') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        const spikes = p.kind === 'star' ? 5 : 4;
        const outer = p.size * 0.45;
        const inner = outer * 0.45;
        for (let s = 0; s < spikes * 2; s++) {
          const r = s % 2 === 0 ? outer : inner;
          const ang = (s * Math.PI) / spikes;
          if (s === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
          else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'bolt') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(-6, -10);
        ctx.lineTo(2, -1);
        ctx.lineTo(-3, 2);
        ctx.lineTo(6, 12);
        ctx.stroke();
      } else if (p.symbol) {
        ctx.translate(p.x, p.y);
        if (isMirrored) ctx.scale(-1, 1);
        ctx.rotate(p.rotation);
        const isTextCensor = /^[#@!$%&*?!]+$/.test(p.symbol);
        if (isTextCensor) {
          ctx.font = `900 ${Math.round(p.size)}px "Manrope", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
          ctx.strokeText(p.symbol, 0, 0);
          ctx.fillStyle = p.color;
          ctx.fillText(p.symbol, 0, 0);
        } else {
          ctx.font = `${Math.round(p.size)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.symbol, 0, 0);
        }
      }

      ctx.restore();
      alive.push(p);
    }

    this.particles = alive;
  }

  private playNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType = 'triangle',
    vol: number = 0.18
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playSound(key: string, familyFriendlyMode: boolean = false) {
    const ctx = this.ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (key) {
      case 'heart': {
        if (this.romanceAudio) {
          if (this.romanceAudio.paused || this.romanceAudio.ended) {
            this.romanceAudio.currentTime = 0;
            this.romanceAudio.play().catch(() => {});
          }
          break;
        }
        const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.09, 0.85, 'sine', 0.16);
        });
        break;
      }

      case 'i_love_you': {
        // Romantic dreamy Fmaj9 harp arpeggio + warm sine pad
        const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.09, 0.85, 'sine', 0.16);
          this.playNote(ctx, f * 0.5, now + i * 0.09, 0.9, 'triangle', 0.06);
        });
        break;
      }

      case 'thumbs_up': {
        // Uplifting bright victory fanfare C5-E5-G5-C6
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.08, 0.42, 'triangle', 0.2);
        });
        break;
      }

      case 'thumbs_down': {
        // Descending "wah-wah" trombone drop
        [246.94, 233.08, 220.0, 196.0].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.15, i === 3 ? 0.5 : 0.16, 'sawtooth', 0.1);
        });
        break;
      }

      case 'peace': {
        // Dreamy pentatonic rainbow chime
        [523.25, 587.33, 659.25, 783.99, 880.0].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.07, 0.55, 'sine', 0.15);
        });
        break;
      }

      case 'rock_on': {
        // Crunchy E5 Power Chord electric riff
        const power = [164.81, 246.94, 329.63]; // E3, B3, E4
        power.forEach((f) => {
          this.playNote(ctx, f, now, 0.22, 'sawtooth', 0.12);
          this.playNote(ctx, f, now + 0.24, 0.55, 'sawtooth', 0.14);
        });
        break;
      }

      case 'open_palm': {
        // Zen crystal bowl resonance
        [261.63, 392.0, 523.25].forEach((f) => {
          this.playNote(ctx, f, now, 1.1, 'sine', 0.12);
        });
        break;
      }

      case 'closed_fist': {
        // Deep 808 power boom
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
        break;
      }

      case 'namaste': {
        // Temple Bell + Warm Sa-Pa Resonance
        [261.63, 392.0, 523.25, 1046.5].forEach((f, i) => {
          this.playNote(ctx, f, now, 1.3 - i * 0.15, i > 1 ? 'sine' : 'triangle', 0.13);
        });
        break;
      }

      case 'ok_sign': {
        // Double diamond crystal ding
        this.playNote(ctx, 880, now, 0.22, 'sine', 0.18);
        this.playNote(ctx, 1318.5, now + 0.1, 0.4, 'sine', 0.18);
        break;
      }

      case 'call_me': {
        // Retro neon synth trill
        [659.25, 783.99, 659.25, 987.77].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.065, 0.12, 'square', 0.08);
        });
        break;
      }

      case 'pointing_up': {
        // Starlight cosmic shimmer
        [523.25, 783.99, 1046.5].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.06, 0.35, 'triangle', 0.15);
        });
        break;
      }

      case 'pinch': {
        // Fast bubble pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(1150, now + 0.09);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }

      case 'middle_finger': {
        this.playNote(ctx, familyFriendlyMode ? 1000 : 185, now, 0.32, familyFriendlyMode ? 'sine' : 'sawtooth', 0.15);
        break;
      }

      default: {
        this.playNote(ctx, 587.33, now, 0.25, 'triangle', 0.14);
        break;
      }
    }
  }
}

export const gestureEffects = new GestureEffectsEngine();
