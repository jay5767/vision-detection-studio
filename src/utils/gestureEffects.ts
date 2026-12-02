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
  { key: 'heart', label: 'Heart (Two Hands)', emoji: '🫶', fxName: 'Romantic Hearts & Love Track', color: '#ec4899', bannerText: '💖 Romantic Heart Aura!' },
  { key: 'i_love_you', label: 'I Love You (🤟)', emoji: '🤟', fxName: 'Love Sparks & Love Groove', color: '#f43f5e', bannerText: '💘 Love Sparks Activated!' },
  { key: 'thumbs_up', label: 'Thumbs Up (👍)', emoji: '👍', fxName: 'Golden Stars & Thumbs Up Baby', color: '#f59e0b', bannerText: '🏆 Thumbs Up, Baby!' },
  { key: 'thumbs_down', label: 'Thumbs Down (👎)', emoji: '👎', fxName: 'Crimson Drop & 4 Thumbs Down', color: '#ef4444', bannerText: '👎 Four Thumbs Down!' },
  { key: 'peace', label: 'Peace / Victory (✌️)', emoji: '✌️', fxName: 'Rainbow Prism & Victory Cheer', color: '#38bdf8', bannerText: '🏆 Victory! Wooo!!' },
  { key: 'rock_on', label: 'Rock On (🤘)', emoji: '🤘', fxName: 'Electric Lightning & Power Riff', color: '#a855f7', bannerText: '⚡ Rock On Power Chord!' },
  { key: 'open_palm', label: 'Open Palm (✋)', emoji: '✋', fxName: 'Cosmic Ripple & Zen Bowl', color: '#22d3ee', bannerText: '🌊 Zen Shockwave Ripple' },
  { key: 'closed_fist', label: 'Closed Fist (✊)', emoji: '✊', fxName: 'Power Punch & 808 Boom', color: '#f97316', bannerText: '💥 Power Punch Impact!' },
  { key: 'namaste', label: 'Namaste (🙏)', emoji: '🙏', fxName: 'Lotus Mandala & Temple Bell', color: '#fbbf24', bannerText: '🪷 Namaste Temple Resonance' },
  { key: 'ok_sign', label: 'OK Sign (👌)', emoji: '👌', fxName: 'Emerald Rings & Crystal Ding', color: '#10b981', bannerText: '💎 Crisp OK Sparkle!' },
  { key: 'call_me', label: 'Call Me (🤙)', emoji: '🤙', fxName: 'Neon Waves & Synth Trill', color: '#8b5cf6', bannerText: '📞 Neon Call Signal!' },
  { key: 'pointing_up', label: 'Pointing Up (☝️)', emoji: '☝️', fxName: 'Starlight Beam & Shimmer', color: '#60a5fa', bannerText: '✨ Starlight Laser Burst!' },
  { key: 'point_right', label: 'Point Right (👉)', emoji: '👉', fxName: 'Right Dash Streak', color: '#38bdf8', bannerText: '👉 Hyper Dash Right!' },
  { key: 'point_left', label: 'Point Left (👈)', emoji: '👈', fxName: 'Left Dash Streak', color: '#0ea5e9', bannerText: '👈 Hyper Dash Left!' },
  { key: 'l_sign', label: 'L-Sign (👆)', emoji: '👆', fxName: 'Laser Corner Pulse', color: '#f472b6', bannerText: '📐 L-Beam Snap Activated!' },
  { key: 'waving', label: 'Wave Hello (👋)', emoji: '👋', fxName: 'Friendly Rainbow Arc', color: '#facc15', bannerText: '👋 Hey There! Friendly Wave' },
  { key: 'vulcan_salute', label: 'Vulcan Salute (🖖)', emoji: '🖖', fxName: 'Warp Split Beams & Sci-Fi Chord', color: '#14b8a6', bannerText: '🖖 Live Long & Prosper!' },
  { key: 'crossed_fingers', label: 'Crossed Fingers (🤞)', emoji: '🤞', fxName: 'Lucky Shamrock Chime', color: '#22c55e', bannerText: '🤞 Good Luck Wish Spark!' },
  { key: 'clapping', label: 'Clapping (👏)', emoji: '👏', fxName: 'Encore Spark & Clap Snap', color: '#fbbf24', bannerText: '👏 Encore! Bravos & Applause!' },
  { key: 'raising_hands', label: 'Raising Hands (🙌)', emoji: '🙌', fxName: 'Victory Spotlight & Stadium Chord', color: '#c084fc', bannerText: '🙌 Hooray! Hands in the Air!' },
  { key: 'open_hands', label: 'Open Hands (👐)', emoji: '👐', fxName: 'Twin Nova Waves', color: '#2dd4bf', bannerText: '👐 Open Arms Welcome Aura!' },
  { key: 'palms_up', label: 'Palms Up (🤲)', emoji: '🤲', fxName: 'Golden Offering Glow', color: '#fde047', bannerText: '🤲 Golden Serenity Aura' },
  { key: 'pinch', label: 'Pinch (🤏)', emoji: '🤏', fxName: 'Magic Snap & Pop Pluck', color: '#e879f9', bannerText: '💫 Magic Pinch Spark!' },
  { key: 'three', label: 'Three / Four (3️⃣/4️⃣)', emoji: '3️⃣', fxName: 'Kalimba Orbs', color: '#34d399', bannerText: '🎶 Geometric Kalimba Burst' },
  { key: 'middle_finger', label: 'Middle Finger (🖕)', emoji: '🖕', fxName: 'Abusive Burst & Real Bad Clip', color: '#ef4444', bannerText: '🤬 Oh No, It Is Real Bad! 🖕' }
];

