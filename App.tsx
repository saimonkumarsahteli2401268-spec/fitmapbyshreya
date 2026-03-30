import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import LoginScreen from './components/LoginScreen';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import MapScreen from './components/MapScreen';
import FeedScreen from './components/FeedScreen';
import DashboardScreen from './components/DashboardScreen';
import ProfileScreen from './components/ProfileScreen';
import AddWorkoutScreen from './components/AddWorkoutScreen';
import WorkoutHistoryScreen from './components/WorkoutHistoryScreen';
import { Screen, UserProfile, Workout, Comment } from './types';
import { AppContext } from './AppContext';

const App = () => {
  const [user, setUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeScreen, setActiveScreen] = useState<Screen>('map');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchInitialData(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchInitialData(session.user.id);
      else {
        setUserProfile(null);
        setWorkouts([]);
        setUsers([]);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchInitialData = async (userId: string) => {
    try {
      const { data: profile, error: pError } = await supabase
        .from('profiles').select('*').eq('uid', userId).single();
      if (pError && pError.code !== 'PGRST116') throw pError;
      if (profile) setUserProfile(profile);

      const { data: ws, error: wError } = await supabase
        .from('workouts').select('*').order('createdAt', { ascending: false });
      if (wError) throw wError;
      setWorkouts(ws || []);

      const { data: us, error: uError } = await supabase.from('profiles').select('*');
      if (uError) throw uError;
      setUsers(us || []);
    } catch (err) {
      console.error('Error fetching initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, pass: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) throw error;
  };

const signup = async (email: string, pass: string, name: string) => {
  // 1. We only call auth.signUp. 
  // The 'options.data' part is what the SQL Trigger uses to get the name.
  const { data, error } = await supabase.auth.signUp({ 
    email, 
    password: pass,
    options: {
      data: {
        displayName: name,
        photoURL: `https://i.pravatar.cc/150?u=${email}`,
      }
    }
  });

  if (error) throw error;

  // 2. REMOVE the 'supabase.from('profiles').insert' block from here!
  // The SQL trigger we ran in the dashboard already created the row.
  
  if (data.user) {
    // We just set the local state so the app knows who is logged in
    setUserProfile({
      uid: data.user.id,
      email,
      displayName: name,
      bio: 'Elite Athlete',
      photoURL: `https://i.pravatar.cc/150?u=${data.user.id}`,
      followers: [],
      following: [],
      totalDistance: 0,
    });
  }
};

  const logout = async () => {
    await supabase.auth.signOut();
    setActiveScreen('map');
  };

const addWorkout = async (workoutData: Omit<Workout, 'id' | 'createdAt'>) => {
  if (!user) return;
  
  const newWorkout = { 
    ...workoutData, 
    userId: user.id, // Ensure this matches your SQL column name
    createdAt: new Date().toISOString() 
  };

  const { data: inserted, error } = await supabase
    .from('workouts')
    .insert([newWorkout])
    .select()
    .single();

  if (error) throw error;

  setWorkouts(prev => [inserted, ...prev]);
  
  // Update total distance
  const newDistance = (userProfile?.totalDistance || 0) + workoutData.distance;
  await supabase.from('profiles').update({ totalDistance: newDistance }).eq('uid', user.id);
  
  setUserProfile(prev => prev ? { ...prev, totalDistance: newDistance } : null);
};
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update(updates).eq('uid', user.id);
    if (error) throw error;
    setUserProfile(prev => prev ? { ...prev, ...updates } : null);
    setUsers(prev => prev.map(u => u.uid === user.id ? { ...u, ...updates } : u));
  };

  const likeWorkout = async (workoutId: string) => {
    if (!user) return;
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;
    const likes = workout.likes || [];
    const newLikes = likes.includes(user.id)
      ? likes.filter((id: string) => id !== user.id)
      : [...likes, user.id];
    const { error } = await supabase.from('workouts').update({ likes: newLikes }).eq('id', workoutId);
    if (error) throw error;
    setWorkouts(prev => prev.map(w => w.id === workoutId ? { ...w, likes: newLikes } : w));
  };

  const addComment = async (workoutId: string, text: string) => {
    if (!user || !userProfile) return;
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;
    const newComment: Comment = {
      user: userProfile.displayName,
      userId: user.id,
      userPhoto: userProfile.photoURL,
      text,
      createdAt: new Date().toISOString(),
    };
    const updatedComments = [...(workout.comments || []), newComment];
    const { error } = await supabase.from('workouts').update({ comments: updatedComments }).eq('id', workoutId);
    if (error) throw error;
    setWorkouts(prev => prev.map(w => w.id === workoutId ? { ...w, comments: updatedComments } : w));
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'map':       return <MapScreen />;
      case 'feed':      return <FeedScreen />;
      case 'add':       return <AddWorkoutScreen />;
      case 'dashboard': return <DashboardScreen />;
      case 'profile':   return <ProfileScreen />;
      case 'history':   return <WorkoutHistoryScreen />;
      default:          return <MapScreen />;
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#030712]">
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-2 border-indigo-500/20"></div>
          <div className="absolute top-0 h-16 w-16 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen login={login} signup={signup} />;
  }

  return (
    <AppContext.Provider value={{ user, userProfile, workouts, users, setActiveScreen, login, signup, logout, addWorkout, updateProfile, likeWorkout, addComment }}>
      <div className="h-screen w-screen flex flex-col max-w-md mx-auto bg-transparent shadow-2xl overflow-hidden relative border-x border-white/5">
        <Header />
        <main className="flex-grow overflow-y-auto pb-28 pt-2 px-4 scroll-smooth">
          {renderScreen()}
        </main>
        <BottomNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} />
      </div>
    </AppContext.Provider>
  );
};

export default App;