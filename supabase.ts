import { createClient } from '@supabase/supabase-js';

// Supabase Configuration using your provided project details
const supabaseUrl = 'https://qhlowksnfzjtmyelzehl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFobG93a3NuZnpqdG15ZWx6ZWhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzMDk2NzYsImV4cCI6MjA4NTg4NTY3Nn0.wILleYtC1ILM_p-okfiiTmDifeSHn0tceTzoA7pC31c';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * REQUIRED DATABASE SCHEMA (Run this in Supabase SQL Editor)
 * 
 * CREATE TABLE profiles (
 *   uid UUID PRIMARY KEY REFERENCES auth.users(id),
 *   email TEXT,
 *   displayName TEXT,
 *   bio TEXT,
 *   photoURL TEXT,
 *   totalDistance FLOAT DEFAULT 0,
 *   lastDisplayNameUpdate TIMESTAMPTZ,
 *   followers TEXT[] DEFAULT '{}',
 *   following TEXT[] DEFAULT '{}'
 * );
 * 
 * CREATE TABLE workouts (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   userId UUID REFERENCES auth.users(id),
 *   userDisplayName TEXT,
 *   userPhotoURL TEXT,
 *   activity TEXT,
 *   details TEXT,
 *   distance FLOAT,
 *   duration INT,
 *   calories INT,
 *   createdAt TIMESTAMPTZ DEFAULT now(),
 *   routeImg TEXT,
 *   likes TEXT[] DEFAULT '{}',
 *   comments JSONB DEFAULT '[]'
 * );
 */
