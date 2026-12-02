import React, { useState } from 'react';
import { Volume2, VolumeX, Upload, Play, Check, Music, Sparkles, Mic } from 'lucide-react';
import { fitnessAudioCoach } from '../../utils/fitnessEngine';

interface AudioMotivationManagerProps {
  voiceEnabled: boolean;
  onToggleVoice: (enabled: boolean) => void;
}

export const AudioMotivationManager: React.FC<AudioMotivationManagerProps> = ({
  voiceEnabled,
  onToggleVoice
}) => {
  const [customRepFile, setCustomRepFile] = useState<string | null>(null);
  const [customCheerFile, setCustomCheerFile] = useState<string | null>(null);
  const [customCelebrationFile, setCustomCelebrationFile] = useState<string | null>(null);
  const [isPlayingTest, setIsPlayingTest] = useState<boolean>(false);

  const handleAudioUpload = (type: 'rep' | 'motivation' | 'complete', file: File) => {
    fitnessAudioCoach.setCustomAudio(type, file);
    if (type === 'rep') setCustomRepFile(file.name);
    if (type === 'motivation') setCustomCheerFile(file.name);
    if (type === 'complete') setCustomCelebrationFile(file.name);
  };

  const testSound = (type: 'rep' | 'complete') => {
    setIsPlayingTest(true);
    if (type === 'rep') {
      fitnessAudioCoach.playRepDing();
    } else {
      fitnessAudioCoach.playCelebrationFanfare();
    }
    setTimeout(() => setIsPlayingTest(false), 800);
  };

  const testVoice = () => {
    fitnessAudioCoach.speakMotivation("Let's go! One more rep, you've got this!");
  };

  return (
    <div
      style={{
        borderRadius: '24px',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#7b39fc] flex items-center justify-center text-white shadow-sm">
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Audio &amp; Voice Motivation Coach
            </h3>
            <p className="text-[11px] text-slate-400">
              Custom MP3 uploads &amp; live vocal cheers
            </p>
          </div>
        </div>

        {/* AI Voice Toggle */}
        <button
          onClick={() => {
            const next = !voiceEnabled;
            onToggleVoice(next);
            fitnessAudioCoach.setVoiceEnabled(next);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
            voiceEnabled
              ? 'bg-[#7b39fc] border-[#7b39fc] text-white shadow-md shadow-[#7b39fc]/30'
              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          {voiceEnabled ? <Mic className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{voiceEnabled ? 'Voice Coach ON' : 'Voice Muted'}</span>
        </button>
      </div>

      {/* Custom Audio Upload Slots */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-[#a855f7]" />
            Upload Custom MP3 Sounds
          </span>
          <span className="text-[10px] text-[#c084fc] font-semibold">
            Custom Tracks Loaded: {(customRepFile ? 1 : 0) + (customCheerFile ? 1 : 0) + (customCelebrationFile ? 1 : 0)} / 3
          </span>
        </div>

        {/* Slot 1: Rep Ding Sound */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#7b39fc]/50 transition">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#7b39fc]" />
            <div>
              <div className="text-xs font-bold text-white">Rep Completion Chime</div>
              <div className="text-[10px] text-slate-400 truncate max-w-[170px] sm:max-w-[220px]">
                {customRepFile || 'Default: High Energy Synth Bell (Upload custom MP3)'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => testSound('rep')}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition"
              title="Test Rep Audio"
            >
              <Play className="w-3 h-3" />
            </button>
            <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#2b2344] hover:bg-[#372d57] text-white text-[11px] font-semibold flex items-center gap-1 border border-white/10 transition">
              <Upload className="w-3 h-3" />
              <span>{customRepFile ? 'Change' : 'Upload MP3'}</span>
              <input
                type="file"
                accept="audio/mp3,audio/wav,audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAudioUpload('rep', file);
                }}
              />
            </label>
          </div>
        </div>

        {/* Slot 2: Milestone Motivation Cheer */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#7b39fc]/50 transition">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#c084fc]" />
            <div>
              <div className="text-xs font-bold text-white">Milestone Cheer / Motivation</div>
              <div className="text-[10px] text-slate-400 truncate max-w-[170px] sm:max-w-[220px]">
                {customCheerFile || 'Default: Speech Synthesis Coach ("Halfway there! Keep going!")'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={testVoice}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition"
              title="Test Motivation Voice"
            >
              <Play className="w-3 h-3" />
            </button>
            <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#2b2344] hover:bg-[#372d57] text-white text-[11px] font-semibold flex items-center gap-1 border border-white/10 transition">
              <Upload className="w-3 h-3" />
              <span>{customCheerFile ? 'Change' : 'Upload MP3'}</span>
              <input
                type="file"
                accept="audio/mp3,audio/wav,audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAudioUpload('motivation', file);
                }}
              />
            </label>
          </div>
        </div>

        {/* Slot 3: Target Reached Celebration Fanfare */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#7b39fc]/50 transition">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <div>
              <div className="text-xs font-bold text-white">Workout Goal Fanfare</div>
              <div className="text-[10px] text-slate-400 truncate max-w-[170px] sm:max-w-[220px]">
                {customCelebrationFile || 'Default: Victory Chord Fanfare + Confetti'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => testSound('complete')}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition"
              title="Test Fanfare"
            >
              <Play className="w-3 h-3" />
            </button>
            <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#2b2344] hover:bg-[#372d57] text-white text-[11px] font-semibold flex items-center gap-1 border border-white/10 transition">
              <Upload className="w-3 h-3" />
              <span>{customCelebrationFile ? 'Change' : 'Upload MP3'}</span>
              <input
                type="file"
                accept="audio/mp3,audio/wav,audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAudioUpload('complete', file);
                }}
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
