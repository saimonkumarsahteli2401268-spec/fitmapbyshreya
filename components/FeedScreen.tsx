import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { HeartIcon, CommentIcon, SendIcon } from './icons';
import { formatDistanceToNow } from 'date-fns';
import { Comment } from '../types';

const CommentSection = ({ workoutId, comments }: { workoutId: string; comments: Comment[] }) => {
  const { user, userProfile, addComment } = useApp();
  const [text, setText] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isPosting) return;
    setIsPosting(true);
    try {
      await addComment(workoutId, text.trim());
      setText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
      {comments.length > 0 && (
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {comments.map((c, i) => (
            <div key={i} className="flex items-start gap-3">
              <img src={c.userPhoto} className="w-7 h-7 rounded-full object-cover border border-white/10 flex-shrink-0" alt={c.user} />
              <div className="flex-1 bg-white/5 rounded-xl px-3 py-2">
                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">{c.user}</p>
                <p className="text-xs text-gray-300">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {user && (
        <form onSubmit={handlePost} className="flex items-center gap-2">
          <img src={userProfile?.photoURL} className="w-7 h-7 rounded-full object-cover border border-white/10 flex-shrink-0" alt="You" />
          <div className="flex-1 flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2">
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-transparent text-xs text-white placeholder-gray-600 focus:outline-none font-medium"
            />
            <button type="submit" disabled={!text.trim() || isPosting} className="text-indigo-400 disabled:opacity-30 transition-opacity">
              <SendIcon className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

const FeedScreen = () => {
  const { user, workouts, likeWorkout } = useApp();
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());

  const toggleComments = (id: string) => {
    setExpandedComments(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (workouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 opacity-40">
        <div className="w-20 h-px bg-indigo-500/30 mb-6"></div>
        <p className="text-center text-slate-500 text-xs font-semibold uppercase tracking-widest italic">
          Protocol idle. Begin session to populate feed.
        </p>
        <div className="w-20 h-px bg-indigo-500/30 mt-6"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24">
      {workouts.map(item => {
        const isLiked = user && item.likes?.includes(user.id);
        const showComments = expandedComments.has(item.id);
        const commentCount = item.comments?.length || 0;

        return (
          <div key={item.id} className="glass-panel rounded-[2.5rem] p-6 transition-all duration-500 border-white/5">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="relative p-0.5 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 shadow-lg">
                  <img src={item.userPhotoURL} alt={item.userDisplayName} className="w-10 h-10 rounded-full object-cover border-2 border-slate-900" />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-[3px] border-[#020617] rounded-full"></div>
                </div>
                <div className="ml-4">
                  <p className="font-extrabold text-white text-sm tracking-tight">{item.userDisplayName}</p>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
                    {formatDistanceToNow(new Date(item.createdAt))} ago
                  </p>
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                <span className="text-[9px] font-black text-indigo-300 uppercase tracking-[0.2em]">{item.activity}</span>
              </div>
            </div>

            {/* Details */}
            <div className="px-1 mb-5">
              <p className="text-slate-200 text-lg font-bold leading-snug tracking-tight">{item.details}</p>
              <div className="flex gap-4 mt-3">
                {item.distance > 0 && (
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{item.distance.toFixed(1)} km</span>
                )}
                {item.duration > 0 && (
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{item.duration} min</span>
                )}
                {item.calories > 0 && (
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{item.calories} cal</span>
                )}
              </div>
            </div>

            {/* Route image */}
            {item.routeImg && (
              <div className="rounded-[1.5rem] overflow-hidden border border-white/5 group relative mb-4">
                <img src={item.routeImg} alt="Workout route" className="w-full h-52 object-cover transition-transform duration-1000 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/90 via-transparent to-transparent"></div>
                <div className="absolute bottom-4 left-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_#6366f1]"></div>
                  <span className="text-[8px] font-black text-white/60 uppercase tracking-widest">Live Route Verified</span>
                </div>
              </div>
            )}

            {/* Like + Comment buttons */}
            <div className="flex items-center gap-8 pt-4 border-t border-white/5">
              <button
                onClick={() => likeWorkout(item.id)}
                className={`flex items-center gap-2.5 transition-all duration-300 ${isLiked ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-indigo-300'}`}
              >
                <HeartIcon className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} strokeWidth={2} />
                <span className="text-xs font-black">{item.likes?.length || 0}</span>
              </button>

              <button
                onClick={() => toggleComments(item.id)}
                className={`flex items-center gap-2.5 transition-all duration-300 ${showComments ? 'text-indigo-400' : 'text-slate-500 hover:text-indigo-300'}`}
              >
                <CommentIcon className="w-5 h-5" strokeWidth={2} />
                <span className="text-xs font-black">{commentCount}</span>
              </button>
            </div>

            {/* Comments section */}
            {showComments && (
              <CommentSection workoutId={item.id} comments={item.comments || []} />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FeedScreen;
