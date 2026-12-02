import { MoodType, MoodEstimate } from '../types/vision';

export class MoodDetector {
  private baseline: Record<string, number> = {};
  private isCalibrating: boolean = false;
  private calibrationSamples: Record<string, number[]> = {};
  private calibrationStartTime: number = 0;

  // Smoothing states per face index
  private smoothedScores: Record<number, Record<MoodType, number>> = {};
  private sadDurationTracker: Record<number, number> = {}; // timestamp when sad exceeded 0.6

  // Sensitivity slider modifier: scales the neutral threshold between 0.20 and 0.55
  public sensitivityThreshold: number = 0.35;

  public startCalibration() {
    this.isCalibrating = true;
    this.calibrationSamples = {};
    this.calibrationStartTime = Date.now();
  }

  public getCalibrationProgress(): number {
    if (!this.isCalibrating) return 100;
    const elapsed = Date.now() - this.calibrationStartTime;
    return Math.min(100, Math.round((elapsed / 2000) * 100));
  }

  public finishCalibration() {
    this.isCalibrating = false;
    this.baseline = {};
    for (const key in this.calibrationSamples) {
      const arr = this.calibrationSamples[key];
      if (arr.length > 0) {
        this.baseline[key] = arr.reduce((a, b) => a + b, 0) / arr.length;
      }
    }
  }

  public resetCalibration() {
    this.baseline = {};
    this.isCalibrating = false;
    this.calibrationSamples = {};
  }

