export type Screen = 'map' | 'feed' | 'add' | 'dashboard' | 'profile' | 'history';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string;
  bio: string;
  photoURL: string;
  lastDisplayNameUpdate?: string;
  followers?: string[];
  following?: string[];
  totalDistance?: number;
}

export interface Comment {
  user: string;
  userId: string;
  userPhoto: string;
  text: string;
  createdAt: string;
}

export interface Workout {
  id: string;
  userId: string;
  userDisplayName: string;
  userPhotoURL: string;
  activity: string;
  details: string;
  distance: number;
  duration: number;
  calories: number;
  createdAt: string;
  routeImg?: string;
  likes?: string[];
  comments?: Comment[];
}
