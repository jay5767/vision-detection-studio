import React from 'react';

interface HeroSectionProps {
  onExploreStudio?: () => void;
  onExploreFitness?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreStudio, onExploreFitness }) => {
  return (
    <section
      className="relative w-full overflow-hidden text-white"
      style={{
        backgroundColor: '#000000',
        minHeight: '100vh',
        position: 'relative'
      }}
    >
      {/* 1. Background Video (lowest z-index: 0, scaled 120%, centered horizontally, anchored to bottom) */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 0 }}
      >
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
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260215_121759_424f8e9c-d8bd-4974-9567-52709dfb6842.mp4"
            type="video/mp4"
          />
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
      </div>

      {/* 2. Blurred Background Element (z-index: 1, pure black, pill shape, 801px x 384px, blur 77.5px, top ~215px) */}
      <div
        className="pointer-events-none"
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          top: '215px',
          width: '801px',
          height: '384px',
          borderRadius: '9999px',
          backgroundColor: '#000000',
          filter: 'blur(77.5px)',
          WebkitFilter: 'blur(77.5px)',
          zIndex: 1
        }}
      />

      {/* 3. All UI Content (z-index: 2, sitting above video and blur element) */}
      <div className="relative w-full" style={{ zIndex: 2 }}>
        {/* Navbar */}
        <header
          className="w-full flex justify-center"
          style={{ height: '102px' }}
        >
          <div
            className="w-full flex flex-row items-center justify-between"
            style={{
              maxWidth: '1440px',
              paddingLeft: '120px',
              paddingRight: '120px',
              paddingTop: '16px',
              paddingBottom: '16px',
              height: '102px'
            }}
          >
            {/* Left side: Logo + nav links with 80px gap */}
            <div
              className="flex items-center"
              style={{ gap: '80px' }}
            >
              {/* Logo: LOGOIPSUM SVG mark, 134px × 25px, white fill */}
              <a href="#" className="flex items-center" title="Logoipsum">
                <svg
                  width="134"
                  height="25"
                  viewBox="0 0 134 25"
                  fill="#ffffff"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Mark Icon */}
                  <g fill="#ffffff">
                    <circle cx="12.5" cy="12.5" r="10.5" stroke="#ffffff" strokeWidth="2.5" fill="none" />
                    <circle cx="12.5" cy="12.5" r="4.5" fill="#ffffff" />
                    <path d="M12.5 2 A10.5 10.5 0 0 1 23 12.5 L17 12.5 A4.5 4.5 0 0 0 12.5 8 Z" fill="#ffffff" />
                  </g>
                  {/* LOGOIPSUM Text Typography */}
                  <text
                    x="35"
                    y="18.5"
                    fontFamily="'Manrope', sans-serif"
                    fontWeight="800"
                    fontSize="16.5"
                    letterSpacing="2.5px"
                    fill="#ffffff"
                  >
                    LOGOIPSUM
                  </text>
                </svg>
              </a>

              {/* Nav links with 10px gap between items */}
              <nav
                className="hidden md:flex flex-row items-center"
                style={{ gap: '10px' }}
              >
                {/* Home */}
                <a
                  href="#home"
                  style={{
                    fontFamily: "'Manrope', sans-serif",
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '22px',
                    color: '#ffffff',
                    padding: '4px 10px',
                    textDecoration: 'none'
                  }}
                  className="hover:opacity-80 transition-opacity"
                >
                  Home
                </a>

                {/* Services (with 24x24 white chevron-down icon, 3px gap) */}
                <a
                  href="#services"
                  style={{
                    fontFamily: "'Manrope', sans-serif",
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '22px',
                    color: '#ffffff',
                    padding: '4px 10px',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px'
                  }}
                  className="hover:opacity-80 transition-opacity"
                >
                  <span>Services</span>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </a>

                {/* Reviews */}
                <a
                  href="#reviews"
                  style={{
                    fontFamily: "'Manrope', sans-serif",
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '22px',
                    color: '#ffffff',
                    padding: '4px 10px',
                    textDecoration: 'none'
                  }}
                  className="hover:opacity-80 transition-opacity"
                >
                  Reviews
                </a>

                {/* Contact us */}
                <a
                  href="#contact"
                  style={{
                    fontFamily: "'Manrope', sans-serif",
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '22px',
                    color: '#ffffff',
                    padding: '4px 10px',
                    textDecoration: 'none'
                  }}
                  className="hover:opacity-80 transition-opacity"
                >
                  Contact us
                </a>
              </nav>
            </div>

            {/* Right side: Two buttons with 12px gap */}
            <div
              className="flex items-center"
              style={{ gap: '12px' }}
            >
              {/* Sign In button */}
              <button
                type="button"
                style={{
                  backgroundColor: '#ffffff',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontFamily: "'Manrope', sans-serif",
                  fontWeight: 600,
                  fontSize: '14px',
                  lineHeight: '22px',
                  color: '#171717',
                  border: '1px solid #d4d4d4',
                  cursor: 'pointer'
                }}
                className="hover:bg-slate-100 transition-colors"
              >
                Sign In
              </button>

              {/* Get Started button */}
              <button
                type="button"
                onClick={onExploreFitness || onExploreStudio}
                style={{
                  backgroundColor: '#7b39fc',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontFamily: "'Manrope', sans-serif",
                  fontWeight: 600,
                  fontSize: '14px',
                  lineHeight: '22px',
                  color: '#fafafa',
                  boxShadow: '0px 4px 16px rgba(23, 23, 23, 0.04)',
                  border: 'none',
                  cursor: 'pointer'
                }}
                className="hover:brightness-110 active:scale-95 transition-all"
              >
                Get Started
              </button>
            </div>
          </div>
        </header>

        {/* Hero Content (centered below navbar) */}
        <div
          className="flex flex-col items-center mx-auto px-4"
          style={{
            maxWidth: '871px',
            marginTop: '162px'
          }}
        >
          {/* Heading block + Subtitle */}
          <div
            className="flex flex-col items-center text-center"
            style={{ gap: '10px' }}
          >
            {/* Line 1 */}
            <h1
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: '76px',
                color: '#ffffff',
                letterSpacing: '-2px',
                lineHeight: 1.15,
                margin: 0
              }}
              className="text-4xl sm:text-6xl md:text-[76px]"
            >
              Automate repetitive.
            </h1>

            {/* Line 2 */}
            <h2
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontStyle: 'italic',
                fontWeight: 400,
                fontSize: '76px',
                color: '#ffffff',
                letterSpacing: '-2px',
                lineHeight: 1.15,
                margin: 0
              }}
              className="text-4xl sm:text-6xl md:text-[76px]"
            >
              Focus on growth.
            </h2>

            {/* Subtitle */}
            <p
              style={{
                fontFamily: "'Manrope', sans-serif",
                fontWeight: 400,
                fontSize: '18px',
                lineHeight: '26px',
                color: '#f6f7f9',
                opacity: 0.9,
                maxWidth: '613px',
                margin: '12px auto 0 auto'
              }}
            >
              The next-generation AI agent platform that handles lead generation,
              customer support, and data entry while you build.
            </p>
          </div>

          {/* 24px gap between heading block and buttons */}
          <div style={{ height: '24px' }} />

          {/* CTA Buttons (flex row, 22px gap, vertically centered) */}
          <div
            className="flex flex-row items-center justify-center flex-wrap"
            style={{ gap: '22px' }}
          >
            {/* Get Started Free */}
            <button
              type="button"
              onClick={onExploreFitness || onExploreStudio}
              style={{
                backgroundColor: '#7b39fc',
                padding: '14px 24px',
                borderRadius: '10px',
                fontFamily: "'Cabin', sans-serif",
                fontWeight: 500,
                fontSize: '16px',
                lineHeight: 1.7,
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer'
              }}
              className="hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-purple-500/20"
            >
              Get Started Free
            </button>

            {/* Watch 2min Demo */}
            <button
              type="button"
              onClick={onExploreStudio}
              style={{
                backgroundColor: '#2b2344',
                padding: '14px 24px',
                borderRadius: '10px',
                fontFamily: "'Cabin', sans-serif",
                fontWeight: 500,
                fontSize: '16px',
                lineHeight: 1.7,
                color: '#f6f7f9',
                border: 'none',
                cursor: 'pointer'
              }}
              className="hover:bg-[#392e59] active:scale-95 transition-all"
            >
              Watch 2min Demo
            </button>
          </div>
        </div>

        {/* Dashboard Image (below hero content) */}
        <div
          className="flex justify-center w-full px-4"
          style={{
            marginTop: '80px',
            paddingBottom: '40px'
          }}
        >
          {/* Outer container: 1163px wide (max 90% of viewport), 24px border-radius,
              backdrop-blur 10px, background rgba(255,255,255,0.05) (glassmorphic),
              transparent border 1.5px, inner padding: 22.5px all sides */}
          <div
            style={{
              width: '1163px',
              maxWidth: '90vw',
              borderRadius: '24px',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.1)',
              padding: '22.5px',
              boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)'
            }}
            className="transition-transform duration-500 hover:scale-[1.01]"
          >
            {/* Image inside: full width, auto height, 8px border-radius, object-fit cover */}
            <img
              src="/images/dashboard-preview.svg"
              alt="AI Agent Platform Dashboard"
              style={{
                width: '100%',
                height: 'auto',
                borderRadius: '8px',
                objectFit: 'cover',
                display: 'block'
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
