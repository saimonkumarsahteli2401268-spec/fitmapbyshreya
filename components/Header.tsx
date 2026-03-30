import React from 'react';
import { useApp } from '../AppContext';
import { RunIcon, BellIcon } from './icons';

const Header = () => {
  const { userProfile, setActiveScreen, workouts, user } = useApp();

  // Count unseen likes on user's workouts as notifications
  const myWorkouts = workouts.filter(w => w.userId === user?.id);
  const totalLikes = myWorkouts.reduce((acc, w) => acc + (w.likes?.length || 0), 0);
  const hasNotifications = totalLikes > 0;

  return (
    <header className="flex-shrink-0 bg-transparent px-6 pt-5 pb-3 flex justify-between items-center z-50">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
          <RunIcon className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tighter text-white italic uppercase">Fitmap</h1>
          <p className="text-[8px] font-bold text-gray-600 uppercase tracking-[0.3em] -mt-0.5">Premium Performance</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notification bell */}
        <button
          onClick={() => setActiveScreen('feed')}
          className="relative w-10 h-10 glass-panel rounded-2xl flex items-center justify-center border-white/5 hover:bg-white/10 transition-all"
        >
          <BellIcon className="w-4 h-4 text-gray-400" />
          {hasNotifications && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full border border-[#050505]"></span>
          )}
        </button>

        {/* Avatar */}
        <button
          onClick={() => setActiveScreen('profile')}
          className="p-0.5 rounded-full bg-gradient-to-b from-indigo-500/50 to-transparent shadow-xl"
        >
          <img
            className="w-9 h-9 rounded-full object-cover border-[1.5px] border-black"
            src={userProfile?.photoURL}
            alt="User"
          />
        </button>
      </div>
    </header>
  );
};

export default Header;
