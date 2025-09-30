import { useState } from 'react';
import useSavedJobs from '../hooks/useSavedJobs';

export default function SaveButton({ jobId, className = '' }: { jobId: string; className?: string }) {
  const { savedIds, toggleSave } = useSavedJobs();
  const [spinning, setSpinning] = useState(false);
  const saved = savedIds.includes(jobId);

  const click = async (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setSpinning(true);
    await toggleSave(jobId);
    setTimeout(()=>setSpinning(false), 250);
  };

  return (
    <button
      onClick={click}
      aria-label={saved ? 'Unsave' : 'Save'}
      className={`p-2 rounded-full hover:bg-gray-100 transition ${className}`}
      title={saved ? 'Saved' : 'Save'}
    >
      {/* Bookmark icône inline (pas de lib nécessaire) */}
      <svg
        className={`h-5 w-5 transition-transform ${spinning ? 'scale-125' : ''} ${saved ? 'fill-indigo-600 stroke-indigo-600' : 'stroke-gray-500'}`}
        viewBox="0 0 24 24" fill="none" strokeWidth="1.8"
      >
        <path d="M6 2.75h12c.69 0 1.25.56 1.25 1.25v17.2c0 .63-.72 1-1.22.63L12 17.5l-6.03 4.33c-.5.36-1.22 0-1.22-.63V4c0-.69.56-1.25 1.25-1.25Z"/>
      </svg>
    </button>
  );
}
