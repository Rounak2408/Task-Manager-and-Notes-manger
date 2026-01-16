
import React, { useState, useEffect } from 'react';
import Button from './Button';
import { geminiService } from '../services/geminiService';

interface NotesProps {
  isOpen: boolean;
  onClose: () => void;
}

const Notes: React.FC<NotesProps> = ({ isOpen, onClose }) => {
  const [notes, setNotes] = useState<string>('');
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<'improve' | 'summarize' | 'ideas' | null>(null);

  // When modal opens, start with blank notes for new writing
  // Saved notes remain visible in workspace
  useEffect(() => {
    if (isOpen) {
      // Start with blank notes when opening
      setNotes('');
      setAiSuggestion('');
      setAiMode(null);
      setAiError(null);
    }
  }, [isOpen]);

  // Auto-save as user types
  useEffect(() => {
    if (isOpen && notes.trim().length > 0) {
      const timeoutId = setTimeout(() => {
        try {
          localStorage.setItem('rounak_notes', notes);
          window.dispatchEvent(new Event('notesUpdated'));
        } catch (error) {
          console.error('Error saving notes to localStorage:', error);
        }
      }, 500); // Debounce auto-save
      
      return () => clearTimeout(timeoutId);
    }
  }, [notes, isOpen]);

  const handleSave = () => {
    try {
      localStorage.setItem('rounak_notes', notes);
      // Dispatch custom event to notify App component
      window.dispatchEvent(new Event('notesUpdated'));
      // Show a brief save confirmation
      const saveBtn = document.getElementById('save-notes-btn');
      if (saveBtn) {
        const originalText = saveBtn.textContent;
        saveBtn.textContent = '✓ Saved!';
        setTimeout(() => {
          if (saveBtn) saveBtn.textContent = originalText;
        }, 1500);
      }
    } catch (error) {
      console.error('Error saving notes:', error);
      alert('Failed to save notes. Please try again.');
    }
  };

  const handleNewNote = () => {
    try {
      // Save current notes before clearing
      if (notes.trim().length > 0) {
        localStorage.setItem('rounak_notes', notes);
        window.dispatchEvent(new Event('notesUpdated'));
      }
      // Clear editor for new note
      setNotes('');
      setAiSuggestion('');
      setAiMode(null);
    } catch (error) {
      console.error('Error in handleNewNote:', error);
    }
  };

  const handleAIImprove = async () => {
    if (!notes.trim()) {
      setAiError('Please write some notes first before using AI features.');
      return;
    }
    setIsAiProcessing(true);
    setAiError(null);
    setAiMode('improve');
    setAiSuggestion(''); // Clear previous suggestions
    try {
      console.log('Improving notes:', notes);
      const improved = await geminiService.improveNotes(notes);
      console.log('AI Improved notes received:', improved);
      if (improved && improved.trim().length > 0) {
        setAiSuggestion(improved);
      } else {
        setAiError('AI returned empty response. Please try again.');
      }
    } catch (error: any) {
      console.error('AI Improve Error:', error);
      const errorMessage = error?.message || error?.toString() || 'Failed to improve notes. Please check your API key and try again.';
      setAiError(errorMessage);
      setAiMode(null);
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleAISummarize = async () => {
    if (!notes.trim()) {
      setAiError('Please write some notes first before using AI features.');
      return;
    }
    setIsAiProcessing(true);
    setAiError(null);
    setAiMode('summarize');
    setAiSuggestion(''); // Clear previous suggestions
    try {
      console.log('Summarizing notes:', notes);
      const summary = await geminiService.summarizeNotes(notes);
      console.log('AI Summary received:', summary);
      if (summary && summary.trim().length > 0) {
        setAiSuggestion(summary);
      } else {
        setAiError('AI returned empty response. Please try again.');
      }
    } catch (error: any) {
      console.error('AI Summarize Error:', error);
      const errorMessage = error?.message || error?.toString() || 'Failed to summarize notes. Please check your API key and try again.';
      setAiError(errorMessage);
      setAiMode(null);
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleAIGenerateIdeas = async () => {
    if (!notes.trim()) {
      setAiError('Please write some notes first before using AI features.');
      return;
    }
    setIsAiProcessing(true);
    setAiError(null);
    setAiMode('ideas');
    setAiSuggestion(''); // Clear previous suggestions
    try {
      console.log('Generating ideas for notes:', notes);
      const ideas = await geminiService.generateIdeasFromNotes(notes);
      console.log('AI Ideas received:', ideas);
      if (ideas && ideas.trim().length > 0) {
        setAiSuggestion(ideas);
      } else {
        // This shouldn't happen now due to fallback, but just in case
        setAiError('Unable to generate ideas at this time. Please try again.');
      }
    } catch (error: any) {
      console.error('AI Ideas Error:', error);
      const errorMessage = error?.message || error?.toString() || 'Failed to generate ideas. Please check your API key and try again.';
      setAiError(errorMessage);
      setAiMode(null);
    } finally {
      setIsAiProcessing(false);
    }
  };

  const applyAISuggestion = () => {
    if (aiSuggestion) {
      setNotes(aiSuggestion);
      setAiSuggestion('');
      setAiMode(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg">
              📝
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                My Notes
              </h2>
              <p className="text-xs text-slate-500">Write down your thoughts, ideas, and tasks</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100 rounded-lg"
            aria-label="Close notes"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* AI Actions Bar */}
        {notes.trim().length > 0 && (
          <div className="px-6 pt-4 pb-2 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-purple-50">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-600 mr-2">🤖 AI Assistant:</span>
              <Button
                variant="ai"
                size="sm"
                onClick={handleAIImprove}
                isLoading={isAiProcessing && aiMode === 'improve'}
                disabled={isAiProcessing}
                className="text-xs"
              >
                ✨ Improve Notes
              </Button>
              <Button
                variant="ai"
                size="sm"
                onClick={handleAISummarize}
                isLoading={isAiProcessing && aiMode === 'summarize'}
                disabled={isAiProcessing}
                className="text-xs"
              >
                📝 Summarize
              </Button>
              <Button
                variant="ai"
                size="sm"
                onClick={handleAIGenerateIdeas}
                isLoading={isAiProcessing && aiMode === 'ideas'}
                disabled={isAiProcessing}
                className="text-xs"
              >
                💡 Generate Ideas
              </Button>
            </div>
          </div>
        )}

        {/* Editor */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full p-6">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Start writing your notes here...&#10;&#10;You can write:&#10;• Task ideas&#10;• Meeting notes&#10;• Reminders&#10;• Personal thoughts&#10;• Anything you want to remember!"
              className="w-full h-full resize-none border-none outline-none text-slate-700 leading-relaxed text-sm"
              style={{ minHeight: '100%', fontFamily: 'inherit' }}
              autoFocus
            />
          </div>

          {/* AI Suggestion Display */}
          {aiSuggestion && (
            <div className="mt-4 p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-200 animate-in fade-in duration-300">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">✨</span>
                  <p className="text-xs font-bold text-purple-600 uppercase">
                    AI {aiMode === 'improve' ? 'Improved' : aiMode === 'summarize' ? 'Summary' : 'Ideas'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setAiSuggestion('');
                    setAiMode(null);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                  title="Close AI suggestion"
                  aria-label="Close AI suggestion"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="bg-white/60 rounded-lg p-3 mb-3">
                <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {aiSuggestion}
                </pre>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={applyAISuggestion}
                className="w-full"
              >
                ✓ Use This {aiMode === 'improve' ? 'Improved' : aiMode === 'summarize' ? 'Summary' : 'Ideas'} Version
              </Button>
            </div>
          )}

          {/* AI Error Display */}
          {aiError && (
            <div className="mt-4 p-4 bg-red-50 rounded-xl border border-red-200 animate-in fade-in duration-300">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-xs font-bold text-red-600 uppercase mb-1">Error</p>
                  <p className="text-xs text-red-700">{aiError}</p>
                </div>
                <button
                  onClick={() => setAiError(null)}
                  className="ml-auto text-red-400 hover:text-red-600"
                  title="Close error"
                  aria-label="Close error"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Auto-saved to localStorage</span>
            {notes.length > 0 && (
              <span className="ml-4 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full font-semibold">
                {notes.length} characters
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <Button 
              variant="secondary" 
              onClick={handleNewNote}
              className="hover:bg-slate-100"
            >
              ✨ New Note
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button id="save-notes-btn" variant="primary" onClick={handleSave} className="shadow-md">
              💾 Save Notes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notes;
