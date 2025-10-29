
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { LiveSession } from '@google/genai';
import { summarizeNotes, startListening, processTranscriptSegment } from './services/geminiService';
import Controls from './components/Controls';
import TranscriptionDisplay from './components/TranscriptionDisplay';
import NotesHistory from './components/NotesHistory';
import Summary from './components/Summary';
import { NoteEntry } from './types';
import ThemeToggle from './components/ThemeToggle';
import LectureTitle from './components/LectureTitle';

const App: React.FC = () => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isProcessingTranscript, setIsProcessingTranscript] = useState<boolean>(false);
  const [notesHistory, setNotesHistory] = useState<NoteEntry[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [isLoadingSummary, setIsLoadingSummary] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<NoteEntry | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [lectureTitle, setLectureTitle] = useState<string>('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedTheme = window.localStorage.getItem('theme');
      if (storedTheme === 'dark' || storedTheme === 'light') {
        return storedTheme;
      }
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  const sessionRef = useRef<LiveSession | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const transcriptionBufferRef = useRef<string>('');
  const timerIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const stopListening = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsListening(false);
  }, []);

  const handleToggleListening = useCallback(async () => {
    setError(null);
    if (isListening) {
      stopListening();
      const bufferedText = transcriptionBufferRef.current.trim();
      if (bufferedText) {
        setIsProcessingTranscript(true);
        try {
          const processedText = await processTranscriptSegment(bufferedText);
          const newEntry: NoteEntry = {
            id: Date.now(),
            timestamp: new Date().toLocaleTimeString(),
            text: processedText,
          };
          setNotesHistory(prev => [newEntry, ...prev]);
        } catch (err) {
            if (err instanceof Error) {
                setError(`Greška pri obradi transkripta: ${err.message}`);
                // Save raw text as a fallback
                const newEntry: NoteEntry = { id: Date.now(), timestamp: new Date().toLocaleTimeString(), text: bufferedText };
                setNotesHistory(prev => [newEntry, ...prev]);
            } else {
                setError('Nepoznata greška prilikom obrade transkripta.');
            }
        } finally {
          setIsProcessingTranscript(false);
        }
      }
      transcriptionBufferRef.current = '';
    } else {
      transcriptionBufferRef.current = ''; // Reset buffer on start
      try {
        setElapsedTime(0);
        const startTime = Date.now();
        timerIntervalRef.current = window.setInterval(() => {
          setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);

        const { session, stream, context, processor } = await startListening(
          (text: string, isFinal: boolean) => {
            if (isFinal) {
              transcriptionBufferRef.current += text.trim() + ' ';
            }
          },
          (err: Error) => {
            setError(`Došlo je do greške: ${err.message}`);
            stopListening();
          }
        );
        sessionRef.current = session;
        mediaStreamRef.current = stream;
        audioContextRef.current = context;
        scriptProcessorRef.current = processor;
        setIsListening(true);
      } catch (err) {
        if(err instanceof Error) {
          setError(`Nije uspjelo pokretanje slušanja: ${err.message}`);
        } else {
          setError('Nepoznata greška prilikom pokretanja slušanja.');
        }
        stopListening();
      }
    }
  }, [isListening, stopListening]);

  const handleSummarize = useCallback(async () => {
    if (notesHistory.length === 0) {
      setError("Nema bilješki za sažimanje.");
      return;
    }
    setError(null);
    setIsLoadingSummary(true);
    setSummary('');
    try {
      const fullTranscript = notesHistory.map(note => note.text).join('\n');
      const result = await summarizeNotes(fullTranscript, lectureTitle);
      setSummary(result);
    } catch (err) {
      if (err instanceof Error) {
        setError(`Nije uspjelo dohvaćanje bilješki: ${err.message}`);
      } else {
        setError('Nepoznata greška prilikom izrade bilješki.');
      }
    } finally {
      setIsLoadingSummary(false);
    }
  }, [notesHistory, lectureTitle]);

  const handleClear = useCallback(() => {
    stopListening();
    setNotesHistory([]);
    transcriptionBufferRef.current = '';
    setSummary('');
    setError(null);
    setEditingNote(null);
    setElapsedTime(0);
    setLectureTitle('');
  }, [stopListening]);

  const handleUpdateNote = (updatedNote: NoteEntry) => {
    setNotesHistory(prev =>
      prev.map(note => (note.id === updatedNote.id ? updatedNote : note))
    );
    setEditingNote(null);
  };
  
  const handleDeleteNote = (noteId: number) => {
    setNotesHistory(prev => prev.filter(note => note.id !== noteId));
  };

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center gap-12 w-full">
        <div className="w-full max-w-5xl mx-auto px-4 flex justify-between items-center pt-4">
          <div className="w-12 h-12"></div>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
        </div>
        
        <section className="w-full flex flex-col items-center text-center gap-6 -mt-12">
            <LectureTitle value={lectureTitle} onChange={setLectureTitle} />
            <p className="max-w-2xl text-slate-500 dark:text-slate-400 text-lg">
                Kliknite "Slušaj", odaberite karticu sa zvukom i pustite da naša aplikacija automatski transkribira i sažme sadržaj za vas.
            </p>
            <Controls
              isListening={isListening}
              isProcessingTranscript={isProcessingTranscript}
              onToggleListening={handleToggleListening}
              onSummarize={handleSummarize}
              onClear={handleClear}
              hasNotes={notesHistory.length > 0}
              isLoadingSummary={isLoadingSummary}
              elapsedTime={elapsedTime}
            />
            <TranscriptionDisplay isListening={isListening} />
        </section>

        {error && (
          <div className="bg-red-100 dark:bg-pink-900/50 border border-red-300 dark:border-pink-700 text-red-700 dark:text-pink-300 px-4 py-3 rounded-xl w-full max-w-5xl" role="alert">
            <p>{error}</p>
          </div>
        )}
        
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
          <NotesHistory 
            notes={notesHistory}
            editingNote={editingNote}
            onEdit={setEditingNote}
            onSave={handleUpdateNote}
            onCancel={() => setEditingNote(null)}
            onDelete={handleDeleteNote}
          />
          <Summary 
            summary={summary} 
            isLoading={isLoadingSummary} 
            hasNotes={notesHistory.length > 0}
            lectureTitle={lectureTitle}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
