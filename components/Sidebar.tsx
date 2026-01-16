
import React from 'react';
import { FilterType } from '../types';

interface SidebarProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  onNotesClick: () => void;
  stats: {
    total: number;
    todo: number;
    completed: number;
    high: number;
    urgent: number;
  };
}

const Sidebar: React.FC<SidebarProps> = ({ currentFilter, onFilterChange, onNotesClick, stats }) => {
  const menuItems: { id: FilterType; label: string; icon: React.ReactNode; count: number }[] = [
    { 
      id: 'all', 
      label: 'All Tasks', 
      count: stats.total,
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg> 
    },
    { 
      id: 'todo', 
      label: 'Pending', 
      count: stats.todo,
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> 
    },
    { 
      id: 'completed', 
      label: 'Completed', 
      count: stats.completed,
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> 
    },
    { 
      id: 'high-priority', 
      label: 'Critical', 
      count: stats.high,
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg> 
    },
    { 
      id: 'urgent', 
      label: '🚨 Urgent', 
      count: stats.urgent,
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg> 
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen sticky top-0 flex flex-col p-6 hidden md:flex">
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-xl shadow-indigo-300/50 transform hover:scale-110 transition-transform">
            R
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent tracking-tight">Rounak Tasks</h1>
        </div>
        <p className="text-xs text-slate-500 font-bold px-1 tracking-wider">✨ AI-POWERED PRODUCTIVITY</p>
      </div>

      <nav className="flex-1 space-y-1">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => onFilterChange(item.id)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all ${
              currentFilter === item.id 
                ? item.id === 'urgent' && stats.urgent > 0
                  ? 'bg-red-50 text-red-700 border-2 border-red-200'
                  : 'bg-indigo-50 text-indigo-700'
                : item.id === 'urgent' && stats.urgent > 0
                  ? 'text-red-600 hover:bg-red-50 hover:text-red-700'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3 text-sm font-semibold">
              {item.icon}
              {item.label}
            </div>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              currentFilter === item.id 
                ? item.id === 'urgent' && stats.urgent > 0
                  ? 'bg-red-200 text-red-800'
                  : 'bg-indigo-200 text-indigo-800'
                : item.id === 'urgent' && stats.urgent > 0
                  ? 'bg-red-100 text-red-600 animate-pulse'
                  : 'bg-slate-100 text-slate-500'
            }`}>
              {item.count}
            </span>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100 space-y-3">
        <button
          onClick={onNotesClick}
          className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-sm shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all"
        >
          <span className="text-lg">📝</span>
          <span>Open Notes</span>
          <svg className="w-4 h-4 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
        
        <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 rounded-2xl border border-indigo-200 shadow-sm">
          <p className="text-xs font-bold text-indigo-700 mb-2 flex items-center gap-1">
            <span>💡</span> PRO TIP
          </p>
          <p className="text-[10px] text-slate-600 leading-relaxed">
            Use the "AI Analyze" feature when creating tasks to automatically get subtasks and priority suggestions powered by Gemini AI.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
