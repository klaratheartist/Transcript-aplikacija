
import React, { useState } from 'react';
import { NoteEntry } from '../types';

interface NotesHistoryProps {
  notes: NoteEntry[];
  editingNote: NoteEntry | null;
  onEdit: (note: NoteEntry) => void;
  onSave: (note: NoteEntry) => void;
  onCancel: () => void;
  onDelete: (id: number) => void;
}

const Note: React.FC<{
  note: NoteEntry;
  isEditing: boolean;
  onEdit: (note: NoteEntry) => void;
  onSave: (note: NoteEntry) => void;
  onCancel: () => void;
  onDelete: (id: number) => void;
}> = ({ note, isEditing, onEdit, onSave, onCancel, onDelete }) => {
  const [editedText, setEditedText] = useState(note.text);
  const [copyStatus, setCopyStatus] = useState('Kopiraj');

  const handleSave = () => {
    onSave({ ...note, text: editedText });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(note.text);
    setCopyStatus('Kopirano!');
    setTimeout(() => setCopyStatus('Kopiraj'), 2000);
  };
  
  if (isEditing) {
    return (
       <div className="bg-white dark:bg-slate-800/50 p-4 rounded-2xl border border-indigo-200 dark:border-slate-700">
        <textarea
          value={editedText}
          onChange={(e) => setEditedText(e.target.value)}
          className="w-full h-48 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-400 dark:focus:ring-pink-500 focus:outline-none border border-slate-200 dark:border-slate-700"
        />
        <div className="flex justify-end gap-2 mt-2">
          <button onClick={onCancel} className="px-4 py-1.5 text-sm rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">Odustani</button>
          <button onClick={handleSave} className="px-4 py-1.5 text-sm rounded-full bg-indigo-500 dark:bg-pink-500 text-white hover:bg-indigo-600 dark:hover:bg-pink-600 transition-colors">Spremi</button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-100/70 dark:bg-slate-800/50 p-4 rounded-2xl group relative">
      <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button onClick={() => onEdit(note)} className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 text-xs font-medium">Uredi</button>
        <button onClick={handleCopy} className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 text-xs font-medium">{copyStatus}</button>
        <button onClick={() => onDelete(note.id)} className="p-1 rounded-full bg-white dark:bg-slate-700 hover:bg-pink-100 dark:hover:bg-pink-500/30 text-slate-500 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-300 transition-colors" aria-label="Delete note">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
            </svg>
        </button>
      </div>
      <span className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2 block">{note.timestamp}</span>
      <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{note.text}</p>
    </div>
  );
};

const NotesHistory: React.FC<NotesHistoryProps> = ({ notes, editingNote, onEdit, onSave, onCancel, onDelete }) => {
  if (notes.length === 0) {
    return (
        <div className="bg-white dark:bg-slate-800/30 p-6 sm:p-8 rounded-3xl shadow-2xl shadow-indigo-500/5 dark:shadow-pink-500/5 flex flex-col items-center justify-center min-h-[250px] text-center border border-dashed border-slate-300 dark:border-slate-700">
            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">Vaši Transkripti</h3>
            <p className="text-slate-500 dark:text-slate-400">Nakon što zaustavite snimanje, ovdje će se pojaviti pročišćeni transkript.</p>
        </div>
    )
  }
  return (
    <div className="bg-white dark:bg-slate-800/30 p-6 sm:p-8 rounded-3xl shadow-2xl shadow-indigo-500/5 dark:shadow-pink-500/5">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">Transkripti</h2>
        <div className="space-y-4">
          {notes.map((note) => (
            <Note
              key={note.id}
              note={note}
              isEditing={editingNote?.id === note.id}
              onEdit={onEdit}
              onSave={onSave}
              onCancel={onCancel}
              onDelete={onDelete}
            />
          ))}
        </div>
    </div>
  );
};

export default NotesHistory;
