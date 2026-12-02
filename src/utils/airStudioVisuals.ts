import { AIR_CHORDS, DRUM_PADS, DrumPadId, InstrumentType, SCALES, ScaleType } from './airMusicEngine';

const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

const FINGERTIPS = [4, 8, 12, 16, 20];

interface TrailPoint {
  x: number;
  y: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export class AirStudioVisuals {
  private trails: Map<string, TrailPoint[]> = new Map();
  private particles: SparkleParticle[] = [];
  private padFlashUntil: Map<DrumPadId, number> = new Map();
  private harpPluckUntil: Map<number, number> = new Map();
  private airButtonCooldownUntil: Record<'loop' | 'undo', number> = { loop: 0, undo: 0 };
  private ribbonPhase: number = 0;

  public reset() {
    this.trails.clear();
    this.particles = [];
    this.padFlashUntil.clear();
    this.harpPluckUntil.clear();
  }

  public flashDrumPad(padId: DrumPadId) {
    this.padFlashUntil.set(padId, performance.now() + 220);
  }

  public flashHarpString(idx: number) {
    this.harpPluckUntil.set(idx, performance.now() + 340);
  }

  // Draws readable horizontal text on CSS scaleX(-1) mirrored canvas
  private drawText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    align: CanvasTextAlign = 'left',
    font: string = '700 12px "Manrope", sans-serif',
    color: string = '#ffffff'
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Glowing cyan skeleton + green fingertip nodes + comet motion trails + particles
  public drawGlowingHands(ctx: CanvasRenderingContext2D, hands: any[][], w: number, h: number) {
    const now = performance.now();

    hands.forEach((lm, handIdx) => {
      // 1. Update fingertip comet trails & emit sparkles
      FINGERTIPS.forEach((tipIdx) => {
        const pt = lm[tipIdx];
        if (!pt) return;
        const px = pt.x * w;
        const py = pt.y * h;
        const key = `${handIdx}_${tipIdx}`;
        const list = this.trails.get(key) || [];
        const prev = list[list.length - 1];
        const speed = prev ? Math.hypot(px - prev.x, py - prev.y) : 0;

        list.push({ x: px, y: py });
        if (list.length > 16) list.shift();
        this.trails.set(key, list);

        // Draw comet ribbon
        if (list.length > 2) {
          for (let i = 1; i < list.length; i++) {
            const alpha = (i / list.length) * 0.65;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(list[i - 1].x, list[i - 1].y);
            ctx.lineTo(list[i].x, list[i].y);
            ctx.strokeStyle = tipIdx === 4 ? `rgba(250, 204, 21, ${alpha})` : `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = (i / list.length) * 4;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
        }

        // Emit golden/cyan particles on movement (lightweight cap for 60fps)
        if (speed > 3 && this.particles.length < 75) {
          this.particles.push({
            x: px + (Math.random() - 0.5) * 6,
            y: py + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4 - 0.4,
            life: 1,
            color: tipIdx === 4 ? '#facc15' : '#67e8f9',
            size: Math.random() * 2.4 + 1.2
          });
        }
      });

      // 2. Two-pass zero-lag glowing cyan skeleton (avoids slow Canvas shadowBlur)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      HAND_CONNECTIONS.forEach(([a, b]) => {
        const p1 = lm[a];
        const p2 = lm[b];
        if (!p1 || !p2) return;
        ctx.moveTo(p1.x * w, p1.y * h);
        ctx.lineTo(p2.x * w, p2.y * h);
      });
      ctx.stroke();

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();

      // 3. Bright green fingertip & cyan joint nodes (no slow shadowBlur)
      ctx.save();
      lm.forEach((pt, idx) => {
        const isTip = FINGERTIPS.includes(idx);
        if (isTip) {
          ctx.beginPath();
          ctx.arc(pt.x * w, pt.y * h, 8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74, 222, 128, 0.28)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, isTip ? 4.8 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isTip ? '#4ade80' : '#a5f3fc';
        ctx.fill();
      });
      ctx.restore();
    });

    // Clear trails for missing hands
    if (hands.length === 0) {
      this.trails.clear();
    }

    // 4. Update & draw sparkle particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.045;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Keep unused variable quiet
    void now;
  }

  // Multi-layered glowing audio ribbon waveform at bottom of stage
  public drawAudioRibbons(ctx: CanvasRenderingContext2D, waveData: Uint8Array | null, w: number, h: number) {
    this.ribbonPhase += 0.06;
    let energy = 0.04;
    if (waveData && waveData.length > 0) {
      let sum = 0;
      for (let i = 0; i < waveData.length; i++) {
        sum += Math.abs(waveData[i] - 128);
      }
      energy = Math.min(1, Math.max(0.05, (sum / waveData.length) / 28));
    }

    const baseY = h * 0.84;
    const layers = [
      { color: 'rgba(244, 114, 182, 0.55)', amp: 24 * energy, freq: 2.1, phase: 0, width: 2.2 },
      { color: 'rgba(168, 85, 247, 0.55)', amp: 32 * energy, freq: 1.6, phase: 1.4, width: 2.4 },
      { color: 'rgba(56, 189, 248, 0.45)', amp: 18 * energy, freq: 2.8, phase: 2.6, width: 1.8 }
    ];

    layers.forEach((layer) => {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = layer.width;
      ctx.shadowColor = layer.color;
      ctx.shadowBlur = 12;

      for (let x = 0; x <= w; x += 8) {
        const t = x / w;
        const sampleOffset = waveData
          ? ((waveData[Math.floor(t * (waveData.length - 1))] - 128) / 128) * 34
          : 0;
        const y =
          baseY +
          Math.sin(t * Math.PI * 2 * layer.freq + this.ribbonPhase + layer.phase) * layer.amp +
          sampleOffset * 0.65;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    });
  }

  // In-air circular LOOP and UNDO buttons at top center of stage
  public checkAndDrawAirButtons(
    ctx: CanvasRenderingContext2D,
    hands: any[][],
    w: number,
    h: number,
    isLoopRecording: boolean,
    onTriggerLoop: () => void,
    onTriggerUndo: () => void
  ) {
    const now = performance.now();
    // Canvas has scaleX(-1), so visually Left button = bigger canvas X, visually Right = smaller canvas X
    const loopBtn = { cx: w * 0.58, cy: h * 0.14, r: 22 };
    const undoBtn = { cx: w * 0.42, cy: h * 0.14, r: 22 };

    let loopHover = false;
    let undoHover = false;

    hands.forEach((lm) => {
      const idxTip = lm[8];
      const thumbTip = lm[4];
      if (!idxTip || !thumbTip) return;
      const px = idxTip.x * w;
      const py = idxTip.y * h;
      const pinch = Math.hypot((idxTip.x - thumbTip.x) * w, (idxTip.y - thumbTip.y) * h) < 34;

      if (Math.hypot(px - loopBtn.cx, py - loopBtn.cy) < loopBtn.r + 12) {
        loopHover = true;
        if (pinch && now > this.airButtonCooldownUntil.loop) {
          this.airButtonCooldownUntil.loop = now + 900;
          onTriggerLoop();
        }
      }
      if (Math.hypot(px - undoBtn.cx, py - undoBtn.cy) < undoBtn.r + 12) {
        undoHover = true;
        if (pinch && now > this.airButtonCooldownUntil.undo) {
          this.airButtonCooldownUntil.undo = now + 900;
          onTriggerUndo();
        }
      }
    });

    // Draw LOOP button
    ctx.save();
    ctx.beginPath();
    ctx.arc(loopBtn.cx, loopBtn.cy, loopBtn.r, 0, Math.PI * 2);
    ctx.fillStyle = isLoopRecording
      ? 'rgba(239, 68, 68, 0.75)'
      : loopHover
      ? 'rgba(123, 57, 252, 0.65)'
      : 'rgba(15, 23, 42, 0.6)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isLoopRecording ? '#fca5a5' : loopHover ? '#c084fc' : 'rgba(255,255,255,0.3)';
    ctx.stroke();
    ctx.restore();
    this.drawText(ctx, isLoopRecording ? '● REC' : 'LOOP', loopBtn.cx, loopBtn.cy, 'center', '800 10px "Manrope", sans-serif', '#ffffff');

    // Draw UNDO button
    ctx.save();
    ctx.beginPath();
    ctx.arc(undoBtn.cx, undoBtn.cy, undoBtn.r, 0, Math.PI * 2);
    ctx.fillStyle = undoHover ? 'rgba(56, 189, 248, 0.6)' : 'rgba(15, 23, 42, 0.6)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = undoHover ? '#67e8f9' : 'rgba(255,255,255,0.3)';
    ctx.stroke();
    ctx.restore();
    this.drawText(ctx, 'UNDO', undoBtn.cx, undoBtn.cy, 'center', '800 10px "Manrope", sans-serif', '#ffffff');
  }

  // Split Chord & Voicing HUD (matches screenshot LEFT / RIGHT layout)
  public drawChordAndVoicingHud(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    activeDegree: number,
    activeQuality: 'major' | 'minor',
    activeVoicing: number
  ) {
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    const voicings = ['1 Triad', '2 Add9', '3 Maj 7th', '4 Sus 4'];

    // Left HUD (visually left -> canvas right because scaleX(-1))
    this.drawText(ctx, `LEFT • which chord (${activeQuality})`, w * 0.96, h * 0.10, 'left', '700 11px "Manrope", sans-serif', '#38bdf8');
    romans.forEach((r, idx) => {
      const isSelected = activeDegree === idx + 1;
      const vx = w * (0.94 - idx * 0.045);
      this.drawText(
        ctx,
        r,
        vx,
        h * 0.16,
        'center',
        isSelected ? '900 14px "Manrope", sans-serif' : '600 12px "Manrope", sans-serif',
        isSelected ? '#4ade80' : 'rgba(255,255,255,0.38)'
      );
    });

    // Right HUD (visually right -> canvas left because scaleX(-1))
    this.drawText(ctx, 'RIGHT • 1-4 fingers = voicing', w * 0.04, h * 0.10, 'right', '700 11px "Manrope", sans-serif', '#c084fc');
    voicings.forEach((label, idx) => {
      const isSelected = activeVoicing === idx + 1;
      const vx = w * (0.32 - idx * 0.085);
      this.drawText(
        ctx,
        label,
        vx,
        h * 0.16,
        'center',
        isSelected ? '800 12px "Manrope", sans-serif' : '600 11px "Manrope", sans-serif',
        isSelected ? '#facc15' : 'rgba(255,255,255,0.38)'
      );
    });
  }

  public drawFingerChordHud(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    activeFingers: number,
    chordTimbre: InstrumentType,
    hasSecondHand: boolean,
    activeNoteIndex: number
  ) {
    // Left HUD (visually left -> canvas right because scaleX(-1))
    this.drawText(
      ctx,
      `1–5 FINGERS = CHORD (${chordTimbre.toUpperCase()} • CONTINUOUS)`,
      w * 0.96,
      h * 0.10,
      'left',
      '800 11px "Manrope", sans-serif',
      '#38bdf8'
    );
    Object.values(AIR_CHORDS).forEach((chord, idx) => {
      const isSelected = activeFingers === chord.fingers;
      const vx = w * (0.93 - idx * 0.088);
      this.drawText(
        ctx,
        `${chord.fingers}:${chord.name.split(' ')[0]}`,
        vx,
        h * 0.16,
        'center',
        isSelected ? '900 13px "Manrope", sans-serif' : '600 11px "Manrope", sans-serif',
        isSelected ? '#4ade80' : 'rgba(255,255,255,0.42)'
      );
    });

    // Right HUD (visually right -> canvas left because scaleX(-1))
    this.drawText(
      ctx,
      hasSecondHand
        ? `2ND HAND • MELODY NOTE ${activeNoteIndex >= 0 ? `#${activeNoteIndex + 1}` : ''}`
        : '2ND HAND • OPTIONAL MELODY',
      w * 0.04,
      h * 0.10,
      'right',
      '700 11px "Manrope", sans-serif',
      hasSecondHand ? '#c084fc' : 'rgba(255,255,255,0.45)'
    );
  }

  // Draw glowing vertical Air Harp strings
  public drawAirHarpStrings(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scaleId: ScaleType
  ) {
    const now = performance.now();
    const scale = SCALES[scaleId];
    const padX = w * 0.08;
    const stepW = (w * 0.84) / 7;

    for (let i = 0; i < 8; i++) {
      // Visual left-to-right under scaleX(-1)
      const visualX = padX + i * stepW;
      const canvasX = w - visualX;
      const pluckEnd = this.harpPluckUntil.get(i) || 0;
      const isPlucked = now < pluckEnd;
      const vibOffset = isPlucked ? Math.sin(now * 0.09) * 6 : 0;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(canvasX, h * 0.12);
      ctx.quadraticCurveTo(canvasX + vibOffset, h * 0.5, canvasX, h * 0.88);
      ctx.strokeStyle = isPlucked ? '#facc15' : 'rgba(56, 189, 248, 0.52)';
      ctx.lineWidth = isPlucked ? 3.5 : 1.6;
      ctx.shadowColor = isPlucked ? '#facc15' : '#38bdf8';
      ctx.shadowBlur = isPlucked ? 14 : 6;
      ctx.stroke();
      ctx.restore();

      this.drawText(
        ctx,
        scale.sargam[i],
        canvasX,
        h * 0.92,
        'center',
        '800 12px "Manrope", sans-serif',
        isPlucked ? '#facc15' : '#cbd5e1'
      );
    }
  }

  // Draw 3x3 Neon Air Drum Pads
  public drawDrumPads(ctx: CanvasRenderingContext2D, w: number, h: number): Array<{ id: DrumPadId; x: number; y: number; rw: number; rh: number }> {
    const now = performance.now();
    const cols = 3;
    const rows = 3;
    const marginX = w * 0.12;
    const marginY = h * 0.19;
    const gridW = w * 0.76;
    const gridH = h * 0.64;
    const padW = gridW / cols;
    const padH = gridH / rows;
    const boxes: Array<{ id: DrumPadId; x: number; y: number; rw: number; rh: number }> = [];

    DRUM_PADS.forEach((pad, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      // Visual left-to-right mapping on mirrored canvas
      const visualX = marginX + col * padW;
      const canvasX = w - (visualX + padW) + 8;
      const canvasY = marginY + row * padH + 8;
      const rw = padW - 16;
      const rh = padH - 16;
      const isFlashing = now < (this.padFlashUntil.get(pad.id) || 0);

      ctx.save();
      ctx.fillStyle = isFlashing ? `${pad.color}66` : 'rgba(15, 23, 42, 0.42)';
      ctx.strokeStyle = isFlashing ? '#ffffff' : `${pad.color}aa`;
      ctx.lineWidth = isFlashing ? 3 : 1.5;
      ctx.shadowColor = pad.color;
      ctx.shadowBlur = isFlashing ? 18 : 6;
      ctx.beginPath();
      ctx.roundRect(canvasX, canvasY, rw, rh, 14);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      this.drawText(
        ctx,
        pad.label,
        canvasX + rw / 2,
        canvasY + rh / 2,
        'center',
        '800 12px "Manrope", sans-serif',
        isFlashing ? '#ffffff' : '#e2e8f0'
      );

      boxes.push({ id: pad.id, x: canvasX, y: canvasY, rw, rh });
    });

    return boxes;
  }
}

export const airStudioVisuals = new AirStudioVisuals();
