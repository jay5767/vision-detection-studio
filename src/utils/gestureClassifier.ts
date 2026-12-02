export interface CustomGestureResult {
  gesture: string;
  emoji: string;
  rawLabel: string;
  isRude: boolean;
  confidence: number;
  extendedCount: number;
  handIndex: number;
}

export interface GestureDictionaryItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  howToMake: string;
  category: 'Classic' | 'Fun & Slang' | 'Numbers' | 'Cultural';
}

export const GESTURE_DICTIONARY: GestureDictionaryItem[] = [
  {
    id: 'thumbs_up',
    name: 'Thumbs Up',
    emoji: '👍',
    description: 'Approval, agreement, or job well done.',
    howToMake: 'Make a fist and point your thumb straight up towards the ceiling.',
    category: 'Classic'
  },
  {
    id: 'thumbs_down',
    name: 'Thumbs Down',
    emoji: '👎',
    description: 'Disapproval, disagreement, or rejection.',
    howToMake: 'Make a fist and point your thumb downward towards the floor.',
    category: 'Classic'
  },
  {
    id: 'peace',
    name: 'Peace / Victory',
    emoji: '✌️',
    description: 'Peace sign, victory, or number two.',
    howToMake: 'Extend your index and middle fingers in a V-shape, curling all other fingers.',
    category: 'Classic'
  },
  {
    id: 'open_palm',
    name: 'Open Palm / Stop',
    emoji: '✋',
    description: 'Greeting, high-five, or halt/stop command.',
    howToMake: 'Extend all five fingers comfortably facing the camera.',
    category: 'Classic'
  },
  {
    id: 'closed_fist',
    name: 'Closed Fist',
    emoji: '✊',
    description: 'Solidarity, power, or ready state.',
    howToMake: 'Curl all fingers tightly against the palm.',
    category: 'Classic'
  },
  {
    id: 'pointing_up',
    name: 'Pointing Up (One)',
    emoji: '☝️',
    description: 'Number one, attention, or index indicator.',
    howToMake: 'Extend only your index finger straight up, keeping others curled.',
    category: 'Numbers'
  },
  {
    id: 'ok_sign',
    name: 'OK Sign',
    emoji: '👌',
    description: 'Agreement, perfection, or all is good.',
    howToMake: 'Touch the tips of your thumb and index finger together, keeping middle, ring, and pinky extended.',
    category: 'Classic'
  },
  {
    id: 'pinch',
    name: 'Pinch (A Little)',
    emoji: '🤏',
    description: 'Small amount, little bit, or precise adjustment.',
    howToMake: 'Pinch index and thumb close together while curling middle, ring, and pinky fingers.',
    category: 'Fun & Slang'
  },
  {
    id: 'i_love_you',
    name: 'I Love You',
    emoji: '🤟',
    description: 'American Sign Language (ASL) sign for "I Love You".',
    howToMake: 'Extend thumb, index, and pinky fingers while keeping middle and ring fingers curled.',
    category: 'Fun & Slang'
  },
  {
    id: 'call_me',
    name: 'Call Me',
    emoji: '🤙',
    description: 'Shaka, hang loose, or call me phone gesture.',
    howToMake: 'Extend only your thumb and pinky, holding middle three fingers against the palm.',
    category: 'Fun & Slang'
  },
  {
    id: 'rock_on',
    name: 'Rock On / Horns',
    emoji: '🤘',
    description: 'Rock and roll, metal concerts, or celebration.',
    howToMake: 'Extend index and pinky fingers, curling middle, ring, and tucking the thumb.',
    category: 'Fun & Slang'
  },
  {
    id: 'middle_finger',
    name: 'Middle Finger (Fu#k You / Rude Sign)',
    emoji: '🖕',
    description: 'Universal gesture of extreme defiance or frustration.',
    howToMake: 'Extend only your middle finger while curling index, ring, pinky, and thumb.',
    category: 'Fun & Slang'
  },
  {
    id: 'three',
    name: 'Three',
    emoji: '3️⃣',
    description: 'Number three counting gesture.',
    howToMake: 'Extend index, middle, and ring fingers, keeping thumb and pinky curled.',
    category: 'Numbers'
  },
  {
    id: 'four',
    name: 'Four',
    emoji: '4️⃣',
    description: 'Number four counting gesture.',
    howToMake: 'Extend four fingers while keeping thumb folded over palm.',
    category: 'Numbers'
  },
  {
    id: 'namaste',
    name: 'Namaste',
    emoji: '🙏',
    description: 'Traditional Indian greeting of respect, reverence, and gratitude.',
    howToMake: 'Bring both hands together in front of the chest, palms touching and fingers pointing upward.',
    category: 'Cultural'
  },
  {
    id: 'heart',
    name: 'Heart (Love You)',
    emoji: '🫶',
    description: 'Two-hand heart expressing love and affection.',
    howToMake: 'Bring both hands together curving fingers downward and thumbs meeting to form a heart.',
    category: 'Fun & Slang'
  }
];

