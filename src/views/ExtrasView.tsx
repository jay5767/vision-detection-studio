import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Heart,
  Music,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  ShieldAlert,
  Wind,
  CheckCircle2,
  Flame,
  Award,
  BookOpen,
  Mic,
  Smile,
  Globe,
  Radio,
  Sliders,
  X,
  Camera,
  CameraOff,
  Video,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppViewId } from '../components/layout/Sidebar';
import { YogaAsana, PranayamaPractice, DanceStepItem } from '../types/extras';
import {
  airMusicEngine,
  SCALES,
  ScaleType,
  InstrumentType,
  SONG_LIBRARY,
  AIR_CHORDS,
  ChordDefinition,
  AirMusicEngine
} from '../utils/airMusicEngine';
import { dholBeatEngine, DHOL_PATTERNS, DholPatternType } from '../utils/dholBeatEngine';
import { yogaDetector, AsanaEvaluationResult } from '../utils/yogaDetector';
import { mediapipeService } from '../services/mediapipeService';
import { drawYogaPoseResults, drawHandResults, drawReadableBadge } from '../utils/drawingUtils';
import { PrivacyBadge } from '../components/common/PrivacyBadge';
import { StopControlBar } from '../components/common/StopControlBar';
import { CameraSelector } from '../components/common/CameraSelector';
import { openPreferredCameraStream } from '../utils/cameraDevices';

interface ExtrasViewProps {
  onNavigate: (view: AppViewId) => void;
  initialSubTab?: string;
}

// 12 Authentic Yoga Asanas (Appendix A)
const YOGA_ASANAS: YogaAsana[] = [
  {
    id: 1,
    name: 'Palm Tree Pose',
    sanskritName: 'Tadasana (ताड़ासन)',
    meaning: 'Tada = Palm Tree / Mountain',
    durationMinutes: 1,
    category: 'Standing',
    description: 'Foundation standing posture cultivating grounded balance, spinal elongation, and postural alignment.',
    breathingRule: 'Saans andar khinchte hue haath upar uthayein aur panjo ke bal khade ho jayein. Normal saans chalne dein.',
    benefits: ['Improves posture and spinal alignment', 'Strengthens ankles, calves, and thighs', 'Enhances mental focus and balance'],
    precautions: ['Avoid during low blood pressure or severe headache.'],
    videoQuery: 'tadasana yoga posture tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/2HTcskfEQ0g',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=tadasana+yoga+posture'
  },
  {
    id: 2,
    name: 'Tree Pose',
    sanskritName: 'Vrikshasana (वृक्षासन)',
    meaning: 'Vriksha = Tree',
    durationMinutes: 1,
    category: 'Standing',
    description: 'Graceful single-leg balance pose strengthening leg stabilizers and calming the nervous system.',
    breathingRule: 'Ek pair uthate waqt saans andar lein, Anjali Mudra (namaste) banayein aur shaanti se saans lein.',
    benefits: ['Improves neuro-muscular coordination', 'Opens hips and groins', 'Strengthens tendon stability in ankles'],
    precautions: ['Do not place foot directly on knee joint; rest on inner thigh or calf.'],
    videoQuery: 'vrikshasana tree pose tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/y3k_j6d4q8c',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=vrikshasana+tree+pose'
  },
  {
    id: 3,
    name: 'Chair Pose',
    sanskritName: 'Utkatasana (उत्कटासन)',
    meaning: 'Utkata = Fierce / Intense',
    durationMinutes: 1,
    category: 'Standing',
    description: 'Fierce isometric hold firing up quadriceps, glutes, core, and cardiovascular endurance.',
    breathingRule: 'Saans chhodte hue ghutne modein jaise kursi par baith rahe hon. Chest khuli rakhein.',
    benefits: ['Fires quads and glutes', 'Stimulates abdominal organs and diaphragm', 'Strengthens arch of feet'],
    precautions: ['Avoid if you have acute knee pain or chronic ankle injury.'],
    videoQuery: 'utkatasana chair pose tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/rV1H_j-6mHQ',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=utkatasana+chair+pose'
  },
  {
    id: 4,
    name: 'Triangle Pose',
    sanskritName: 'Trikonasana (त्रिकोणासन)',
    meaning: 'Trikona = Three corners / Triangle',
    durationMinutes: 1,
    category: 'Standing',
    description: 'Expansive lateral stretch opening chest, ribcage, hamstrings, and thoracic spine.',
    breathingRule: 'Saans chhodte hue kamar se side me jhukein, haath pair par rakhein aur upar dekhein.',
    benefits: ['Stretches hamstrings and spine', 'Relieves back pain and stiffness', 'Improves digestion'],
    precautions: ['Keep neck neutral if cervical spondylosis is present.'],
    videoQuery: 'trikonasana triangle pose tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/up-m6xHqY64',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=trikonasana+triangle+pose'
  },
  {
    id: 5,
    name: 'Warrior I',
    sanskritName: 'Virabhadrasana I (वीरभद्रासन १)',
    meaning: 'Virabhadra = Fierce Warrior',
    durationMinutes: 1,
    category: 'Standing',
    description: 'Empowering lunge with arms overhead cultivating courage, focus, and hip flexor mobility.',
    breathingRule: 'Deep inhale lein aur dono haath aakash ki taraf uthakar aage ke ghutne ko 90 degree modein.',
    benefits: ['Strengthens shoulders, arms, and back', 'Opens chest and lungs', 'Builds mental resilience'],
    precautions: ['Keep back heel firmly planted or use a folded blanket under heel.'],
    videoQuery: 'virabhadrasana 1 warrior pose tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/k4qaVoA63Gc',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=virabhadrasana+1'
  },
  {
    id: 6,
    name: 'Warrior II',
    sanskritName: 'Virabhadrasana II (वीरभद्रासन २)',
    meaning: 'Virabhadra = Fierce Warrior (Variant 2)',
    durationMinutes: 1,
    category: 'Standing',
    description: 'Side-facing power stance stabilizing hips and focusing gaze over middle finger.',
    breathingRule: 'Saans bahar chhodte hue ghutna jhukayein aur dono haath kandho ki unchai par failayein.',
    benefits: ['Deep hip opener', 'Enhances stamina and endurance', 'Tones abdominal organs'],
    precautions: ['Do not let the bent front knee collapse inward.'],
    videoQuery: 'virabhadrasana 2 warrior 2 tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/4Pkz8ok2b-M',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=virabhadrasana+2'
  },
  {
    id: 7,
    name: 'Downward-Facing Dog',
    sanskritName: 'Adho Mukha Svanasana (अधोमुख श्वानासन)',
    meaning: 'Adho = Downward, Mukha = Face, Svana = Dog',
    durationMinutes: 2,
    category: 'Standing',
    description: 'Iconic inversion energizing the brain, decompressing spine, and stretching posterior chain.',
    breathingRule: 'Hips ko chhat ki taraf uthate waqt dheere-dheere lambi saans chhodte jayein.',
    benefits: ['Calms the brain and relieves mild stress', 'Lengthens spine and hamstrings', 'Strengthens wrists and shoulders'],
    precautions: ['Avoid in late-term pregnancy or high blood pressure without support.'],
    videoQuery: 'downward facing dog adho mukha svanasana tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/EC7RGJ9S5CE',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=downward+facing+dog'
  },
  {
    id: 8,
    name: 'Cobra Pose',
    sanskritName: 'Bhujangasana (भुजंगासन)',
    meaning: 'Bhujanga = Serpent / Cobra',
    durationMinutes: 1,
    category: 'Prone',
    description: 'Gentle heart-opening backbend strengthening the spine and toning reproductive organs.',
    breathingRule: 'Saans andar bharte hue chhati aur gardan ko aage-upar uthayein. Kamar par zor na dalein.',
    benefits: ['Strengthens entire spine', 'Expands chest and lung capacity', 'Stimulates digestive fire (Jatharagni)'],
    precautions: ['Avoid during pregnancy, hernia, or recent abdominal surgery.'],
    videoQuery: 'bhujangasana cobra pose tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/fOdrW7nf9gw',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=bhujangasana+cobra+pose'
  },
  {
    id: 9,
    name: "Child's Pose",
    sanskritName: 'Balasana (बालासन)',
    meaning: 'Bala = Child',
    durationMinutes: 2,
    category: 'Seated',
    description: 'Restorative sanctuary pose releasing lumbar pressure and calming autonomic nervous system.',
    breathingRule: 'Ghutno ke bal baithkar aage jhukein, maatha zameen par lagayein aur dheemi gahri saans lein.',
    benefits: ['Gently stretches hips, thighs, and ankles', 'Calms stress and fatigue', 'Relieves back and neck tension'],
    precautions: ['Place a cushion under buttocks if hips do not comfortably touch heels.'],
    videoQuery: 'balasana childs pose tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/2MJGg-dUKh0',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=balasana+childs+pose'
  },
  {
    id: 10,
    name: 'Seated Forward Bend',
    sanskritName: 'Paschimottanasana (पश्चिमोत्तानासन)',
    meaning: 'Paschima = West / Back of body',
    durationMinutes: 2,
    category: 'Seated',
    description: 'Profound introspective stretch massaging abdominal organs and soothing the nervous system.',
    breathingRule: 'Saans andar le kar reedh ko seedha karein, saans chhodte hue naabhi se aage jhukein.',
    benefits: ['Soothes headache and anxiety', 'Massages kidneys and liver', 'Deep hamstring and spine stretch'],
    precautions: ['Do not forcefully round the upper back; bend knees slightly if needed.'],
    videoQuery: 'paschimottanasana seated forward bend tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/T8sgVyF4Ux4',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=paschimottanasana'
  },
  {
    id: 11,
    name: 'Bridge Pose',
    sanskritName: 'Setu Bandhasana (सेतुबंधासन)',
    meaning: 'Setu = Bridge, Bandha = Lock',
    durationMinutes: 1,
    category: 'Supine',
    description: 'Rejuvenating supine backbend opening the chest and stimulating the thyroid gland.',
    breathingRule: 'Pairon ko zameen par jamayein, saans andar lein aur hips ko upar uthayein.',
    benefits: ['Stretches chest, neck, and spine', 'Calms the mind and alleviates stress', 'Improves digestion'],
    precautions: ['Avoid turning neck while lifting hips.'],
    videoQuery: 'setu bandhasana bridge pose tutorial',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/fK_tw82lKOs',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=setu+bandhasana'
  },
  {
    id: 12,
    name: 'Corpse Pose',
    sanskritName: 'Savasana (शवासन)',
    meaning: 'Sava = Corpse / Total Stillness',
    durationMinutes: 3,
    category: 'Relaxation',
    description: 'Essential final conscious relaxation integrating energy shifts and resetting parasympathetic tone.',
    breathingRule: 'Poori tarah dheethe pad jayein. Saans ko natural flow karne dein, koi control na karein.',
    benefits: ['Reduces blood pressure and heart rate', 'Releases accumulated cellular stress', 'Allows body to absorb benefits of practice'],
    precautions: ['Cover with a light blanket if room is cool; keep mind alert yet fully relaxed.'],
    videoQuery: 'savasana corpse pose guided relaxation',
    fallbackEmbedUrl: 'https://www.youtube.com/embed/1ZYbU82GVz4',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=savasana+relaxation'
  }
];