class GestureEffectsEngine {
  private audioCtx: AudioContext | null = null;
  private clipBank: Map<string, HTMLAudioElement> = new Map();
  private activeClip: HTMLAudioElement | null = null;
  private clipStopTimer: any = null;
  private clipFadeTimer: any = null;
  private particles: GestureParticle[] = [];
  private activeBanner: { text: string; color: string; expiresAt: number } | null = null;
  private screenGlow: { color: string; alpha: number } = { color: '#ec4899', alpha: 0 };
  private lastPlayedKey: string = '';
  private lastPlayedAt: number = 0;

  constructor() {
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      const clips: Record<string, string> = {
        love: '/audio/gestures/love-groove.mp3',
        thumbs_up: '/audio/gestures/thumbs-up-baby.mp3',
        thumbs_down: '/audio/gestures/thumbs-down-4x.mp3',
        peace: '/audio/gestures/victory-cheer.mp3',
        middle_finger: '/audio/gestures/middle-finger-bad.mp3'
      };
      Object.entries(clips).forEach(([k, url]) => {
        const el = new Audio(url);
        el.preload = 'auto';
        this.clipBank.set(k, el);
      });
    }
  }

  private stopActiveClip() {
    if (this.clipFadeTimer) {
      clearInterval(this.clipFadeTimer);
      this.clipFadeTimer = null;
    }
    if (this.clipStopTimer) {
      clearTimeout(this.clipStopTimer);
      this.clipStopTimer = null;
    }
    if (this.activeClip) {
      try {
        this.activeClip.pause();
        this.activeClip.currentTime = 0;
        this.activeClip.volume = 1;
      } catch {}
      this.activeClip = null;
    }
  }

  private playClip(clipKey: string, maxDurationMs?: number, keepPlayingIfSame: boolean = false): boolean {
    const el = this.clipBank.get(clipKey);
    if (!el) return false;

    if (keepPlayingIfSame && this.activeClip === el && !el.paused && !el.ended) {
      return true;
    }

    this.stopActiveClip();
    el.volume = 1;
    el.currentTime = 0;
    this.activeClip = el;
    el.play().catch(() => { });

    if (maxDurationMs && maxDurationMs > 300) {
      const fadeStartMs = Math.max(100, maxDurationMs - 400);
      this.clipStopTimer = setTimeout(() => {
        let vol = 1;
        this.clipFadeTimer = setInterval(() => {
          vol = Math.max(0, vol - 0.14);
          el.volume = vol;
          if (vol <= 0.02) {
            this.stopActiveClip();
          }
        }, 50);
      }, fadeStartMs);
    }

    return true;
  }

  private ensureAudio(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => { });
    }
    return this.audioCtx;
  }

  public clear() {
    this.particles = [];
    this.activeBanner = null;
    this.screenGlow.alpha = 0;
    this.lastPlayedKey = '';
    this.stopActiveClip();
  }

  public getActiveBanner() {
    if (this.activeBanner && Date.now() < this.activeBanner.expiresAt) {
      return this.activeBanner;
    }
    return null;
  }

  /**
   * Triggers visual particles + synthesized sound when gesture changes (strictly anti-spam).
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
    if (normalizedKey.endsWith('_fingers') || normalizedKey === 'unknown') return null;

    const now = Date.now();
    const isSame = normalizedKey === this.lastPlayedKey;

    if (!force) {
      if (isSame && now - this.lastPlayedAt < 2600) return null;
      if (!isSame && now - this.lastPlayedAt < 420) return null;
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
    // Keep Love/Heart rich as requested; cap all others strictly so Canvas stays 60fps with zero lag
    if (key === 'heart' || key === 'i_love_you') {
      if (this.particles.length > 75) {
        this.particles = this.particles.slice(-45);
      }
      this.screenGlow = { color: '#ec4899', alpha: 0.35 };
      const symbols = ['❤️', '💖', '💕', '💘', '✨'];
      for (let i = 0; i < 20; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = 1.6 + Math.random() * 3.8;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 70,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 16 + Math.random() * 14,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.008,
          color: i % 2 === 0 ? '#f43f5e' : '#ec4899',
          symbol: symbols[i % symbols.length],
          kind: i % 2 === 0 ? 'heart' : 'symbol',
          rotation: (Math.random() - 0.5) * 0.5,
          vRot: (Math.random() - 0.5) * 0.03
        });
      }
      this.particles.push({
        x: cx, y: cy, vx: 0, vy: 0, size: 18, alpha: 0.9, decay: 0.025,
        color: '#f472b6', kind: 'ring', rotation: 0, vRot: 0
      });
      return;
    }

    // Lightweight cap for all non-heart gestures (minimal burst + trail focus)
    if (this.particles.length > 32) {
      this.particles = this.particles.slice(-16);
    }

    switch (key) {
      case 'thumbs_up': {
        this.screenGlow = { color: '#f59e0b', alpha: 0.22 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 16, alpha: 0.9, decay: 0.035,
          color: '#fbbf24', kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const speed = 2.5 + Math.random() * 2.8;
          this.particles.push({
            x: cx, y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.4,
            size: 13,
            alpha: 1,
            decay: 0.028,
            color: i % 2 === 0 ? '#fbbf24' : '#34d399',
            symbol: i < 2 ? '👍' : undefined,
            kind: i < 2 ? 'symbol' : 'star',
            rotation: 0,
            vRot: 0.08
          });
        }
        break;
      }

      case 'thumbs_down': {
        this.screenGlow = { color: '#ef4444', alpha: 0.2 };
        for (let i = 0; i < 5; i++) {
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 60,
            y: cy,
            vx: (Math.random() - 0.5) * 2,
            vy: 2 + Math.random() * 2.4,
            size: 15,
            alpha: 1,
            decay: 0.028,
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
        this.screenGlow = { color: '#38bdf8', alpha: 0.2 };
        const colors = ['#f43f5e', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'];
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 14, alpha: 0.85, decay: 0.035,
          color: '#38bdf8', kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const speed = 2 + Math.random() * 2.5;
          this.particles.push({
            x: cx, y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.0,
            size: 13,
            alpha: 1,
            decay: 0.026,
            color: colors[i % colors.length],
            symbol: i === 0 ? '✌️' : i === 1 ? '🌈' : undefined,
            kind: i < 2 ? 'symbol' : 'spark',
            rotation: 0,
            vRot: 0.05
          });
        }
        break;
      }

      case 'rock_on': {
        this.screenGlow = { color: '#a855f7', alpha: 0.25 };
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const speed = 2.8 + Math.random() * 3.2;
          this.particles.push({
            x: cx, y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 14,
            alpha: 1,
            decay: 0.03,
            color: i % 2 === 0 ? '#c084fc' : '#22d3ee',
            symbol: i === 0 ? '🤘' : i === 1 ? '🔥' : undefined,
            kind: i < 2 ? 'symbol' : 'bolt',
            rotation: angle,
            vRot: 0.08
          });
        }
        break;
      }

      case 'open_palm': {
        this.screenGlow = { color: '#22d3ee', alpha: 0.18 };
        for (let r = 0; r < 2; r++) {
          this.particles.push({
            x: cx, y: cy, vx: 0, vy: 0, size: 12 + r * 20, alpha: 0.85 - r * 0.2, decay: 0.03,
            color: r === 0 ? '#22d3ee' : '#a855f7', kind: 'ring', rotation: 0, vRot: 0
          });
        }
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2, size: 10,
            alpha: 1, decay: 0.03, color: '#67e8f9', kind: 'spark', rotation: 0, vRot: 0
          });
        }
        break;
      }

      case 'closed_fist': {
        this.screenGlow = { color: '#f97316', alpha: 0.25 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 20, alpha: 0.95, decay: 0.038,
          color: '#fb923c', kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * 3.8, vy: Math.sin(a) * 3.8,
            size: 14, alpha: 1, decay: 0.032, color: '#fb923c',
            symbol: i < 2 ? '💥' : undefined, kind: i < 2 ? 'symbol' : 'spark', rotation: 0, vRot: 0.1
          });
        }
        break;
      }

      case 'namaste': {
        this.screenGlow = { color: '#fbbf24', alpha: 0.25 };
        const syms = ['🙏', '🪷', '✨'];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          this.particles.push({
            x: cx + Math.cos(a) * 16,
            y: cy + Math.sin(a) * 16,
            vx: Math.cos(a) * 2.0,
            vy: Math.sin(a) * 2.0 - 0.8,
            size: 16,
            alpha: 1,
            decay: 0.024,
            color: '#fbbf24',
            symbol: i < 3 ? syms[i] : undefined,
            kind: i < 3 ? 'symbol' : 'spark',
            rotation: 0,
            vRot: 0
          });
        }
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 18, alpha: 0.9, decay: 0.028,
          color: '#fbbf24', kind: 'ring', rotation: 0, vRot: 0
        });
        break;
      }

      case 'middle_finger': {
        this.screenGlow = { color: '#ef4444', alpha: 0.3 };
        const abusiveSymbols = ['🤬', '#@!$%', '🖕', '💢', '$#!%', '💀'];
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 18, alpha: 0.95, decay: 0.032,
          color: '#ef4444', kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2 + 0.25;
          const speed = 2.6 + Math.random() * 2.4;
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 24,
            y: cy + (Math.random() - 0.5) * 24,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.2,
            size: 16,
            alpha: 1,
            decay: 0.024,
            color: i % 2 === 0 ? '#ef4444' : '#f97316',
            symbol: abusiveSymbols[i % abusiveSymbols.length],
            kind: 'symbol',
            rotation: (Math.random() - 0.5) * 0.25,
            vRot: (Math.random() - 0.5) * 0.03
          });
        }
        break;
      }

      case 'waving': {
        this.screenGlow = { color: '#facc15', alpha: 0.22 };
        for (let i = 0; i < 6; i++) {
          const arcAngle = -Math.PI * 0.8 + (i / 5) * Math.PI * 0.6;
          this.particles.push({
            x: cx, y: cy,
            vx: Math.cos(arcAngle) * 3.1,
            vy: Math.sin(arcAngle) * 3.1,
            size: 14, alpha: 1, decay: 0.028,
            color: i % 2 === 0 ? '#facc15' : '#38bdf8',
            symbol: i === 2 ? '👋' : i === 4 ? '🌟' : undefined,
            kind: i === 2 || i === 4 ? 'symbol' : 'spark',
            rotation: 0, vRot: 0.06
          });
        }
        break;
      }

      case 'vulcan_salute': {
        this.screenGlow = { color: '#14b8a6', alpha: 0.24 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 16, alpha: 0.9, decay: 0.032,
          color: '#14b8a6', kind: 'ring', rotation: 0, vRot: 0
        });
        [-1, 1].forEach((side) => {
          for (let i = 0; i < 3; i++) {
            this.particles.push({
              x: cx + side * 8, y: cy,
              vx: side * (1.2 + i * 0.6),
              vy: -2.8 - i * 0.5,
              size: 14, alpha: 1, decay: 0.028,
              color: '#2dd4bf',
              symbol: i === 2 ? '🖖' : undefined,
              kind: i === 2 ? 'symbol' : 'bolt',
              rotation: side * 0.25, vRot: 0
            });
          }
        });
        break;
      }

      case 'crossed_fingers': {
        this.screenGlow = { color: '#22c55e', alpha: 0.22 };
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5 - 0.8,
            size: 14, alpha: 1, decay: 0.026,
            color: i % 2 === 0 ? '#22c55e' : '#fbbf24',
            symbol: i === 0 ? '🍀' : i === 3 ? '🤞' : undefined,
            kind: i === 0 || i === 3 ? 'symbol' : 'star',
            rotation: 0, vRot: 0.07
          });
        }
        break;
      }

      case 'point_right':
      case 'point_left': {
        const dir = key === 'point_right' ? 1 : -1;
        this.screenGlow = { color: '#38bdf8', alpha: 0.2 };
        for (let i = 0; i < 6; i++) {
          this.particles.push({
            x: cx, y: cy + (i - 2.5) * 8,
            vx: dir * (4.2 + i * 0.5), vy: (Math.random() - 0.5) * 0.8,
            size: 13, alpha: 1, decay: 0.032,
            color: i % 2 === 0 ? '#38bdf8' : '#a855f7',
            symbol: i === 2 ? (dir > 0 ? '👉' : '👈') : undefined,
            kind: i === 2 ? 'symbol' : 'bolt',
            rotation: dir > 0 ? 0 : Math.PI, vRot: 0
          });
        }
        break;
      }

      case 'l_sign': {
        this.screenGlow = { color: '#f472b6', alpha: 0.22 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: -3.8, size: 15, alpha: 1, decay: 0.03,
          color: '#f472b6', kind: 'bolt', rotation: 0, vRot: 0
        });
        this.particles.push({
          x: cx, y: cy, vx: 3.8, vy: 0, size: 15, alpha: 1, decay: 0.03,
          color: '#38bdf8', kind: 'bolt', rotation: Math.PI / 2, vRot: 0
        });
        this.particles.push({
          x: cx, y: cy, vx: 1.2, vy: -1.8, size: 16, alpha: 1, decay: 0.025,
          color: '#f472b6', symbol: '⚡', kind: 'symbol', rotation: 0, vRot: 0
        });
        break;
      }

      case 'clapping':
      case 'raising_hands':
      case 'open_hands':
      case 'palms_up': {
        const meta = GESTURE_EFFECT_CATALOG.find((m) => m.key === key);
        const color = meta?.color || '#fbbf24';
        const emoji = meta?.emoji || '🙌';
        this.screenGlow = { color, alpha: 0.24 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 18, alpha: 0.92, decay: 0.03,
          color, kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * 3.0, vy: Math.sin(a) * 3.0 - 1.2,
            size: 15, alpha: 1, decay: 0.026,
            color, symbol: i < 2 ? emoji : i === 2 ? '✨' : undefined,
            kind: i < 3 ? 'symbol' : 'star', rotation: 0, vRot: 0.06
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
        this.screenGlow = { color, alpha: 0.18 };
        this.particles.push({
          x: cx, y: cy, vx: 0, vy: 0, size: 15, alpha: 0.9, decay: 0.032,
          color, kind: 'ring', rotation: 0, vRot: 0
        });
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6 - 1.0,
            size: 14, alpha: 1, decay: 0.028, color,
            symbol: i < 2 ? emoji : undefined,
            kind: i < 2 ? 'symbol' : 'spark',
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
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'heart') {
        ctx.translate(p.x, p.y);
        if (isMirrored) ctx.scale(-1, 1);
        ctx.rotate(p.rotation);
        const s = p.size * 0.55;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.4);
        ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.15, 0, -s * 0.45);
        ctx.bezierCurveTo(s * 0.5, -s * 1.15, s, -s * 0.4, 0, s * 0.4);
        ctx.fill();
      } else if (p.kind === 'star' || p.kind === 'spark') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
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
      case 'heart':
      case 'i_love_you': {
        if (this.playClip('love', undefined, true)) break;
        const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.09, 0.85, 'sine', 0.16);
        });
        break;
      }

      case 'thumbs_up': {
        if (this.playClip('thumbs_up')) break;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.08, 0.42, 'triangle', 0.2);
        });
        break;
      }

      case 'thumbs_down': {
        if (this.playClip('thumbs_down')) break;
        [246.94, 233.08, 220.0, 196.0].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.15, i === 3 ? 0.5 : 0.16, 'sawtooth', 0.1);
        });
        break;
      }

      case 'peace': {
        // Shorten victory cheer cleanly (~2.2s with smooth 400ms fadeout)
        if (this.playClip('peace', 2200)) break;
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
        if (!familyFriendlyMode && this.playClip('middle_finger')) break;
        this.playNote(ctx, familyFriendlyMode ? 1000 : 185, now, 0.32, familyFriendlyMode ? 'sine' : 'sawtooth', 0.15);
        break;
      }

      case 'waving': {
        [523.25, 659.25, 783.99, 659.25].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.075, 0.22, 'sine', 0.14);
        });
        break;
      }

      case 'vulcan_salute': {
        [293.66, 440.0, 554.37, 880.0].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.05, 0.75, 'triangle', 0.12);
        });
        break;
      }

      case 'crossed_fingers': {
        [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.06, 0.45, 'sine', 0.13);
        });
        break;
      }

      case 'point_right':
      case 'point_left': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(key === 'point_right' ? 330 : 720, now);
        osc.frequency.exponentialRampToValueAtTime(key === 'point_right' ? 760 : 300, now + 0.16);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
        break;
      }

      case 'l_sign': {
        this.playNote(ctx, 440, now, 0.16, 'triangle', 0.15);
        this.playNote(ctx, 880, now + 0.08, 0.22, 'sine', 0.15);
        break;
      }

      case 'clapping': {
        // Layered crisp percussive applause snaps
        [0, 0.11, 0.22].forEach((dt) => {
          this.playNote(ctx, 180 + dt * 200, now + dt, 0.07, 'square', 0.1);
          this.playNote(ctx, 980, now + dt, 0.06, 'triangle', 0.14);
        });
        break;
      }

      case 'raising_hands': {
        [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.04, 0.72, 'triangle', 0.13);
        });
        break;
      }

      case 'open_hands':
      case 'palms_up': {
        [329.63, 440.0, 659.25].forEach((f, i) => {
          this.playNote(ctx, f, now + i * 0.06, 0.75, 'sine', 0.13);
        });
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
