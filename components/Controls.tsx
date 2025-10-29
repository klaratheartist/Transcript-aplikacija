
import React from 'react';

interface ControlsProps {
  isListening: boolean;
  isProcessingTranscript: boolean;
  onToggleListening: () => void;
  onSummarize: () => void;
  onClear: () => void;
  hasNotes: boolean;
  isLoadingSummary: boolean;
  elapsedTime: number;
}

const Button: React.FC<{ onClick: () => void; disabled?: boolean; className?: string; children: React.ReactNode, variant?: 'primary' | 'secondary' | 'danger' }> = 
({ onClick, disabled, className, children, variant = 'primary' }) => {
  const baseClasses = 'px-6 py-3 rounded-full font-semibold transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5';
  
  const variantClasses = {
    primary: 'bg-indigo-500 text-white hover:bg-indigo-600 focus:ring-indigo-500 shadow-lg shadow-indigo-500/20',
    secondary: 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 focus:ring-indigo-500 border border-slate-200 dark:border-slate-700',
    danger: 'bg-pink-500 text-white hover:bg-pink-600 focus:ring-pink-500 shadow-lg shadow-pink-500/20'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      {children}
    </button>
  );
};


const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
};

const Controls: React.FC<ControlsProps> = ({
  isListening,
  isProcessingTranscript,
  onToggleListening,
  onSummarize,
  onClear,
  hasNotes,
  isLoadingSummary,
  elapsedTime,
}) => {
  const renderListenButtonContent = () => {
    if (isProcessingTranscript) {
      return (
        <>
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Obrađujem...</span>
        </>
      );
    }
    if (isListening) {
      return (
        <>
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5z"></path></svg>
          <span>Pauza</span>
        </>
      );
    }
    return (
      <>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        </svg>
        <span>Slušaj</span>
      </>
    );
  };
    
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-4 w-full">
      <div className="flex items-center gap-4">
        <Button
          onClick={onToggleListening}
          variant={isListening ? 'danger' : 'primary'}
          className="flex items-center gap-2 w-44 justify-center"
          disabled={isProcessingTranscript}
        >
          {renderListenButtonContent()}
        </Button>
        <Button
          onClick={onSummarize}
          disabled={!hasNotes || isListening || isLoadingSummary || isProcessingTranscript}
          variant="secondary"
        >
          {isLoadingSummary ? 'Radim bilješke...' : 'Napravi bilješke'}
        </Button>
        <Button
          onClick={onClear}
          disabled={(!hasNotes && !isListening && elapsedTime === 0) || isLoadingSummary || isProcessingTranscript}
          variant="secondary"
        >
          Očisti
        </Button>
      </div>
       {(isListening || elapsedTime > 0) && (
          <div className="font-mono text-2xl text-indigo-500 dark:text-pink-400 bg-indigo-500/10 dark:bg-pink-500/10 px-4 py-2 rounded-full">
            {formatTime(elapsedTime)}
          </div>
        )}
    </div>
  );
};

export default Controls;