export class GestureClassifier {
  public familyFriendlyMode: boolean = false;
  private historyWindows: Record<number, string[]> = {};
  private currentSmoothed: Record<number, string> = {};

  // Distance helper
  private dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // Smooth gesture over last 7 frames using majority vote
  private smoothGesture(handIndex: number, newGesture: string): string {
    if (!this.historyWindows[handIndex]) {
      this.historyWindows[handIndex] = [];
    }
    const window = this.historyWindows[handIndex];
    window.push(newGesture);
    if (window.length > 7) window.shift();

    // Majority vote
    const counts: Record<string, number> = {};
    window.forEach((g) => {
      counts[g] = (counts[g] || 0) + 1;
    });

    let bestGesture = newGesture;
    let maxCount = 0;
    for (const g in counts) {
      if (counts[g] > maxCount) {
        maxCount = counts[g];
        bestGesture = g;
      }
    }

    this.currentSmoothed[handIndex] = bestGesture;
    return bestGesture;
  }

  public classifyHandLandmarks(
    landmarks: any[],
    handIndex: number = 0,
    allHandsLandmarks?: any[][]
  ): CustomGestureResult {
    return this.classifyHand(landmarks, allHandsLandmarks, handIndex);
  }

  public classifyHand(
    landmarks: any[],
    allHandsLandmarks?: any[][],
    handIndex: number = 0
  ): CustomGestureResult {
    if (!landmarks || landmarks.length < 21) {
      return {
        gesture: 'Scanning...',
        emoji: '✋',
        rawLabel: 'Scanning',
        isRude: false,
        confidence: 0,
        extendedCount: 0,
        handIndex
      };
    }

    const wrist = landmarks[0];
    const mcp9 = landmarks[9];
    const palm = Math.max(0.01, this.dist(wrist, mcp9));

    // Check two-hand gestures first if multiple hands present
    if (allHandsLandmarks && allHandsLandmarks.length >= 2) {
      const h0 = allHandsLandmarks[0];
      const h1 = allHandsLandmarks[1];
      if (h0.length >= 21 && h1.length >= 21) {
        const wristDist = this.dist(h0[0], h1[0]);
        const tip8Dist = this.dist(h0[8], h1[8]);
        const tip12Dist = this.dist(h0[12], h1[12]);
        const thumbTipDist = this.dist(h0[4], h1[4]);

        // Namaste: wrists & index/middle tips close together
        if (wristDist < 0.72 * palm && (tip8Dist < 0.75 * palm || tip12Dist < 0.75 * palm)) {
          this.smoothGesture(handIndex, 'namaste');
          return {
            gesture: 'Namaste',
            emoji: '🙏',
            rawLabel: 'namaste',
            isRude: false,
            confidence: 0.96,
            extendedCount: 10,
            handIndex
          };
        }

        // Two-hand heart: thumbs close at bottom, curved index/middle fingertips close at top
        if (thumbTipDist < 0.92 * palm && Math.min(tip8Dist, tip12Dist) < 1.02 * palm && wristDist > 0.30 * palm) {
          this.smoothGesture(handIndex, 'heart');
          return {
            gesture: 'Heart (Love You)',
            emoji: '🫶',
            rawLabel: 'heart',
            isRude: false,
            confidence: 0.95,
            extendedCount: 10,
            handIndex
          };
        }
      }
    }

    // Extended finger tests (Appendix C)
    const isIndexExtended = this.dist(landmarks[8], wrist) > 1.1 * this.dist(landmarks[6], wrist);
    const isMiddleExtended = this.dist(landmarks[12], wrist) > 1.1 * this.dist(landmarks[10], wrist);
    const isRingExtended = this.dist(landmarks[16], wrist) > 1.1 * this.dist(landmarks[14], wrist);
    const isPinkyExtended = this.dist(landmarks[20], wrist) > 1.1 * this.dist(landmarks[18], wrist);

    // Thumb extension relative to pinky MCP (17) vs IP (3)
    const isThumbExtended = this.dist(landmarks[4], landmarks[17]) > 1.1 * this.dist(landmarks[3], landmarks[17]);

    // Pinch test (Thumb tip 4 to Index tip 8)
    const isPinch = this.dist(landmarks[4], landmarks[8]) / palm < 0.25;

    // Count extended fingers
    let extendedCount = 0;
    if (isThumbExtended) extendedCount++;
    if (isIndexExtended) extendedCount++;
    if (isMiddleExtended) extendedCount++;
    if (isRingExtended) extendedCount++;
    if (isPinkyExtended) extendedCount++;

    let detectedKey = 'unknown';

    // 1. Middle finger: ONLY middle extended (index, ring, pinky curled)
    if (isMiddleExtended && !isIndexExtended && !isRingExtended && !isPinkyExtended) {
      detectedKey = 'middle_finger';
    }
    // 2. OK Sign: pinch between thumb and index while other 3 fingers extended
    else if (isPinch && isMiddleExtended && isRingExtended && isPinkyExtended) {
      detectedKey = 'ok_sign';
    }
    // 3. Pinch: pinch while others curled
    else if (isPinch && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      detectedKey = 'pinch';
    }
    // 4. I Love You (🤟): thumb, index, pinky extended; middle, ring curled
    else if (isThumbExtended && isIndexExtended && isPinkyExtended && !isMiddleExtended && !isRingExtended) {
      detectedKey = 'i_love_you';
    }
    // 5. Rock On (🤘): index and pinky extended, middle and ring curled, thumb curled
    else if (isIndexExtended && isPinkyExtended && !isMiddleExtended && !isRingExtended && !isThumbExtended) {
      detectedKey = 'rock_on';
    }
    // 6. Call Me (🤙): thumb and pinky extended, middle 3 curled
    else if (isThumbExtended && isPinkyExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended) {
      detectedKey = 'call_me';
    }
    // 7. Peace / Victory (✌️): index and middle extended, others curled
    else if (isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended && !isThumbExtended) {
      detectedKey = 'peace';
    }
    // 8. Three (3️⃣): index, middle, ring extended; thumb & pinky curled
    else if (isIndexExtended && isMiddleExtended && isRingExtended && !isPinkyExtended && !isThumbExtended) {
      detectedKey = 'three';
    }
    // 9. Four (4️⃣): four fingers extended, thumb curled
    else if (isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended && !isThumbExtended) {
      detectedKey = 'four';
    }
    // 10. Pointing Up (☝️): only index extended, pointing up (tip y < mcp y)
    else if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && landmarks[8].y < landmarks[5].y) {
      detectedKey = 'pointing_up';
    }
    // 11. Thumbs Up / Down: all 4 fingers curled, thumb extended
    else if (!isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && isThumbExtended) {
      if (landmarks[4].y < wrist.y) {
        detectedKey = 'thumbs_up';
      } else {
        detectedKey = 'thumbs_down';
      }
    }
    // 12. Open Palm / Five: all 5 extended
    else if (extendedCount === 5) {
      detectedKey = 'open_palm';
    }
    // 13. Closed Fist: all curled
    else if (extendedCount === 0) {
      detectedKey = 'closed_fist';
    } else {
      detectedKey = `${extendedCount}_fingers`;
    }

