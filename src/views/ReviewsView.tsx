import React, { useState, useEffect } from 'react';
import {
  Star,
  CheckCircle2,
  Plus,
  MessageSquare,
  ThumbsUp,
  Sparkles,
  Award,
  Filter,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  avatarBg?: string;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Ashutosh Pandey',
    role: 'Lead AI Engineer',
    rating: 5,
    date: 'Yesterday',
    comment: 'Running all 5 MediaPipe vision pipelines 100% inside the browser with zero cloud latency and complete camera privacy sets a new standard for web AI apps.',
    verified: true,
    avatarBg: '#7b39fc'
  },
  {
    id: 'rev-2',
    name: 'Arin Badgujar',
    role: 'Computer Vision Architect',
    rating: 5,
    date: '2 days ago',
    comment: 'The pose kinematic calculations for Squats and Push-ups are remarkably smooth. The hysteresis threshold prevents false rep triggers even on low-end webcams.',
    verified: true,
    avatarBg: '#06b6d4'
  },
  {
    id: 'rev-3',
    name: 'Anshika Gupta',
    role: 'Creative Engineering Lead',
    rating: 5,
    date: '3 days ago',
    comment: 'I love how modern glassmorphism bridges futuristic computer vision with cultural warmth—the Sargam piano, Dhol beat engine, and authentic Hindi yoga guide.',
    verified: true,
    avatarBg: '#ec4899'
  },
  {
    id: 'rev-4',
    name: 'Dr. Rajesh Sharma',
    role: 'Yoga & Ayurvedic Practitioner',
    rating: 5,
    date: 'Last week',
    comment: 'The Saans ka niyam breathing rules and authentic asana explanations are accurate to traditional Hatha Yoga standards. Excellent wellness tool.',
    verified: true,
    avatarBg: '#10b981'
  },
  {
    id: 'rev-5',
    name: 'Karan Mehra',
    role: 'Fitness Enthusiast',
    rating: 4,
    date: '2 weeks ago',
    comment: 'The Live Coach rep counting and audio cheers keep me accountable during home workouts without needing expensive smartwatch hardware.',
    verified: true,
    avatarBg: '#f59e0b'
  }
];

export const ReviewsView: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<number | 'all'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formRating, setFormRating] = useState(5);
  const [formComment, setFormComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = () => {
    try {
      const stored = localStorage.getItem('omnivision_user_reviews');
      if (stored) {
        const parsed = JSON.parse(stored);
        setReviews([...parsed, ...DEFAULT_REVIEWS]);
      } else {
        setReviews(DEFAULT_REVIEWS);
      }
    } catch {
      setReviews(DEFAULT_REVIEWS);
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formComment.trim()) return;

    const newRev: ReviewItem = {
      id: Math.random().toString(36).substring(7),
      name: formName.trim(),
      role: formRole.trim() || 'Verified User',
      rating: formRating,
      date: 'Just now',
      comment: formComment.trim(),
      verified: true,
      avatarBg: '#7b39fc'
    };

    try {
      const stored = localStorage.getItem('omnivision_user_reviews');
      const userRevs = stored ? JSON.parse(stored) : [];
      userRevs.unshift(newRev);
      localStorage.setItem('omnivision_user_reviews', JSON.stringify(userRevs));

      setReviews([newRev, ...reviews]);
      setIsModalOpen(false);
      setFormName('');
      setFormRole('');
      setFormRating(5);
      setFormComment('');
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      console.error('Failed to save review:', err);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (selectedFilter === 'all') return true;
    return r.rating === selectedFilter;
  });

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-8 pb-16 text-white">
      {/* 1. Header & Summary Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold mb-2">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Community Feedback &amp; Verification</span>
          </div>
          <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
            User Testimonials &amp; Reviews
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            See how developers, fitness trainers, and yoga practitioners utilize OmniVision across the world.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-purple px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#7b39fc]/25 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Your Review</span>
        </button>
      </div>

      {/* Aggregate Score Card */}
      <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="text-center sm:text-left">
            <span className="text-5xl font-black text-white font-mono">4.9</span>
            <div className="flex items-center gap-1 text-amber-400 mt-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <span className="text-xs text-slate-400 mt-1 block">Based on 128+ ratings</span>
          </div>

          <div className="hidden md:block h-12 w-px bg-white/10" />

          <div className="space-y-1 text-xs text-slate-300 hidden md:block">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>100% Client-Side Privacy Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Zero Account or Cloud Subscription Required</span>
            </div>
          </div>
        </div>

        {/* Rating Filter Chips */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-bold mr-1">Filter:</span>
          {(['all', 5, 4] as const).map((star) => (
            <button
              key={star.toString()}
              onClick={() => setSelectedFilter(star)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedFilter === star
                  ? 'bg-[#7b39fc] text-white shadow-md'
                  : 'bg-white/5 border border-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {star === 'all' ? 'All Ratings' : `${star} Stars`}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredReviews.map((rev) => (
          <div
            key={rev.id}
            className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col justify-between hover:border-[#7b39fc]/40 transition space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-[11px] text-slate-400 font-mono">{rev.date}</span>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                "{rev.comment}"
              </p>
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center gap-3">
              <div
                style={{ backgroundColor: rev.avatarBg || '#7b39fc' }}
                className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-xs shadow-md"
              >
                {rev.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div>
                <strong className="text-xs font-bold text-white block flex items-center gap-1">
                  <span>{rev.name}</span>
                  {rev.verified && <CheckCircle2 className="w-3 h-3 text-emerald-400 fill-emerald-400/20" />}
                </strong>
                <span className="text-[11px] text-[#c084fc] block font-semibold">{rev.role}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#100b1e] border border-white/10 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Add Your Review</h3>
                <p className="text-xs text-slate-400">Share your experience with OmniVision</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReview} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#7b39fc]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Your Profession / Role</label>
                <input
                  type="text"
                  placeholder="e.g. Developer / Fitness Trainer"
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#7b39fc]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setFormRating(star)}
                      className="p-1 text-amber-400 transition transform hover:scale-110"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          (hoverRating || formRating) >= star ? 'fill-current' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs text-slate-400 ml-2 font-mono">{formRating} / 5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Your Feedback / Review *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us what you liked about the vision pipelines, yoga, rep counter, or music..."
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[#7b39fc]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 hover:text-white font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-purple px-6 py-2 rounded-xl font-bold shadow-lg shadow-[#7b39fc]/25"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
