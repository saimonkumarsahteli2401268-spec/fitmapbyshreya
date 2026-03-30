import React, { useEffect, useRef, useState } from 'react';
import { haversineDistance, calculateCalories } from '../utils';
import { RunIcon } from './icons';
import { useApp } from '../AppContext';

declare const L: any;

const CircularProgress = ({ percentage }: { percentage: number }) => {
  const sqSize = 50;
  const strokeWidth = 2.5;
  const radius = (sqSize - strokeWidth) / 2;
  const dashArray = radius * Math.PI * 2;
  const dashOffset = dashArray - (dashArray * Math.min(percentage, 100)) / 100;
  return (
    <svg width={sqSize} height={sqSize} viewBox={`0 0 ${sqSize} ${sqSize}`}>
      <circle className="stroke-white/5" cx={sqSize / 2} cy={sqSize / 2} r={radius} strokeWidth={`${strokeWidth}px`} fill="none" />
      <circle
        className="stroke-indigo-400 transition-all duration-1000 ease-out"
        cx={sqSize / 2} cy={sqSize / 2} r={radius} strokeWidth={`${strokeWidth}px`}
        transform={`rotate(-90 ${sqSize / 2} ${sqSize / 2})`}
        fill="none"
        style={{ strokeDasharray: dashArray, strokeDashoffset: dashOffset, strokeLinecap: 'round' }}
      />
      <text className="fill-white" fontSize="9" fontWeight="900" x="50%" y="50%" dy=".35em" textAnchor="middle">
        {`${Math.min(percentage, 100)}%`}
      </text>
    </svg>
  );
};

const HUDBar = ({ duration, distance, isRecording }: { duration: number; distance: number; isRecording: boolean }) => {
  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };
  const goalKm = 5;
  const progress = Math.round((distance / goalKm) * 100);

  return (
    <div className="glass-panel rounded-[2rem] p-5 flex justify-between items-center shadow-2xl relative border-white/10">
      {isRecording && <div className="absolute top-0 left-0 w-full h-0.5 bg-indigo-500 animate-pulse rounded-full"></div>}
      <div className="flex items-center gap-3">
        <CircularProgress percentage={progress} />
        <div className="text-left">
          <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-0.5">Goal 5km</p>
          <p className={`text-xs font-black italic tracking-widest uppercase ${isRecording ? 'text-indigo-400' : 'text-white'}`}>
            {isRecording ? 'Recording' : 'Ready'}
          </p>
        </div>
      </div>
      <div className="h-10 w-px bg-white/5 mx-2"></div>
      <div className="flex-1 text-center">
        <p className="text-2xl font-black text-white italic tracking-tighter">{formatDuration(duration)}</p>
        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{distance.toFixed(2)} KM</p>
      </div>
      <div className="h-10 w-px bg-white/5 mx-2"></div>
      <div className="text-right">
        <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-0.5">Calories</p>
        <p className="text-xs font-black text-indigo-400 italic">
          {calculateCalories('Running', Math.floor(duration / 60))} cal
        </p>
      </div>
    </div>
  );
};

