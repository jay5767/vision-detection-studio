import React from 'react';
import {
  Eye,
  Dumbbell,
  Sparkles,
  Music,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  Award,
  Layers,
  Heart,
  Play
} from 'lucide-react';
import { AppViewId } from '../components/layout/Sidebar';
import { TEAM_MEMBERS } from '../data/teamMembers';

interface HomeViewProps {
  onNavigate: (view: AppViewId) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  return (
    <div
      style={{ fontFamily: "'Manrope', sans-serif" }}
      className="space-y-12 pb-16 text-white"
    >
      {/* 1. Hero Section with Background Video */}
      <section className="relative overflow-hidden rounded-3xl min-h-[580px] p-8 sm:p-12 lg:p-16 border border-white/10 bg-[#000000] shadow-2xl flex flex-col justify-center">
        {/* Background Video (lowest z-index: 0, scaled 120%, centered horizontally, anchored to bottom) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: '120%',
              height: '120%',
              maxWidth: 'none',
              maxHeight: 'none',
              objectFit: 'cover',
              objectPosition: 'center bottom'
            }}
          >
            <source src="/videos/hero-bg.mp4" type="video/mp4" />
            <source
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260215_121759_424f8e9c-d8bd-4974-9567-52709dfb6842.mp4"
              type="video/mp4"
            />
          </video>
        </div>

        {/* Blurred Background Element: pure black #000000, 801x384px, blur 77.5px, z-index: 1 */}
        <div
          className="pointer-events-none"
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            top: '120px',
            width: '801px',
            height: '384px',
            borderRadius: '9999px',
            backgroundColor: '#000000',
            filter: 'blur(77.5px)',
            WebkitFilter: 'blur(77.5px)',
            zIndex: 1
          }}
        />

        {/* Ambient Glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#7b39fc]/20 rounded-full blur-[100px] pointer-events-none z-[1]" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Generation On-Device Edge Computer Vision</span>
          </div>

          <h1
            style={{ fontFamily: "'Inter', sans-serif", letterSpacing: '-1.5px' }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.15]"
          >
            Intelligent Vision, <span className="text-[#a855f7]">AI Fitness</span>, Yoga &amp; Air Music
          </h1>

          <p className="text-base sm:text-lg text-slate-300 font-medium max-w-2xl leading-relaxed">
            A private, browser-native AI suite that tracks movements, auto-counts exercise reps, estimates moods, guides authentic yoga, and turns your hands into musical instruments.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('onboarding')}
              className="btn-purple flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold shadow-xl shadow-[#7b39fc]/25 hover:brightness-110 active:scale-95 transition"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('vision-lab')}
              className="btn-dark-purple flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold border border-white/10 hover:border-[#7b39fc] transition"
            >
              <Play className="w-4 h-4 text-[#c084fc] fill-current" />
              <span>Explore Vision Lab</span>
            </button>
          </div>

          <div className="pt-4 flex items-center gap-3 text-xs text-slate-400 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Private On-Device MediaPipe. Zero video uploaded to any server.</span>
          </div>
        </div>

        {/* Dashboard Preview Image (below hero content) */}
        <div className="relative z-10 pt-10 max-w-4xl">
          <div
            style={{
              borderRadius: '24px',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.1)',
              padding: '16px'
            }}
            className="shadow-2xl"
          >
            <img
              src="/images/dashboard-preview.svg"
              alt="OmniVision AI Platform Dashboard"
              className="w-full h-auto rounded-xl object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. Animated Real-Time Metric Counters */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Cloud Latency', value: '0 ms', sub: '100% In-Browser' },
          { label: 'Real-Time Frame Rate', value: '60 FPS', sub: 'GPU Accelerated' },
          { label: 'Vision Pipelines', value: '5 Edge Models', sub: 'Face, Hands, Objects' },
          { label: 'Workouts & Asanas', value: '25+ Routines', sub: 'Biomechanic Tracking' }
        ].map((stat, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md space-y-1 shadow-lg"
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {stat.value}
            </div>
            <div className="text-xs font-bold text-[#c084fc]">{stat.label}</div>
            <div className="text-[11px] text-slate-400">{stat.sub}</div>
          </div>
        ))}
      </section>

      {/* 3. How It Works Row */}
      <section className="p-8 rounded-3xl bg-white/[0.02] border border-white/10 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs uppercase font-bold tracking-wider text-[#a855f7]">
            Under The Hood
          </span>
          <h2 className="text-2xl font-bold tracking-tight">How OmniVision Works</h2>
          <p className="text-xs text-slate-400">
            Powered by WebAssembly, WebGL, and MediaPipe Vision running natively on your hardware.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {[
            {
              step: '01',
              title: 'Client-Side Model Load',
              desc: 'High-performance TF Lite and MediaPipe Task models load directly into your browser cache with zero cloud dependencies.'
            },
            {
              step: '02',
              title: 'Synchronous Frame Kinematics',
              desc: 'Camera frames are processed synchronously via requestAnimationFrame to track 33 body points and 478 face mesh coordinates.'
            },
            {
              step: '03',
              title: 'Biomechanical & Audio Feedback',
              desc: 'Angular trigonometry calculates joint angles, counts reps, classifies gestures, and triggers Web Audio synthesis in real time.'
            }
          ].map((item, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
              <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-[#7b39fc]/20 text-[#c084fc] border border-[#7b39fc]/30">
                {item.step}
              </span>
              <h3 className="text-sm font-bold text-white pt-2">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Featured Core Pillars Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Featured Pillars</h2>
            <p className="text-xs text-slate-400">Discover all interactive capabilities</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card 1: Vision Lab */}
          <div
            onClick={() => onNavigate('vision-lab')}
            className="group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#7b39fc] transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc] group-hover:scale-105 transition-transform">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                Vision Lab (5 Pipelines)
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Explore Face Detector with live Mood estimation, 478-point mesh, Gesture dictionary &amp; challenge, 21-joint Hand tracker, and Object detector.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-[#c084fc] gap-1.5">
              <span>Launch Vision Lab</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 2: Fitness Coach */}
          <div
            onClick={() => onNavigate('fitness')}
            className="group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#7b39fc] transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc] group-hover:scale-105 transition-transform">
                <Dumbbell className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                AI Fitness Gym &amp; Rep Counter
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated rep tracking for Squats, Push-ups, and Bicep Curls with animated form demonstrator, vocal feedback, and 12-exercise library.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-[#c084fc] gap-1.5">
              <span>Start Workout Coach</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 3: Yoga & Pranayama */}
          <div
            onClick={() => onNavigate('extras')}
            className="group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#7b39fc] transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc] group-hover:scale-105 transition-transform">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                Yoga &amp; Pranayama Studio
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                12 authentic asanas with Hinglish cues, animated breathing trainer circle for Anulom Vilom &amp; Kapalbhati, and a guided 15-minute player.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-[#c084fc] gap-1.5">
              <span>Practice Yoga</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 4: Dance Party */}
          <div
            onClick={() => onNavigate('extras')}
            className="group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#7b39fc] transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc] group-hover:scale-105 transition-transform">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                Dance Steps &amp; Dhol Beat Trainer
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Learn Bhangra, Garba, and Bollywood basics with step breakdowns, synthesized Web Audio dhol beats, and interactive beat-matching game.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-[#c084fc] gap-1.5">
              <span>Join Dance Party</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 5: Air Music */}
          <div
            onClick={() => onNavigate('extras')}
            className="group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#7b39fc] transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc] group-hover:scale-105 transition-transform">
                <Music className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                Air Music (Hawa Mein Sangeet)
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Play Air Piano, Finger Notes, and Theremin in Indian sargam and Bilawal / Yaman scales with real-time waveform visualizers.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-[#c084fc] gap-1.5">
              <span>Play Air Music</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 6: Health Tools */}
          <div
            onClick={() => onNavigate('tools')}
            className="group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#7b39fc] transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc] group-hover:scale-105 transition-transform">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                Calculators &amp; HIIT Timer
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Precision BMI calculator, TDEE daily calorie planner, audio interval timer for circuit workouts, and session history tracking.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-[#c084fc] gap-1.5">
              <span>Open Tools</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* 5. About the Creators */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white/[0.02] border border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-[#c084fc]">
              About Section
            </span>
            <h2 className="text-2xl font-bold tracking-tight">Creators &amp; Engineering Team</h2>
          </div>
          <button
            onClick={() => onNavigate('services')}
            className="text-xs font-bold text-[#c084fc] hover:text-white flex items-center gap-1 w-fit"
          >
            <span>Full Team &amp; Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.id}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3.5"
            >
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/15 shrink-0 bg-black/60">
                <img
                  src={member.photoUrl}
                  alt={member.name}
                  className={`w-full h-full ${member.avatarObjectClass}`}
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">{member.name}</h3>
                <p className="text-[11px] text-[#c084fc] font-semibold truncate">{member.role}</p>
                <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Closing Call-To-Action */}
      <section className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#2b2344] via-[#1c1432] to-[#120c24] border border-[#7b39fc]/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready to Experience Edge Vision AI?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-medium">
            No signup required to test. Completely private, free to use, and runs 100% in your browser.
          </p>
        </div>
        <button
          onClick={() => onNavigate('onboarding')}
          className="btn-purple px-8 py-3.5 rounded-xl text-sm font-bold shadow-xl shrink-0"
        >
          Get Started Now
        </button>
      </section>

      {/* 6. Built By Team Strip */}
      <footer className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-medium">
        <div>
          <span>Crafted with pride by </span>
          <span className="text-white font-bold">Ashutosh Pandey</span>,{' '}
          <span className="text-white font-bold">Arin Badgujar</span>, and{' '}
          <span className="text-white font-bold">Anshika Gupta</span>.
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>© 2026 OmniVision AI</span>
          <span>•</span>
          <span>MediaPipe Tasks Vision</span>
          <span>•</span>
          <span className="text-emerald-400 font-semibold">100% On-Device</span>
        </div>
      </footer>
    </div>
  );
};
