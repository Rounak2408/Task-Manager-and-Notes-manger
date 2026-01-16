
import React from 'react';
import Button from './Button';

interface NotesCardProps {
  notes: string;
  onEdit: () => void;
}

const NotesCard: React.FC<NotesCardProps> = ({ notes, onEdit }) => {
  if (!notes || notes.trim().length === 0) return null;

  // Split notes by lines and take first few lines for preview
  const lines = notes.split('\n').filter(line => line.trim());
  const preview = lines.slice(0, 5).join('\n');
  const hasMore = lines.length > 5;

  return (
    <div className="p-5 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border-2 border-indigo-200 shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] transform duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
            📝
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">My Notes</h3>
            <p className="text-xs text-slate-500">Saved notes and thoughts</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            Edit
          </Button>
        </div>
      </div>

      <div className="bg-white/60 rounded-xl p-4 border border-indigo-100 mb-3">
        <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
          {preview}
          {hasMore && (
            <span className="text-slate-400 italic">
              {'\n\n... (click Edit to see full notes)'}
            </span>
          )}
        </pre>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Auto-saved
        </span>
        <span>{notes.length} characters</span>
      </div>
    </div>
  );
};

export default NotesCard;
