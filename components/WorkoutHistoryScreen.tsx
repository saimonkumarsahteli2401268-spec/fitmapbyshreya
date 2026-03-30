import React, { useMemo, useState } from 'react';
import { useApp } from '../AppContext';
import { formatDistanceToNow } from 'date-fns';

const activityEmoji: Record<string, string> = {
  Running: '🏃',
  Cycling: '🚴',
  Gym: '🏋️',
  Yoga: '🧘',
};

const activityColor: Record<string, string> = {
  Running: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  Cycling: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
  Gym: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  Yoga: 'text-green-400 bg-green-500/10 border-green-500/20',
};

const FILTERS = ['All', 'Running', 'Cycling', 'Gym', 'Yoga'];

const WorkoutHistoryScreen = () => {
  const { user, workouts } = useApp();
  const [filter, setFilter] = useState('All');

  const myWorkouts = useMemo(() => {
    const mine = workouts.filter(w => w.userId === user?.id);
    if (filter === 'All') return mine;
    return mine.filter(w => w.activity === filter);
  }, [workouts, user, filter]);

  const totalStats = useMemo(() => ({
    distance: myWorkouts.reduce((a, w) => a + (w.distance || 0), 0),
    calories: myWorkouts.reduce((a, w) => a + (w.calories || 0), 0),
    time: myWorkouts.reduce((a, w) => a + (w.duration || 0), 0),
  }), [myWorkouts]);

  return (
    <div className="space-y-6 pb-24">
      <div className="px-2">
        <h2 className="text-2xl font-black text-white tracking-tighter uppercase italic">History</h2>
        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.4em] mt-0.5">All your sessions</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'KM', value: totalStats.distance.toFixed(1) },
          { label: 'Cal', value: Math.round(totalStats.calories).toLocaleString() },
          { label: 'Min', value: totalStats.time },
        ].map(s => (
          <div key={s.label} className="glass-panel rounded-2xl p-4 text-center border-white/5">
            <p className="text-xl font-black text-white italic">{s.value}</p>
            <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${
              filter === f
                ? 'bg-white text-black'
                : 'glass-panel border-white/5 text-gray-400 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Workout list */}
      <div className="space-y-3">
        {myWorkouts.length === 0 ? (
          <div className="glass-panel rounded-[2rem] p-10 text-center border-white/5">
            <p className="text-gray-600 text-xs uppercase tracking-widest">No workouts found</p>
          </div>
        ) : (
          myWorkouts.map(w => (
            <div key={w.id} className="glass-panel rounded-2xl p-4 border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl flex-shrink-0">
                {activityEmoji[w.activity] || '💪'}
              </div>
              <div className="flex-grow min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${activityColor[w.activity] || 'text-gray-400 bg-white/5 border-white/10'}`}>
                    {w.activity}
                  </span>
                  <span className="text-[8px] text-gray-600 uppercase tracking-widest">
                    {formatDistanceToNow(new Date(w.createdAt))} ago
                  </span>
                </div>
                <p className="text-sm font-bold text-white truncate">{w.details}</p>
                <div className="flex gap-3 mt-1">
                  {w.distance > 0 && <span className="text-[9px] text-gray-600">{w.distance.toFixed(1)} km</span>}
                  {w.duration > 0 && <span className="text-[9px] text-gray-600">{w.duration} min</span>}
                  {w.calories > 0 && <span className="text-[9px] text-gray-600">{w.calories} cal</span>}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs font-black text-indigo-400">{w.calories}</p>
                <p className="text-[8px] text-gray-600 uppercase">cal</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WorkoutHistoryScreen;
