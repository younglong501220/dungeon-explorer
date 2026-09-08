import React from 'react';
import { Player, RunStats } from '../types';
import { Trophy, Skull, RefreshCw, Coins, Swords, ShieldAlert, Footprints, HeartPulse } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  isWin: boolean;
  player: Player;
  stats: RunStats;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  isWin,
  player,
  stats,
  onRestart,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border-2 border-slate-700 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center">
        {/* Icon & Title */}
        <div className="mb-4">
          {isWin ? (
            <div className="w-20 h-20 rounded-full bg-amber-500/20 border-2 border-amber-500/50 flex items-center justify-center mx-auto mb-2 text-amber-400">
              <Trophy size={42} className="animate-bounce" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-rose-500/20 border-2 border-rose-500/50 flex items-center justify-center mx-auto mb-2 text-rose-400">
              <Skull size={42} className="animate-pulse" />
            </div>
          )}

          <h2
            className={`text-2xl sm:text-3xl font-black tracking-wide ${
              isWin ? 'text-amber-400' : 'text-rose-500'
            }`}
          >
            {isWin ? '🏆 冒險勝利！' : '💀 冒險者陣亡'}
          </h2>

          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            {isWin
              ? '你成功擊敗了深淵黑龍並逃出地城！榮耀將永遠記載於地城史詩之中！'
              : `你在第 ${player.floor} 層不幸倒下... 迷霧再次吞噬了地城。`}
          </p>
        </div>

        {/* Detailed Run Statistics */}
        <div className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-4 mb-6 grid grid-cols-2 gap-3 text-xs sm:text-sm text-left">
          <div className="flex items-center gap-2">
            <Coins size={16} className="text-yellow-400" />
            <span className="text-slate-400">獲得金幣:</span>
            <span className="font-mono font-bold text-yellow-300 ml-auto">{player.gold}</span>
          </div>

          <div className="flex items-center gap-2">
            <Swords size={16} className="text-amber-400" />
            <span className="text-slate-400">最終等級:</span>
            <span className="font-mono font-bold text-amber-300 ml-auto">Lv.{player.level}</span>
          </div>

          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className="text-rose-400" />
            <span className="text-slate-400">擊敗魔物:</span>
            <span className="font-mono font-bold text-rose-300 ml-auto">{stats.enemiesDefeated} 隻</span>
          </div>

          <div className="flex items-center gap-2">
            <HeartPulse size={16} className="text-emerald-400" />
            <span className="text-slate-400">喝下藥水:</span>
            <span className="font-mono font-bold text-emerald-300 ml-auto">{stats.potionsDrank} 瓶</span>
          </div>

          <div className="flex items-center gap-2">
            <Footprints size={16} className="text-sky-400" />
            <span className="text-slate-400">探索步數:</span>
            <span className="font-mono font-bold text-sky-300 ml-auto">{stats.stepsTaken} 步</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-purple-400 font-bold">⚔️ 總傷:</span>
            <span className="text-slate-400">造成傷害:</span>
            <span className="font-mono font-bold text-purple-300 ml-auto">{stats.damageDealt}</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onRestart}
          className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-base shadow-lg shadow-amber-500/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <RefreshCw size={18} />
          <span>重新開始冒險</span>
        </button>
      </div>
    </div>
  );
};
