import React, { useState } from 'react';
import {
  Mail,
  Send,
  CheckCircle2,
  Clock,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TEAM_MEMBERS } from '../data/teamMembers';

export const ContactView: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Feedback & Suggestions');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    // Simulate sending message
    setIsSubmitted(true);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
  };

  const faqs = [
    {
      q: 'Does OmniVision send any webcam video or images to a server?',
      a: 'Absolutely not. 100% of the MediaPipe Tasks Vision models run entirely in your local browser using WebAssembly and WebGL/GPU delegates. Not a single pixel or video frame ever leaves your machine.'
    },
    {
      q: 'Why does Face Detector also show Mood Detection?',
      a: 'We engineered a dual-perception pipeline: while BlazeFace draws lightning-fast bounding boxes and 6 key landmarks, it simultaneously samples facial blendshapes under the hood to calculate FACS action units for Happy, Angry, Sad, Crying, Surprised, and Neutral emotions.'
    },
    {
      q: 'What hardware is required for optimal 60 FPS performance?',
      a: 'Any modern laptop or mobile device with a GPU (Apple Silicon, Intel Iris/Xe, AMD Radeon, or NVIDIA) running Google Chrome, Edge, or Firefox will comfortably run all models at 30-60 FPS.'
    },
    {
      q: 'Can I upload custom audio tracks for rep counting?',
      a: 'Yes! In the Fitness Live Coach tab, open the Audio Motivation Manager to upload any custom MP3 file for rep completions, milestone cheers, or session celebration fanfares.'
    }
  ];

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-12 pb-16 text-white">
      {/* 1. Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold mb-2">
          <Mail className="w-3.5 h-3.5" />
          <span>Support &amp; Inquiries</span>
        </div>
        <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
          Contact the Engineering Team
        </h1>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl">
          Have questions, feature requests, or collaboration proposals? Reach out directly to our engineering creators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Contact Form */}
        <div className="lg:col-span-2 p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Send Us a Direct Message</h2>
              <p className="text-xs text-slate-400 mt-0.5">We review community messages daily</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>SLA &lt; 2 Hours</span>
            </div>
          </div>

          {isSubmitted ? (
            <div className="p-8 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Message Dispatched!</h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{name}</strong>! Your inquiry regarding <em>"{subject || category}"</em> has been forwarded to Ashutosh, Arin, and Anshika.
              </p>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setName('');
                  setEmail('');
                  setSubject('');
                  setMessage('');
                }}
                className="btn-purple px-6 py-2 rounded-xl text-xs font-bold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Priyanshu Roy"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#7b39fc]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#7b39fc]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#7b39fc]"
                  >
                    <option value="Feedback & Suggestions">Feedback &amp; Suggestions</option>
                    <option value="Bug Report">Technical Bug Report</option>
                    <option value="Feature Request">Feature Request</option>
                    <option value="Partnership / Academic">Partnership / Academic Use</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Subject</label>
                  <input
                    type="text"
                    placeholder="Brief headline..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#7b39fc]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Detailed Message *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Share details, hardware info, or how we can assist you..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[#7b39fc]"
                />
              </div>

              <button
                type="submit"
                className="btn-purple px-7 py-3 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#7b39fc]/25"
              >
                <Send className="w-4 h-4" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          )}
        </div>

        {/* Right 1 Col: Engineering Leads & Security Info */}
        <div className="space-y-6">
          {/* Engineering Lead Contacts */}
          <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block border-b border-white/5 pb-2">
              Direct Engineering Leads
            </span>

            {TEAM_MEMBERS.map((lead) => (
              <div key={lead.name} className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/15 shrink-0 bg-black/60">
                  <img
                    src={lead.photoUrl}
                    alt={lead.name}
                    className={`w-full h-full ${lead.avatarObjectClass}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <strong className="text-xs font-bold text-white block truncate">{lead.name}</strong>
                  <span className="text-[10px] text-[#c084fc] font-semibold block truncate">{lead.role}</span>
                  <span className="text-[10px] text-slate-400 font-mono block truncate">
                    {lead.name.split(' ')[0].toLowerCase()}@omnivision.internal
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Privacy Guarantee Card */}
          <div className="p-5 rounded-2xl bg-[#7b39fc]/10 border border-[#7b39fc]/30 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-[#c084fc] font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Camera Privacy Guarantee</span>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              OmniVision will never record, transmit, or cache video streams on remote servers. All computer vision tensor computations occur exclusively in volatile RAM.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Frequently Asked Questions (FAQ) */}
      <div className="p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
        <div>
          <span className="text-xs font-bold text-[#c084fc] uppercase tracking-wider block mb-1">
            Common Answers
          </span>
          <h2 className="text-2xl font-black text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-white/[0.03]"
                >
                  <span className="text-sm font-bold text-white">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#a855f7] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-300 leading-relaxed border-t border-white/5">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
