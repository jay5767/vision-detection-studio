import { TEAM_MEMBERS, TeamMemberProfile } from '../data/teamMembers';
import { mediapipeService } from '../services/mediapipeService';

export interface EnrolledFaceDescriptor {
  id: string;
  name: string;
  role: string;
  color: string;
  photoUrl: string;
  geometryVec: number[];
  patchVec: number[];
}

export interface FaceMatchResult {
  name: string;
  isTeamMember: boolean;
  member?: TeamMemberProfile;
  confidence: number; // 0..1
  box: { originX: number; originY: number; width: number; height: number };
  color: string;
}

class FaceIdentityMatcher {
  private enrolled: EnrolledFaceDescriptor[] = [];
  private enrollPromise: Promise<void> | null = null;
  private isEnrolled = false;
  private lastSpokenAt: Record<string, number> = {};
  private slotVotes: Record<number, string[]> = {};
  private patchCanvas: HTMLCanvasElement | null = null;

  public async ensureTeamEnrolled(delegate: 'GPU' | 'CPU' = 'GPU'): Promise<EnrolledFaceDescriptor[]> {
    if (this.isEnrolled) return this.enrolled;
    if (this.enrollPromise) {
      await this.enrollPromise;
      return this.enrolled;
    }

    this.enrollPromise = (async () => {
      try {
        const detector = await mediapipeService.getFaceLandmarkerForRecognition('IMAGE', delegate);
        for (const member of TEAM_MEMBERS) {
          try {
            const desc = await this.enrollImageFromUrl(detector, member);
            if (desc) {
              this.enrolled = [...this.enrolled.filter((e) => e.id !== desc.id), desc];
            }
          } catch (err) {
            console.warn(`Could not enroll ${member.name}:`, err);
          }
        }
        this.isEnrolled = this.enrolled.length > 0;
      } catch (err) {
        console.warn('Team face enrollment skipped:', err);
      } finally {
        this.enrollPromise = null;
      }
    })();

    await this.enrollPromise;
    return this.enrolled;
  }

  public getEnrolledCount(): number {
    return this.enrolled.length;
  }

