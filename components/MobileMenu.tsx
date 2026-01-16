
import React from 'react';
import { FilterType } from '../types';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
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

const MobileMenu: React.FC<MobileMenuProps> = ({ 
  isOpen, 
  onClose, 
  currentFilter, 
  onFilterChange,
  onNotesClick,
  stats 
}) => {
  if (!isOpen) return null;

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

  const completionPercentage = stats.total > 0 
    ? Math.round((stats.completed / stats.total) * 100) 
    : 0;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
        onClick={onClose}
      />
      
      {/* Menu */}
      <div className="fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 md:hidden transform transition-transform duration-300 ease-in-out overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-xl">
                R
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Rounak Tasks
                </h1>
                <p className="text-[10px] text-slate-500 font-bold">✨ AI-POWERED</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors p-2"
              aria-label="Close menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Stats Section */}
          <div className="mb-6 p-4 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border border-indigo-200">
            <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <span>📊</span> Task Statistics
            </h3>
            
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600">Progress</span>
                <span className="text-xs font-bold text-indigo-600">{completionPercentage}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5">
                <div 
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/60 rounded-xl p-3 border border-indigo-100">
                <div className="text-xs text-slate-500 mb-1">Total Tasks</div>
                <div className="text-2xl font-bold text-indigo-600">{stats.total}</div>
              </div>
              <div className="bg-white/60 rounded-xl p-3 border border-indigo-100">
                <div className="text-xs text-slate-500 mb-1">Completed</div>
                <div className="text-2xl font-bold text-emerald-600">{stats.completed}</div>
              </div>
              <div className="bg-white/60 rounded-xl p-3 border border-indigo-100">
                <div className="text-xs text-slate-500 mb-1">Pending</div>
                <div className="text-2xl font-bold text-amber-600">{stats.todo}</div>
              </div>
              <div className="bg-white/60 rounded-xl p-3 border border-indigo-100">
                <div className="text-xs text-slate-500 mb-1">Urgent</div>
                <div className={`text-2xl font-bold ${stats.urgent > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                  {stats.urgent}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2 mb-6">
            <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 px-2">Filters</h3>
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  onFilterChange(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  currentFilter === item.id 
                    ? item.id === 'urgent' && stats.urgent > 0
                      ? 'bg-red-50 text-red-700 border-2 border-red-200'
                      : 'bg-indigo-50 text-indigo-700 border-2 border-indigo-200'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 text-sm font-semibold">
                  {item.icon}
                  {item.label}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                  currentFilter === item.id 
                    ? item.id === 'urgent' && stats.urgent > 0
                      ? 'bg-red-200 text-red-800'
                      : 'bg-indigo-200 text-indigo-800'
                    : item.id === 'urgent' && stats.urgent > 0
                      ? 'bg-red-100 text-red-600'
                      : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.count}
                </span>
              </button>
            ))}
          </nav>

          {/* Notes Button */}
          <button
            onClick={() => {
              onNotesClick();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-sm shadow-lg mb-4"
          >
            <span className="text-lg">📝</span>
            <span>Open Notes</span>
            <svg className="w-4 h-4 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Pro Tip */}
          <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 rounded-2xl border border-indigo-200">
            <p className="text-xs font-bold text-indigo-700 mb-2 flex items-center gap-1">
              <span>💡</span> PRO TIP
            </p>
            <p className="text-[10px] text-slate-600 leading-relaxed">
              Use the "AI Analyze" feature when creating tasks to automatically get subtasks and priority suggestions.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
