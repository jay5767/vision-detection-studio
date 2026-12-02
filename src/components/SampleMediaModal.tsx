import React from 'react';
import { Image, Upload, X, Sparkles } from 'lucide-react';

interface SampleMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSample: (imageUrl: string) => void;
  onUploadCustom: (file: File) => void;
}

const PRESET_SAMPLES = [
  {
    title: 'Portrait Face',
    category: 'Face & Mesh',
    desc: 'Clear facial portrait with expressions',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=640&q=80'
  },
  {
    title: 'Hand Gesture (Peace)',
    category: 'Hand & Gesture',
    desc: 'Clear hand sign and finger positions',
    url: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&w=640&q=80'
  },
  {
    title: 'Athletic Pose',
    category: 'Pose & Holistic',
    desc: 'Full body athletic posture for skeleton tracking',
    url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=640&q=80'
  },
  {
    title: 'Workspace & Objects',
    category: 'Objects & Classification',
    desc: 'Desk with laptop, smartphone, coffee cup, chair',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=640&q=80'
  }
];

export const SampleMediaModal: React.FC<SampleMediaModalProps> = ({
  isOpen,
  onClose,
  onSelectSample,
  onUploadCustom
}) => {
  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadCustom(file);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div
        style={{
          borderRadius: '24px',
          backdropFilter: 'blur(16px)',
          background: 'rgba(20, 15, 35, 0.95)',
          border: '1.5px solid rgba(255, 255, 255, 0.12)',
          fontFamily: "'Manrope', sans-serif"
        }}
        className="w-full max-w-2xl p-6 shadow-2xl space-y-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#7b39fc] flex items-center justify-center text-white shadow-sm">
              <Image className="w-4 h-4" />
            </div>
            <h2
              style={{ fontFamily: "'Inter', sans-serif" }}
              className="text-base font-bold text-white tracking-tight"
            >
              Test Preset or Upload Custom Image
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Custom Upload Drop Area */}
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 hover:border-[#7b39fc] rounded-2xl cursor-pointer bg-white/[0.02] hover:bg-[#7b39fc]/5 transition group">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-7 h-7 mb-2 text-slate-400 group-hover:text-[#a855f7] transition" />
            <p className="mb-1 text-xs text-slate-200 font-semibold">
              <span className="text-[#c084fc] font-bold">Click to upload</span> or drag and drop
            </p>
            <p className="text-[11px] text-slate-500 font-medium">PNG, JPG, or WebP</p>
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>

        {/* Preset Samples */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-[#a855f7]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Curated Test Bench Presets
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PRESET_SAMPLES.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  onSelectSample(sample.url);
                  onClose();
                }}
                className="group relative flex flex-col rounded-xl overflow-hidden border border-white/10 hover:border-[#7b39fc] text-left transition duration-200 hover:scale-[1.02]"
              >
                <div className="h-28 w-full bg-slate-900 overflow-hidden">
                  <img
                    src={sample.url}
                    alt={sample.title}
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-2.5 bg-black/60">
                  <span className="text-[10px] font-semibold text-[#c084fc] block mb-0.5">
                    {sample.category}
                  </span>
                  <h4 className="text-xs font-bold text-white truncate">
                    {sample.title}
                  </h4>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
