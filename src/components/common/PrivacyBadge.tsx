import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const PrivacyBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      style={{
        background: 'rgba(123, 57, 252, 0.08)',
        border: '1px solid rgba(123, 57, 252, 0.25)',
        backdropFilter: 'blur(8px)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-purple-200 ${className}`}
    >
      <ShieldCheck className="w-3.5 h-3.5 text-[#c084fc] shrink-0" />
      <span className="font-medium">
        🔒 100% On-Device Privacy: Video is processed locally in your browser and never leaves your device.
      </span>
    </div>
  );
};
