import React from 'react';
import {
  Home,
  Eye,
  Dumbbell,
  Wrench,
  Sparkles,
  Layers,
  Star,
  Mail,
  User,
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export type AppViewId =
  | 'home'
  | 'vision-lab'
  | 'fitness'
  | 'tools'
  | 'extras'
  | 'services'
  | 'reviews'
  | 'contact'
  | 'signin'
  | 'onboarding';

interface SidebarProps {
  currentView: AppViewId;
  onNavigate: (view: AppViewId) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  user: any;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
  user
}) => {
  const navItems: Array<{ id: AppViewId; label: string; icon: any; badge?: string }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'vision-lab', label: 'Vision Lab', icon: Eye, badge: '5 AI' },
    { id: 'fitness', label: 'Fitness', icon: Dumbbell, badge: 'Gym' },
    { id: 'tools', label: 'Tools', icon: Wrench, badge: 'BMI/Units' },
    { id: 'extras', label: 'Extras', icon: Sparkles, badge: 'Yoga/Fun' },
    { id: 'services', label: 'Services & About', icon: Layers },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'contact', label: 'Contact Us', icon: Mail },
    { id: 'signin', label: user ? 'Profile & Stats' : 'Sign In', icon: User }
  ];

  const handleItemClick = (id: AppViewId) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Fixed Left Sidebar Container */}
      <aside
        style={{
          fontFamily: "'Manrope', sans-serif",
          background: 'rgba(8, 6, 14, 0.96)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)'
        }}
        className={`fixed top-0 bottom-0 left-0 w-64 z-50 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header & Logo */}
        <div>
          <div className="h-18 px-5 flex items-center justify-between border-b border-white/5 py-4">
            <BrandLogo size="md" onClick={() => handleItemClick('home')} />
            <button
              onClick={onCloseMobile}
              className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  style={{
                    background: isActive
                      ? 'linear-gradient(90deg, rgba(123, 57, 252, 0.25) 0%, rgba(43, 35, 68, 0.4) 100%)'
                      : 'transparent',
                    borderColor: isActive ? '#7b39fc' : 'transparent',
                    color: isActive ? '#ffffff' : '#94a3b8'
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all duration-200 group ${
                    isActive
                      ? 'shadow-md shadow-[#7b39fc]/20 border-l-2'
                      : 'hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-[#c084fc]' : 'text-slate-400 group-hover:text-white'
                      }`}
                    />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-[#7b39fc] text-white'
                            : 'bg-white/5 text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-[#c084fc]" />}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Card / Privacy Info */}
        <div className="p-3 border-t border-white/5 space-y-3">
          {/* User mini status */}
          {user ? (
            <div
              onClick={() => handleItemClick('signin')}
              className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 cursor-pointer hover:bg-white/[0.06] transition"
            >
              <div className="w-8 h-8 rounded-full bg-[#7b39fc] flex items-center justify-center font-bold text-white text-xs">
                {user.name.charAt(0)}
              </div>
              <div className="truncate flex-1">
                <div className="text-xs font-bold text-white truncate">{user.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => handleItemClick('signin')}
              className="w-full btn-purple py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In / Demo</span>
            </button>
          )}

          {/* Privacy Note */}
          <div className="text-[10px] text-slate-400 px-2 flex items-center gap-1.5 leading-tight">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>100% On-Device AI • No Cloud Uploads</span>
          </div>
        </div>
      </aside>
    </>
  );
};
