import React, { useState } from 'react';
import { Search, Menu, User, Sparkles, X, ChevronRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AppViewId } from './Sidebar';

interface TopNavbarProps {
  onOpenMobileSidebar: () => void;
  onNavigate: (view: AppViewId) => void;
  user: any;
}

const SEARCHABLE_ITEMS: Array<{ title: string; category: string; view: AppViewId; tab?: string }> = [
  { title: 'Face Detector & Mood Estimation', category: 'Vision Lab', view: 'vision-lab' },
  { title: 'Face Landmarker (478 Mesh)', category: 'Vision Lab', view: 'vision-lab' },
  { title: 'Gesture Recognizer & Signs', category: 'Vision Lab', view: 'vision-lab' },
  { title: 'Hand Landmarker & Angles', category: 'Vision Lab', view: 'vision-lab' },
  { title: 'Object Detector (COCO 80)', category: 'Vision Lab', view: 'vision-lab' },
  { title: 'Squats Live Rep Coach', category: 'Fitness', view: 'fitness' },
  { title: 'Push-ups Live Rep Coach', category: 'Fitness', view: 'fitness' },
  { title: 'Bicep Curls Live Coach', category: 'Fitness', view: 'fitness' },
  { title: 'Exercise Library (12+ Movements)', category: 'Fitness', view: 'fitness' },
  { title: 'BMI & Multi-Unit Body Metrics', category: 'Tools', view: 'tools' },
  { title: 'Unit & Measurement Converter (Length, Weight, Temp, Speed)', category: 'Tools', view: 'tools' },
  { title: 'Daily Calorie & TDEE Calculator', category: 'Tools', view: 'tools' },
  { title: 'Workout Interval Timer (HIIT)', category: 'Tools', view: 'tools' },
  { title: 'Activity Progress Tracker', category: 'Tools', view: 'tools' },
  { title: '12-Step Authentic Yoga Asanas', category: 'Extras', view: 'extras' },
  { title: 'Pranayama & Breathing Circle', category: 'Extras', view: 'extras' },
  { title: '15-Minute Yoga Routine', category: 'Extras', view: 'extras' },
  { title: 'Bhangra, Garba & Dance Steps', category: 'Extras', view: 'extras' },
  { title: 'Air Music & Sargam Piano', category: 'Extras', view: 'extras' },
  { title: 'Engineering Team', category: 'Services', view: 'services' },
  { title: 'Customer Reviews & Feedback', category: 'Reviews', view: 'reviews' },
  { title: 'Contact Us & Support', category: 'Contact', view: 'contact' }
];

export const TopNavbar: React.FC<TopNavbarProps> = ({
  onOpenMobileSidebar,
  onNavigate,
  user
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const filteredItems = searchQuery.trim()
    ? SEARCHABLE_ITEMS.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleSelectSearch = (view: AppViewId) => {
    onNavigate(view);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  return (
    <header
      style={{
        background: 'rgba(8, 6, 14, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="sticky top-0 z-30 h-16 w-full px-4 sm:px-6 flex items-center justify-between gap-4"
    >
      {/* Left: Mobile hamburger + Mobile Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="lg:hidden">
          <BrandLogo size="sm" onClick={() => onNavigate('home')} />
        </div>
      </div>

      {/* Center: Search Bar */}
      <div className="relative flex-1 max-w-md hidden sm:block">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search AI vision, exercises, yoga, tools, or music..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            className="w-full bg-white/[0.04] border border-white/10 rounded-full pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#7b39fc] transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {isSearchOpen && filteredItems.length > 0 && (
          <div
            style={{
              background: 'rgba(15, 11, 26, 0.98)',
              border: '1.5px solid rgba(123, 57, 252, 0.3)',
              backdropFilter: 'blur(20px)'
            }}
            className="absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-2xl p-2 z-50 max-h-72 overflow-y-auto space-y-1"
          >
            {filteredItems.map((item, idx) => (
              <div
                key={idx}
                onClick={() => handleSelectSearch(item.view)}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.08] cursor-pointer transition text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{item.title}</div>
                  <div className="text-[10px] text-[#c084fc] font-medium">{item.category}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Quick Launch & User Profile */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('onboarding')}
          className="btn-purple hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Get Started Plan</span>
        </button>

        {user ? (
          <button
            onClick={() => onNavigate('signin')}
            className="flex items-center gap-2 p-1.5 sm:px-3 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#7b39fc] transition"
          >
            <div className="w-7 h-7 rounded-full bg-[#7b39fc] flex items-center justify-center font-bold text-white text-xs">
              {user.name.charAt(0)}
            </div>
            <span className="text-xs font-bold text-white hidden md:inline truncate max-w-[100px]">
              {user.name}
            </span>
          </button>
        ) : (
          <button
            onClick={() => onNavigate('signin')}
            className="btn-dark-purple flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-white/10"
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