    const smoothedKey = this.smoothGesture(handIndex, detectedKey);

    // Map key to display
    let gesture = 'Unknown';
    let emoji = '✋';
    let isRude = false;

    switch (smoothedKey) {
      case 'middle_finger':
        isRude = true;
        gesture = this.familyFriendlyMode ? 'Rude Sign (#@!$%)' : 'Fu#k You 🤬 #@!$%';
        emoji = '🖕';
        break;
      case 'thumbs_up':
        gesture = 'Thumbs Up';
        emoji = '👍';
        break;
      case 'thumbs_down':
        gesture = 'Thumbs Down';
        emoji = '👎';
        break;
      case 'peace':
        gesture = 'Peace / Victory';
        emoji = '✌️';
        break;
      case 'open_palm':
        gesture = 'Open Palm (Five)';
        emoji = '✋';
        break;
      case 'closed_fist':
        gesture = 'Closed Fist';
        emoji = '✊';
        break;
      case 'pointing_up':
        gesture = 'Pointing Up (One)';
        emoji = '☝️';
        break;
      case 'ok_sign':
        gesture = 'OK Sign';
        emoji = '👌';
        break;
      case 'pinch':
        gesture = 'Pinch';
        emoji = '🤏';
        break;
      case 'i_love_you':
        gesture = 'I Love You';
        emoji = '🤟';
        break;
      case 'call_me':
        gesture = 'Call Me';
        emoji = '🤙';
        break;
      case 'rock_on':
        gesture = 'Rock On';
        emoji = '🤘';
        break;
      case 'three':
        gesture = 'Three (3)';
        emoji = '3️⃣';
        break;
      case 'four':
        gesture = 'Four (4)';
        emoji = '4️⃣';
        break;
      default:
        gesture = `${extendedCount} Fingers`;
        emoji = extendedCount > 0 ? `${extendedCount}️⃣` : '✊';
        break;
    }

    return {
      gesture,
      emoji,
      rawLabel: smoothedKey,
      isRude,
      confidence: 0.95,
      extendedCount,
      handIndex
    };
  }
}

export const gestureClassifier = new GestureClassifier();
