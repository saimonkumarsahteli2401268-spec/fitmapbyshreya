import React, { useMemo, useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { TargetIcon, TrophyIcon, RunIcon } from './icons';
import { subDays, isWithinInterval } from 'date-fns';
import { getAICoachTip } from '../services/geminiService';

const Leaderboard = () => {
  const { users } = useApp();
  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => (b.totalDistance || 0) - (a.totalDistance || 0)).slice(0, 5);
  }, [users]);

  return (
    <div className="glass-panel rounded-[2rem] p-6 border-white/5">
      <div className="flex items-center gap-3 mb-6">
        <TrophyIcon className="w-4 h-4 text-yellow-500" />
        <h3 className="font-black text-[9px] uppercase tracking-[0.3em] text-gray-400">Elite Global Rankings</h3>
      </div>
      <div className="space-y-4">
        {sortedUsers.map((user, index) => (
          <div key={user.uid} className="flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <span className={`text-[9px] font-black w-4 ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-amber-600' : 'text-gray-600'}`}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <img src={user.photoURL} className="w-8 h-8 rounded-full object-cover border border-white/10" alt={user.displayName} />
              <span className="text-xs font-bold tracking-tight text-gray-200">{user.displayName}</span>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-white italic">
                {(user.totalDistance || 0).toFixed(1)}{' '}
                <span className="text-[8px] not-italic text-gray-600 uppercase">KM</span>
              </p>
            </div>
          </div>
        ))}
        {sortedUsers.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-4 uppercase tracking-widest">No athletes yet</p>
        )}
      </div>
    </div>
  );
};

const AICoachCard = ({ weeklyWorkouts, totalDistance, favoriteActivity }: { weeklyWorkouts: number; totalDistance: number; favoriteActivity: string }) => {
  const [tip, setTip] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAICoachTip(totalDistance, weeklyWorkouts, favoriteActivity)
      .then(t => setTip(t))
      .catch(() => setTip('Keep pushing your limits. Every session counts toward your goals.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="glass-panel rounded-[2rem] p-6 border-indigo-500/20 bg-indigo-500/5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-indigo-400">
            <path d="M12 2L13.09 8.26L19 6L15.45 11.27L22 12L15.45 12.73L19 18L13.09 15.74L12 22L10.91 15.74L5 18L8.55 12.73L2 12L8.55 11.27L5 6L10.91 8.26L12 2Z" fill="currentColor" />
          </svg>
        </div>
        <div>
          <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em]">AI Coach</p>
          <p className="text-[8px] text-gray-600 uppercase tracking-widest">Personalized insight</p>
        </div>
      </div>
      {loading ? (
        <div className="flex gap-1 items-center h-8">
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      ) : (
        <p className="text-sm text-gray-300 leading-relaxed font-medium">{tip}</p>
      )}
    </div>
  );
};

const DashboardScreen = () => {
  const { user, workouts, userProfile } = useApp();

  const stats = useMemo(() => {
    if (!user) return { distance: 0, calories: 0, workouts: 0 };
    const now = new Date();
    const oneWeekAgo = subDays(now, 7);
    let distance = 0, calories = 0, count = 0;
    workouts.forEach(workout => {
      if (workout.userId === user.id && isWithinInterval(new Date(workout.createdAt), { start: oneWeekAgo, end: now })) {
        distance += workout.distance;
        calories += workout.calories;
        count++;
      }
    });
    return { distance, calories, workouts: count };
  }, [user, workouts]);

  const favoriteActivity = useMemo(() => {
    if (!user) return 'Running';
    const myWorkouts = workouts.filter(w => w.userId === user.id);
    if (!myWorkouts.length) return 'Running';
    const counts: Record<string, number> = {};
    myWorkouts.forEach(w => { counts[w.activity] = (counts[w.activity] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }, [user, workouts]);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between px-2">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase italic">Status</h2>
          <p className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.4em] mt-0.5">Cycle: 7D Precision</p>
        </div>
        <div className="w-10 h-10 glass-panel rounded-xl flex items-center justify-center">
          <TargetIcon className="w-5 h-5 text-indigo-400" />
        </div>
      </div>

      {/* Main stats card */}
      <div className="glass-panel rounded-[2.5rem] p-8 relative overflow-hidden">
        <RunIcon className="absolute top-4 right-4 w-20 h-20 text-indigo-500/5 rotate-12" />
        <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2">Aggregate Distance</p>
        <div className="flex items-baseline gap-2">
          <span className="text-6xl font-black tracking-tighter text-white italic">{stats.distance.toFixed(1)}</span>
          <span className="text-xl font-bold text-gray-600 uppercase italic">KM</span>
        </div>
        <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-1">Metabolic</p>
            <p className="text-lg font-black text-white italic">{Math.round(stats.calories)} <span className="text-[9px] not-italic text-gray-600">CAL</span></p>
          </div>
          <div className="border-l border-white/5 pl-4">
            <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-1">Sessions</p>
            <p className="text-lg font-black text-white italic">{stats.workouts} <span className="text-[9px] not-italic text-gray-600">UNITS</span></p>
          </div>
        </div>
      </div>

      {/* AI Coach */}
      <AICoachCard
        weeklyWorkouts={stats.workouts}
        totalDistance={userProfile?.totalDistance || 0}
        favoriteActivity={favoriteActivity}
      />

      <Leaderboard />

      {/* Goal Tracker */}
      <div className="glass-panel rounded-[2rem] p-6 border-white/5">
        <h3 className="font-bold text-[9px] uppercase tracking-[0.3em] text-gray-500 mb-6">Objective Tracker</h3>
        <div>
          <div className="flex justify-between items-center mb-3">
            <p className="text-[10px] font-bold text-white tracking-wide uppercase">Weekly Protocol — 20km</p>
            <p className="text-[10px] font-black text-indigo-400 italic">{Math.min(100, Math.round((stats.distance / 20) * 100))}%</p>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-white h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(255,255,255,0.3)]"
              style={{ width: `${Math.min(100, (stats.distance / 20) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardScreen;
