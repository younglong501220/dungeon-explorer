import React, { useRef, useEffect, useState } from 'react';
import { LogEntry, LogType } from '../types';
import { ScrollText, Trash2, ShieldAlert, Sparkles, Heart } from 'lucide-react';

interface CombatLogProps {
  logs: LogEntry[];
  onClear: () => void;
}

export const CombatLog: React.FC<CombatLogProps> = ({ logs, onClear }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<'all' | 'combat' | 'loot' | 'heal'>('all');

  // Auto-scroll on new log entry
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = logs.filter((log) => {
    if (filter === 'all') return true;
    if (filter === 'combat') return log.type === 'combat';
    if (filter === 'loot') return log.type === 'loot';
    if (filter === 'heal') return log.type === 'heal' || log.type === 'level';
    return true;
  });

  const getLogColorClass = (type: LogType) => {
    switch (type) {
      case 'combat':
        return 'text-rose-400 font-medium';
      case 'loot':
        return 'text-amber-300 font-medium';
      case 'heal':
        return 'text-emerald-400 font-medium';
      case 'level':
        return 'text-yellow-300 font-bold bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-500/30';
      case 'warning':
        return 'text-orange-400 font-bold';
      case 'info':
      default:
        return 'text-sky-300';
    }
  };

  return (
    <div className="w-full max-w-xl bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 shadow-lg shadow-black/40 flex flex-col gap-2">
      {/* Log Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
          <ScrollText size={15} className="text-amber-400" />
          <span>冒險與戰鬥紀錄 ({logs.length})</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              filter === 'all'
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            全部
          </button>
          <button
            onClick={() => setFilter('combat')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors flex items-center gap-0.5 ${
              filter === 'combat'
                ? 'bg-rose-900/60 text-rose-200 border border-rose-700/50'
                : 'text-slate-400 hover:text-rose-300'
            }`}
          >
            <ShieldAlert size={11} /> 戰鬥
          </button>
          <button
            onClick={() => setFilter('loot')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors flex items-center gap-0.5 ${
              filter === 'loot'
                ? 'bg-amber-900/60 text-amber-200 border border-amber-700/50'
                : 'text-slate-400 hover:text-amber-300'
            }`}
          >
            <Sparkles size={11} /> 戰利品
          </button>
          <button
            onClick={() => setFilter('heal')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors flex items-center gap-0.5 ${
              filter === 'heal'
                ? 'bg-emerald-900/60 text-emerald-200 border border-emerald-700/50'
                : 'text-slate-400 hover:text-emerald-300'
            }`}
          >
            <Heart size={11} /> 回復
          </button>

          {logs.length > 0 && (
            <button
              onClick={onClear}
              title="清空紀錄"
              className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors ml-1"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Log Entries Container */}
      <div
        ref={containerRef}
        className="w-full h-28 overflow-y-auto bg-slate-950/70 rounded-lg p-2.5 flex flex-col gap-1.5 border border-slate-800/80 font-mono text-xs"
      >
        {filteredLogs.length === 0 ? (
          <div className="text-slate-600 italic text-center my-auto">暫無紀錄...</div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className={`leading-relaxed tracking-wide flex items-baseline gap-1.5 ${getLogColorClass(
                log.type
              )}`}
            >
              <span className="text-[10px] text-slate-600 select-none">
                {log.timestamp.toLocaleTimeString('zh-TW', {
                  hour12: false,
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
              <span dangerouslySetInnerHTML={{ __html: log.message }} />
            </div>
          ))
        )}
      </div>

      {/* Control Help Note */}
      <div className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
        <span>💡 支援鍵盤方向鍵 <b>[↑ ↓ ← →]</b> 或 <b>[W A S D]</b> 移動，點擊相鄰迷霧揭開或戰鬥。</span>
      </div>
    </div>
  );
};
