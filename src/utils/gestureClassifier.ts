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
  category: 'Classic' | 'Fun & Slang' | 'Numbers' | 'Cultural' | 'Two-Hand & Motion';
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
    howToMake: 'Extend your index and middle fingers in a wide V-shape, curling others.',
    category: 'Classic'
  },
  {
    id: 'crossed_fingers',
    name: 'Crossed Fingers',
    emoji: '🤞',
    description: 'Good luck, wish, or hopeful promise.',
    howToMake: 'Extend index and middle fingers pressed or crossed together, curling others.',
    category: 'Fun & Slang'
  },
  {
    id: 'open_palm',
    name: 'Open Palm / Stop',
    emoji: '✋',
    description: 'Greeting, high-five, or halt/stop command.',
    howToMake: 'Extend all five fingers comfortably facing the camera and hold steady.',
    category: 'Classic'
  },
  {
    id: 'waving',
    name: 'Waving Hand',
    emoji: '👋',
    description: 'Friendly wave hello or goodbye with side-to-side motion.',
    howToMake: 'Open your palm with all five fingers up and wave left-and-right.',
    category: 'Two-Hand & Motion'
  },
  {
    id: 'vulcan_salute',
    name: 'Vulcan Salute',
    emoji: '🖖',
    description: 'Live Long and Prosper sci-fi split salute.',
    howToMake: 'Hold four fingers up together and open a wide V-gap between middle and ring fingers.',
    category: 'Fun & Slang'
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
    howToMake: 'Extend only your index finger straight up, keeping thumb & others curled.',
    category: 'Numbers'
  },
  {
    id: 'point_right',
    name: 'Point Right / Left',
    emoji: '👉',
    description: 'Directional pointer pointing horizontally left or right.',
    howToMake: 'Extend only your index finger sideways towards the left or right edge.',
    category: 'Classic'
  },
  {
    id: 'l_sign',
    name: 'L-Shape / Snap Beam',
    emoji: '👆',
    description: 'Sharp 90-degree thumb and index L gesture.',
    howToMake: 'Extend both thumb sideways and index finger straight up in a crisp L.',
    category: 'Fun & Slang'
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
    name: 'Middle Finger (Rude Sign)',
    emoji: '🖕',
    description: 'Universal gesture of defiance or frustration.',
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
    howToMake: 'Extend four fingers close together while keeping thumb folded over palm.',
    category: 'Numbers'
  },
  {
    id: 'namaste',
    name: 'Namaste',
    emoji: '🙏',
    description: 'Traditional Indian greeting of respect, reverence, and gratitude.',
    howToMake: 'Bring both hands upright together in front of your chest, palms touching.',
    category: 'Cultural'
  },
  {
    id: 'clapping',
    name: 'Clapping Hands',
    emoji: '👏',
    description: 'Applause, praise, or encore celebration.',
    howToMake: 'Bring two open palms together side-by-side at an angle like clapping.',
    category: 'Two-Hand & Motion'
  },
  {
    id: 'raising_hands',
    name: 'Raising Hands / Hooray',
    emoji: '🙌',
    description: 'Double hands up in celebration and joy.',
    howToMake: 'Raise both open palms high in the upper camera frame.',
    category: 'Two-Hand & Motion'
  },
  {
    id: 'open_hands',
    name: 'Open Hands',
    emoji: '👐',
    description: 'Welcoming gesture showing both open palms.',
    howToMake: 'Show both open hands separated side-by-side in front of you.',
    category: 'Two-Hand & Motion'
  },
  {
    id: 'palms_up',
    name: 'Palms Up Together',
    emoji: '🤲',
    description: 'Cupped open hands held together politely.',
    howToMake: 'Hold both open hands side-by-side with pinkies close together at the center.',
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
  private wristXHistory: Record<number, number[]> = {};

  private dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private countExtended(landmarks: any[]): number {
    const wrist = landmarks[0];
    let c = 0;
    if (this.dist(landmarks[4], landmarks[17]) > 1.1 * this.dist(landmarks[3], landmarks[17])) c++;
    if (this.dist(landmarks[8], wrist) > 1.1 * this.dist(landmarks[6], wrist)) c++;
    if (this.dist(landmarks[12], wrist) > 1.1 * this.dist(landmarks[10], wrist)) c++;
    if (this.dist(landmarks[16], wrist) > 1.1 * this.dist(landmarks[14], wrist)) c++;
    if (this.dist(landmarks[20], wrist) > 1.1 * this.dist(landmarks[18], wrist)) c++;
    return c;
  }

  private isWavingHand(handIndex: number, wristX: number): boolean {
    if (!this.wristXHistory[handIndex]) {
      this.wristXHistory[handIndex] = [];
    }
    const hist = this.wristXHistory[handIndex];
    hist.push(wristX);
    if (hist.length > 12) hist.shift();
    if (hist.length < 8) return false;

    const minX = Math.min(...hist);
    const maxX = Math.max(...hist);
    if (maxX - minX < 0.085) return false;

    let reversals = 0;
    let lastDir = 0;
    for (let i = 1; i < hist.length; i++) {
      const dx = hist[i] - hist[i - 1];
      if (Math.abs(dx) < 0.008) continue;
      const dir = dx > 0 ? 1 : -1;
      if (lastDir !== 0 && dir !== lastDir) {
        reversals++;
      }
      lastDir = dir;
    }
    return reversals >= 2;
  }

  // Smooth gesture over last 7 frames with hysteresis to avoid erratic duplicate switching
  private smoothGesture(handIndex: number, newGesture: string): string {
    if (!this.historyWindows[handIndex]) {
      this.historyWindows[handIndex] = [];
    }
    const window = this.historyWindows[handIndex];
    window.push(newGesture);
    if (window.length > 7) window.shift();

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

    const prev = this.currentSmoothed[handIndex];
    if (prev && bestGesture !== prev && maxCount < 4) {
      return prev;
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

    // Check two-hand gestures cleanly before single-hand rules
    if (allHandsLandmarks && allHandsLandmarks.length >= 2) {
      const h0 = allHandsLandmarks[0];
      const h1 = allHandsLandmarks[1];
      if (h0.length >= 21 && h1.length >= 21) {
        const wristDist = this.dist(h0[0], h1[0]);
        const tip8Dist = this.dist(h0[8], h1[8]);
        const tip12Dist = this.dist(h0[12], h1[12]);
        const thumbTipDist = this.dist(h0[4], h1[4]);
        const pinkyTipDist = this.dist(h0[20], h1[20]);
        const ext0 = this.countExtended(h0);
        const ext1 = this.countExtended(h1);

        const bothUpright = h0[12].y < h0[0].y - palm * 0.45 && h1[12].y < h1[0].y - palm * 0.45;

        // 1. Namaste (🙏): upright vertical hands, wrists & fingertips pressed close
        if (bothUpright && wristDist < 0.72 * palm && (tip8Dist < 0.75 * palm || tip12Dist < 0.75 * palm)) {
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

        // 2. Two-hand heart (🫶): thumbs meet below, fingertips curve together above
        if (thumbTipDist < 0.92 * palm && Math.min(tip8Dist, tip12Dist) < 1.02 * palm && wristDist > 0.30 * palm && !bothUpright) {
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

        // 3. Clapping (👏): two open palms angled & meeting side-by-side
        if (ext0 >= 4 && ext1 >= 4 && Math.min(tip8Dist, tip12Dist) < 0.9 * palm && wristDist < 1.2 * palm && Math.abs(h0[0].y - h1[0].y) < 0.85 * palm) {
          const k = this.smoothGesture(handIndex, 'clapping');
          if (k === 'clapping') {
            return {
              gesture: 'Clapping Hands',
              emoji: '👏',
              rawLabel: 'clapping',
              isRude: false,
              confidence: 0.93,
              extendedCount: ext0 + ext1,
              handIndex
            };
          }
        }

        // 4. Palms Up Together (🤲): pinkies near center, thumbs outward
        if (ext0 >= 4 && ext1 >= 4 && pinkyTipDist < 0.68 * palm && thumbTipDist > 1.25 * palm && wristDist < 1.15 * palm) {
          const k = this.smoothGesture(handIndex, 'palms_up');
          if (k === 'palms_up') {
            return {
              gesture: 'Palms Up Together',
              emoji: '🤲',
              rawLabel: 'palms_up',
              isRude: false,
              confidence: 0.93,
              extendedCount: ext0 + ext1,
              handIndex
            };
          }
        }

        // 5. Raising Hands (🙌) vs Open Hands (👐)
        if (ext0 >= 4 && ext1 >= 4 && wristDist >= 1.2 * palm) {
          const bothHigh = h0[12].y < 0.45 && h1[12].y < 0.45;
          const k = this.smoothGesture(handIndex, bothHigh ? 'raising_hands' : 'open_hands');
          if (k === 'raising_hands' || k === 'open_hands') {
            return {
              gesture: k === 'raising_hands' ? 'Raising Hands' : 'Open Hands',
              emoji: k === 'raising_hands' ? '🙌' : '👐',
              rawLabel: k,
              isRude: false,
              confidence: 0.93,
              extendedCount: ext0 + ext1,
              handIndex
            };
          }
        }
      }
    }

    // Extended finger tests
    const isIndexExtended = this.dist(landmarks[8], wrist) > 1.1 * this.dist(landmarks[6], wrist);
    const isMiddleExtended = this.dist(landmarks[12], wrist) > 1.1 * this.dist(landmarks[10], wrist);
    const isRingExtended = this.dist(landmarks[16], wrist) > 1.1 * this.dist(landmarks[14], wrist);
    const isPinkyExtended = this.dist(landmarks[20], wrist) > 1.1 * this.dist(landmarks[18], wrist);
    const isThumbExtended = this.dist(landmarks[4], landmarks[17]) > 1.1 * this.dist(landmarks[3], landmarks[17]);
    const isPinch = this.dist(landmarks[4], landmarks[8]) / palm < 0.25;

    let extendedCount = 0;
    if (isThumbExtended) extendedCount++;
    if (isIndexExtended) extendedCount++;
    if (isMiddleExtended) extendedCount++;
    if (isRingExtended) extendedCount++;
    if (isPinkyExtended) extendedCount++;

    let detectedKey = 'unknown';

    // 1. Middle finger: ONLY middle extended
    if (isMiddleExtended && !isIndexExtended && !isRingExtended && !isPinkyExtended) {
      detectedKey = 'middle_finger';
    }
    // 2. OK Sign: pinch while other 3 fingers extended
    else if (isPinch && isMiddleExtended && isRingExtended && isPinkyExtended) {
      detectedKey = 'ok_sign';
    }
    // 3. Pinch: pinch while others curled
    else if (isPinch && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      detectedKey = 'pinch';
    }
    // 4. I Love You (🤟): thumb, index, pinky extended
    else if (isThumbExtended && isIndexExtended && isPinkyExtended && !isMiddleExtended && !isRingExtended) {
      detectedKey = 'i_love_you';
    }
    // 5. Rock On (🤘): index + pinky extended, thumb tucked
    else if (isIndexExtended && isPinkyExtended && !isMiddleExtended && !isRingExtended && !isThumbExtended) {
      detectedKey = 'rock_on';
    }
    // 6. Call Me (🤙): thumb + pinky extended
    else if (isThumbExtended && isPinkyExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended) {
      detectedKey = 'call_me';
    }
    // 7. Crossed Fingers (🤞) vs Peace / Victory (✌️)
    else if (isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended && !isThumbExtended) {
      const tipGap = this.dist(landmarks[8], landmarks[12]);
      detectedKey = tipGap < 0.28 * palm ? 'crossed_fingers' : 'peace';
    }
    // 8. Vulcan Salute (🖖): wide gap between middle & ring vs adjacent fingers
    else if (
      isIndexExtended &&
      isMiddleExtended &&
      isRingExtended &&
      isPinkyExtended &&
      this.dist(landmarks[12], landmarks[16]) > 0.68 * palm &&
      this.dist(landmarks[8], landmarks[12]) < 0.56 * palm
    ) {
      detectedKey = 'vulcan_salute';
    }
    // 9. Three (3️⃣)
    else if (isIndexExtended && isMiddleExtended && isRingExtended && !isPinkyExtended && !isThumbExtended) {
      detectedKey = 'three';
    }
    // 10. Four (4️⃣)
    else if (isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended && !isThumbExtended) {
      detectedKey = 'four';
    }
    // 11. Single Index Finger: Point Sideways (👉/👈), L-Sign (👆), or Pointing Up (☝️)
    else if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      const dx = landmarks[8].x - landmarks[5].x;
      const dy = landmarks[8].y - landmarks[5].y;
      if (Math.abs(dx) > Math.abs(dy) * 1.18) {
        // Mirrored canvas flips raw X visually: dx < 0 points to user's visual right
        detectedKey = dx < 0 ? 'point_right' : 'point_left';
      } else if (isThumbExtended && this.dist(landmarks[4], landmarks[8]) > 0.72 * palm) {
        detectedKey = 'l_sign';
      } else if (landmarks[8].y < landmarks[5].y) {
        detectedKey = 'pointing_up';
      } else {
        detectedKey = 'pointing_up';
      }
    }
    // 12. Thumbs Up / Down
    else if (!isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && isThumbExtended) {
      detectedKey = landmarks[4].y < wrist.y ? 'thumbs_up' : 'thumbs_down';
    }
    // 13. Open Palm (✋) or Waving Hand (👋)
    else if (extendedCount === 5) {
      detectedKey = this.isWavingHand(handIndex, wrist.x) ? 'waving' : 'open_palm';
    }
    // 14. Closed Fist (✊)
    else if (extendedCount === 0) {
      detectedKey = 'closed_fist';
    } else {
      detectedKey = `${extendedCount}_fingers`;
    }

    const smoothedKey = this.smoothGesture(handIndex, detectedKey);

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
      case 'crossed_fingers':
        gesture = 'Crossed Fingers';
        emoji = '🤞';
        break;
      case 'vulcan_salute':
        gesture = 'Vulcan Salute';
        emoji = '🖖';
        break;
      case 'waving':
        gesture = 'Waving Hand';
        emoji = '👋';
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
      case 'point_right':
        gesture = 'Point Right';
        emoji = '👉';
        break;
      case 'point_left':
        gesture = 'Point Left';
        emoji = '👈';
        break;
      case 'l_sign':
        gesture = 'L-Sign / Beam';
        emoji = '👆';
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
      case 'clapping':
        gesture = 'Clapping Hands';
        emoji = '👏';
        break;
      case 'raising_hands':
        gesture = 'Raising Hands';
        emoji = '🙌';
        break;
      case 'open_hands':
        gesture = 'Open Hands';
        emoji = '👐';
        break;
      case 'palms_up':
        gesture = 'Palms Up Together';
        emoji = '🤲';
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
