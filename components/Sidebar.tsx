
import React from 'react';
import { LogOut, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import { User, UserRole } from '../types';
import { NAVIGATION_ITEMS } from '../constants';

interface SidebarProps {
  user: User;
  isOpen: boolean;
  activeNav: string;
  onNavChange: (id: string) => void;
  onToggle: () => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, isOpen, activeNav, onNavChange, onToggle, onLogout }) => {
  return (
    <aside className={`bg-white border-r transition-all duration-300 flex flex-col relative z-20 ${isOpen ? 'w-64' : 'w-20'}`}>
      <div className="p-6 flex items-center justify-between">
        {isOpen && (
          <div className="flex items-center gap-2 font-bold text-indigo-600 text-xl">
            <GraduationCap className="w-8 h-8" />
            <span>EduStream</span>
          </div>
        )}
        {!isOpen && <GraduationCap className="w-8 h-8 text-indigo-600 mx-auto" />}
        <button onClick={onToggle} className="p-1 hover:bg-slate-100 rounded-lg absolute -right-3 top-20 bg-white border shadow-sm">
          {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-1">
        {NAVIGATION_ITEMS.filter(item => !item.roles || item.roles.includes(user.role)).map((item) => (
          <button
            key={item.id}
            onClick={() => onNavChange(item.id)}
            className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl transition-all ${
              activeNav === item.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'
            }`}
          >
            <div className={activeNav === item.id ? 'text-white' : ''}>{item.icon}</div>
            {isOpen && <span className="font-semibold text-sm">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-3 py-3 rounded-xl transition-all text-red-500 hover:bg-red-50"
        >
          <LogOut size={20} />
          {isOpen && <span className="font-semibold text-sm">Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
