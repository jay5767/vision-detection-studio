import React, { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  LogOut,
  ShieldCheck,
  Award,
  Flame,
  Clock,
  Sparkles,
  CheckCircle2,
  Sliders,
  TrendingUp,
  Activity
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppViewId } from '../components/layout/Sidebar';

interface AuthProfileViewProps {
  user: any;
  onLogin: (userData: any) => void;
  onLogout: () => void;
  onNavigate: (view: AppViewId) => void;
}

export const AuthProfileView: React.FC<AuthProfileViewProps> = ({
  user,
  onLogin,
  onLogout,
  onNavigate
}) => {
  // Sign In Form States
  const [email, setEmail] = useState('test@gmail.com');
  const [password, setPassword] = useState('test');
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setLoginError('Please enter both email and password.');
      return;
    }

    // Accepts demo credentials or standard email
    const userData = {
      name: email === 'test@gmail.com' ? 'Ashutosh Pandey' : email.split('@')[0],
      email: email.trim(),
      joinedDate: 'November 2026',
      tier: 'Pro Edge AI Developer',
      streakDays: 4
    };

    onLogin(userData);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
  };

  const handleGuestLogin = () => {
    const guestUser = {
      name: 'Guest Explorer',
      email: 'guest@omnivision.internal',
      joinedDate: 'Today',
      tier: 'Guest Access',
      streakDays: 1
    };
    onLogin(guestUser);
  };

  // If user is already logged in, show Profile Dashboard
  if (user) {
    const historyJson = localStorage.getItem('omnivision_workout_history');
    const logs = historyJson ? JSON.parse(historyJson) : [];
    const totalMins = logs.reduce((a: number, b: any) => a + (b.durationMinutes || 0), 0);
    const totalCals = logs.reduce((a: number, b: any) => a + (b.caloriesBurned || 0), 0);

    return (
      <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-8 pb-16 text-white max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="p-8 rounded-3xl border border-white/10 bg-gradient-to-b from-[#140f24] to-[#07050d] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5 text-center sm:text-left">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#7b39fc] to-[#a855f7] flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-[#7b39fc]/30">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h1 className="text-2xl font-black text-white">{user.name}</h1>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xs text-purple-300 font-mono mt-0.5">{user.email}</p>
              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start">
                <span className="px-2.5 py-0.5 rounded-full bg-[#7b39fc]/20 border border-[#7b39fc]/40 text-[#c084fc] text-[10px] font-bold">
                  {user.tier || 'Verified Researcher'}
                </span>
                <span className="text-[11px] text-slate-400">Member since {user.joinedDate}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-900/50 flex items-center gap-2 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Aggregate Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-center space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Completed Sessions</span>
            <strong className="text-2xl font-black text-white font-mono">{logs.length}</strong>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-center space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Workout Time</span>
            <strong className="text-2xl font-black text-purple-300 font-mono">{totalMins}m</strong>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-center space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Calories Burned</span>
            <strong className="text-2xl font-black text-amber-400 font-mono">{totalCals}</strong>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-center space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Active Streak</span>
            <strong className="text-2xl font-black text-emerald-400 font-mono">{user.streakDays || 4} Days</strong>
          </div>
        </div>

        {/* Quick Launch Buttons */}
        <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => onNavigate('vision-lab')}
              className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 text-left transition group"
            >
              <strong className="text-sm font-bold text-white group-hover:text-[#c084fc] block">Vision Lab</strong>
              <span className="text-xs text-slate-400">Launch 5 AI Pipelines</span>
            </button>

            <button
              onClick={() => onNavigate('fitness')}
              className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 text-left transition group"
            >
              <strong className="text-sm font-bold text-white group-hover:text-[#c084fc] block">Live AI Coach</strong>
              <span className="text-xs text-slate-400">Start Rep Counter</span>
            </button>

            <button
              onClick={() => onNavigate('extras')}
              className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 text-left transition group"
            >
              <strong className="text-sm font-bold text-white group-hover:text-[#c084fc] block">15-Min Yoga</strong>
              <span className="text-xs text-slate-400">Guided Daily Routine</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If user is NOT logged in, show Sign In Form
  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="max-w-md mx-auto space-y-6 pb-16 text-white pt-4">
      {/* Sign In Header */}
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc] mx-auto shadow-xl shadow-[#7b39fc]/25">
          <Lock className="w-6 h-6" />
        </div>
        <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
          Sign In to OmniVision
        </h1>
        <p className="text-xs text-slate-300">
          Access personalized 7-day schedules, saved progress, and custom audio tracks
        </p>
      </div>

      {/* Demo Credentials Fast-Fill Callout */}
      <div className="p-3.5 rounded-2xl bg-[#7b39fc]/10 border border-[#7b39fc]/30 text-xs flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-[#c084fc] uppercase block">Test Credentials</span>
          <span className="font-mono text-slate-200">test@gmail.com • test</span>
        </div>
        <button
          onClick={() => {
            setEmail('test@gmail.com');
            setPassword('test');
          }}
          className="px-3 py-1 rounded-lg bg-[#7b39fc] text-white font-bold text-[11px] shadow-sm hover:brightness-110"
        >
          Auto-Fill
        </button>
      </div>

      {/* Main Sign In Card */}
      <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-5">
        {loginError && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs font-semibold">
            {loginError}
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-bold mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-[#7b39fc]"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-[#7b39fc]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded accent-[#7b39fc]"
              />
              <span>Remember me</span>
            </label>
            <span className="hover:text-white cursor-pointer">Demo Login</span>
          </div>

          <button
            type="submit"
            className="btn-purple w-full py-3 rounded-xl font-bold text-xs shadow-xl shadow-[#7b39fc]/30 transition"
          >
            Sign In
          </button>
        </form>

        <div className="pt-2 text-center">
          <button
            onClick={handleGuestLogin}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 hover:text-white text-xs font-bold transition"
          >
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
};
