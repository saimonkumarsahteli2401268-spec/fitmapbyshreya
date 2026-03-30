import { createContext, useContext } from 'react';
import { Screen, UserProfile, Workout } from './types';

export interface AppContextType {
  user: any | null;
  userProfile: UserProfile | null;
  workouts: Workout[];
  users: UserProfile[];
  setActiveScreen: (screen: Screen) => void;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => void;
  addWorkout: (workout: Omit<Workout, 'id' | 'createdAt'>) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  likeWorkout: (workoutId: string) => Promise<void>;
  addComment: (workoutId: string, text: string) => Promise<void>;
}

export const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