// 3 Core Pranayamas
const PRANAYAMA_LIST: PranayamaPractice[] = [
  {
    id: 'anulom_vilom',
    name: 'Anulom Vilom (अनुलोम विलोम)',
    subtitle: 'Alternate Nostril Breathing for Hemispheric Balance',
    description: 'Purifies the Ida and Pingala energy channels (Nadis), balances the autonomic nervous system, and calms emotional anxiety.',
    breathingRatio: { inhaleSec: 4, holdSec: 0, exhaleSec: 6 },
    technique: [
      'Sit comfortably with spine erect in Sukhasana or Padmasana.',
      'Place left hand in Jnana Mudra on knee, right hand in Vishnu Mudra.',
      'Close right nostril with right thumb. Inhale slowly through left nostril for 4 seconds.',
      'Close left nostril with ring finger, release thumb, and exhale gently through right nostril for 6 seconds.',
      'Now inhale through right nostril for 4 seconds, close it, and exhale through left nostril for 6 seconds.',
      'This completes one cycle. Practice 10 to 15 cycles.'
    ],
    benefits: ['Balances left and right brain hemispheres', 'Lowers cortisol and reduces stress', 'Improves respiratory stamina and lung vitality'],
    cautions: ['Never force the breath. Keep the transition completely silent and smooth.'],
    videoQuery: 'anulom vilom pranayama technique'
  },
  {
    id: 'kapalbhati',
    name: 'Kapalbhati (कपालभाति)',
    subtitle: 'Skull Shining Vitalizing Breath',
    description: 'Active rhythmic abdominal exhalations with passive automatic inhalations, clearing respiratory toxins and stoking inner fire.',
    breathingRatio: { inhaleSec: 1, holdSec: 0, exhaleSec: 1 },
    technique: [
      'Sit in a sturdy upright seated posture with relaxed shoulders.',
      'Take a deep passive inhalation expanding the diaphragm.',
      'Contract your abdominal muscles sharply inward to force a burst of air out through both nostrils.',
      'Release the abdomen to let the inhalation happen automatically without effort.',
      'Repeat rhythmic expulsions at a pace of ~1 stroke per second for 30 strokes.'
    ],
    benefits: ['Tones abdominal muscles and liver', 'Clears sinuses and respiratory passages', 'Generates tremendous mental alertness and clarity'],
    cautions: ['Strictly avoid if having high blood pressure, heart disease, hernia, gastric ulcers, or during pregnancy.'],
    videoQuery: 'kapalbhati pranayama technique'
  },
  {
    id: 'bhramari',
    name: 'Bhramari (भ्रामरी)',
    subtitle: 'Humming Bee Resonance for Mental Peace',
    description: 'Creates soothing cranial nitric oxide vibrations through a steady soft humming bee sound on exhalation.',
    breathingRatio: { inhaleSec: 4, holdSec: 0, exhaleSec: 8 },
    technique: [
      'Close your eyes and focus on the third-eye point between brows.',
      'Place index fingers on tragus cartilage of ears (Shanmukhi Mudra).',
      'Inhale deeply through both nostrils.',
      'While exhaling, make a soft, continuous, low-pitched humming sound like a bee (Mmmmm...).',
      'Feel the soothing resonant vibration reverberating throughout your cranium and chest.'
    ],
    benefits: ['Instantly calms agitation, anger, and hyperactivity', 'Stimulates beneficial nitric oxide in sinuses', 'Assists with deep restorative sleep'],
    cautions: ['Do not insert fingers into the ear canal; press gently on the tragus cartilage.'],
    videoQuery: 'bhramari pranayama bee breath'
  }
];

// Dance Steps (Appendix B)
const DANCE_STEPS: DanceStepItem[] = [
  {
    id: 'bhangra',
    style: 'Bhangra',
    title: 'Bhangra Shaan & Dhol Dhamaal',
    origin: 'Punjab',
    difficulty: 'Energetic',
    countsBreakdown: [
      'Count 1: Jump on right foot, raise left knee to 90 degrees with hands up high.',
      'Count 2: Step down on left foot, bounce lightly on the beat.',
      'Count 3: Shoulder bounce with wrists rotating in circular joy motion.',
      'Count 4: Loud cheer "Hadippa!" and shift weight to start next cycle.'
    ],
    cues: 'Keep your chest proud, bounce on the balls of your feet, and smile with full Punjabi spirit!',
    videoQuery: 'bhangra basic dance steps tutorial'
  },
  {
    id: 'garba',
    style: 'Garba',
    title: 'Traditional 3-Taali Garba Circle',
    origin: 'Gujarat',
    difficulty: 'Beginner',
    countsBreakdown: [
      'Count 1: Step right foot forward, clap hands at waist level.',
      'Count 2: Step left foot across, clap at chest level with gentle torso twist.',
      'Count 3: Pivot step, high overhead clap with graceful knee dip.',
      'Count 4: Spin return to center ready for next circular beat.'
    ],
    cues: 'Fluid waist twists and graceful wrist rotations make Garba beautiful.',
    videoQuery: 'garba 3 taali basic steps tutorial'
  },
  {
    id: 'dandiya',
    style: 'Dandiya Raas',
    title: 'Dandiya Rhythm Strike',
    origin: 'Gujarat',
    difficulty: 'Intermediate',
    countsBreakdown: [
      'Count 1: Right stick strikes partner stick high.',
      'Count 2: Left stick strikes low diagonal.',
      'Count 3: Spin 180 degrees while clicking own sticks together.',
      'Count 4: Step forward to face next partner in rhythm.'
    ],
    cues: 'Keep wrists loose, eyes locked on sticks, and stay centered on the Dhol beat.',
    videoQuery: 'dandiya raas basic steps tutorial'
  },
  {
    id: 'bollywood',
    style: 'Bollywood Basics',
    title: 'Thumka & Balle Energy',
    origin: 'Mumbai',
    difficulty: 'Beginner',
    countsBreakdown: [
      'Count 1: Step right with sharp hip bump (thumka).',
      'Count 2: Step left with counter hip accent.',
      'Count 3: Windmill arm sweep from top to bottom.',
      'Count 4: Step-touch with celebratory hand flourish.'
    ],
    cues: 'Big facial expressions, playful eye contact, and sharp hip snaps!',
    videoQuery: 'bollywood basic dance moves tutorial'
  },
  {
    id: 'kathak',
    style: 'Kathak Basics',
    title: 'Tatkar (Footwork) & Hastak',
    origin: 'Classical',
    difficulty: 'Intermediate',
    countsBreakdown: [
      'Ta: Flat strike right foot on floor.',
      'Dhei: Flat strike left foot.',
      'Dhei: Flat strike right foot.',
      'Ta: Flat strike left foot with erect torso and graceful open palms.'
    ],
    cues: 'Keep spine totally straight, knees slightly soft, and maintain centered eye focus.',
    videoQuery: 'kathak tatkar basic footwork tutorial'
  }
];

