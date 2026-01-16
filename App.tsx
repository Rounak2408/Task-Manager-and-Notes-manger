
import React, { useState, useMemo, useEffect } from 'react';
import { Task, Status, Priority, FilterType } from './types';
import Sidebar from './components/Sidebar';
import TaskCard from './components/TaskCard';
import TaskForm from './components/TaskForm';
import Button from './components/Button';
import Notes from './components/Notes';
import NotesCard from './components/NotesCard';
import MobileMenu from './components/MobileMenu';
import { geminiService } from './services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('rounak_tasks');
      if (!saved || saved === 'undefined' || saved === 'null') {
        return [];
      }
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error parsing tasks from localStorage:', error);
      // Clear corrupted data
      localStorage.removeItem('rounak_tasks');
      return [];
    }
  });
  
  const [filter, setFilter] = useState<FilterType>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [motivation, setMotivation] = useState<string>('Welcome back! Ready to conquer your goals?');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showDueDateAlert, setShowDueDateAlert] = useState(true);
  const [savedNotes, setSavedNotes] = useState<string>('');

  // Load saved notes
  useEffect(() => {
    try {
      const notes = localStorage.getItem('rounak_notes');
      if (notes && notes !== 'undefined' && notes !== 'null') {
        setSavedNotes(notes);
      } else {
        setSavedNotes('');
      }
    } catch (error) {
      console.error('Error loading notes from localStorage:', error);
      setSavedNotes('');
    }
  }, []);

  // Listen for notes updates
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const notes = localStorage.getItem('rounak_notes');
        if (notes && notes !== 'undefined' && notes !== 'null') {
          setSavedNotes(notes);
        } else {
          setSavedNotes('');
        }
      } catch (error) {
        console.error('Error in storage change handler:', error);
      }
    };

    // Listen for custom event when notes are saved
    window.addEventListener('notesUpdated', handleStorageChange);
    
    // Also check periodically (for same-tab updates)
    const interval = setInterval(() => {
      try {
        const notes = localStorage.getItem('rounak_notes');
        if (notes && notes !== 'undefined' && notes !== 'null' && notes !== savedNotes) {
          setSavedNotes(notes);
        }
      } catch (error) {
        console.error('Error in storage interval check:', error);
      }
    }, 1000);

    return () => {
      window.removeEventListener('notesUpdated', handleStorageChange);
      clearInterval(interval);
    };
  }, [savedNotes]);

  useEffect(() => {
    try {
      if (tasks && Array.isArray(tasks)) {
        localStorage.setItem('rounak_tasks', JSON.stringify(tasks));
      }
    } catch (error) {
      console.error('Error saving tasks to localStorage:', error);
    }
  }, [tasks]);

  // Get tasks with near due dates
  const getUrgentTasks = useMemo(() => {
    const now = Date.now();
    return tasks.filter(task => {
      if (task.status === Status.COMPLETED || !task.dueDate) return false;
      const daysUntilDue = Math.ceil((task.dueDate - now) / (1000 * 60 * 60 * 24));
      return daysUntilDue <= 3; // Overdue, due today, or due in 1-3 days
    }).sort((a, b) => {
      if (!a.dueDate || !b.dueDate) return 0;
      return a.dueDate - b.dueDate; // Sort by due date, earliest first
    });
  }, [tasks]);

  // Browser notification for urgent tasks (only show once per session)
  const [hasNotified, setHasNotified] = useState(false);
  useEffect(() => {
    if (getUrgentTasks.length > 0 && !hasNotified && 'Notification' in window && Notification.permission === 'granted') {
      const overdueTasks = getUrgentTasks.filter(t => t.dueDate && t.dueDate < Date.now());
      const dueTodayTasks = getUrgentTasks.filter(t => {
        if (!t.dueDate) return false;
        const daysUntilDue = Math.ceil((t.dueDate - Date.now()) / (1000 * 60 * 60 * 24));
        return daysUntilDue === 0;
      });

      if (overdueTasks.length > 0) {
        new Notification(`⚠️ ${overdueTasks.length} Task(s) Overdue!`, {
          body: `You have ${overdueTasks.length} overdue task(s). Please complete them first!`,
          icon: '🔴',
        });
        setHasNotified(true);
      } else if (dueTodayTasks.length > 0) {
        new Notification(`🔥 ${dueTodayTasks.length} Task(s) Due Today!`, {
          body: `You have ${dueTodayTasks.length} task(s) due today. Focus on these first!`,
          icon: '🟠',
        });
        setHasNotified(true);
      }
    }
    
    // Reset notification flag when urgent tasks are cleared
    if (getUrgentTasks.length === 0) {
      setHasNotified(false);
    }
  }, [getUrgentTasks, hasNotified]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const stats = useMemo(() => ({
    total: tasks.length,
    todo: tasks.filter(t => t.status !== Status.COMPLETED).length,
    completed: tasks.filter(t => t.status === Status.COMPLETED).length,
    high: tasks.filter(t => t.priority === Priority.HIGH).length,
    urgent: getUrgentTasks.length,
  }), [tasks, getUrgentTasks]);

  const filteredTasks = useMemo(() => {
    let filtered: Task[] = [];
    switch (filter) {
      case 'todo': filtered = tasks.filter(t => t.status !== Status.COMPLETED); break;
      case 'completed': filtered = tasks.filter(t => t.status === Status.COMPLETED); break;
      case 'high-priority': filtered = tasks.filter(t => t.priority === Priority.HIGH); break;
      case 'urgent': filtered = getUrgentTasks; break;
      default: filtered = tasks; break;
    }
    
    // Sort tasks: urgent due dates first, then by priority
    return filtered.sort((a, b) => {
      // First, prioritize tasks with due dates
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
      
      // If both have due dates, sort by due date
      if (a.dueDate && b.dueDate) {
        const aDays = Math.ceil((a.dueDate - Date.now()) / (1000 * 60 * 60 * 24));
        const bDays = Math.ceil((b.dueDate - Date.now()) / (1000 * 60 * 60 * 24));
        if (aDays !== bDays) return aDays - bDays;
      }
      
      // Then by priority
      const priorityOrder = { [Priority.HIGH]: 3, [Priority.MEDIUM]: 2, [Priority.LOW]: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }, [tasks, filter, getUrgentTasks]);

  const chartData = useMemo(() => {
    return [
      { name: 'Low', value: tasks.filter(t => t.priority === Priority.LOW).length, color: '#10b981' },
      { name: 'Medium', value: tasks.filter(t => t.priority === Priority.MEDIUM).length, color: '#f59e0b' },
      { name: 'High', value: tasks.filter(t => t.priority === Priority.HIGH).length, color: '#ef4444' },
    ];
  }, [tasks]);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    if (editingTask) {
      setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, ...taskData } : t));
      setEditingTask(null);
    } else {
      const newTask: Task = {
        ...taskData,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: Date.now(),
      };
      setTasks(prev => [newTask, ...prev]);
    }
    setIsFormOpen(false);
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id 
        ? { ...t, status: t.status === Status.COMPLETED ? Status.TODO : Status.COMPLETED } 
        : t
    ));
  };

  const handleSummarize = async () => {
    if (tasks.length === 0) {
      setMotivation('Create some tasks to get AI-powered insights!');
      return;
    }
    setIsSummarizing(true);
    setApiError(null);
    try {
      const result = await geminiService.summarizeProductivity(tasks);
      setMotivation(result);
    } catch (err: any) {
      console.error(err);
      setApiError(err?.message || 'Failed to generate summary. Please check your API key.');
      setMotivation('Welcome back! Ready to conquer your goals?');
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        currentFilter={filter} 
        onFilterChange={setFilter}
        onNotesClick={() => setIsNotesOpen(true)}
        stats={stats} 
      />

      <main className="flex-1 h-screen overflow-y-auto p-4 md:p-8">
        <header className="flex items-center justify-between mb-8 gap-4">
          {/* Mobile: Hamburger + Title, Desktop: Title */}
          <div className="flex items-center gap-3 flex-1">
            {/* Hamburger Button - Mobile Only */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Open menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-800">
                <span className="md:hidden">Rounak Tasks</span>
                <span className="hidden md:inline">Workspace</span>
              </h2>
              <p className="text-xs md:text-sm text-slate-500">Managing {stats.total} tasks efficiently.</p>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button 
              variant="secondary" 
              onClick={() => setIsNotesOpen(true)} 
              className="hover:scale-105 transition-transform hidden sm:inline-flex"
            >
              📝 Notes
            </Button>
            <Button 
              variant="secondary" 
              onClick={handleSummarize} 
              isLoading={isSummarizing} 
              className="hover:scale-105 transition-transform hidden sm:inline-flex"
            >
              🤖 AI Summary
            </Button>
            <Button 
              variant="primary" 
              onClick={() => setIsFormOpen(true)} 
              className="hover:scale-105 transition-transform shadow-lg"
            >
              <span className="hidden sm:inline">✨ + New Task</span>
              <span className="sm:hidden">+</span>
            </Button>
          </div>
        </header>

        {/* Urgent Tasks Alert Banner */}
        {showDueDateAlert && getUrgentTasks.length > 0 && (
          <div className="mb-6 p-5 bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 rounded-2xl text-white shadow-xl relative overflow-hidden animate-in fade-in duration-300">
            <div className="relative z-10">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">🚨</span>
                    <h3 className="text-lg font-bold">Urgent Tasks Alert!</h3>
                    <button
                      onClick={() => setShowDueDateAlert(false)}
                      className="ml-auto text-white/80 hover:text-white transition-colors"
                      aria-label="Close alert"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-sm mb-3 text-white/90">
                    {getUrgentTasks.length === 1 
                      ? 'You have 1 task with an approaching due date. Complete it first before other tasks!'
                      : `You have ${getUrgentTasks.length} tasks with approaching due dates. Complete these first before other tasks!`
                    }
                  </p>
                  <div className="space-y-2">
                    {getUrgentTasks.slice(0, 3).map(task => {
                      const daysUntilDue = task.dueDate 
                        ? Math.ceil((task.dueDate - Date.now()) / (1000 * 60 * 60 * 24))
                        : 0;
                      return (
                        <div key={task.id} className="bg-white/20 backdrop-blur-sm rounded-lg p-2 flex items-center justify-between">
                          <span className="text-sm font-medium">{task.title}</span>
                          <span className="text-xs font-bold px-2 py-1 rounded bg-white/30">
                            {daysUntilDue < 0 
                              ? `⚠️ Overdue by ${Math.abs(daysUntilDue)} day${Math.abs(daysUntilDue) > 1 ? 's' : ''}`
                              : daysUntilDue === 0 
                              ? '🔥 Due Today!'
                              : `⏰ Due in ${daysUntilDue} day${daysUntilDue > 1 ? 's' : ''}`
                            }
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          </div>
        )}

        {/* Motivation Banner */}
        <div className="mb-8 p-6 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-3xl text-white shadow-2xl shadow-indigo-200/50 relative overflow-hidden transform hover:scale-[1.01] transition-transform duration-300">
          <div className="relative z-10 flex items-center justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <span className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">✨</span>
                <span className="bg-gradient-to-r from-white to-indigo-100 bg-clip-text text-transparent">Tasks Assistant</span>
              </h3>
              <p className="text-indigo-50 text-sm leading-relaxed italic font-medium">
                "{getUrgentTasks.length > 0 
                  ? `You have ${getUrgentTasks.length} urgent task(s) with approaching due dates. I recommend completing these first: ${getUrgentTasks.slice(0, 2).map(t => t.title).join(', ')}. ${motivation}`
                  : motivation
                }"
              </p>
              {apiError && (
                <div className="mt-3 p-2 bg-red-500/20 rounded-lg border border-red-300/30">
                  <p className="text-xs text-red-100">⚠️ {apiError}</p>
                </div>
              )}
            </div>
            <div className="hidden lg:block w-48 h-24">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-400/20 rounded-full -ml-12 -mb-12 blur-2xl" />
        </div>

        {/* Notes Card Section */}
        {savedNotes && savedNotes.trim().length > 0 && (
          <div className="mb-6">
            <NotesCard 
              notes={savedNotes}
              onEdit={() => setIsNotesOpen(true)}
            />
          </div>
        )}

        {/* Task Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onDelete={deleteTask}
              onToggleStatus={toggleTaskStatus}
              onEdit={(t) => {
                setEditingTask(t);
                setIsFormOpen(true);
              }}
            />
          ))}
          {filteredTasks.length === 0 && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 bg-white border border-dashed border-slate-300 rounded-3xl">
              <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
              </svg>
              <p className="text-lg font-medium">No tasks found in this view</p>
              <p className="text-sm">Try changing filters or create a new task to get started.</p>
            </div>
          )}
        </div>
      </main>

      {/* Form Modal Overlay */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="animate-in zoom-in-95 duration-200 w-full flex justify-center">
            <TaskForm 
              initialTask={editingTask}
              onSubmit={addTask} 
              onCancel={() => {
                setIsFormOpen(false);
                setEditingTask(null);
              }} 
            />
          </div>
        </div>
      )}

      {/* Notes Modal */}
      <Notes 
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
      />

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentFilter={filter}
        onFilterChange={setFilter}
        onNotesClick={() => setIsNotesOpen(true)}
        stats={stats}
      />
    </div>
  );
};

export default App;
