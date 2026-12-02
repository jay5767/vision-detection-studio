import React from 'react';

export const BrandLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; onClick?: () => void }> = ({
  size = 'md',
  onClick
}) => {
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 36 : 28;
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 ${onClick ? 'cursor-pointer hover:opacity-90' : ''}`}
    >
      {/* SVG Eye / Lens Iris Icon */}
      <div className="relative flex items-center justify-center rounded-xl bg-gradient-to-tr from-[#7b39fc] to-[#c084fc] p-[1.5px] shadow-lg shadow-[#7b39fc]/30">
        <div className="bg-black rounded-[10px] p-1.5 flex items-center justify-center">
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outer Lens Ring */}
            <circle cx="16" cy="16" r="13" stroke="#7b39fc" strokeWidth="2.5" />
            {/* Aperture Blades */}
            <path d="M16 3 A13 13 0 0 1 27 10 L19 16 Z" fill="#c084fc" fillOpacity="0.4" />
            <path d="M29 16 A13 13 0 0 1 22 27 L16 19 Z" fill="#7b39fc" fillOpacity="0.6" />
            <path d="M16 29 A13 13 0 0 1 5 22 L13 16 Z" fill="#a855f7" fillOpacity="0.5" />
            <path d="M3 16 A13 13 0 0 1 10 5 L16 13 Z" fill="#c084fc" fillOpacity="0.7" />
            {/* Center Pupil Core */}
            <circle cx="16" cy="16" r="4.5" fill="#ffffff" />
            <circle cx="17.5" cy="14.5" r="1.5" fill="#7b39fc" />
          </svg>
        </div>
      </div>

      {/* Wordmark */}
      <span
        style={{ fontFamily: "'Inter', sans-serif" }}
        className={`font-extrabold tracking-tight text-white ${textSize}`}
      >
        Omni<span className="text-[#a855f7]">Vision</span>
      </span>
    </div>
  );
};