export const ExtrasView: React.FC<ExtrasViewProps> = ({ onNavigate, initialSubTab }) => {
  // Sub-tabs: 'yoga' | 'pranayama' | 'routine' | 'fun-zone'
  const [activeSubTab, setActiveSubTab] = useState<'yoga' | 'pranayama' | 'routine' | 'fun-zone'>(
    (initialSubTab as any) || 'yoga'
  );

  // Language mode: 'hinglish' | 'english'
  const [langMode, setLangMode] = useState<'hinglish' | 'english'>('hinglish');

  // Selected Yoga Asana Modal & Poster Lightbox
  const [selectedAsana, setSelectedAsana] = useState<YogaAsana | null>(null);
  const [showPosterModal, setShowPosterModal] = useState<boolean>(false);

  // ================= 7a. YOGA ASANAS & LIVE CAMERA PRACTICE =================
  const [yogaViewMode, setYogaViewMode] = useState<'library' | 'camera'>('library');
  const [selectedYogaId, setSelectedYogaId] = useState<number>(1);
  const [yogaCameraState, setYogaCameraState] = useState<'idle' | 'running' | 'paused' | 'stopped'>('idle');
  const [yogaModelLoading, setYogaModelLoading] = useState<boolean>(false);
  const [yogaCameraError, setYogaCameraError] = useState<string | null>(null);
  const [yogaEvaluation, setYogaEvaluation] = useState<AsanaEvaluationResult | null>(null);
  const [yogaHoldCountdown, setYogaHoldCountdown] = useState<number>(5);
  const [yogaMastered, setYogaMastered] = useState<boolean>(false);
  const [yogaFps, setYogaFps] = useState<number>(0);

  const yogaVideoRef = useRef<HTMLVideoElement | null>(null);
  const yogaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const yogaStreamRef = useRef<MediaStream | null>(null);
  const yogaAnimFrameRef = useRef<number | null>(null);
  const yogaDetectorRef = useRef<any>(null);
  const yogaHoldStartTimeRef = useRef<number>(0);
  const yogaMasteredRef = useRef<boolean>(false);
  const yogaLastTimeRef = useRef<number>(-1);
  const yogaFpsCountRef = useRef<number>(0);
  const yogaFpsLastMsRef = useRef<number>(performance.now());
  const yogaCameraStateRef = useRef(yogaCameraState);
  yogaCameraStateRef.current = yogaCameraState;
  const pendingYogaStartRef = useRef<boolean>(false);

  // Trigger camera start cleanly once 'camera' view mounts
  useEffect(() => {
    if (yogaViewMode === 'camera' && pendingYogaStartRef.current) {
      pendingYogaStartRef.current = false;
      startYogaCamera();
    }
  }, [yogaViewMode]);

  // Change asana in detector
  useEffect(() => {
    yogaDetector.setAsana(selectedYogaId);
    yogaHoldStartTimeRef.current = 0;
    yogaMasteredRef.current = false;
    setYogaHoldCountdown(5);
    setYogaMastered(false);
  }, [selectedYogaId]);

  const startYogaCamera = async () => {
    setYogaCameraError(null);
    setYogaModelLoading(true);
    setYogaHoldCountdown(5);
    setYogaMastered(false);
    yogaMasteredRef.current = false;
    yogaHoldStartTimeRef.current = 0;
    yogaLastTimeRef.current = -1;

    if (yogaAnimFrameRef.current) {
      cancelAnimationFrame(yogaAnimFrameRef.current);
      yogaAnimFrameRef.current = null;
    }

    try {
      if (yogaStreamRef.current) {
        yogaStreamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await openPreferredCameraStream();
      yogaStreamRef.current = stream;

      if (yogaVideoRef.current) {
        yogaVideoRef.current.srcObject = stream;
        await new Promise<void>((resolve) => {
          const v = yogaVideoRef.current!;
          if (v.readyState >= 2) {
            resolve();
            return;
          }
          const onLoaded = () => {
            v.removeEventListener('loadeddata', onLoaded);
            resolve();
          };
          v.addEventListener('loadeddata', onLoaded);
          setTimeout(resolve, 1200);
        });
        try {
          await yogaVideoRef.current.play();
        } catch {}
      }

      if (!yogaDetectorRef.current) {
        yogaDetectorRef.current = await mediapipeService.createPoseLandmarkerForVideo('GPU');
      }

      yogaDetector.setAsana(selectedYogaId);
      // IMPORTANT: update ref synchronously BEFORE launching RAF loop!
      yogaCameraStateRef.current = 'running';
      setYogaCameraState('running');
      setYogaModelLoading(false);
      yogaFpsCountRef.current = 0;
      yogaFpsLastMsRef.current = performance.now();
      renderYogaLoop();
    } catch (err: any) {
      console.error('Yoga camera error:', err);
      setYogaCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in browser settings.'
          : err.name === 'NotFoundError'
          ? 'No webcam detected on this device. Connect a camera and retry.'
          : `Unable to start camera for Yoga practice: ${err.message || 'Check camera permissions.'}`
      );
      yogaCameraStateRef.current = 'stopped';
      setYogaCameraState('stopped');
      setYogaModelLoading(false);
    }
  };

  const pauseYogaCamera = () => {
    yogaCameraStateRef.current = 'paused';
    setYogaCameraState('paused');
    if (yogaAnimFrameRef.current) {
      cancelAnimationFrame(yogaAnimFrameRef.current);
      yogaAnimFrameRef.current = null;
    }
  };

  const resumeYogaCamera = () => {
    yogaCameraStateRef.current = 'running';
    setYogaCameraState('running');
    renderYogaLoop();
  };

  const stopYogaCamera = () => {
    yogaCameraStateRef.current = 'stopped';
    setYogaCameraState('stopped');
    if (yogaAnimFrameRef.current) {
      cancelAnimationFrame(yogaAnimFrameRef.current);
      yogaAnimFrameRef.current = null;
    }
    if (yogaStreamRef.current) {
      yogaStreamRef.current.getTracks().forEach((t) => t.stop());
      yogaStreamRef.current = null;
    }
    if (yogaVideoRef.current) {
      yogaVideoRef.current.srcObject = null;
    }
    if (yogaCanvasRef.current) {
      const ctx = yogaCanvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, yogaCanvasRef.current.width, yogaCanvasRef.current.height);
    }
    setYogaEvaluation(null);
    setYogaFps(0);
    yogaLastTimeRef.current = -1;
  };

  const renderYogaLoop = () => {
    if (yogaCameraStateRef.current !== 'running') return;
    const video = yogaVideoRef.current;
    const canvas = yogaCanvasRef.current;
    const detector = yogaDetectorRef.current;

    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0 || !detector) {
      yogaAnimFrameRef.current = requestAnimationFrame(renderYogaLoop);
      return;
    }

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      yogaAnimFrameRef.current = requestAnimationFrame(renderYogaLoop);
      return;
    }

    const now = performance.now();

    if (video.currentTime !== yogaLastTimeRef.current) {
      yogaLastTimeRef.current = video.currentTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      try {
        const result = mediapipeService.safeDetectForVideo(detector, video, now);
        if (result && result.landmarks && result.landmarks.length > 0) {
          const lm = result.landmarks[0];
          const evalRes = yogaDetector.evaluatePose(lm);
          setYogaEvaluation(evalRes);

          // Draw skeleton & joint tags
          drawYogaPoseResults(ctx, lm, evalRes, canvas.width, canvas.height, true);

          // 5-second Hold Timer State Machine
          if (evalRes.accuracy >= 75) {
            if (yogaHoldStartTimeRef.current === 0) {
              yogaHoldStartTimeRef.current = Date.now();
            }
            const elapsedSec = (Date.now() - yogaHoldStartTimeRef.current) / 1000;
            const remaining = Math.max(0, 5 - Math.floor(elapsedSec));
            setYogaHoldCountdown(remaining);

            if (elapsedSec >= 5 && !yogaMasteredRef.current) {
              yogaMasteredRef.current = true;
              setYogaMastered(true);
              confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
            }
          } else {
            yogaHoldStartTimeRef.current = 0;
            setYogaHoldCountdown(5);
          }
        } else {
          setYogaEvaluation(null);
          yogaHoldStartTimeRef.current = 0;
        }
      } catch (e) {
        console.warn('Yoga frame error:', e);
      }

      yogaFpsCountRef.current++;
      if (now - yogaFpsLastMsRef.current >= 1000) {
        setYogaFps(yogaFpsCountRef.current);
        yogaFpsCountRef.current = 0;
        yogaFpsLastMsRef.current = now;
      }
    }

    yogaAnimFrameRef.current = requestAnimationFrame(renderYogaLoop);
  };

  // ================= AIR SCALE PIANO & AIR CHORDS (Webcam + Keyboard Music) =================
  const [airMusicMode, setAirMusicMode] = useState<'air-scale' | 'air-chords' | 'scale-keys'>('air-scale');
  const [airTriggerMode, setAirTriggerMode] = useState<'glide' | 'pinch'>('glide');
  const [chordTimbre, setChordTimbre] = useState<InstrumentType>('piano');
  const [airChordCameraState, setAirChordCameraState] = useState<'idle' | 'running' | 'paused' | 'stopped'>('idle');
  const [airChordLoading, setAirChordLoading] = useState<boolean>(false);
  const [airChordCameraError, setAirChordCameraError] = useState<string | null>(null);
  const [detectedFingersCount, setDetectedFingersCount] = useState<number>(0);
  const [activeAirNoteIndex, setActiveAirNoteIndex] = useState<number>(-1);
  const [activeChordPlayed, setActiveChordPlayed] = useState<ChordDefinition | null>(null);
  const [airChordFps, setAirChordFps] = useState<number>(0);

  // Song Follow-Along Tutor & Demo Player
  const [selectedSongId, setSelectedSongId] = useState<string>(SONG_LIBRARY[0].id);
  const [isSongPracticeActive, setIsSongPracticeActive] = useState<boolean>(false);
  const [songStepIndex, setSongStepIndex] = useState<number>(0);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(false);
  const demoTimersRef = useRef<any[]>([]);

  const airChordVideoRef = useRef<HTMLVideoElement | null>(null);
  const airChordCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const airChordStreamRef = useRef<MediaStream | null>(null);
  const airChordAnimFrameRef = useRef<number | null>(null);
  const airChordDetectorRef = useRef<any>(null);
  const airChordLastTimeRef = useRef<number>(-1);
  const airChordFpsCountRef = useRef<number>(0);
  const airChordFpsLastMsRef = useRef<number>(performance.now());
  const lastRenderedFingersRef = useRef<number>(-1);
  const lastRenderedZoneRef = useRef<number>(-1);

  const chordTimbreRef = useRef<InstrumentType>(chordTimbre);
  chordTimbreRef.current = chordTimbre;
  const airMusicModeRef = useRef(airMusicMode);
  airMusicModeRef.current = airMusicMode;
  const airTriggerModeRef = useRef(airTriggerMode);
  airTriggerModeRef.current = airTriggerMode;
  const airChordCameraStateRef = useRef(airChordCameraState);
  airChordCameraStateRef.current = airChordCameraState;

  const activeSong = SONG_LIBRARY.find((s) => s.id === selectedSongId) || SONG_LIBRARY[0];
  const isSongPracticeRef = useRef(isSongPracticeActive);
  isSongPracticeRef.current = isSongPracticeActive;
  const songStepRef = useRef(songStepIndex);
  songStepRef.current = songStepIndex;
  const activeSongRef = useRef(activeSong);
  activeSongRef.current = activeSong;

  const stopDemoPlayback = () => {
    demoTimersRef.current.forEach((t) => clearTimeout(t));
    demoTimersRef.current = [];
    setIsDemoPlaying(false);
  };

  const handlePlayedScaleNote = (noteIndex: number) => {
    setActiveAirNoteIndex(noteIndex);
    setTimeout(() => {
      setActiveAirNoteIndex((prev) => (prev === noteIndex ? -1 : prev));
    }, 260);

    if (isSongPracticeRef.current) {
      const song = activeSongRef.current;
      const expected = song.steps[songStepRef.current];
      if (expected && noteIndex === expected.noteIndex) {
        const nextIdx = songStepRef.current + 1;
        if (nextIdx >= song.steps.length) {
          setSongStepIndex(0);
          setIsSongPracticeActive(false);
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.65 } });
        } else {
          setSongStepIndex(nextIdx);
        }
      }
    }
  };

  const playSongDemo = () => {
    stopDemoPlayback();
    airMusicEngine.init();
    setSelectedScale(activeSong.scale);
    airMusicEngine.setScale(activeSong.scale);
    setIsDemoPlaying(true);

    activeSong.steps.forEach((step, idx) => {
      const t = setTimeout(() => {
        airMusicEngine.playNote(step.noteIndex, 0, Math.max(0.32, activeSong.tempoMs / 1000));
        setActiveAirNoteIndex(step.noteIndex);
        if (idx === activeSong.steps.length - 1) {
          setTimeout(() => {
            setIsDemoPlaying(false);
            setActiveAirNoteIndex(-1);
          }, activeSong.tempoMs);
        }
      }, idx * activeSong.tempoMs);
      demoTimersRef.current.push(t);
    });
  };

  const startAirChordCamera = async () => {
    setAirChordCameraError(null);
    setAirChordLoading(true);
    airChordLastTimeRef.current = -1;
    airMusicEngine.init();

    if (airChordAnimFrameRef.current) {
      cancelAnimationFrame(airChordAnimFrameRef.current);
      airChordAnimFrameRef.current = null;
    }

    try {
      if (airChordStreamRef.current) {
        airChordStreamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await openPreferredCameraStream();
      airChordStreamRef.current = stream;

      if (airChordVideoRef.current) {
        airChordVideoRef.current.srcObject = stream;
        await new Promise<void>((resolve) => {
          const v = airChordVideoRef.current!;
          if (v.readyState >= 2) {
            resolve();
            return;
          }
          const onLoaded = () => {
            v.removeEventListener('loadeddata', onLoaded);
            resolve();
          };
          v.addEventListener('loadeddata', onLoaded);
          setTimeout(resolve, 1200);
        });
        try {
          await airChordVideoRef.current.play();
        } catch {}
      }

      if (!airChordDetectorRef.current) {
        airChordDetectorRef.current = await mediapipeService.createHandLandmarkerForVideo('GPU');
      }

      // IMPORTANT: update ref synchronously BEFORE launching RAF loop!
      airChordCameraStateRef.current = 'running';
      setAirChordCameraState('running');
      setAirChordLoading(false);
      airChordFpsCountRef.current = 0;
      airChordFpsLastMsRef.current = performance.now();
      renderAirChordLoop();
    } catch (err: any) {
      console.error('Air Chord camera error:', err);
      setAirChordCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in browser settings.'
          : err.name === 'NotFoundError'
          ? 'No webcam detected on this device. Connect a camera and retry.'
          : `Unable to access webcam for Air Chords: ${err.message || 'Check camera permissions.'}`
      );
      airChordCameraStateRef.current = 'stopped';
      setAirChordCameraState('stopped');
      setAirChordLoading(false);
    }
  };

  const pauseAirChordCamera = () => {
    airChordCameraStateRef.current = 'paused';
    setAirChordCameraState('paused');
    if (airChordAnimFrameRef.current) {
      cancelAnimationFrame(airChordAnimFrameRef.current);
      airChordAnimFrameRef.current = null;
    }
  };

  const resumeAirChordCamera = () => {
    airChordCameraStateRef.current = 'running';
    setAirChordCameraState('running');
    renderAirChordLoop();
  };

  const stopAirChordCamera = () => {
    airChordCameraStateRef.current = 'stopped';
    setAirChordCameraState('stopped');
    if (airChordAnimFrameRef.current) {
      cancelAnimationFrame(airChordAnimFrameRef.current);
      airChordAnimFrameRef.current = null;
    }
    if (airChordStreamRef.current) {
      airChordStreamRef.current.getTracks().forEach((t) => t.stop());
      airChordStreamRef.current = null;
    }
    if (airChordVideoRef.current) {
      airChordVideoRef.current.srcObject = null;
    }
    if (airChordCanvasRef.current) {
      const ctx = airChordCanvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, airChordCanvasRef.current.width, airChordCanvasRef.current.height);
    }
    setDetectedFingersCount(0);
    setActiveChordPlayed(null);
    setAirChordFps(0);
    airChordLastTimeRef.current = -1;
  };

  const renderAirChordLoop = () => {
    if (airChordCameraStateRef.current !== 'running') return;
    const video = airChordVideoRef.current;
    const canvas = airChordCanvasRef.current;
    const detector = airChordDetectorRef.current;

    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0 || !detector) {
      airChordAnimFrameRef.current = requestAnimationFrame(renderAirChordLoop);
      return;
    }

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      airChordAnimFrameRef.current = requestAnimationFrame(renderAirChordLoop);
      return;
    }

    const now = performance.now();

    if (video.currentTime !== airChordLastTimeRef.current) {
      airChordLastTimeRef.current = video.currentTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      try {
        const result = mediapipeService.safeDetectForVideo(detector, video, now);
        const mode = airMusicModeRef.current;

        // Draw 8 translucent Air Scale Piano Zones directly onto the mirrored canvas
        if (mode === 'air-scale') {
          const scaleDef = SCALES[airMusicEngine.activeScale];
          const w = canvas.width;
          const h = canvas.height;
          const padX = w * 0.04;
          const usableW = w * 0.92;
          const zoneW = usableW / 8;

          const lm = result?.landmarks?.[0];
          const zoneInfo = lm
            ? airMusicEngine.detectAirPianoZone(lm, true)
            : { zoneIndex: -1, screenX: -1, screenY: -1, isPinched: false };

          const targetSongNoteIdx =
            isSongPracticeRef.current && activeSongRef.current.steps[songStepRef.current]
              ? activeSongRef.current.steps[songStepRef.current].noteIndex
              : -1;

          // Draw 8 vertical note zones (because canvas has scaleX(-1), canvas x=w - screenEndX maps to visual left-to-right!)
          for (let i = 0; i < 8; i++) {
            const visualLeft = padX + i * zoneW;
            // Canvas x runs right-to-left under scaleX(-1), so canvasX = w - (visualLeft + zoneW)
            const canvasX = w - (visualLeft + zoneW);
            const isHovered = zoneInfo.zoneIndex === i;
            const isSongTarget = targetSongNoteIdx === i;

            ctx.save();
            ctx.fillStyle = isHovered
              ? 'rgba(123, 57, 252, 0.34)'
              : isSongTarget
              ? 'rgba(245, 158, 11, 0.24)'
              : 'rgba(255, 255, 255, 0.04)';
            ctx.fillRect(canvasX + 2, 14, zoneW - 4, h - 28);

            ctx.strokeStyle = isHovered
              ? '#c084fc'
              : isSongTarget
              ? '#fbbf24'
              : 'rgba(255, 255, 255, 0.14)';
            ctx.lineWidth = isHovered || isSongTarget ? 2 : 1;
            ctx.strokeRect(canvasX + 2, 14, zoneW - 4, h - 28);
            ctx.restore();

            drawReadableBadge(ctx, scaleDef.sargam[i], canvasX + zoneW / 2, 24, true, {
              align: 'center',
              color: isHovered ? '#7b39fc' : isSongTarget ? '#f59e0b' : 'rgba(255,255,255,0.25)',
              bg: isHovered ? 'rgba(123, 57, 252, 0.9)' : isSongTarget ? 'rgba(217, 119, 6, 0.9)' : 'rgba(0,0,0,0.72)',
              font: '700 12px "Manrope", sans-serif'
            });
          }

          if (lm) {
            drawHandResults(ctx, [lm], result.handedness || [], [], w, h, {
              showConnectors: true,
              showLandmarks: true,
              showLabels: false,
              mirrorCamera: true
            } as any);

            // Highlight index fingertip (landmark 8) cursor
            const tip = lm[8];
            if (tip) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(tip.x * w, tip.y * h, zoneInfo.isPinched ? 12 : 9, 0, Math.PI * 2);
              ctx.fillStyle = zoneInfo.isPinched ? 'rgba(34, 197, 94, 0.85)' : 'rgba(250, 204, 21, 0.85)';
              ctx.fill();
              ctx.lineWidth = 2.5;
              ctx.strokeStyle = '#ffffff';
              ctx.stroke();
              ctx.restore();
            }

            airMusicEngine.handleAirScaleTrigger(
              zoneInfo.zoneIndex,
              zoneInfo.isPinched,
              airTriggerModeRef.current,
              (playedIdx) => {
                handlePlayedScaleNote(playedIdx);
              }
            );

            if (zoneInfo.zoneIndex !== lastRenderedZoneRef.current) {
              lastRenderedZoneRef.current = zoneInfo.zoneIndex;
              setActiveAirNoteIndex(zoneInfo.zoneIndex);
            }
          } else if (lastRenderedZoneRef.current !== -1) {
            lastRenderedZoneRef.current = -1;
            setActiveAirNoteIndex(-1);
          }
        } else {
          // AIR CHORDS MODE (1 to 5 fingers with 3-frame stabilization & zero jitter)
          if (result && result.landmarks && result.landmarks.length > 0) {
            const lm = result.landmarks[0];
            drawHandResults(ctx, [lm], result.handedness || [], [], canvas.width, canvas.height, {
              showConnectors: true,
              showLandmarks: true,
              showLabels: false,
              mirrorCamera: true
            } as any);

            const analysis = AirMusicEngine.detectRaisedFingers(lm);
            const stableCount = airMusicEngine.handleFingerChordTrigger(
              analysis.count,
              chordTimbreRef.current,
              (chord) => {
                if (chord) setActiveChordPlayed(chord);
              }
            );

            if (stableCount !== lastRenderedFingersRef.current) {
              lastRenderedFingersRef.current = stableCount;
              setDetectedFingersCount(stableCount);
            }
          } else if (lastRenderedFingersRef.current !== 0) {
            lastRenderedFingersRef.current = 0;
            setDetectedFingersCount(0);
          }
        }
      } catch (e) {
        console.warn('Air music frame error:', e);
      }

      airChordFpsCountRef.current++;
      if (now - airChordFpsLastMsRef.current >= 1000) {
        setAirChordFps(airChordFpsCountRef.current);
        airChordFpsCountRef.current = 0;
        airChordFpsLastMsRef.current = now;
      }
    }

    airChordAnimFrameRef.current = requestAnimationFrame(renderAirChordLoop);
  };

  // ================= 7b. PRANAYAMA BREATHING TRAINER =================
  const [activePranayama, setActivePranayama] = useState<PranayamaPractice>(PRANAYAMA_LIST[0]);
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState<number>(4);
  const [roundsCompleted, setRoundsCompleted] = useState<number>(0);
  const [isBreathingRunning, setIsBreathingRunning] = useState<boolean>(false);
  const breathTimerRef = useRef<any>(null);

  useEffect(() => {
    if (!isBreathingRunning) {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
      return;
    }

    let phase: 'inhale' | 'exhale' = 'inhale';
    let count = activePranayama.breathingRatio.inhaleSec;
    setBreathingPhase(phase);
    setBreathCount(count);

    breathTimerRef.current = setInterval(() => {
      count--;
      if (count <= 0) {
        if (phase === 'inhale') {
          phase = 'exhale';
          count = activePranayama.breathingRatio.exhaleSec;
          setBreathingPhase('exhale');
        } else {
          phase = 'inhale';
          count = activePranayama.breathingRatio.inhaleSec;
          setBreathingPhase('inhale');
          setRoundsCompleted((r) => r + 1);
        }
      }
      setBreathCount(count);
    }, 1000);

    return () => {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    };
  }, [isBreathingRunning, activePranayama]);

  // ================= 7c. 15-MIN GUIDED YOGA ROUTINE =================
  const [routineActive, setRoutineActive] = useState<boolean>(false);
  const [routineAsanaIndex, setRoutineAsanaIndex] = useState<number>(0);
  const [routineTimeRemaining, setRoutineTimeRemaining] = useState<number>(60);
  const [routineCompleted, setRoutineCompleted] = useState<boolean>(false);
  const routineTimerRef = useRef<any>(null);

  const currentRoutineAsana = YOGA_ASANAS[routineAsanaIndex] || YOGA_ASANAS[0];

  useEffect(() => {
    if (!routineActive) {
      if (routineTimerRef.current) clearInterval(routineTimerRef.current);
      return;
    }

    routineTimerRef.current = setInterval(() => {
      setRoutineTimeRemaining((prev) => {
        if (prev <= 1) {
          // Advance to next asana or finish
          if (routineAsanaIndex < YOGA_ASANAS.length - 1) {
            setRoutineAsanaIndex((idx) => idx + 1);
            return (YOGA_ASANAS[routineAsanaIndex + 1]?.durationMinutes || 1) * 60;
          } else {
            // Completed all 12 asanas!
            setRoutineActive(false);
            setRoutineCompleted(true);
            confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
            saveRoutineToTracker();
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (routineTimerRef.current) clearInterval(routineTimerRef.current);
    };
  }, [routineActive, routineAsanaIndex]);

  const speakGuide = (text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'hi-IN';
    utt.rate = 1.0;
    window.speechSynthesis.speak(utt);
  };

  const startRoutine = () => {
    setRoutineAsanaIndex(0);
    setRoutineTimeRemaining((YOGA_ASANAS[0].durationMinutes || 1) * 60);
    setRoutineCompleted(false);
    setRoutineActive(true);
    speakGuide(`Namaste! Pehla asana shuru karte hain: ${YOGA_ASANAS[0].name}. ${YOGA_ASANAS[0].breathingRule}`);
  };

  const saveRoutineToTracker = () => {
    try {
      const historyJson = localStorage.getItem('omnivision_workout_history');
      const history = historyJson ? JSON.parse(historyJson) : [];
      history.unshift({
        id: Math.random().toString(36).substring(7),
        timestamp: Date.now(),
        type: 'yoga',
        title: '15-Minute Complete Yoga Routine (12 Asanas)',
        durationMinutes: 15,
        caloriesBurned: 75
      });
      localStorage.setItem('omnivision_workout_history', JSON.stringify(history));
    } catch {
      // ignore
    }
  };

  // ================= 7d. FUN ZONE (Dance & Air Music) =================
  const [funSubTab, setFunSubTab] = useState<'dance' | 'music'>('dance');

  // Dhol Beat Engine states
  const [dholBpm, setDholBpm] = useState<number>(105);
  const [isDholPlaying, setIsDholPlaying] = useState<boolean>(false);
  const [dholPattern, setDholPattern] = useState<DholPatternType>('bhangra');
  const [dholBeatPulse, setDholBeatPulse] = useState<number>(0);
  const [dholStepSyllable, setDholStepSyllable] = useState<string>('Dha');
  const [gameScore, setGameScore] = useState<number>(0);
  const [gameStreak, setGameStreak] = useState<number>(0);

  // Global stop listener to auto-stop camera, timer & audio on navigation
  useEffect(() => {
    const handleGlobalStop = () => {
      stopYogaCamera();
      stopAirChordCamera();
      stopDemoPlayback();
      dholBeatEngine.stop();
      airMusicEngine.stop();
      setIsDholPlaying(false);
      setIsBreathingRunning(false);
      setRoutineActive(false);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };

    window.addEventListener('omnivision:stop-all-media', handleGlobalStop);
    return () => {
      window.removeEventListener('omnivision:stop-all-media', handleGlobalStop);
      handleGlobalStop();
      if (yogaDetectorRef.current && typeof yogaDetectorRef.current.close === 'function') {
        try {
          yogaDetectorRef.current.close();
        } catch {}
        yogaDetectorRef.current = null;
      }
      if (airChordDetectorRef.current && typeof airChordDetectorRef.current.close === 'function') {
        try {
          airChordDetectorRef.current.close();
        } catch {}
        airChordDetectorRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const unsub = dholBeatEngine.subscribeBeat((beat, syllable) => {
      setDholBeatPulse(beat);
      setDholStepSyllable(syllable);
    });
    return () => {
      unsub();
      dholBeatEngine.stop();
    };
  }, []);

  const handlePatternChange = (pat: DholPatternType) => {
    setDholPattern(pat);
    dholBeatEngine.setPattern(pat);
  };

  const handleStrikeDagga = () => {
    dholBeatEngine.init();
    const time = (dholBeatEngine as any).audioCtx?.currentTime || 0;
    dholBeatEngine.playDagga(time, true);
  };

  const handleStrikeTilli = () => {
    dholBeatEngine.init();
    const time = (dholBeatEngine as any).audioCtx?.currentTime || 0;
    dholBeatEngine.playTilli(time, true);
  };

  const toggleDhol = () => {
    if (isDholPlaying) {
      dholBeatEngine.stop();
      setIsDholPlaying(false);
    } else {
      dholBeatEngine.setPattern(dholPattern);
      dholBeatEngine.setBpm(dholBpm);
      dholBeatEngine.start();
      setIsDholPlaying(true);
    }
  };

  const handleBeatMatchHit = () => {
    if (!isDholPlaying) return;
    const res = dholBeatEngine.registerHit();
    setGameScore(dholBeatEngine.score);
    setGameStreak(dholBeatEngine.streak);
    if (res.rating === 'PERFECT') {
      confetti({ particleCount: 20, spread: 40, origin: { y: 0.7 } });
    }
  };

  // Air Music states
  const [selectedInstrument, setSelectedInstrument] = useState<InstrumentType>('piano');
  const [selectedScale, setSelectedScale] = useState<ScaleType>('bilawal');
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync instruments & scales
  useEffect(() => {
    airMusicEngine.setInstrument(selectedInstrument);
    setChordTimbre(selectedInstrument);
  }, [selectedInstrument]);

  useEffect(() => {
    airMusicEngine.setScale(selectedScale);
  }, [selectedScale]);

  // Computer Keyboard Piano Shortcuts (A S D F G H J K or 1-8) when Music tab is active
  useEffect(() => {
    if (activeSubTab !== 'fun-zone' || funSubTab !== 'music') return;

    const keyMap: Record<string, number> = {
      a: 0, s: 1, d: 2, f: 3, g: 4, h: 5, j: 6, k: 7,
      '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '8': 7
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const idx = keyMap[e.key.toLowerCase()];
      if (idx !== undefined) {
        airMusicEngine.triggerKeyWithDebounce(idx);
        handlePlayedScaleNote(idx);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSubTab, funSubTab]);

  // Waveform render loop (runs whenever music sub-pane mounts)
  useEffect(() => {
    if (activeSubTab !== 'fun-zone' || funSubTab !== 'music') return;

    let animId: any = null;
    const renderWave = () => {
      const canvas = waveformCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const data = airMusicEngine.getWaveformData();
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          ctx.lineWidth = 2;
          ctx.strokeStyle = '#a855f7';
          ctx.beginPath();

          if (!data) {
            ctx.moveTo(0, canvas.height / 2);
            ctx.lineTo(canvas.width, canvas.height / 2);
            ctx.stroke();
          } else {
            const sliceWidth = canvas.width / data.length;
            let x = 0;
            for (let i = 0; i < data.length; i++) {
              const v = data[i] / 128.0;
              const y = (v * canvas.height) / 2;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
              x += sliceWidth;
            }
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(renderWave);
    };

    renderWave();
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [activeSubTab, funSubTab, airMusicMode]);

  const currentScaleDef = SCALES[selectedScale];

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-8 pb-16 text-white">
      {/* 1. Header & Language Mode */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Wellness, Yoga &amp; Cultural Arts</span>
          </div>
          <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
            OmniVision Extras &amp; Heritage
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Authentic Indian yogic practices, calming pranayama breathing trainers, lively folk dance steps, and hands-free air music synthesizers.
          </p>
        </div>

        {/* Language & Tone Toggle */}
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
            <button
              onClick={() => setLangMode('hinglish')}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                langMode === 'hinglish' ? 'bg-[#7b39fc] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Hinglish (देसी)
            </button>
            <button
              onClick={() => setLangMode('english')}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                langMode === 'english' ? 'bg-[#7b39fc] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Safety & Medical Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-200/90 leading-relaxed font-medium">
          <strong>Savdhani / Safety Disclaimer:</strong> {langMode === 'hinglish'
            ? 'Pranayama aur Yoga asanas hamesha khaali pet (empty stomach) karein. Agar koi chot, high blood pressure ya sharir me dard ho toh pehle doctor ya certified yoga guru se salah lein. Sharir ko zabardasti na kheenchein.'
            : 'Always practice Yoga and Pranayama on an empty stomach. If you have any pre-existing health conditions, acute injuries, or hypertension, please consult a healthcare professional. Listen to your body and never force movement.'}
        </p>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="flex items-center p-1.5 rounded-2xl bg-white/[0.04] border border-white/10 overflow-x-auto gap-1">
        {[
          { id: 'yoga', label: '12 Yoga Asanas', badge: 'Appendix A' },
          { id: 'pranayama', label: 'Pranayama Trainer', badge: 'Breath' },
          { id: 'routine', label: '15-Min Guided Routine', badge: 'Auto' },
          { id: 'fun-zone', label: 'Fun Zone: Dance & Air Music', badge: 'Rhythm' }
        ].map((tab) => {
          const isSelected = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                isSelected
                  ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                isSelected ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400'
              }`}>
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2. SUB-TAB 1: 12 YOGA ASANAS */}
      {activeSubTab === 'yoga' && (
        <div className="space-y-6">
          {/* Yoga Sub-Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block">
                Vedic Yogic Science &amp; Biomechanical AI
              </span>
              <h2 className="text-xl font-bold text-white">12 Classical Asanas &amp; AI Form Evaluator</h2>
            </div>

            <div className="flex items-center p-1 rounded-2xl bg-white/[0.04] border border-white/10 text-xs gap-1">
              <button
                onClick={() => {
                  stopYogaCamera();
                  setYogaViewMode('library');
                }}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  yogaViewMode === 'library'
                    ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Asana Library &amp; Pose Poster</span>
              </button>

              <button
                onClick={() => {
                  if (yogaViewMode !== 'camera') {
                    pendingYogaStartRef.current = true;
                    setYogaViewMode('camera');
                  } else if (yogaCameraState !== 'running') {
                    startYogaCamera();
                  }
                }}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  yogaViewMode === 'camera'
                    ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Camera className="w-3.5 h-3.5 text-emerald-400" />
                <span>Live AI Yoga Camera Practice</span>
              </button>
            </div>
          </div>

          {/* MODE A: LIVE AI YOGA CAMERA PRACTICE */}
          {yogaViewMode === 'camera' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Live Camera Screen */}
              <div className="lg:col-span-2 space-y-4">
                <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl aspect-[4/3] flex items-center justify-center">
                  <video
                    ref={yogaVideoRef}
                    playsInline
                    autoPlay
                    muted
                    className="absolute inset-0 w-full h-full object-contain z-0 scale-x-[-1]"
                  />
                  <canvas
                    ref={yogaCanvasRef}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10 scale-x-[-1]"
                  />

                  {/* Standby placeholder */}
                  {yogaCameraState !== 'running' && yogaCameraState !== 'paused' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/85 backdrop-blur-sm z-10">
                      <div className="w-16 h-16 rounded-2xl bg-[#7b39fc]/20 border border-[#7b39fc]/30 flex items-center justify-center text-[#c084fc] mb-4">
                        <Camera className="w-8 h-8" />
                      </div>
                      <h3 className="text-lg font-bold text-white mb-1">
                        Yoga AI Posture Tracker Standby
                      </h3>
                      <p className="text-xs text-slate-400 max-w-sm mb-5">
                        Step back until your body is fully visible. The deep learning PoseLandmarker measures joint angles against classical targets in real-time.
                      </p>
                      <button
                        onClick={startYogaCamera}
                        className="btn-purple px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#7b39fc]/30"
                      >
                        Start Yoga Camera Feed
                      </button>
                    </div>
                  )}

                  {/* Loading */}
                  {yogaModelLoading && (
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                      <RefreshCw className="w-8 h-8 text-[#a855f7] animate-spin mb-3" />
                      <p className="text-xs font-semibold text-slate-200">
                        Loading Pose Landmarker (GPU Delegate)...
                      </p>
                    </div>
                  )}

                  {/* Error */}
                  {yogaCameraError && (
                    <div className="absolute inset-x-4 top-4 z-30 p-4 rounded-2xl bg-red-950/90 border border-red-500/50 text-red-200 flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                      <div className="text-xs flex-1">
                        <strong className="block text-white font-bold mb-0.5">Camera Error</strong>
                        {yogaCameraError}
                      </div>
                      <button
                        onClick={startYogaCamera}
                        className="px-3 py-1 rounded-lg bg-red-800 text-white font-bold text-[11px] hover:bg-red-700"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {/* Top Badges (Non-overlapping responsive flex bar) */}
                  <div className="absolute top-4 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${yogaCameraState === 'running' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                        {yogaCameraState.toUpperCase()}
                      </span>
                      {yogaCameraState === 'running' && (
                        <span className="px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[11px] font-mono text-purple-300">
                          {yogaFps} FPS
                        </span>
                      )}
                      <span className="px-3 py-1 rounded-full bg-[#7b39fc]/35 backdrop-blur-md border border-[#7b39fc]/40 text-[11px] font-bold text-white">
                        {YOGA_ASANAS.find((a) => a.id === selectedYogaId)?.name}
                      </span>
                    </div>

                    <PrivacyBadge />
                  </div>

                  {/* Bottom HUD: Live Accuracy & Hold Countdown */}
                  {yogaCameraState === 'running' && yogaEvaluation && (
                    <div className="absolute bottom-4 inset-x-4 z-20 flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-black/75 backdrop-blur-md border border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">Form Accuracy</span>
                          <span className={`text-xl font-black font-mono ${yogaEvaluation.accuracy >= 75 ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {yogaEvaluation.accuracy}%
                          </span>
                        </div>
                        <div className="w-28 bg-white/10 h-2.5 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${yogaEvaluation.accuracy}%` }}
                            className={`h-full transition-all duration-200 ${
                              yogaEvaluation.accuracy >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                        </div>
                      </div>

                      {/* 5s Hold Countdown */}
                      <div className="flex items-center gap-2">
                        {yogaMastered ? (
                          <div className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-bold text-xs flex items-center gap-1.5 animate-bounce">
                            <Award className="w-4 h-4 text-emerald-400" />
                            <span>Pose Mastered! 5s Complete</span>
                          </div>
                        ) : yogaEvaluation.accuracy >= 75 ? (
                          <div className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/50 text-purple-200 font-bold text-xs flex items-center gap-1.5 animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                            <span>Hold Steady: {yogaHoldCountdown}s</span>
                          </div>
                        ) : (
                          <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-xs">
                            Achieve &ge;75% to start 5s hold
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Control Bar + Camera Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <StopControlBar
                      state={yogaCameraState}
                      onStart={startYogaCamera}
                      onPause={pauseYogaCamera}
                      onResume={resumeYogaCamera}
                      onStop={stopYogaCamera}
                    />
                  </div>
                  <div className="p-2 rounded-2xl bg-white/[0.03] border border-white/10">
                    <CameraSelector
                      onSelectCamera={() => {
                        if (yogaCameraState === 'running') {
                          stopYogaCamera();
                          setTimeout(startYogaCamera, 100);
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Corrective Cue Alert Banner */}
                {yogaCameraState === 'running' && yogaEvaluation && !yogaMastered && (
                  <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
                    yogaEvaluation.accuracy >= 75
                      ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                      : 'bg-amber-950/40 border-amber-500/30 text-amber-200'
                  }`}>
                    <Wind className={`w-5 h-5 shrink-0 mt-0.5 ${yogaEvaluation.accuracy >= 75 ? 'text-emerald-400' : 'text-amber-400'}`} />
                    <div className="text-xs space-y-0.5">
                      <strong className="block text-white font-bold">
                        {yogaEvaluation.accuracy >= 75 ? 'Superb Alignment! Maintain Form' : 'Real-time Form Correction'}
                      </strong>
                      <p>{yogaEvaluation.primaryCue}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right 1 Col: Asana Selector & Joint Breakdown */}
              <div className="space-y-4">
                <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Select Practice Asana (1 to 12)
                  </h3>
                  <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                    {YOGA_ASANAS.map((asana) => {
                      const isSel = selectedYogaId === asana.id;
                      return (
                        <button
                          key={asana.id}
                          onClick={() => {
                            setSelectedYogaId(asana.id);
                          }}
                          className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between text-xs font-semibold ${
                            isSel
                              ? 'bg-[#7b39fc]/20 border-[#7b39fc] text-white ring-1 ring-[#7b39fc]'
                              : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <div>
                            <span className="text-[10px] text-purple-300 block font-mono">#{asana.id}</span>
                            <span>{asana.name}</span>
                          </div>
                          {isSel && <CheckCircle2 className="w-4 h-4 text-[#a855f7]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Joint Angle Checklist */}
                {yogaEvaluation && (
                  <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Biomechanical Angles (&plusmn;18&deg; Tolerance)
                    </h3>
                    <div className="space-y-2">
                      {yogaEvaluation.checks.map((chk, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-xs flex items-center justify-between"
                        >
                          <div>
                            <span className="font-bold text-white block">{chk.joint}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Measured: {Math.round(chk.measured)}&deg; | Target: {chk.target}&deg; (&plusmn;18&deg;)
                            </span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            chk.isSatisfied
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {chk.isSatisfied ? 'PASS' : `${chk.score}%`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE B: ASANA LIBRARY WITH FULL 12-ASANA REFERENCE POSTER */}
          {yogaViewMode === 'library' && (
            <div className="space-y-6">
              {/* Featured 12 Classical Hatha Yoga Asanas Reference Poster */}
              <div className="p-5 rounded-3xl border border-[#7b39fc]/30 bg-gradient-to-br from-[#7b39fc]/10 via-black/40 to-amber-500/5 backdrop-blur-md space-y-4 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">
                      Visual Posture Reference Chart
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      12 Classical Hatha Yoga Asanas Poster
                    </h3>
                    <p className="text-xs text-slate-400">
                      Click the poster to view full-resolution alignment silhouettes for every posture before starting AI form detection.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowPosterModal(true)}
                    className="btn-purple px-4 py-2 rounded-xl text-xs font-bold shrink-0 shadow-lg shadow-[#7b39fc]/25"
                  >
                    Expand Full Poster
                  </button>
                </div>

                <div
                  onClick={() => setShowPosterModal(true)}
                  className="cursor-pointer rounded-2xl overflow-hidden border border-white/10 bg-[#0d0818] hover:border-[#7b39fc]/60 transition group relative max-h-[360px] flex items-center justify-center"
                >
                  <img
                    src="/images/yoga-asanas-poster.jpg"
                    alt="12 Classical Hatha Yoga Asanas Reference Poster"
                    className="w-full h-full max-h-[360px] object-contain group-hover:scale-[1.01] transition-transform duration-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {YOGA_ASANAS.map((asana) => {
                  const col = (asana.id - 1) % 4;
                  const row = Math.floor((asana.id - 1) / 4);
                  // Precision grid crop percentages for the 4x3 Yoga Asanas poster
                  const posX = (col / 3) * 100;
                  const posY = row === 0 ? 25 : row === 1 ? 58 : 92;

                  return (
                    <div
                      key={asana.id}
                      className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col justify-between hover:border-[#7b39fc]/50 transition group space-y-4 shadow-xl"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-[#c084fc] bg-[#7b39fc]/10 px-2.5 py-0.5 rounded-full border border-[#7b39fc]/20">
                            Asana #{asana.id} &bull; {asana.category}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            ~{asana.durationMinutes} min
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                            {asana.name}
                          </h3>
                          <p className="text-xs text-[#a855f7] font-semibold mt-0.5 font-sans">
                            {asana.sanskritName}
                          </p>
                        </div>

                        {/* Visual Asana Poster Preview Tile */}
                        <button
                          type="button"
                          onClick={() => setShowPosterModal(true)}
                          className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0d0818] border border-white/10 shadow-inner group/poster text-left block"
                          title="Click to inspect full 12-Asana Poster"
                        >
                          <div
                            style={{
                              backgroundImage: "url('/images/yoga-asanas-poster.jpg')",
                              backgroundSize: '430% 360%',
                              backgroundPosition: `${posX}% ${posY}%`,
                              backgroundRepeat: 'no-repeat'
                            }}
                            className="absolute inset-0 transition-transform duration-300 group-hover/poster:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex items-center justify-between">
                            <span className="text-[10px] font-bold text-amber-200">
                              Pose #{asana.id} Poster Guide
                            </span>
                            <span className="text-[10px] text-purple-300 font-semibold">
                              Zoom Poster ↗
                            </span>
                          </div>
                        </button>

                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                          {asana.description}
                        </p>

                        {/* Saans ka Niyam Badge */}
                        <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] text-slate-300">
                          <strong className="text-purple-300 block mb-0.5">&bull; Saans ka niyam:</strong>
                          <span className="line-clamp-2">{asana.breathingRule}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            setSelectedYogaId(asana.id);
                            pendingYogaStartRef.current = true;
                            setYogaViewMode('camera');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-emerald-600/20"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Practice AI Form</span>
                        </button>

                        <button
                          onClick={() => setSelectedAsana(asana)}
                          className="btn-purple px-3.5 py-2 rounded-xl text-xs font-bold shadow-md shadow-[#7b39fc]/20"
                        >
                          Full Details
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. SUB-TAB 2: PRANAYAMA BREATHING TRAINER */}
      {activeSubTab === 'pranayama' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Animated Expanding/Contracting Breathing Circle */}
          <div className="lg:col-span-2 p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col items-center justify-center text-center space-y-6 min-h-[420px] relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#c084fc] uppercase tracking-wider">
                Interactive Breathing Circle Trainer
              </span>
              <h2 className="text-2xl font-black text-white">{activePranayama.name}</h2>
              <p className="text-xs text-slate-400 max-w-md">{activePranayama.subtitle}</p>
            </div>

            {/* Pulsing Breathing Circle */}
            <div className="relative w-56 h-56 flex items-center justify-center my-4">
              {/* Expanding Background Ring */}
              <div
                style={{
                  transform: isBreathingRunning
                    ? breathingPhase === 'inhale'
                      ? 'scale(1.28)'
                      : 'scale(0.78)'
                    : 'scale(1)',
                  transition: `transform ${
                    breathingPhase === 'inhale'
                      ? activePranayama.breathingRatio.inhaleSec
                      : activePranayama.breathingRatio.exhaleSec
                  }s ease-in-out`
                }}
                className={`absolute inset-0 rounded-full border-4 ${
                  breathingPhase === 'inhale'
                    ? 'border-emerald-400/40 bg-emerald-500/10 shadow-2xl shadow-emerald-500/20'
                    : 'border-purple-400/40 bg-purple-500/10 shadow-2xl shadow-purple-500/20'
                }`}
              />

              {/* Inner Core */}
              <div className="relative z-10 flex flex-col items-center justify-center text-center">
                <span className={`text-sm font-black uppercase tracking-widest ${
                  breathingPhase === 'inhale' ? 'text-emerald-400' : 'text-purple-300'
                }`}>
                  {isBreathingRunning ? (breathingPhase === 'inhale' ? 'SAANS LO (INHALE)' : 'SAANS CHHODO (EXHALE)') : 'READY'}
                </span>
                <span className="text-5xl font-black font-mono text-white mt-1">
                  {breathCount}s
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Rounds: {roundsCompleted}
                </span>
              </div>
            </div>

            {/* Start / Stop Toggle */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsBreathingRunning(!isBreathingRunning)}
                className={`px-8 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 shadow-xl ${
                  isBreathingRunning
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'btn-purple shadow-[#7b39fc]/30'
                }`}
              >
                {isBreathingRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isBreathingRunning ? 'Pause Session' : 'Start Breathing Guide'}</span>
              </button>

              <button
                onClick={() => {
                  setIsBreathingRunning(false);
                  setRoundsCompleted(0);
                  setBreathCount(activePranayama.breathingRatio.inhaleSec);
                }}
                className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-bold"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Right: Pranayama Selector & Technique */}
          <div className="space-y-4">
            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-4">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
                Choose Practice:
              </span>

              <div className="space-y-2">
                {PRANAYAMA_LIST.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setIsBreathingRunning(false);
                      setActivePranayama(p);
                      setBreathCount(p.breathingRatio.inhaleSec);
                    }}
                    className={`w-full p-3.5 rounded-2xl text-left border transition ${
                      activePranayama.id === p.id
                        ? 'bg-[#7b39fc]/20 border-[#7b39fc] text-white shadow-md'
                        : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <strong className="block text-sm font-bold text-white">{p.name}</strong>
                    <span className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{p.subtitle}</span>
                  </button>
                ))}
              </div>

              {/* Instructions */}
              <div className="pt-3 border-t border-white/5 space-y-2 text-xs">
                <span className="text-[11px] font-bold text-purple-300 uppercase block">Step-by-Step Method</span>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                  {activePranayama.technique.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. SUB-TAB 3: 15-MIN GUIDED YOGA ROUTINE */}
      {activeSubTab === 'routine' && (
        <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md max-w-3xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <span className="text-xs font-bold text-[#c084fc] uppercase tracking-wider">
                Full Body Daily Reset
              </span>
              <h2 className="text-2xl font-black text-white">15-Minute Authentic Yoga Journey</h2>
              <p className="text-xs text-slate-400">Auto-advancing through all 12 asanas with Hindi voice instruction</p>
            </div>

            <span className="px-3 py-1 rounded-full bg-[#7b39fc]/20 border border-[#7b39fc]/30 text-purple-300 font-mono text-xs font-bold">
              Asana {routineAsanaIndex + 1} of {YOGA_ASANAS.length}
            </span>
          </div>

          {/* Routine Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400 font-bold">
              <span>Overall Routine Progress</span>
              <span className="font-mono text-purple-300">
                {Math.round(((routineAsanaIndex + 1) / YOGA_ASANAS.length) * 100)}%
              </span>
            </div>
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div
                style={{ width: `${((routineAsanaIndex + 1) / YOGA_ASANAS.length) * 100}%` }}
                className="h-full bg-gradient-to-r from-[#7b39fc] to-[#a855f7] rounded-full transition-all duration-500"
              />
            </div>
          </div>

          {/* Current Asana Stage Display */}
          <div className="p-6 rounded-3xl bg-black/60 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#c084fc] uppercase block">
                  Current Posture
                </span>
                <h3 className="text-2xl font-black text-white">{currentRoutineAsana.name}</h3>
                <p className="text-xs text-[#a855f7] font-semibold">{currentRoutineAsana.sanskritName}</p>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Pose Timer</span>
                <span className="text-3xl font-black text-white font-mono">
                  {Math.floor(routineTimeRemaining / 60)}:{(routineTimeRemaining % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.02] p-3 rounded-xl border border-white/5">
              {currentRoutineAsana.description}
            </p>

            <div className="p-3.5 rounded-2xl bg-[#7b39fc]/10 border border-[#7b39fc]/30">
              <strong className="text-xs text-[#c084fc] block mb-0.5">💨 Saans ka niyam:</strong>
              <p className="text-xs text-white leading-relaxed">{currentRoutineAsana.breathingRule}</p>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={() => {
                if (routineAsanaIndex > 0) {
                  setRoutineAsanaIndex((i) => i - 1);
                  setRoutineTimeRemaining((YOGA_ASANAS[routineAsanaIndex - 1]?.durationMinutes || 1) * 60);
                }
              }}
              disabled={routineAsanaIndex === 0}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
            >
              <SkipBack className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {routineActive ? (
              <button
                onClick={() => setRoutineActive(false)}
                className="px-8 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-2"
              >
                <Pause className="w-4 h-4 fill-current" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                onClick={startRoutine}
                className="btn-purple px-8 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-xl shadow-[#7b39fc]/30"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{routineCompleted ? 'Restart Routine' : 'Begin 15-Min Routine'}</span>
              </button>
            )}

            <button
              onClick={() => {
                if (routineAsanaIndex < YOGA_ASANAS.length - 1) {
                  setRoutineAsanaIndex((i) => i + 1);
                  setRoutineTimeRemaining((YOGA_ASANAS[routineAsanaIndex + 1]?.durationMinutes || 1) * 60);
                }
              }}
              disabled={routineAsanaIndex >= YOGA_ASANAS.length - 1}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
            >
              <span>Next</span>
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Completion Banner */}
          {routineCompleted && (
            <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2 animate-bounce">
              <h4 className="text-xl font-black text-white">🎉 Shabaash! Aaj ka yoga poora hua.</h4>
              <p className="text-xs text-emerald-300">
                15 minutes of mindfulness completed. Saved to your local progress tracker! Namaste.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 5. SUB-TAB 4: FUN ZONE (Dance Steps & Air Music) */}
      {activeSubTab === 'fun-zone' && (
        <div className="space-y-6">
          {/* Fun Zone Switcher */}
          <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <button
              onClick={() => setFunSubTab('dance')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                funSubTab === 'dance'
                  ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Dance Steps &amp; Dhol Beat Engine</span>
            </button>

            <button
              onClick={() => setFunSubTab('music')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                funSubTab === 'music'
                  ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Music className="w-3.5 h-3.5 text-[#c084fc]" />
              <span>Air Piano &amp; Indian Scales</span>
            </button>
          </div>

          {/* DANCE STEPS SUB-PANE */}
          {funSubTab === 'dance' && (
            <div className="space-y-6">
              {/* Dhol Beat Engine & Beat Match Mini-Game */}
              <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block">
                      Web Audio Rhythmic Synthesis (Dagga 150&rarr;52Hz &bull; Tilli 1200Hz)
                    </span>
                    <h3 className="text-xl font-bold text-white">Live Dhol Beat Generator (60 - 160 BPM)</h3>
                  </div>

                  {/* Play / Stop Dhol Button */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={toggleDhol}
                      className={`px-6 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg ${
                        isDholPlaying
                          ? 'bg-red-600 hover:bg-red-500 text-white'
                          : 'btn-purple shadow-[#7b39fc]/25'
                      }`}
                    >
                      {isDholPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                      <span>{isDholPlaying ? 'Stop Dhol' : 'Play Live Dhol'}</span>
                    </button>
                  </div>
                </div>

                {/* Rhythm Pattern Selector */}
                <div className="space-y-2">
                  <label className="text-xs text-slate-400 font-bold block">
                    Authentic Rhythm Pattern:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(Object.keys(DHOL_PATTERNS) as DholPatternType[]).map((patKey) => {
                      const isSel = dholPattern === patKey;
                      const patDef = DHOL_PATTERNS[patKey];
                      return (
                        <button
                          key={patKey}
                          onClick={() => handlePatternChange(patKey)}
                          className={`p-3 rounded-2xl border text-left transition flex items-center justify-between ${
                            isSel
                              ? 'bg-[#7b39fc]/20 border-[#7b39fc] text-white ring-1 ring-[#7b39fc]'
                              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <div>
                            <span className="text-xs font-bold block text-white">{patDef.name}</span>
                            <span className="text-[10px] text-purple-300 font-mono">8-Step Sequence</span>
                          </div>
                          {isSel && <CheckCircle2 className="w-4 h-4 text-[#a855f7]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* BPM Slider & Manual Drum Sound Test Strikes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center pt-2">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-300">Dhol Tempo:</span>
                      <span className="text-purple-300 font-mono text-sm">{dholBpm} BPM</span>
                    </div>
                    <input
                      type="range"
                      min="60"
                      max="160"
                      value={dholBpm}
                      onChange={(e) => {
                        const bpm = parseInt(e.target.value);
                        setDholBpm(bpm);
                        dholBeatEngine.setBpm(bpm);
                      }}
                      className="w-full accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  {/* Manual Sound Trigger Buttons */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleStrikeDagga}
                      className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-900/60 to-purple-800/40 border border-[#7b39fc]/40 hover:border-[#7b39fc] text-white font-bold text-xs active:scale-95 transition flex items-center justify-center gap-2 shadow-lg"
                    >
                      <span>🥁 Strike Dagga (Bass)</span>
                    </button>
                    <button
                      onClick={handleStrikeTilli}
                      className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-900/60 to-amber-800/40 border border-amber-500/40 hover:border-amber-500 text-white font-bold text-xs active:scale-95 transition flex items-center justify-center gap-2 shadow-lg"
                    >
                      <span>🥢 Strike Tilli (Treble)</span>
                    </button>
                  </div>
                </div>

                {/* 8-Beat Visualizer Sequencer Meter */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>8-Step Lookahead Sequencer</span>
                    <span className="text-purple-300">Active Syllable: {dholStepSyllable}</span>
                  </div>
                  <div className="grid grid-cols-8 gap-2">
                    {DHOL_PATTERNS[dholPattern].steps.map((st, bIdx) => {
                      const isActive = dholBeatPulse === bIdx && isDholPlaying;
                      return (
                        <div
                          key={bIdx}
                          className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-75 border ${
                            isActive
                              ? 'bg-gradient-to-br from-amber-400 to-[#7b39fc] text-white scale-110 shadow-lg shadow-[#7b39fc]/50 border-white'
                              : st.accent
                              ? 'bg-white/10 border-white/20 text-slate-300 font-bold'
                              : 'bg-white/5 border-white/10 text-slate-500'
                          }`}
                        >
                          <span className="text-[10px] font-mono opacity-60 block">#{bIdx + 1}</span>
                          <span className="text-xs font-black block mt-0.5">{st.syllable}</span>
                          <span className="text-[8px] opacity-75 font-mono uppercase mt-0.5">
                            {st.dagga && st.tilli ? 'D+T' : st.dagga ? 'DAGGA' : st.tilli ? 'TILLI' : 'REST'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Beat Match Mini-Game Button */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <strong className="text-sm font-bold text-white block">Beat Match Rhythm Challenge</strong>
                    <span className="text-xs text-slate-400">
                      Tap the button (or press Spacebar) right as the Dhol strikes Step #1 to build your streak!
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs font-mono">
                      <span className="text-slate-400 block">Streak: {gameStreak}</span>
                      <strong className="text-emerald-400 text-sm">{gameScore} Pts</strong>
                    </div>

                    <button
                      onClick={handleBeatMatchHit}
                      disabled={!isDholPlaying}
                      className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-black text-xs active:scale-95 transition"
                    >
                      HIT BEAT!
                    </button>
                  </div>
                </div>
              </div>

              {/* 5 Dance Styles Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {DANCE_STEPS.map((step) => (
                  <div
                    key={step.id}
                    className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                        {step.origin}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-purple-300">
                        {step.difficulty}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white">{step.title}</h4>
                    <p className="text-xs text-slate-300 font-medium italic">"{step.cues}"</p>

                    <div className="space-y-1.5 pt-2 border-t border-white/5 text-[11px] text-slate-400">
                      {step.countsBreakdown.map((c, idx) => (
                        <p key={idx} className="leading-relaxed">{c}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AIR MUSIC SUB-PANE */}
          {funSubTab === 'music' && (
            <div className="space-y-6">
              {/* Music Mode Switcher: Air Chords vs Sargam Keys */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block">
                    Interactive Sound Synthesis Studio
                  </span>
                  <h3 className="text-xl font-bold text-white">Air Chords &amp; Sargam Synthesizer</h3>
                </div>

                <div className="flex flex-wrap items-center p-1 rounded-2xl bg-white/[0.04] border border-white/10 text-xs gap-1">
                  <button
                    onClick={() => {
                      setAirMusicMode('air-scale');
                      if (airChordCameraState !== 'running') {
                        startAirChordCamera();
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                      airMusicMode === 'air-scale'
                        ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Air Scale Piano (Play Songs)</span>
                  </button>

                  <button
                    onClick={() => {
                      setAirMusicMode('air-chords');
                      if (airChordCameraState !== 'running') {
                        startAirChordCamera();
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                      airMusicMode === 'air-chords'
                        ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5 text-purple-300" />
                    <span>Air Chords (Fingers)</span>
                  </button>

                  <button
                    onClick={() => {
                      stopAirChordCamera();
                      setAirMusicMode('scale-keys');
                    }}
                    className={`px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                      airMusicMode === 'scale-keys'
                        ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>Keyboard &amp; Scale Only</span>
                  </button>
                </div>
              </div>

              {/* WEBCAM MODES: AIR SCALE PIANO OR AIR CHORDS */}
              {(airMusicMode === 'air-scale' || airMusicMode === 'air-chords') && (
                <div className="space-y-6">
                  {/* Camera & Overlay Area */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl aspect-[4/3] flex items-center justify-center">
                        <video
                          ref={airChordVideoRef}
                          playsInline
                          autoPlay
                          muted
                          className="absolute inset-0 w-full h-full object-contain z-0 scale-x-[-1]"
                        />
                        <canvas
                          ref={airChordCanvasRef}
                          className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10 scale-x-[-1]"
                        />

                        {/* Standby overlay */}
                        {airChordCameraState !== 'running' && airChordCameraState !== 'paused' && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/85 backdrop-blur-sm z-10">
                            <div className="w-16 h-16 rounded-2xl bg-[#7b39fc]/20 border border-[#7b39fc]/30 flex items-center justify-center text-[#c084fc] mb-4">
                              <Camera className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-1">
                              {airMusicMode === 'air-scale'
                                ? 'Air Scale Piano Standby'
                                : 'Air Chords Camera Standby'}
                            </h3>
                            <p className="text-xs text-slate-400 max-w-sm mb-5">
                              {airMusicMode === 'air-scale'
                                ? 'Glide your index finger left-to-right across the 8 on-screen Sargam keys (Sa to Sa\') to play melodies cleanly on the selected scale!'
                                : 'Raise 1 to 5 fingers towards your camera to trigger stabilized, zero-glitch polyphonic chords.'}
                            </p>
                            <button
                              onClick={startAirChordCamera}
                              className="btn-purple px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#7b39fc]/30"
                            >
                              Start {airMusicMode === 'air-scale' ? 'Air Scale' : 'Air Chords'} Camera
                            </button>
                          </div>
                        )}

                        {/* Loading */}
                        {airChordLoading && (
                          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                            <RefreshCw className="w-8 h-8 text-[#a855f7] animate-spin mb-3" />
                            <p className="text-xs font-semibold text-slate-200">
                              Loading Hand Landmarker...
                            </p>
                          </div>
                        )}

                        {/* Error */}
                        {airChordCameraError && (
                          <div className="absolute inset-x-4 top-4 z-30 p-4 rounded-2xl bg-red-950/90 border border-red-500/50 text-red-200 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                            <div className="text-xs flex-1">
                              <strong className="block text-white font-bold mb-0.5">Camera Error</strong>
                              {airChordCameraError}
                            </div>
                            <button
                              onClick={startAirChordCamera}
                              className="px-3 py-1 rounded-lg bg-red-800 text-white font-bold text-[11px] hover:bg-red-700"
                            >
                              Retry
                            </button>
                          </div>
                        )}

                        {/* Top Badges */}
                        <div className="absolute top-4 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${airChordCameraState === 'running' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                              {airChordCameraState.toUpperCase()}
                            </span>
                            {airChordCameraState === 'running' && (
                              <span className="px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[11px] font-mono text-purple-300">
                                {airChordFps} FPS
                              </span>
                            )}
                            <span className="px-3 py-1 rounded-full bg-[#7b39fc]/35 backdrop-blur-md border border-[#7b39fc]/40 text-[11px] font-bold text-white capitalize">
                              {selectedInstrument} • {currentScaleDef.name.split(' ')[0]}
                            </span>
                          </div>

                          <PrivacyBadge />
                        </div>

                        {/* Bottom Live Indicator HUD */}
                        {airChordCameraState === 'running' && (
                          <div className="absolute bottom-4 inset-x-4 z-20 flex items-center justify-between gap-3 p-3 rounded-2xl bg-black/75 backdrop-blur-md border border-white/10">
                            {airMusicMode === 'air-scale' ? (
                              <>
                                <div className="flex items-center gap-2.5">
                                  <span className="text-xl">🎹</span>
                                  <div>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Active Scale Note</span>
                                    <strong className="text-sm font-black text-white">
                                      {activeAirNoteIndex >= 0
                                        ? `${currentScaleDef.sargam[activeAirNoteIndex]} (${currentScaleDef.western[activeAirNoteIndex]})`
                                        : 'Move Index Finger Across Keys'}
                                    </strong>
                                  </div>
                                </div>
                                {isSongPracticeActive && activeSong.steps[songStepIndex] && (
                                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400 text-right">
                                    <span className="text-[10px] text-amber-300 font-bold uppercase block">Next Song Note</span>
                                    <strong className="text-sm font-black text-white">
                                      {currentScaleDef.sargam[activeSong.steps[songStepIndex].noteIndex]}
                                    </strong>
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                <div className="flex items-center gap-2.5">
                                  <span className="text-2xl">
                                    {detectedFingersCount === 1 ? '☝️' : detectedFingersCount === 2 ? '✌️' : detectedFingersCount === 3 ? '🤟' : detectedFingersCount === 4 ? '🖖' : detectedFingersCount === 5 ? '🖐️' : '✊'}
                                  </span>
                                  <div>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Fingers Raised</span>
                                    <strong className="text-sm font-black text-white">{detectedFingersCount} Finger{detectedFingersCount !== 1 ? 's' : ''}</strong>
                                  </div>
                                </div>

                                {activeChordPlayed ? (
                                  <div className="px-4 py-1.5 rounded-xl bg-[#7b39fc]/30 border border-[#7b39fc] text-right">
                                    <span className="text-[10px] text-purple-200 font-bold uppercase block">Active Chord</span>
                                    <strong className="text-sm font-black text-white">{activeChordPlayed.name} ({activeChordPlayed.notes.join(' • ')})</strong>
                                  </div>
                                ) : (
                                  <div className="text-xs text-slate-400 italic">
                                    Raise 1-5 fingers to trigger chord
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Control Bar + Camera Switcher */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex-1">
                          <StopControlBar
                            state={airChordCameraState}
                            onStart={startAirChordCamera}
                            onPause={pauseAirChordCamera}
                            onResume={resumeAirChordCamera}
                            onStop={stopAirChordCamera}
                          />
                        </div>
                        <div className="p-2 rounded-2xl bg-white/[0.03] border border-white/10">
                          <CameraSelector
                            onSelectCamera={() => {
                              if (airChordCameraState === 'running') {
                                stopAirChordCamera();
                                setTimeout(startAirChordCamera, 100);
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right 1 Col: Instrument, Scale & Trigger Controls */}
                    <div className="space-y-4">
                      {/* Instrument Timbre Selector */}
                      <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-3">
                        <label className="text-xs text-slate-400 font-bold block">
                          Synthesizer Instrument:
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['piano', 'harmonium', 'bansuri', 'synth'] as const).map((inst) => (
                            <button
                              key={inst}
                              onClick={() => setSelectedInstrument(inst)}
                              className={`py-2 rounded-xl text-xs font-bold capitalize transition border ${
                                selectedInstrument === inst
                                  ? 'bg-[#7b39fc] border-[#7b39fc] text-white shadow-md shadow-[#7b39fc]/30'
                                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                              }`}
                            >
                              {inst}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Active Scale Selector */}
                      <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-3">
                        <label className="text-xs text-slate-400 font-bold block">
                          Musical Scale / Raga:
                        </label>
                        <select
                          value={selectedScale}
                          onChange={(e) => setSelectedScale(e.target.value as any)}
                          className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7b39fc]"
                        >
                          {Object.values(SCALES).map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>

                        {airMusicMode === 'air-scale' && (
                          <div className="pt-2 space-y-1.5">
                            <span className="text-[11px] text-slate-400 font-bold block">
                              Webcam Trigger Style:
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={() => setAirTriggerMode('glide')}
                                className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                                  airTriggerMode === 'glide'
                                    ? 'bg-emerald-600/80 border-emerald-400 text-white'
                                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                                }`}
                              >
                                Touchless Glide
                              </button>
                              <button
                                onClick={() => setAirTriggerMode('pinch')}
                                className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                                  airTriggerMode === 'pinch'
                                    ? 'bg-emerald-600/80 border-emerald-400 text-white'
                                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                                }`}
                              >
                                Pinch to Pluck
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Stabilized Info */}
                      <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-2 text-xs text-slate-300">
                        <strong className="text-white block font-bold">
                          {airMusicMode === 'air-scale' ? 'How to Play Songs in Air:' : 'Zero-Glitch Chord Engine:'}
                        </strong>
                        <p className="leading-relaxed text-slate-400">
                          {airMusicMode === 'air-scale'
                            ? 'Point your index finger across the 8 columns (Sa → Sa\') to play melodies cleanly on the active scale, or tap keys A–K on your keyboard!'
                            : '3-frame finger smoothing + Web Audio dynamics compressor prevents chord jitter and audio distortion.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Chord Guide Map (only in air-chords) */}
                  {airMusicMode === 'air-chords' && (
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                        Polyphonic Chord Map (1 to 5 Fingers):
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                        {Object.values(AIR_CHORDS).map((chord) => {
                          const isCurrent = detectedFingersCount === chord.fingers;
                          return (
                            <div
                              key={chord.fingers}
                              style={{
                                borderColor: isCurrent ? chord.color : 'rgba(255, 255, 255, 0.08)',
                                background: isCurrent ? `${chord.color}18` : 'rgba(255, 255, 255, 0.02)'
                              }}
                              className={`p-4 rounded-2xl border text-center transition-all duration-150 ${
                                isCurrent ? 'scale-105 shadow-xl shadow-[#7b39fc]/30 ring-2 ring-[#7b39fc]' : ''
                              }`}
                            >
                              <div className="text-2xl mb-1">
                                {chord.fingers === 1 ? '☝️' : chord.fingers === 2 ? '✌️' : chord.fingers === 3 ? '🤟' : chord.fingers === 4 ? '🖖' : '🖐️'}
                              </div>
                              <div className="text-xs font-bold text-slate-400">{chord.fingers} Finger{chord.fingers > 1 ? 's' : ''}</div>
                              <div className="text-sm font-black text-white mt-0.5">{chord.name}</div>
                              <div className="text-[10px] text-purple-300 font-mono mt-1">{chord.notes.join(' • ')}</div>
                              <button
                                onClick={() => {
                                  airMusicEngine.init();
                                  airMusicEngine.playPolyphonicChord(chord.fingers, selectedInstrument);
                                  setActiveChordPlayed(chord);
                                }}
                                className="mt-2.5 w-full py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-bold text-slate-300 hover:text-white transition"
                              >
                                Strike Chord
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SHARED INTERACTIVE SARGAM PIANO, KEYBOARD & SONG PRACTICE TUTOR */}
              <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-5">
                {airMusicMode === 'scale-keys' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Instrument */}
                    <div>
                      <label className="text-xs text-slate-400 font-bold block mb-1.5">
                        Synthesizer Instrument:
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {(['piano', 'harmonium', 'bansuri', 'synth'] as const).map((inst) => (
                          <button
                            key={inst}
                            onClick={() => setSelectedInstrument(inst)}
                            className={`py-2 rounded-xl text-xs font-bold capitalize transition border ${
                              selectedInstrument === inst
                                ? 'bg-[#7b39fc] border-[#7b39fc] text-white'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                          >
                            {inst}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Scale */}
                    <div>
                      <label className="text-xs text-slate-400 font-bold block mb-1.5">
                        Indian Raga Scale (Appendix E):
                      </label>
                      <select
                        value={selectedScale}
                        onChange={(e) => setSelectedScale(e.target.value as any)}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7b39fc]"
                      >
                        {Object.values(SCALES).map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Audio Waveform Visualizer */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>Web Audio Live Oscilloscope (Compressor Protected)</span>
                    <span>Scale: {currentScaleDef.name}</span>
                  </div>
                  <canvas
                    ref={waveformCanvasRef}
                    width={500}
                    height={56}
                    className="w-full h-14 bg-black/50 rounded-xl border border-white/5"
                  />
                </div>

                {/* Air Piano Sargam Keys (8 Keys: Click, Touch, or Keys A-K / 1-8) */}
                <div className="pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                      8-Key Scale Piano (Click, Webcam Air Glide, or Keys A S D F G H J K):
                    </span>
                    <span className="text-[11px] text-purple-300 font-mono">
                      Keys: A–K or 1–8
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {currentScaleDef.sargam.map((note, idx) => {
                      const shortcutKeys = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'];
                      const isActive = activeAirNoteIndex === idx;
                      const isSongTarget =
                        isSongPracticeActive && activeSong.steps[songStepIndex]?.noteIndex === idx;

                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            airMusicEngine.triggerKeyWithDebounce(idx);
                            handlePlayedScaleNote(idx);
                          }}
                          className={`py-5 rounded-2xl border transition text-center shadow-lg group relative ${
                            isActive
                              ? 'bg-[#7b39fc] border-white scale-95 shadow-[#7b39fc]/50'
                              : isSongTarget
                              ? 'bg-amber-500/25 border-amber-400 ring-2 ring-amber-400/70 animate-pulse'
                              : 'bg-gradient-to-b from-white/10 to-white/5 border-white/15 hover:border-[#7b39fc] hover:from-[#7b39fc]/30 active:scale-95'
                          }`}
                        >
                          <span className="text-[9px] font-mono text-slate-400 absolute top-1.5 right-2">
                            {shortcutKeys[idx]}
                          </span>
                          <span className="text-lg font-black text-white block">
                            {note}
                          </span>
                          <span className="text-[10px] text-slate-300 font-mono block mt-1">
                            {currentScaleDef.western[idx]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Song Player & Follow-Along Practice Tutor */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <strong className="text-sm font-bold text-white block">
                        Play-Along Song Tutor (Follow Highlighted Keys)
                      </strong>
                      <span className="text-xs text-slate-400">
                        Pick a song and play each glowing note with your hand in the air, keyboard (A–K), or mouse!
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={selectedSongId}
                        onChange={(e) => {
                          stopDemoPlayback();
                          setSelectedSongId(e.target.value);
                          setSongStepIndex(0);
                        }}
                        className="bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7b39fc]"
                      >
                        {SONG_LIBRARY.map((song) => (
                          <option key={song.id} value={song.id}>
                            {song.title}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => {
                          if (isDemoPlaying) {
                            stopDemoPlayback();
                          } else {
                            playSongDemo();
                          }
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold ${
                          isDemoPlaying
                            ? 'bg-red-600 hover:bg-red-500 text-white'
                            : 'bg-white/10 hover:bg-white/20 text-white'
                        }`}
                      >
                        {isDemoPlaying ? 'Stop Demo' : 'Listen Demo'}
                      </button>

                      <button
                        onClick={() => {
                          stopDemoPlayback();
                          setSelectedScale(activeSong.scale);
                          airMusicEngine.setScale(activeSong.scale);
                          setSongStepIndex(0);
                          setIsSongPracticeActive((v) => !v);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold ${
                          isSongPracticeActive
                            ? 'bg-amber-500 text-black'
                            : 'btn-purple'
                        }`}
                      >
                        {isSongPracticeActive ? 'Stop Practice' : 'Practice Step-by-Step'}
                      </button>
                    </div>
                  </div>

                  {/* Visual Note Sequence Strip */}
                  <div className="flex flex-wrap gap-1.5">
                    {activeSong.steps.map((st, sIdx) => {
                      const isDone = isSongPracticeActive && sIdx < songStepIndex;
                      const isCurrent = isSongPracticeActive && sIdx === songStepIndex;
                      return (
                        <span
                          key={sIdx}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                            isCurrent
                              ? 'bg-amber-400 text-black scale-105 shadow-md'
                              : isDone
                              ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                              : 'bg-white/5 text-slate-400 border border-white/5'
                          }`}
                        >
                          {st.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Selected Asana Detail Modal */}
      {selectedAsana && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#100b1e] border border-white/10 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block mb-1">
                  {selectedAsana.meaning}
                </span>
                <h3 className="text-xl font-bold text-white">{selectedAsana.name}</h3>
                <p className="text-xs text-[#a855f7] font-semibold">{selectedAsana.sanskritName}</p>
              </div>
              <button
                onClick={() => setSelectedAsana(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300">
              <p className="text-slate-200 text-sm leading-relaxed">{selectedAsana.description}</p>

              {/* Reference Asana Poster View */}
              <div
                onClick={() => setShowPosterModal(true)}
                className="cursor-pointer rounded-2xl bg-[#0d0818] border border-white/10 overflow-hidden relative group"
              >
                <img
                  src="/images/yoga-asanas-poster.jpg"
                  alt={`${selectedAsana.name} Reference Poster`}
                  className="w-full max-h-[300px] object-contain mx-auto group-hover:scale-[1.02] transition-transform"
                />
                <div className="px-3 py-2 bg-black/75 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="text-amber-200 font-bold">Asana #{selectedAsana.id}: {selectedAsana.name}</span>
                  <span className="text-purple-300">Click to Expand Full Poster ↗</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#7b39fc]/10 border border-[#7b39fc]/30">
                <strong className="text-xs text-[#c084fc] block mb-1">💨 Saans ka niyam:</strong>
                <p className="text-xs text-white leading-relaxed">{selectedAsana.breathingRule}</p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white mb-2">Key Health Benefits:</h4>
                <ul className="list-disc list-inside space-y-1 pl-1 text-slate-300">
                  {selectedAsana.benefits.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-red-400 mb-2">Savdhani / Precautions:</h4>
                <ul className="list-disc list-inside space-y-1 pl-1 text-red-300">
                  {selectedAsana.precautions.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 border-t border-white/5 flex items-center justify-between">
              <a
                href={selectedAsana.youtubeSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-slate-400 hover:text-white underline font-medium"
              >
                Open on YouTube ↗
              </a>

              <button
                onClick={() => setSelectedAsana(null)}
                className="btn-purple px-5 py-2 rounded-xl text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Yoga Poster Lightbox Modal */}
      {showPosterModal && (
        <div
          onClick={() => setShowPosterModal(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#100b1e] border border-white/15 rounded-3xl max-w-5xl w-full p-4 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">12 Classical Hatha Yoga Asanas Poster</h3>
                <p className="text-xs text-slate-400">Reference alignment silhouettes &amp; Sanskrit names</p>
              </div>
              <button
                onClick={() => setShowPosterModal(false)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden bg-[#0d0818] border border-white/10 flex items-center justify-center">
              <img
                src="/images/yoga-asanas-poster.jpg"
                alt="12 Classical Hatha Yoga Asanas Full Reference Poster"
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