const MapScreen = () => {
  const { user, userProfile, addWorkout } = useApp();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any | null>(null);
  const userMarker = useRef<any | null>(null);
  const routePolyline = useRef<any | null>(null);
  const watchId = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const mapInitialized = useRef(false);

  const [isRecording, setIsRecording] = useState(false);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [path, setPath] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const isRecordingRef = useRef(isRecording);
  useEffect(() => { isRecordingRef.current = isRecording; }, [isRecording]);

  useEffect(() => {
    if (!mapRef.current || mapInitialized.current) return;
    mapInitialized.current = true;

    // Initialize map with a default view first to avoid "Set map center" error
    const map = L.map(mapRef.current, {
      zoomControl: false,
      center: [20.5937, 78.9629], // Default center (India)
      zoom: 5,
    });
    mapInstance.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '',
      maxZoom: 19,
    }).addTo(map);

    const userIcon = L.divIcon({
      className: '',
      html: `<div style="width:32px;height:32px;border-radius:50%;border:4px solid white;background:#6366f1;box-shadow:0 0 20px rgba(99,102,241,0.8)"></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    // Try to get real location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          map.setView([latitude, longitude], 16);
        },
        () => {
          // Geolocation denied - keep default view
        }
      );

      const handleSuccess = (pos: GeolocationPosition) => {
        const { latitude, longitude } = pos.coords;
        const newLatLng = L.latLng(latitude, longitude);

        if (!userMarker.current) {
          userMarker.current = L.marker(newLatLng, { icon: userIcon }).addTo(map);
        } else {
          userMarker.current.setLatLng(newLatLng);
        }

        if (isRecordingRef.current) {
          setPath(prev => {
            const updatedPath = [...prev, newLatLng];
            if (prev.length > 0) {
              setDistance(d => d + haversineDistance(
                [prev[prev.length - 1].lat, prev[prev.length - 1].lng],
                [newLatLng.lat, newLatLng.lng]
              ));
            }
            if (!routePolyline.current) {
              routePolyline.current = L.polyline(updatedPath, { color: '#6366f1', weight: 4, opacity: 0.9 }).addTo(map);
            } else {
              routePolyline.current.setLatLngs(updatedPath);
            }
            return updatedPath;
          });
        }
      };

      watchId.current = navigator.geolocation.watchPosition(handleSuccess, null, {
        enableHighAccuracy: true,
        maximumAge: 1000,
      });
    }

    return () => {
      if (watchId.current) navigator.geolocation.clearWatch(watchId.current);
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        mapInitialized.current = false;
      }
    };
  }, []);

  useEffect(() => {
    if (isRecording) {
      setPath([]);
      setDistance(0);
      setDuration(0);
      setSaveSuccess(false);
      if (routePolyline.current && mapInstance.current) {
        routePolyline.current.remove();
        routePolyline.current = null;
      }
      timerRef.current = window.setInterval(() => setDuration(d => d + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isRecording]);

  const handleEndSession = async () => {
    setIsRecording(false);
    if (!user || !userProfile || distance < 0.01) return;

    setIsSaving(true);
    const durationMinutes = Math.floor(duration / 60);
    const calories = calculateCalories('Running', durationMinutes);

    try {
      await addWorkout({
        userId: user.id,
        userDisplayName: userProfile.displayName,
        userPhotoURL: userProfile.photoURL,
        activity: 'Running',
        distance: parseFloat(distance.toFixed(2)),
        duration: durationMinutes,
        details: `${distance.toFixed(2)} km in ${durationMinutes} min`,
        calories,
        likes: [],
        comments: [],
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Error saving session:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-full relative overflow-hidden rounded-[3rem] border border-white/5 shadow-inner">
      {/* HUD */}
      <div className="absolute top-0 left-0 right-0 p-5 z-[1000]">
        <HUDBar duration={duration} distance={distance} isRecording={isRecording} />
      </div>

      {/* Map */}
      <div ref={mapRef} className="h-full w-full bg-black" />
      <div className="leaflet-vignette"></div>

      {/* Success toast */}
      {saveSuccess && (
        <div className="absolute top-28 left-6 right-6 z-[1001] glass-panel rounded-2xl p-4 border-green-500/20 bg-green-500/10 flex items-center gap-3">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <p className="text-xs font-black text-green-400 uppercase tracking-widest">Session saved to feed!</p>
        </div>
      )}

      {/* Start/End Button */}
      <div className="absolute bottom-6 left-6 right-6 z-[1000]">
        {isRecording ? (
          <button
            onClick={handleEndSession}
            disabled={isSaving}
            className="w-full py-6 bg-indigo-600 text-white font-black rounded-[2rem] transition-all shadow-2xl uppercase tracking-[0.3em] text-xs italic disabled:opacity-70"
          >
            {isSaving ? 'Saving...' : 'End & Save Session'}
          </button>
        ) : (
          <button
            onClick={() => setIsRecording(true)}
            className="w-full py-6 bg-white text-black font-black rounded-[2rem] transition-all shadow-2xl uppercase tracking-[0.3em] text-xs italic hover:bg-gray-100 active:scale-95"
          >
            Start Session
          </button>
        )}
      </div>
    </div>
  );
};

export default MapScreen;
