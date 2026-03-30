import React, { useState, useMemo } from 'react';
import { useApp } from '../AppContext';
import { LogoutIcon } from './icons';
import EditProfileModal from './EditProfileModal';

const activityEmoji: Record<string, string> = {
  Running: '🏃',
  Cycling: '🚴',
  Gym: '🏋️',
  Yoga: '🧘',
};

const activityColor: Record<string, string> = {
  Running: 'text-indigo-400',
  Cycling: 'text-violet-400',
  Gym: 'text-orange-400',
  Yoga: 'text-green-400',
};

/* ── Followers / Following modal ───────────────────────── */
const PeopleModal = ({
  title,
  uids,
  users,
  onClose,
}: {
  title: string;
  uids: string[];
  users: any[];
  onClose: () => void;
}) => {
  const list = uids.map(uid => users.find(u => u.uid === uid)).filter(Boolean);
  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-[2rem] p-6 w-full max-w-sm border-white/10 mb-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-black text-sm text-white uppercase tracking-widest">{title}</h3>
          <button onClick={onClose} className="text-gray-500 text-xs hover:text-white transition-colors">
            ✕ Close
          </button>
        </div>
        {list.length === 0 ? (
          <p className="text-gray-600 text-center text-xs py-6 uppercase tracking-widest">
            No {title.toLowerCase()} yet
          </p>
        ) : (
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {list.map((u: any) => (
              <div key={u.uid} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                <img
                  src={u.photoURL}
                  className="w-10 h-10 rounded-full object-cover border border-white/10 flex-shrink-0"
                  alt={u.displayName}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://i.pravatar.cc/50?u=${u.uid}`;
                  }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-black text-white uppercase tracking-widest truncate">
                    {u.displayName}
                  </p>
                  <p className="text-[9px] text-gray-500 truncate mt-0.5">{u.bio}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Main ProfileScreen ─────────────────────────────────── */
const ProfileScreen = () => {
  const { user, userProfile, logout, workouts, users, setActiveScreen } = useApp();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);

  const myWorkouts = useMemo(
    () => workouts.filter(w => w.userId === user?.id),
    [workouts, user]
  );
  const recentWorkouts = useMemo(() => myWorkouts.slice(0, 5), [myWorkouts]);
  const totalCalories = useMemo(
    () => myWorkouts.reduce((acc, w) => acc + (w.calories || 0), 0),
    [myWorkouts]
  );

  /* activity breakdown */
  const activityBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    myWorkouts.forEach(w => {
      counts[w.activity] = (counts[w.activity] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [myWorkouts]);

  /* ── Loading state ──────────────────────────────────── */
  if (!userProfile) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="relative">
          <div className="h-10 w-10 rounded-full border-2 border-indigo-500/20" />
          <div className="absolute top-0 h-10 w-10 rounded-full border-t-2 border-indigo-500 animate-spin" />
        </div>
        <p className="text-[9px] font-black text-gray-600 uppercase tracking-widest">
          Loading Profile…
        </p>
      </div>
    );
  }

  /* ── Render ─────────────────────────────────────────── */
  return (
    <>
      <div className="space-y-5 pb-24">

        {/* ── Avatar + Name ───────────────────────────── */}
        <div className="flex flex-col items-center pt-2">
          <div className="relative p-1 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 shadow-2xl">
            <img
              className="w-24 h-24 rounded-full object-cover border-4 border-[#050505]"
              src={userProfile.photoURL || `https://i.pravatar.cc/150?u=${user?.id}`}
              alt="User avatar"
              onError={e => {
                (e.target as HTMLImageElement).src = `https://i.pravatar.cc/150?u=${user?.id}`;
              }}
            />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase italic mt-4">
            {userProfile.displayName}
          </h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
            "{userProfile.bio}"
          </p>
          {/* streak badge */}
          {userProfile.streak && userProfile.streak > 0 ? (
            <div className="flex items-center gap-1.5 mt-2 px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-full">
              <span className="text-sm">🔥</span>
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest">
                {userProfile.streak} Day Streak
              </span>
            </div>
          ) : null}
        </div>

        {/* ── Stats Row ───────────────────────────────── */}
        <div className="glass-panel rounded-[2rem] p-5 border-white/5">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-black text-white italic">{myWorkouts.length}</p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">Sessions</p>
            </div>
            <div className="border-x border-white/5">
              <p className="text-2xl font-black text-white italic">
                {(userProfile.totalDistance || 0).toFixed(0)}
              </p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">KM Total</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white italic">
                {totalCalories > 999 ? `${Math.round(totalCalories / 1000)}k` : totalCalories}
              </p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">Calories</p>
            </div>
          </div>
        </div>

        {/* ── Social Stats (clickable) ─────────────────── */}
        <div className="glass-panel rounded-[2rem] p-5 border-white/5">
          <div className="grid grid-cols-2 gap-4 text-center">
            <button
              onClick={() => setShowFollowers(true)}
              className="hover:bg-white/5 rounded-xl py-2 transition-all"
            >
              <p className="text-xl font-black text-white italic">
                {userProfile.followers?.length || 0}
              </p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">
                Followers
              </p>
            </button>
            <button
              onClick={() => setShowFollowing(true)}
              className="border-l border-white/5 hover:bg-white/5 rounded-xl py-2 transition-all"
            >
              <p className="text-xl font-black text-white italic">
                {userProfile.following?.length || 0}
              </p>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">
                Following
              </p>
            </button>
          </div>
        </div>

        {/* ── Action Buttons ───────────────────────────── */}
        <div className="flex gap-3">
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex-1 py-4 premium-btn rounded-xl text-xs"
          >
            Edit Profile
          </button>
          <button
            onClick={() => setActiveScreen('history')}
            className="flex-1 py-4 glass-panel border-white/5 rounded-xl text-white font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
          >
            Full History
          </button>
          <button
            onClick={logout}
            className="py-4 px-5 glass-panel border-white/5 rounded-xl hover:bg-red-500/10 hover:border-red-500/20 transition-all"
            title="Sign out"
          >
            <LogoutIcon className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* ── Activity Breakdown ───────────────────────── */}
        {activityBreakdown.length > 0 && (
          <div className="glass-panel rounded-[2rem] p-5 border-white/5">
            <h3 className="font-black text-[9px] uppercase tracking-[0.3em] text-gray-400 mb-4">
              Activity Breakdown
            </h3>
            <div className="space-y-3">
              {activityBreakdown.map(([activity, count]) => {
                const pct = Math.round((count / myWorkouts.length) * 100);
                return (
                  <div key={activity}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-black text-white uppercase tracking-widest">
                        {activityEmoji[activity] || '💪'} {activity}
                      </span>
                      <span
                        className={`text-[9px] font-black ${activityColor[activity] || 'text-gray-400'}`}
                      >
                        {count} session{count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Recent Activity ──────────────────────────── */}
        <div className="glass-panel rounded-[2rem] p-5 border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-[9px] uppercase tracking-[0.3em] text-gray-400">
              Recent Activity
            </h3>
            {myWorkouts.length > 5 && (
              <button
                onClick={() => setActiveScreen('history')}
                className="text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300"
              >
                See All →
              </button>
            )}
          </div>
          <div className="space-y-3">
            {recentWorkouts.map(workout => (
              <div
                key={workout.id}
                className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg flex-shrink-0">
                  {activityEmoji[workout.activity] || '💪'}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs font-black text-white uppercase tracking-widest">
                    {workout.activity}
                  </p>
                  <p className="text-[9px] text-gray-500 uppercase tracking-widest mt-0.5 truncate">
                    {workout.details}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[9px] font-black text-indigo-400">{workout.calories} cal</p>
                  {workout.distance > 0 && (
                    <p className="text-[9px] text-gray-600">{workout.distance.toFixed(1)} km</p>
                  )}
                </div>
              </div>
            ))}
            {recentWorkouts.length === 0 && (
              <p className="text-gray-600 text-center text-xs py-4 uppercase tracking-widest">
                No activity yet
              </p>
            )}
          </div>
        </div>

      </div>

      {/* ── Modals ──────────────────────────────────────── */}
      {isEditModalOpen && <EditProfileModal onClose={() => setIsEditModalOpen(false)} />}
      {showFollowers && (
        <PeopleModal
          title="Followers"
          uids={userProfile.followers || []}
          users={users}
          onClose={() => setShowFollowers(false)}
        />
      )}
      {showFollowing && (
        <PeopleModal
          title="Following"
          uids={userProfile.following || []}
          users={users}
          onClose={() => setShowFollowing(false)}
        />
      )}
    </>
  );
};

export default ProfileScreen;