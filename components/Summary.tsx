import React, { useState } from 'react';

interface SummaryProps {
  summary: string;
  isLoading: boolean;
  hasNotes: boolean;
  lectureTitle: string;
}

const Summary: React.FC<SummaryProps> = ({ summary, isLoading, hasNotes, lectureTitle }) => {
  const [copyStatus, setCopyStatus] = useState('Kopiraj');
  
  const handleCopy = () => {
    const title = lectureTitle ? `# ${lectureTitle}\n\n` : '';
    // Basic conversion for clipboard
    const plainText = summary
      .replace(/^## (.*$)/gim, '\n$1\n')
      .replace(/^### (.*$)/gim, '\n$1\n')
      .replace(/<h[23]>/g, '\n')
      .replace(/<\/h[23]>/g, '\n')
      .replace(/<li>/g, '\n* ')
      .replace(/<\/[^>]+>/g, '')
      .replace(/<br \/>/g, '\n')
      .replace(/\*\*(.*?)\*\*/g, '$1');
      
    navigator.clipboard.writeText(`${title}${plainText.trim()}`);
    setCopyStatus('Kopirano!');
    setTimeout(() => setCopyStatus('Kopiraj'), 2000);
  };
  
  const renderMarkdown = (text: string) => {
    let html = text
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold text-slate-800 dark:text-white mt-6 mb-2">$1</h2>')
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold text-slate-700 dark:text-slate-200 mt-4 mb-1">$1</h3>')
      .replace(/^\* (.*$)/gim, '<ul class="list-disc pl-5"><li>$1</li></ul>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-700 dark:text-slate-200">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br />');

    // Combine consecutive lists
    html = html.replace(/<\/ul><br \/>\s*<ul class="list-disc pl-5">/g, '');

    return { __html: html };
  };

  return (
    <div className="bg-white dark:bg-slate-800/30 p-6 sm:p-8 rounded-3xl shadow-2xl shadow-indigo-500/5 dark:shadow-pink-500/5 flex flex-col min-h-[250px]">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Bilješke</h2>
        {summary && !isLoading && (
          <button onClick={handleCopy} className="px-3 py-1 text-xs rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 font-medium transition-colors">{copyStatus}</button>
        )}
      </div>
      <div className="flex-grow">
        {isLoading && (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 dark:border-pink-500"></div>
          </div>
        )}
        {!isLoading && !summary && (
          <div className="flex flex-col items-center justify-center h-full text-center bg-slate-50/70 dark:bg-slate-800/50 rounded-2xl p-8">
             <p className="text-slate-500 dark:text-slate-400">
                {hasNotes 
                ? 'Kliknite "Napravi bilješke" nakon snimanja kako biste generirali ključne teze.'
                : 'Nakon što završite sa snimanjem transkripta, ovdje možete generirati bilješke.'
                }
             </p>
          </div>
        )}
        {!isLoading && summary && (
          <div className="text-slate-600 dark:text-slate-300 leading-relaxed" dangerouslySetInnerHTML={renderMarkdown(summary)} />
        )}
      </div>
    </div>
  );
};

export default Summary;