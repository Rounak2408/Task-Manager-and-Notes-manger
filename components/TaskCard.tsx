
import React from 'react';
import { Task, Priority, Status } from '../types';
import Button from './Button';

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onEdit: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete, onToggleStatus, onEdit }) => {
  const priorityColors = {
    [Priority.LOW]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    [Priority.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
    [Priority.HIGH]: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  const isCompleted = task.status === Status.COMPLETED;
  
  const getDueDateStatus = () => {
    if (!task.dueDate) return null;
    const now = Date.now();
    const due = task.dueDate;
    const daysUntilDue = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue < 0) {
      return { text: 'Overdue', color: 'text-red-600 bg-red-50 border-red-200', icon: '⚠️' };
    } else if (daysUntilDue === 0) {
      return { text: 'Due Today', color: 'text-orange-600 bg-orange-50 border-orange-200', icon: '🔥' };
    } else if (daysUntilDue <= 3) {
      return { text: `Due in ${daysUntilDue} day${daysUntilDue > 1 ? 's' : ''}`, color: 'text-amber-600 bg-amber-50 border-amber-200', icon: '⏰' };
    }
    return { text: new Date(due).toLocaleDateString(), color: 'text-slate-600 bg-slate-50 border-slate-200', icon: '📅' };
  };

  const dueDateStatus = getDueDateStatus();

  return (
    <div className={`p-5 bg-white rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-lg hover:scale-[1.02] transform duration-200 ${isCompleted ? 'opacity-75' : ''}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-3">
          <label className="cursor-pointer">
            <input 
              type="checkbox" 
              checked={isCompleted}
              onChange={() => onToggleStatus(task.id)}
              className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
              aria-label={`Mark ${task.title} as ${isCompleted ? 'incomplete' : 'complete'}`}
            />
            <span className="sr-only">Toggle task completion for {task.title}</span>
          </label>
          <h3 className={`font-semibold text-slate-800 ${isCompleted ? 'line-through text-slate-400' : ''}`}>
            {task.title}
          </h3>
        </div>
        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      <p className="text-sm text-slate-600 mb-4 line-clamp-2">
        {task.description || 'No description provided.'}
      </p>

      {dueDateStatus && (
        <div className={`mb-3 px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2 ${dueDateStatus.color}`}>
          <span>{dueDateStatus.icon}</span>
          <span>{dueDateStatus.text}</span>
        </div>
      )}

      {task.subTasks.length > 0 && (
        <div className="mb-4 bg-gradient-to-br from-slate-50 to-indigo-50/30 p-3 rounded-xl border border-slate-100">
          <p className="text-[10px] font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1">
            <span>📋</span> Subtasks
          </p>
          <ul className="space-y-1.5">
            {task.subTasks.map(st => (
              <li key={st.id} className="flex items-center gap-2 text-xs text-slate-700 bg-white/60 p-1.5 rounded-lg">
                <div className={`w-2 h-2 rounded-full transition-all ${st.completed ? 'bg-gradient-to-r from-indigo-400 to-purple-400' : 'bg-slate-300'}`} />
                <span className={st.completed ? 'line-through text-slate-400' : ''}>{st.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <span className="text-[10px] text-slate-400">
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(task)}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete(task.id)}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
