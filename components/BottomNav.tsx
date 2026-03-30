import React from 'react';
import { MapIcon, FeedIcon, PlusIcon, DashboardIcon, ProfileIcon } from './icons';
import { Screen } from '../types';

interface BottomNavProps {
  activeScreen: Screen;
  setActiveScreen: (screen: Screen) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, setActiveScreen }) => {
  const navItems = [
    { name: 'map' as Screen, icon: MapIcon, label: 'Map' },
    { name: 'feed' as Screen, icon: FeedIcon, label: 'Feed' },
    { name: 'add' as Screen, icon: PlusIcon, isCentral: true },
    { name: 'dashboard' as Screen, icon: DashboardIcon, label: 'Stats' },
    { name: 'profile' as Screen, icon: ProfileIcon, label: 'Me' },
  ];

  return (
    <div className="fixed bottom-6 left-0 right-0 max-w-md mx-auto z-50 px-6">
      <nav className="glass-panel flex justify-around items-center h-16 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.8)] px-3 border-white/5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.name;

          if (item.isCentral) {
            return (
              <button
                key={item.name}
                onClick={() => setActiveScreen(item.name)}
                className="w-14 h-14 -mt-8 bg-white rounded-full flex items-center justify-center shadow-[0_8px_30px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all duration-300 border-4 border-[#050505]"
                aria-label="Add workout"
              >
                <Icon className="w-5 h-5 text-black" strokeWidth={2.5} />
              </button>
            );
          }

          return (
            <button
              key={item.name}
              onClick={() => setActiveScreen(item.name)}
              className="flex flex-col items-center flex-1 gap-1 transition-all duration-200 group"
            >
              <div className={`p-2 rounded-xl transition-all duration-200 ${isActive ? 'bg-white/10' : 'group-hover:bg-white/5'}`}>
                <Icon
                  className={`w-5 h-5 transition-all duration-200 ${isActive ? 'text-white' : 'text-gray-600 group-hover:text-gray-400'}`}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
              </div>
              <span className={`text-[8px] font-black uppercase tracking-widest transition-all ${isActive ? 'text-white' : 'text-gray-700'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default BottomNav;
