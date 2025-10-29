import React from 'react';

interface TranscriptionDisplayProps {
  isListening: boolean;
}

const TranscriptionDisplay: React.FC<TranscriptionDisplayProps> = ({ isListening }) => {
  if (!isListening) return null;

  return (
    <div className="flex items-center justify-center gap-3 text-slate-500 dark:text-slate-400 mt-4">
      <span className="relative flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
      </span>
      <span>Slušam... Vaš transkript se sprema u pozadini.</span>
    </div>
  );
};

export default TranscriptionDisplay;