import React from 'react';

interface LectureTitleProps {
  value: string;
  onChange: (value: string) => void;
}

const LectureTitle: React.FC<LectureTitleProps> = ({ value, onChange }) => {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Naslov Predavanja..."
      className="w-full max-w-2xl bg-transparent text-center text-4xl md:text-5xl font-bold text-slate-800 dark:text-white tracking-tight focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
      aria-label="Lecture Title"
    />
  );
};

export default LectureTitle;
