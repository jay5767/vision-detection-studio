import React, { useState } from 'react';
import { Volume2, VolumeX, Upload, Play, Square, Music, Mic, Lock } from 'lucide-react';
import {
  fitnessAudioCoach,
  GYM_SOUND_PACKS,
  GYM_REP_SOUND_OPTIONS,
  GYM_MOTIVATION_SOUND_OPTIONS,
  PERMANENT_SET_COMPLETE_SOUND
} from '../../utils/fitnessEngine';

interface AudioMotivationManagerProps {
  voiceEnabled: boolean;
  onToggleVoice: (enabled: boolean) => void;
}

export const AudioMotivationManager: React.FC<AudioMotivationManagerProps> = ({
  voiceEnabled,
  onToggleVoice
}) => {
  const initialSel = fitnessAudioCoach.getSelectionState();
  const [activePackId, setActivePackId] = useState<string>(initialSel.packId);
  const [repSoundId, setRepSoundId] = useState<string>(initialSel.repSoundId);
  const [motivationSoundId, setMotivationSoundId] = useState<string>(initialSel.motivationSoundId);

  const [customRepFile, setCustomRepFile] = useState<string | null>(null);
  const [customCheerFile, setCustomCheerFile] = useState<string | null>(null);

  const handleSelectPack = (packId: string) => {
    fitnessAudioCoach.applySoundPack(packId);
    const next = fitnessAudioCoach.getSelectionState();
    setActivePackId(next.packId);
    setRepSoundId(next.repSoundId);
    setMotivationSoundId(next.motivationSoundId);
    setCustomRepFile(null);
    setCustomCheerFile(null);
  };

  const handleSelectRepSound = (id: string) => {
    fitnessAudioCoach.setRepSoundId(id);
    setRepSoundId(id);
    setActivePackId('custom');
    setCustomRepFile(null);
  };

  const handleSelectMotivationSound = (id: string) => {
    fitnessAudioCoach.setMotivationSoundId(id);
    setMotivationSoundId(id);
    setActivePackId('custom');
    setCustomCheerFile(null);
  };

  const handleAudioUpload = (type: 'rep' | 'motivation', file: File) => {
    fitnessAudioCoach.setCustomAudio(type, file);
    if (type === 'rep') setCustomRepFile(file.name);
    if (type === 'motivation') setCustomCheerFile(file.name);
    setActivePackId('custom');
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
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#7b39fc] flex items-center justify-center text-white shadow-sm">
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Gym SFX Packs &amp; Voice Coach
            </h3>
            <p className="text-[11px] text-slate-400">
              Switch SFX packs or customize each rep &amp; cheer sound
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => fitnessAudioCoach.stopAllAudio()}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition"
            title="Stop active sound"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>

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
            <span>{voiceEnabled ? 'Voice ON' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Sound Effect Packs Switcher */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-[#a855f7]" />
            <span>Choose Sound Effect Pack</span>
          </span>
          <span className="text-[10px] font-mono text-emerald-300">
            Respect+ Always Set Finish
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {GYM_SOUND_PACKS.map((pack) => {
            const isSelected = activePackId === pack.id && !customRepFile && !customCheerFile;
            return (
              <button
                key={pack.id}
                onClick={() => handleSelectPack(pack.id)}
                className={`p-2.5 rounded-xl border text-left transition ${
                  isSelected
                    ? 'bg-[#7b39fc]/25 border-[#c084fc] text-white shadow-md shadow-[#7b39fc]/20'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <strong className="text-xs truncate">{pack.name}</strong>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-purple-200 font-bold shrink-0">
                    {pack.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Individual Sound Cue Customizer */}
      <div className="space-y-2.5">
        {/* Slot 1: Rep Completion SFX */}
        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7b39fc]" />
                <span>Every Rep SFX</span>
              </div>
              {customRepFile && (
                <div className="text-[10px] text-emerald-300 truncate max-w-[200px]">
                  Custom: {customRepFile}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => fitnessAudioCoach.playRepDing()}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#7b39fc] text-white transition"
                title="Preview Rep SFX"
              >
                <Play className="w-3 h-3 fill-current" />
              </button>
              <label className="cursor-pointer px-2 py-1 rounded-lg bg-[#2b2344] hover:bg-[#372d57] text-white text-[10px] font-semibold flex items-center gap-1 border border-white/10 transition">
                <Upload className="w-3 h-3" />
                <span>Custom</span>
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

          <select
            value={repSoundId}
            onChange={(e) => handleSelectRepSound(e.target.value)}
            className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white font-semibold focus:outline-none focus:border-[#7b39fc]"
          >
            {GYM_REP_SOUND_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Slot 2: Milestone Motivation Sound */}
        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#c084fc]" />
                <span>Mid-Set / 5-Rep Cheer</span>
              </div>
              {customCheerFile && (
                <div className="text-[10px] text-emerald-300 truncate max-w-[200px]">
                  Custom: {customCheerFile}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => fitnessAudioCoach.playMilestoneMotivation(5)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#7b39fc] text-white transition"
                title="Preview Milestone Audio"
              >
                <Play className="w-3 h-3 fill-current" />
              </button>
              <label className="cursor-pointer px-2 py-1 rounded-lg bg-[#2b2344] hover:bg-[#372d57] text-white text-[10px] font-semibold flex items-center gap-1 border border-white/10 transition">
                <Upload className="w-3 h-3" />
                <span>Custom</span>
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

          <select
            value={motivationSoundId}
            onChange={(e) => handleSelectMotivationSound(e.target.value)}
            className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white font-semibold focus:outline-none focus:border-[#7b39fc]"
          >
            {GYM_MOTIVATION_SOUND_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Slot 3: Permanent Set Completion Respect+ Sound */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>Set Completion</span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono">
                  <Lock className="w-2.5 h-2.5" /> PERMANENT
                </span>
              </div>
              <div className="text-[10px] text-emerald-200 truncate">
                {PERMANENT_SET_COMPLETE_SOUND.label}
              </div>
            </div>
          </div>

          <button
            onClick={() => fitnessAudioCoach.playCelebrationFanfare()}
            className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-white transition shrink-0"
            title="Preview Respect+ Set Completion"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
};