  public analyzeFaceBlendshapes(faceBlendshapes: any[], faceIndex: number = 0): MoodEstimate {
    if (!faceBlendshapes || faceBlendshapes.length === 0) {
      return {
        mood: 'Neutral',
        emoji: '😐',
        confidence: 0.9,
        scores: { Happy: 0, Angry: 0, Sad: 0, Crying: 0, Surprised: 0, Neutral: 0.9 },
        suggestion: 'Face camera clearly'
      };
    }

    const categories = faceBlendshapes[faceIndex]?.categories || faceBlendshapes[0]?.categories || [];
    const rawMap: Record<string, number> = {};
    categories.forEach((cat: any) => {
      rawMap[cat.categoryName] = cat.score || 0;
    });

    // If currently calibrating, accumulate samples
    if (this.isCalibrating) {
      for (const k in rawMap) {
        if (!this.calibrationSamples[k]) this.calibrationSamples[k] = [];
        this.calibrationSamples[k].push(rawMap[k]);
      }
      if (Date.now() - this.calibrationStartTime >= 2000) {
        this.finishCalibration();
      }
    }

    // Helper to get baseline-subtracted value clamped to 0..1
    const getVal = (name: string): number => {
      const raw = rawMap[name] || 0;
      const base = this.baseline[name] || 0;
      return Math.min(1, Math.max(0, raw - base * 0.8));
    };

    // Paired averages
    const smile = (getVal('mouthSmileLeft') + getVal('mouthSmileRight')) / 2;
    const browDown = (getVal('browDownLeft') + getVal('browDownRight')) / 2;
    const frown = (getVal('mouthFrownLeft') + getVal('mouthFrownRight')) / 2;
    const squint = (getVal('eyeSquintLeft') + getVal('eyeSquintRight')) / 2;
    const sneer = (getVal('noseSneerLeft') + getVal('noseSneerRight')) / 2;
    const press = (getVal('mouthPressLeft') + getVal('mouthPressRight')) / 2;
    const wide = (getVal('eyeWideLeft') + getVal('eyeWideRight')) / 2;
    const cheek = (getVal('cheekSquintLeft') + getVal('cheekSquintRight')) / 2;
    const browInnerUp = getVal('browInnerUp');
    const jawOpen = getVal('jawOpen');

    // Appendix D Formulas
    let happyRaw = smile * 0.7 + cheek * 0.3;
    let angryRaw = smile < 0.2 ? browDown * 0.5 + sneer * 0.2 + press * 0.15 + squint * 0.15 : 0;
    let sadRaw = smile < 0.2 ? browInnerUp * 0.4 + frown * 0.4 + squint * 0.2 : 0;
    let surprisedRaw = jawOpen * 0.4 + wide * 0.3 + browInnerUp * 0.3;

    // Exponential moving average smoothing (alpha = 0.3)
    if (!this.smoothedScores[faceIndex]) {
      this.smoothedScores[faceIndex] = {
        Happy: happyRaw,
        Angry: angryRaw,
        Sad: sadRaw,
        Crying: 0,
        Surprised: surprisedRaw,
        Neutral: 0.5
      };
    }

    const prev = this.smoothedScores[faceIndex];
    const alpha = 0.3;

    const happy = prev.Happy * (1 - alpha) + happyRaw * alpha;
    const angry = prev.Angry * (1 - alpha) + angryRaw * alpha;
    const sad = prev.Sad * (1 - alpha) + sadRaw * alpha;
    const surprised = prev.Surprised * (1 - alpha) + surprisedRaw * alpha;

    // Check for Crying (Sad score > 0.6 sustained for 1.5 seconds)
    const now = Date.now();
    let isCrying = false;
    if (sad > 0.6) {
      if (!this.sadDurationTracker[faceIndex]) {
        this.sadDurationTracker[faceIndex] = now;
      } else if (now - this.sadDurationTracker[faceIndex] >= 1500) {
        isCrying = true;
      }
    } else {
      delete this.sadDurationTracker[faceIndex];
    }

    // Determine highest scoring mood
    const threshold = this.sensitivityThreshold;
    let dominantMood: MoodType = 'Neutral';
    let maxScore = threshold;

    if (happy > maxScore) {
      dominantMood = 'Happy';
      maxScore = happy;
    }
    if (surprised > maxScore) {
      dominantMood = 'Surprised';
      maxScore = surprised;
    }
    if (angry > maxScore) {
      dominantMood = 'Angry';
      maxScore = angry;
    }
    if (sad > maxScore) {
      dominantMood = isCrying ? 'Crying' : 'Sad';
      maxScore = sad;
    }

    const neutralScore = Math.max(0, 1 - (happy + angry + sad + surprised) * 0.8);

    const scores: Record<MoodType, number> = {
      Happy: Math.min(1, Math.max(0, happy)),
      Angry: Math.min(1, Math.max(0, angry)),
      Sad: Math.min(1, Math.max(0, sad)),
      Crying: isCrying ? sad : 0,
      Surprised: Math.min(1, Math.max(0, surprised)),
      Neutral: Math.min(1, Math.max(0, neutralScore))
    };

    this.smoothedScores[faceIndex] = scores;

    // Mood Emoji & Hinglish Action Suggestions (per Appendix D)
    let emoji = '😐';
    let suggestion = 'Sab santulit hai! Apne din ka anand lein.';
    let suggestionActionTab: 'pranayama' | 'dance' | 'yoga' | 'routine' | undefined;

    switch (dominantMood) {
      case 'Happy':
        emoji = '😄';
        suggestion = 'Mast! Chalo Dance Fun mein naachte hain!';
        suggestionActionTab = 'dance';
        break;
      case 'Angry':
        emoji = '😠';
        suggestion = 'Gussa aa raha hai? Anulom Vilom try karo.';
        suggestionActionTab = 'pranayama';
        break;
      case 'Sad':
        emoji = '😢';
        suggestion = 'Sab theek ho jayega. Bhramari Pranayama karo ya thoda dance karke mood badlo.';
        suggestionActionTab = 'pranayama';
        break;
      case 'Crying':
        emoji = '😭';
        suggestion = 'Mann shant karein. Deep Breathing aur Bhramari se sukoon milega.';
        suggestionActionTab = 'pranayama';
        break;
      case 'Surprised':
        emoji = '😲';
        suggestion = 'Hairan? 15-Minute Yoga se mind ko focus karein!';
        suggestionActionTab = 'routine';
        break;
      case 'Neutral':
        emoji = '😐';
        suggestion = 'Mind calm hai. Chalo thoda Yoga ya Fitness start karein!';
        suggestionActionTab = 'yoga';
        break;
    }

    return {
      mood: dominantMood,
      emoji,
      confidence: Math.round(maxScore * 100) / 100,
      scores,
      suggestion,
      suggestionActionTab
    };
  }
}

export const moodDetector = new MoodDetector();
