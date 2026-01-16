
import React, { useState, useEffect } from 'react';
import { Task, Priority, Status, AIAnalysisResult } from '../types';
import { geminiService } from '../services/geminiService';
import Button from './Button';

interface TaskFormProps {
  onSubmit: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  initialTask?: Task | null;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onSubmit, initialTask, onCancel }) => {
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [priority, setPriority] = useState<Priority>(initialTask?.priority || Priority.MEDIUM);
  const [dueDate, setDueDate] = useState<string>(() => {
    if (initialTask?.dueDate) {
      const date = new Date(initialTask.dueDate);
      return date.toISOString().split('T')[0];
    }
    return '';
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setPriority(initialTask.priority);
      if (initialTask.dueDate) {
        const date = new Date(initialTask.dueDate);
        setDueDate(date.toISOString().split('T')[0]);
      } else {
        setDueDate('');
      }
    }
  }, [initialTask]);

  const handleAIAnalyze = async () => {
    if (!title) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await geminiService.analyzeTask(title, description);
      setAiFeedback(result);
      setPriority(result.suggestedPriority);
    } catch (error: any) {
      console.error("AI Analysis failed", error);
      setError(error?.message || 'Failed to analyze task. Please check your API key configuration.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const subTasks = aiFeedback 
      ? aiFeedback.subtasks.map(s => ({ id: Math.random().toString(36).substr(2, 9), title: s, completed: false }))
      : initialTask?.subTasks || [];

    onSubmit({
      title,
      description,
      priority,
      status: initialTask?.status || Status.TODO,
      category: 'General',
      subTasks,
      dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full transform transition-all">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          {initialTask ? '✏️ Edit Task' : '✨ Create New Task'}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="text-slate-400 hover:text-slate-600 transition-colors"
          title="Close"
          aria-label="Close form"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Task Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Description (Optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add some details..."
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-3 ml-1">Priority</label>
          <div className="flex gap-3">
            {[Priority.LOW, Priority.MEDIUM, Priority.HIGH].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  priority === p 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                    : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="dueDate" className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1 flex items-center gap-1">
            <span>📅</span> Due Date (Optional)
          </label>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
            aria-label="Task due date"
          />
        </div>

        <div className="pt-2">
          <Button 
            type="button" 
            variant="ai" 
            size="sm" 
            className="w-full hover:scale-[1.02] transition-transform"
            onClick={handleAIAnalyze}
            isLoading={isAnalyzing}
            disabled={!title}
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
            🤖 Ask Gemini to Analyze & Decompose
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 rounded-xl border border-red-200 animate-in fade-in duration-300">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-xs font-bold text-red-600 uppercase mb-1">Error</p>
                <p className="text-xs text-red-700 leading-relaxed">{error}</p>
              </div>
            </div>
          </div>
        )}

        {aiFeedback && (
          <div className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-200 animate-in fade-in duration-300 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">✨</span>
              <p className="text-[10px] font-bold text-purple-600 uppercase">AI Suggestion</p>
            </div>
            <p className="text-xs text-slate-700 mb-3 leading-relaxed bg-white/60 p-2 rounded-lg">
              <span className="font-semibold text-purple-600">💡 Logic:</span> {aiFeedback.reasoning}
            </p>
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-purple-500 uppercase">📋 Suggested Subtasks</p>
              <div className="space-y-1.5">
                {aiFeedback.subtasks.map((st, i) => (
                  <div key={i} className="flex items-center gap-2 text-[11px] text-slate-700 bg-white/60 p-2 rounded-lg">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full" />
                    <span>{st}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-8 pt-4 border-t border-slate-100">
        <Button variant="secondary" onClick={onCancel} className="flex-1 hover:scale-[1.02] transition-transform">
          Cancel
        </Button>
        <Button type="submit" variant="primary" className="flex-1 hover:scale-[1.02] transition-transform shadow-md">
          {initialTask ? '💾 Update Task' : '✨ Create Task'}
        </Button>
      </div>
    </form>
  );
};

export default TaskForm;
