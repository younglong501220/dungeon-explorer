import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface MobileControlsProps {
  onMove: (dx: number, dy: number) => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({ onMove }) => {
  return (
    <div className="flex flex-col items-center gap-1 sm:hidden mt-1 select-none">
      <button
        onClick={() => onMove(0, -1)}
        className="w-12 h-10 rounded-lg bg-slate-800 active:bg-slate-750 border border-slate-700 text-slate-200 flex items-center justify-center shadow"
        aria-label="向上移動"
      >
        <ArrowUp size={20} />
      </button>
      <div className="flex items-center gap-6">
        <button
          onClick={() => onMove(-1, 0)}
          className="w-12 h-10 rounded-lg bg-slate-800 active:bg-slate-750 border border-slate-700 text-slate-200 flex items-center justify-center shadow"
          aria-label="向左移動"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          onClick={() => onMove(1, 0)}
          className="w-12 h-10 rounded-lg bg-slate-800 active:bg-slate-750 border border-slate-700 text-slate-200 flex items-center justify-center shadow"
          aria-label="向右移動"
        >
          <ArrowRight size={20} />
        </button>
      </div>
      <button
        onClick={() => onMove(0, 1)}
        className="w-12 h-10 rounded-lg bg-slate-800 active:bg-slate-750 border border-slate-700 text-slate-200 flex items-center justify-center shadow"
        aria-label="向下移動"
      >
        <ArrowDown size={20} />
      </button>
    </div>
  );
};
