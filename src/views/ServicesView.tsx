import React from 'react';
import {
  Layers,
  Eye,
  ScanFace,
  Dumbbell,
  ThumbsUp,
  Boxes,
  Heart,
  Wind,
  Music,
  ShieldCheck,
  Zap,
  Cpu,
  ArrowRight
} from 'lucide-react';
import { AppViewId } from '../components/layout/Sidebar';

interface ServicesViewProps {
  onNavigate: (view: AppViewId) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({ onNavigate }) => {
  const services = [
    {
      id: 'vision-lab',
      icon: Eye,
      title: 'Edge Computer Vision Pipelines',
      badge: '5 Live Models',
      desc: 'Hardware-accelerated on-device deep learning pipelines for real-time facial bounding boxes, 478 3D mesh points, 21 hand joints, and 80+ object classes.',
      actionView: 'vision-lab' as AppViewId
    },
    {
      id: 'mood',
      icon: ScanFace,
      title: 'Dual Facial Emotion AI',
      badge: 'FACS Blendshapes',
      desc: 'BlazeFace combined with 52 facial blendshapes to estimate Happy, Angry, Sad, Crying, Surprised, and Neutral expressions with 60-second live trendlines.',
      actionView: 'vision-lab' as AppViewId
    },
    {
      id: 'fitness',
      icon: Dumbbell,
      title: 'Biomechanics & Rep Counting',
      badge: 'Pose Kinematics',
      desc: 'Real-time skeletal joint angle calculation tracking Squats, Push-ups, and Bicep Curls with animated avatar demonstrators and voice encouragement.',
      actionView: 'fitness' as AppViewId
    },
    {
      id: 'gestures',
      icon: ThumbsUp,
      title: '15+ Sign Gesture Classifier',
      badge: 'Custom Rules',
      desc: 'Custom rule-based geometric gesture recognition for Peace, Thumbs Up, Namaste, Heart sign, Rock On, and interactive 5-second reaction games.',
      actionView: 'vision-lab' as AppViewId
    },
    {
      id: 'objects',
      icon: Boxes,
      title: 'EfficientDet Object Localization',
      badge: 'COCO 80+ Classes',
      desc: 'Client-side object localization identifying everyday items, phones, computers, and people with bounding boxes and live count statistics.',
      actionView: 'vision-lab' as AppViewId
    },
    {
      id: 'yoga',
      icon: Heart,
      title: '12-Step Guided Yogic Science',
      badge: 'Authentic Heritage',
      desc: 'Traditional asanas with breathing principles (Saans ka niyam), therapeutic benefits, precautions, and auto-advancing 15-minute guided routines.',
      actionView: 'extras' as AppViewId
    },
    {
      id: 'pranayama',
      icon: Wind,
      title: 'Pranayama Breathing Trainer',
      badge: 'Biofeedback',
      desc: 'Interactive expanding and contracting visual rhythm circles for Anulom Vilom, Kapalbhati, and Bhramari with customizable inhalation-exhalation ratios.',
      actionView: 'extras' as AppViewId
    },
    {
      id: 'music',
      icon: Music,
      title: 'Air Music & Dhol Beat Studio',
      badge: 'Web Audio Synth',
      desc: 'Interactive Sargam keys (Sa Re Ga Ma), Indian scales (Bilawal, Yaman, Bhupali), 4 instrument synthesizers, and live Punjabi Dhol rhythm generator.',
      actionView: 'extras' as AppViewId
    }
  ];

  const team = [
    {
      name: 'Ashutosh Pandey',
      role: 'Lead AI & Systems Engineer',
      bio: 'Architected the in-browser MediaPipe inference pipelines, Web Audio DSP synthesis engine, and privacy-first local state orchestration.',
      badge: 'Core Systems'
    },
    {
      name: 'Arin Badgujar',
      role: 'Full Stack & Vision Architect',
      bio: 'Implemented kinematic joint angle calculation algorithms, custom gesture geometry classifier, and real-time canvas visualization.',
      badge: 'Computer Vision'
    },
    {
      name: 'Anshika Gupta',
      role: 'UI/UX & Creative Engineering Lead',
      bio: 'Designed the glassmorphic dark purple visual design system, authentic Indian cultural assets, and seamless responsive navigation.',
      badge: 'Product Design'
    }
  ];

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-12 pb-16 text-white">
      {/* 1. Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold mb-2">
          <Layers className="w-3.5 h-3.5" />
          <span>Complete Platform Capabilities</span>
        </div>
        <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
          OmniVision Products &amp; Services
        </h1>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl">
          An integrated suite of on-device vision perception, biomechanics, wellness coaching, and interactive audio tools engineered for privacy and performance.
        </p>
      </div>

      {/* 2. Services Grid (8 Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {services.map((svc) => {
          const Icon = svc.icon;
          return (
            <div
              key={svc.id}
              className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col justify-between hover:border-[#7b39fc]/50 hover:bg-white/[0.04] transition group space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-[#7b39fc]/20 border border-[#7b39fc]/30 flex items-center justify-center text-[#c084fc] group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-[#c084fc] bg-[#7b39fc]/10 px-2.5 py-0.5 rounded-full border border-[#7b39fc]/20">
                    {svc.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-[#c084fc] transition-colors">
                  {svc.title}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {svc.desc}
                </p>
              </div>

              <button
                onClick={() => onNavigate(svc.actionView)}
                className="pt-3 border-t border-white/5 text-xs text-[#a855f7] hover:text-purple-300 font-bold flex items-center gap-1.5 transition"
              >
                <span>Launch Feature</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* 3. Engineering Team Section */}
      <div className="p-8 sm:p-10 rounded-3xl border border-white/10 bg-gradient-to-b from-[#140f24] to-[#07050d] space-y-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold text-[#c084fc] uppercase tracking-wider block mb-1">
            Engineered with Passion
          </span>
          <h2 style={{ fontFamily: "'Inter', sans-serif" }} className="text-2xl sm:text-3xl font-extrabold text-white">
            Meet the Engineering Team
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
            OmniVision was designed and engineered from the ground up to demonstrate high-performance client-side computer vision without relying on external cloud APIs or user tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {team.map((member) => (
            <div
              key={member.name}
              className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4 hover:border-[#7b39fc]/40 transition"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#7b39fc] to-[#a855f7] flex items-center justify-center font-bold text-white text-base shadow-lg shadow-[#7b39fc]/20">
                  {member.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                  {member.badge}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{member.name}</h3>
                <p className="text-xs text-[#a855f7] font-semibold mt-0.5">{member.role}</p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
