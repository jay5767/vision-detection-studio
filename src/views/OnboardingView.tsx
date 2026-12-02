import React, { useState } from 'react';
import {
  Sparkles,
  Target,
  Dumbbell,
  Heart,
  Music,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Play
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppViewId } from '../components/layout/Sidebar';

interface OnboardingViewProps {
  onNavigate: (view: AppViewId, extraTab?: string) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onNavigate }) => {
  const [step, setStep] = useState<number>(1);
  const [goal, setGoal] = useState<string>('fitness');
  const [level, setLevel] = useState<string>('beginner');
  const [frequency, setFrequency] = useState<string>('daily');
  const [isGenerated, setIsGenerated] = useState<boolean>(false);

  const handleComplete = () => {
    setIsGenerated(true);
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
  };

  const scheduleDays = [
    { day: 'Day 1 (Mon)', focus: 'Full Body Assessment', activity: 'Squats AI Coach (3 sets) + Tadasana posture check', view: 'fitness' },
    { day: 'Day 2 (Tue)', focus: 'Breathwork & Core', activity: 'Anulom Vilom Pranayama (10 mins) + Plank hold', view: 'extras', tab: 'pranayama' },
    { day: 'Day 3 (Wed)', focus: 'Upper Body Conditioning', activity: 'Push-ups Live Coach + Bicep curls practice', view: 'fitness' },
    { day: 'Day 4 (Thu)', focus: 'Cultural Rhythm & Cardio', activity: 'Bhangra Dhol Beat matching + 5-min Dance Party', view: 'extras', tab: 'fun-zone' },
    { day: 'Day 5 (Fri)', focus: 'Posture & Flexibility', activity: '12-Step Guided Asana Routine (15 mins)', view: 'extras', tab: 'routine' },
    { day: 'Day 6 (Sat)', focus: 'Computer Vision Exploration', activity: 'Gesture Recognizer Challenge & Air Piano jam', view: 'vision-lab' },
    { day: 'Day 7 (Sun)', focus: 'Rest & Deep Restoration', activity: 'Bhramari Pranayama + Savasana deep relaxation', view: 'extras', tab: 'pranayama' }
  ];

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="max-w-3xl mx-auto space-y-8 pb-16 text-white pt-4">
      {/* Wizard Progress Indicator */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-400">
        <span className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#a855f7]" />
          <span>Personalized AI Plan Generator</span>
        </span>
        <span className="font-mono text-purple-300">
          {isGenerated ? 'Complete' : `Step ${step} of 3`}
        </span>
      </div>

      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
        <div
          style={{ width: isGenerated ? '100%' : `${(step / 3) * 100}%` }}
          className="h-full bg-gradient-to-r from-[#7b39fc] to-[#a855f7] rounded-full transition-all duration-300"
        />
      </div>

      {!isGenerated ? (
        <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          {/* STEP 1: Main Goal */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block mb-1">
                  Step 1
                </span>
                <h2 className="text-2xl font-black text-white">What is your primary goal?</h2>
                <p className="text-xs text-slate-300 mt-1">We will tailor your routine and tools accordingly.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'fitness',
                    title: 'Fitness & Rep Counting',
                    desc: 'Accurate camera tracking for Squats, Push-ups, and home workouts.',
                    icon: Dumbbell
                  },
                  {
                    id: 'yoga',
                    title: 'Yoga & Mindful Breathing',
                    desc: 'Traditional asanas, Saans ka niyam, and calming Pranayama biofeedback.',
                    icon: Heart
                  },
                  {
                    id: 'dance',
                    title: 'Dance & Air Music',
                    desc: 'Bhangra beats, Garba steps, and playing songs with hand gestures.',
                    icon: Music
                  },
                  {
                    id: 'vision',
                    title: 'Computer Vision Exploration',
                    desc: 'Test 478 face meshes, custom gesture classifiers, and object recognition.',
                    icon: Target
                  }
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = goal === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setGoal(item.id)}
                      className={`p-5 rounded-2xl border text-left transition flex items-start gap-4 ${
                        isSelected
                          ? 'bg-[#7b39fc]/20 border-[#7b39fc] shadow-lg shadow-[#7b39fc]/20'
                          : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#c084fc] shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <strong className="text-sm font-bold text-white block">{item.title}</strong>
                        <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="btn-purple px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#7b39fc]/25"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Experience Level */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block mb-1">
                  Step 2
                </span>
                <h2 className="text-2xl font-black text-white">What is your current experience level?</h2>
                <p className="text-xs text-slate-300 mt-1">Select your starting comfort level.</p>
              </div>

              <div className="space-y-3">
                {[
                  { id: 'beginner', title: 'Beginner / Starting Fresh', desc: 'Need guided form cues, gentle yoga stretches, and basic 5-10 rep sets.' },
                  { id: 'intermediate', title: 'Intermediate / Regular Activity', desc: 'Comfortable with standard workouts; looking for rep counting and 15-min routines.' },
                  { id: 'advanced', title: 'Advanced / Daily Athlete', desc: 'Looking for high-tempo interval circuits, deep asanas, and speed gesture tests.' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setLevel(item.id)}
                    className={`w-full p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                      level === item.id
                        ? 'bg-[#7b39fc]/20 border-[#7b39fc]'
                        : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <strong className="text-sm font-bold text-white block">{item.title}</strong>
                      <span className="text-xs text-slate-400 mt-0.5 block">{item.desc}</span>
                    </div>
                    {level === item.id && <CheckCircle2 className="w-5 h-5 text-[#a855f7] shrink-0" />}
                  </button>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  onClick={() => setStep(3)}
                  className="btn-purple px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#7b39fc]/25"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Frequency */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block mb-1">
                  Step 3
                </span>
                <h2 className="text-2xl font-black text-white">How often do you want to practice?</h2>
                <p className="text-xs text-slate-300 mt-1">Consistency creates sustainable wellness habits.</p>
              </div>

              <div className="space-y-3">
                {[
                  { id: 'light', title: '2 to 3 Days per Week', desc: 'Perfect for busy schedules. Balanced routine covering fitness and breathwork.' },
                  { id: 'regular', title: '4 to 5 Days per Week', desc: 'Ideal for steady conditioning, fat loss, and muscle tone improvement.' },
                  { id: 'daily', title: 'Daily 15-Minute Habit', desc: 'Short, focused daily sessions that compound into transformative mental clarity.' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setFrequency(item.id)}
                    className={`w-full p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                      frequency === item.id
                        ? 'bg-[#7b39fc]/20 border-[#7b39fc]'
                        : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <strong className="text-sm font-bold text-white block">{item.title}</strong>
                      <span className="text-xs text-slate-400 mt-0.5 block">{item.desc}</span>
                    </div>
                    {frequency === item.id && <CheckCircle2 className="w-5 h-5 text-[#a855f7] shrink-0" />}
                  </button>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  onClick={handleComplete}
                  className="btn-purple px-7 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xl shadow-[#7b39fc]/30"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate My 7-Day Plan</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Generated 7-Day Plan */
        <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                Plan Ready &amp; Synchronized
              </span>
              <h2 className="text-2xl font-black text-white">Your Personalized 7-Day Roadmap</h2>
              <p className="text-xs text-slate-400">Customized for {level} level • {frequency} cadence</p>
            </div>

            <button
              onClick={() => setIsGenerated(false)}
              className="px-3 py-1.5 rounded-xl bg-white/5 text-slate-300 hover:text-white text-xs font-bold self-start sm:self-auto"
            >
              Change Preferences
            </button>
          </div>

          <div className="space-y-3">
            {scheduleDays.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#7b39fc]/40 transition"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-purple-300">{item.day}:</span>
                    <strong className="text-sm font-bold text-white">{item.focus}</strong>
                  </div>
                  <p className="text-xs text-slate-400">{item.activity}</p>
                </div>

                <button
                  onClick={() => onNavigate(item.view as any, item.tab)}
                  className="btn-purple px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 self-start sm:self-auto shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Launch</span>
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs text-slate-400">All sessions are private and run 100% locally.</span>
            <button
              onClick={() => onNavigate('home')}
              className="px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold"
            >
              Go to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
