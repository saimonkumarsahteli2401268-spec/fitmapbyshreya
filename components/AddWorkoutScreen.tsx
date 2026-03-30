import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { calculateCalories } from '../utils';
import { RunIcon, CycleIcon, GymIcon, YogaIcon } from './icons';
import { getWorkoutSuggestion, analyzeWorkout } from '../services/geminiService';

const ACTIVITIES = ['Running', 'Cycling', 'Gym', 'Yoga'];

const ManualLogModal = ({ activity: defaultActivity, onClose }: { activity: string; onClose: () => void }) => {
  const { user, userProfile, workouts, addWorkout } = useApp();
  const [activity, setActivity] = useState(defaultActivity);
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [aiTip, setAiTip] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState('');

  const fetchSuggestion = async (act: string) => {
    setAiLoading(true);
    setAiTip('');
    try {
      const recentWorkouts = workouts.filter(w => w.userId === user?.id).slice(0, 3).map(w => ({
        activity: w.activity, distance: w.distance, duration: w.duration,
      }));
      const tip = await getWorkoutSuggestion(act, recentWorkouts);
      setAiTip(tip);
    } catch {
      setAiTip('Could not load AI suggestion. Check your Gemini API key.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleActivityChange = (act: string) => {
    setActivity(act);
    fetchSuggestion(act);
  };

  React.useEffect(() => {
    fetchSuggestion(defaultActivity);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userProfile || isSaving) return;
    setIsSaving(true);
    const dist = parseFloat(distance);
    const dur = parseInt(duration);
    const calories = calculateCalories(activity, dur);
    try {
      await addWorkout({
        userId: user.id,
        userDisplayName: userProfile.displayName,
        userPhotoURL: userProfile.photoURL,
        activity,
        distance: dist || 0,
        duration: dur || 0,
        details: `${dist || 0} km in ${dur || 0} min`,
        calories,
        likes: [],
        comments: [],
      });
      // Get AI analysis after saving
      if (dist && dur) {
        setAiAnalysis(await analyzeWorkout(activity, dist, dur, calories));
      }
      onClose();
    } catch (error) {
      console.error('Error adding workout:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center p-4 backdrop-blur-sm">
      <div className="glass-panel rounded-[2rem] p-6 w-full max-w-sm border-white/10 mb-4">
        <h2 className="text-lg font-black text-white uppercase tracking-widest italic mb-5">Log Workout</h2>

        {/* Activity Selector */}
        <div className="grid grid-cols-4 gap-2 mb-5">
          {ACTIVITIES.map(act => (
            <button
              key={act}
              type="button"
              onClick={() => handleActivityChange(act)}
              className={`py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                activity === act
                  ? 'bg-white text-black'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
              }`}
            >
              {act}
            </button>
          ))}
        </div>

        {/* AI Suggestion Box */}
        <div className="glass-panel rounded-xl p-4 mb-5 border-indigo-500/20 bg-indigo-500/5 min-h-[64px] flex items-start gap-3">
          <div className="w-5 h-5 flex-shrink-0 mt-0.5">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-400">
              <path d="M12 2L13.09 8.26L19 6L15.45 11.27L22 12L15.45 12.73L19 18L13.09 15.74L12 22L10.91 15.74L5 18L8.55 12.73L2 12L8.55 11.27L5 6L10.91 8.26L12 2Z" fill="currentColor"/>
            </svg>
          </div>
          <div>
            <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-1">AI Coach</p>
            {aiLoading ? (
              <div className="flex gap-1 items-center mt-1">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            ) : (
              <p className="text-xs text-gray-300 leading-relaxed">{aiTip || 'Loading suggestion...'}</p>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="number"
            placeholder="Distance (km)"
            value={distance}
            onChange={e => setDistance(e.target.value)}
            className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-white/30 text-sm font-medium"
          />
          <input
            type="number"
            placeholder="Duration (minutes)"
            value={duration}
            onChange={e => setDuration(e.target.value)}
            className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-white/30 text-sm font-medium"
            required
          />
          {duration && (
            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest text-center">
              ~{calculateCalories(activity, parseInt(duration) || 0)} cal estimated
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-4 bg-white/5 border border-white/10 rounded-xl text-white font-bold text-xs uppercase tracking-widest">
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="flex-1 py-4 premium-btn rounded-xl text-xs disabled:opacity-50">
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ActivityButton = ({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="glass-panel border-white/5 rounded-[2rem] aspect-square flex flex-col items-center justify-center hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all duration-300 group"
  >
    <div className="text-gray-400 group-hover:text-indigo-400 transition-colors">{icon}</div>
    <p className="font-black text-[9px] mt-3 uppercase tracking-[0.2em] text-gray-500 group-hover:text-white transition-colors">{label}</p>
  </button>
);

const AddWorkoutScreen = () => {
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);

  return (
    <>
      <div className="space-y-8 pb-24">
        <div className="px-2">
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase italic">New Activity</h2>
          <p className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.4em] mt-0.5">Select to begin</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <ActivityButton icon={<RunIcon className="w-10 h-10" />} label="Running" onClick={() => setSelectedActivity('Running')} />
          <ActivityButton icon={<CycleIcon className="w-10 h-10" />} label="Cycling" onClick={() => setSelectedActivity('Cycling')} />
          <ActivityButton icon={<GymIcon className="w-10 h-10" />} label="Gym" onClick={() => setSelectedActivity('Gym')} />
          <ActivityButton icon={<YogaIcon className="w-10 h-10" />} label="Yoga" onClick={() => setSelectedActivity('Yoga')} />
        </div>

        <div className="glass-panel rounded-[2rem] p-6 border-white/5">
          <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.3em] mb-3">Quick Log</p>
          <button
            onClick={() => setSelectedActivity('Running')}
            className="w-full py-4 bg-white/5 border border-white/10 rounded-xl text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
          >
            Log a Past Workout
          </button>
        </div>
      </div>

      {selectedActivity && (
        <ManualLogModal activity={selectedActivity} onClose={() => setSelectedActivity(null)} />
      )}
    </>
  );
};

export default AddWorkoutScreen;