  private loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = url;
    });
  }

  private async enrollImageFromUrl(detector: any, member: TeamMemberProfile): Promise<EnrolledFaceDescriptor | null> {
    const img = await this.loadImage(member.photoUrl);
    const res = detector.detect(img);
    const faces: any[][] = res?.faceLandmarks || [];
    if (faces.length === 0) return null;

    // Pick the primary centered largest face (crucial for group scenes like Arin's concert photo)
    let primaryFace = faces[0];
    if (faces.length > 1) {
      let bestScore = -Infinity;
      faces.forEach((lm) => {
        const box = this.getNormalizedBox(lm);
        const area = box.w * box.h;
        const distCenter = Math.hypot(box.cx - 0.5, box.cy - 0.35);
        const score = area * 4 - distCenter * 0.5;
        if (score > bestScore) {
          bestScore = score;
          primaryFace = lm;
        }
      });
    }

    const geometryVec = this.extractGeometryVector(primaryFace);
    const patchVec = this.extractPatchVector(img, primaryFace, img.naturalWidth || img.width, img.naturalHeight || img.height);
    if (!geometryVec) return null;

    return {
      id: member.id,
      name: member.name,
      role: member.role,
      color: member.color,
      photoUrl: member.photoUrl,
      geometryVec,
      patchVec
    };
  }

  private getNormalizedBox(lm: any[]) {
    let minX = 1, maxX = 0, minY = 1, maxY = 0;
    for (let i = 0; i < lm.length; i++) {
      const p = lm[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      w: Math.max(0.01, maxX - minX),
      h: Math.max(0.01, maxY - minY),
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2
    };
  }

  /**
   * Builds a rotation-, scale-, and translation-invariant 3D facial geometry signature.
   */
  private extractGeometryVector(lm: any[]): number[] | null {
    if (!lm || lm.length < 468) return null;

    const leftEye = lm[33];
    const rightEye = lm[263];
    const bridge = lm[168];

    const dx = rightEye.x - leftEye.x;
    const dy = rightEye.y - leftEye.y;
    const iod = Math.max(0.005, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);

    const project = (idx: number) => {
      const p = lm[idx];
      const rx = (p.x - bridge.x) / iod;
      const ry = (p.y - bridge.y) / iod;
      return {
        x: rx * cos - ry * sin,
        y: rx * sin + ry * cos,
        z: ((p.z || 0) - (bridge.z || 0)) / iod
      };
    };

    const pDist = (aIdx: number, bIdx: number) => {
      const a = project(aIdx);
      const b = project(bIdx);
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    // Structural ratios + normalized XY coordinates of key facial anchors
    const raw: number[] = [
      pDist(234, 454), // bizygomatic face width / IOD
      pDist(172, 397), // lower jaw width / IOD
      pDist(58, 288),  // gonion width / IOD
      pDist(10, 152),  // total face height / IOD
      pDist(168, 152), // mid-to-chin height / IOD
      pDist(168, 4),   // nose bridge length / IOD
      pDist(48, 278),  // nose alar width / IOD
      pDist(98, 327),  // nostril base width / IOD
      pDist(61, 291),  // mouth width / IOD
      pDist(4, 152),   // nose tip to chin / IOD
      pDist(33, 133),  // left eye width / IOD
      pDist(362, 263), // right eye width / IOD
      pDist(133, 362), // inner eye spacing / IOD
      pDist(159, 145), // left eye opening / IOD
      pDist(386, 374), // right eye opening / IOD
      pDist(105, 159), // left brow arch height / IOD
      pDist(334, 386), // right brow arch height / IOD
      pDist(70, 300),  // outer brow span / IOD
      pDist(116, 345), // cheekbone upper span / IOD
      pDist(4, 61),    // nose to left lip
      pDist(4, 291),   // nose to right lip
      pDist(17, 152)   // lower lip to chin
    ];

    const keyIndices = [33, 133, 362, 263, 4, 48, 278, 61, 291, 152, 234, 454, 105, 334];
    for (const idx of keyIndices) {
      const pt = project(idx);
      raw.push(pt.x, pt.y, pt.z * 0.65);
    }

    return this.l2Normalize(raw);
  }

  private extractPatchVector(
    source: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    lm: any[],
    w: number,
    h: number
  ): number[] {
    if (typeof document === 'undefined' || !lm || lm.length < 468) return [];
    if (!this.patchCanvas) {
      this.patchCanvas = document.createElement('canvas');
      this.patchCanvas.width = 8;
      this.patchCanvas.height = 8;
    }
    const ctx = this.patchCanvas.getContext('2d');
    if (!ctx) return [];

    const box = this.getNormalizedBox(lm);
    const sx = Math.max(0, box.minX * w);
    const sy = Math.max(0, box.minY * h);
    const sw = Math.max(8, Math.min(w - sx, box.w * w));
    const sh = Math.max(8, Math.min(h - sy, box.h * h));

    try {
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, 8, 8);
      const data = ctx.getImageData(0, 0, 8, 8).data;
      const gray: number[] = [];
      for (let i = 0; i < data.length; i += 4) {
        gray.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      }
      const mean = gray.reduce((s, v) => s + v, 0) / gray.length;
      const centered = gray.map((v) => v - mean);
      return this.l2Normalize(centered);
    } catch {
      return [];
    }
  }

  private l2Normalize(vec: number[]): number[] {
    const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
    return vec.map((v) => v / norm);
  }

  private cosine(a: number[], b: number[]): number {
    if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
    let dot = 0;
    for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
    return dot;
  }

  public matchFaces(
    faceLandmarksList: any[][],
    source: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    width: number,
    height: number,
    useSmoothing: boolean = true
  ): FaceMatchResult[] {
    if (!faceLandmarksList || faceLandmarksList.length === 0) {
      return [];
    }

    return faceLandmarksList.map((lm, slotIdx) => {
      const boxNorm = this.getNormalizedBox(lm);
      const padX = boxNorm.w * 0.12;
      const padY = boxNorm.h * 0.16;
      const box = {
        originX: Math.max(0, (boxNorm.minX - padX) * width),
        originY: Math.max(0, (boxNorm.minY - padY) * height),
        width: Math.min(width, (boxNorm.w + padX * 2) * width),
        height: Math.min(height, (boxNorm.h + padY * 2) * height)
      };

      const geom = this.extractGeometryVector(lm);
      const patch = this.extractPatchVector(source, lm, width, height);

      if (!geom || this.enrolled.length === 0) {
        return {
          name: 'Person',
          isTeamMember: false,
          confidence: 0.5,
          box,
          color: '#3b82f6'
        };
      }

      const scored = this.enrolled
        .map((desc) => {
          const geomSim = this.cosine(geom, desc.geometryVec);
          const patchSim = patch.length > 0 && desc.patchVec.length > 0
            ? Math.max(0, this.cosine(patch, desc.patchVec))
            : geomSim;
          const combined = geomSim * 0.78 + patchSim * 0.22;
          return { desc, combined, geomSim };
        })
        .sort((a, b) => b.combined - a.combined);

      const best = scored[0];
      const runnerUp = scored[1];
      const margin = runnerUp ? best.combined - runnerUp.combined : best.combined;

      const isConfidentMatch = best.geomSim >= 0.905 || (best.combined >= 0.78 && margin >= 0.015);
      let candidateId = isConfidentMatch ? best.desc.id : 'unknown';

      if (useSmoothing) {
        if (!this.slotVotes[slotIdx]) this.slotVotes[slotIdx] = [];
        const votes = this.slotVotes[slotIdx];
        votes.push(candidateId);
        if (votes.length > 5) votes.shift();

        const counts: Record<string, number> = {};
        votes.forEach((v) => {
          counts[v] = (counts[v] || 0) + 1;
        });
        let topId = candidateId;
        let topCnt = 0;
        for (const k in counts) {
          if (counts[k] > topCnt) {
            topCnt = counts[k];
            topId = k;
          }
        }
        candidateId = topId;
      }

      if (candidateId === 'unknown') {
        return {
          name: 'Person (Unknown)',
          isTeamMember: false,
          confidence: Math.max(0.4, Math.min(0.85, best.combined)),
          box,
          color: '#64748b'
        };
      }

      const member = TEAM_MEMBERS.find((m) => m.id === candidateId) || TEAM_MEMBERS[0];
      const conf = Math.min(0.99, Math.max(0.75, best.combined));
      return {
        name: member.name,
        isTeamMember: true,
        member,
        confidence: conf,
        box,
        color: member.color
      };
    });
  }

  public announcePerson(name: string, enabled: boolean = true) {
    if (!enabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    const now = Date.now();
    if (now - (this.lastSpokenAt[name] || 0) < 7500) return;

    this.lastSpokenAt[name] = now;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`${name} detected`);
      utter.rate = 1.02;
      utter.pitch = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech errors
    }
  }

  public resetVotes() {
    this.slotVotes = {};
    this.lastSpokenAt = {};
  }
}

export const faceIdentityMatcher = new FaceIdentityMatcher();
