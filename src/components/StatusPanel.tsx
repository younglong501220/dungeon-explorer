import React from 'react';
import { Player } from '../types';
import { MAX_FLOOR } from '../utils/gameLogic';
import { Swords, Shield, Coins, Flame, Volume2, VolumeX, HelpCircle, Code } from 'lucide-react';

interface StatusPanelProps {
  player: Player;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenHelp: () => void;
  onOpenRawCode: () => void;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({
  player,
  isMuted,
  onToggleMute,
  onOpenHelp,
  onOpenRawCode,
}) => {
  const hpPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  const expPercent = Math.max(0, Math.min(100, (player.exp / player.nextExp) * 100));

  const isLowHp = player.hp <= player.maxHp * 0.25;

  return (
    <header className="w-full max-w-xl bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 shadow-lg shadow-black/40 backdrop-blur-md">
      {/* Top bar with Floor, Utility actions */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">目前進度</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-sm border border-amber-500/30">
            第 {player.floor} / {MAX_FLOOR} 層
          </span>
          {player.floor === MAX_FLOOR && (
            <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30 animate-pulse">
              ⚠️ 最終決戰層
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onToggleMute}
            title={isMuted ? '開啟音效' : '靜音'}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/60"
          >
            {isMuted ? <VolumeX size={16} className="text-rose-400" /> : <Volume2 size={16} className="text-emerald-400" />}
          </button>
          <button
            onClick={onOpenHelp}
            title="遊戲規則與攻略"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/60 flex items-center gap-1 text-xs"
          >
            <HelpCircle size={16} className="text-amber-400" />
            <span className="hidden sm:inline">說明</span>
          </button>
          <button
            onClick={onOpenRawCode}
            title="查看或下載單檔 game.html"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/60 flex items-center gap-1 text-xs"
          >
            <Code size={16} className="text-sky-400" />
            <span className="hidden sm:inline">game.html</span>
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-sm">
        {/* HP Bar */}
        <div className="bg-slate-950/60 rounded-lg p-2 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-rose-400 font-bold flex items-center gap-1">
              ❤️ HP
            </span>
            <span className={`font-mono font-bold ${isLowHp ? 'text-rose-400 animate-pulse' : 'text-slate-200'}`}>
              {player.hp}/{player.maxHp}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                isLowHp ? 'bg-gradient-to-r from-rose-600 to-red-500' : 'bg-gradient-to-r from-rose-500 to-amber-500'
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>

        {/* Level & EXP Bar */}
        <div className="bg-slate-950/60 rounded-lg p-2 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-amber-400 font-bold flex items-center gap-1">
              ⭐ Lv.{player.level}
            </span>
            <span className="font-mono text-slate-400 text-[11px]">
              {player.exp}/{player.nextExp}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-300"
              style={{ width: `${expPercent}%` }}
            />
          </div>
        </div>

        {/* Attack & Defense */}
        <div className="bg-slate-950/60 rounded-lg p-2 border border-slate-800 flex items-center justify-around">
          <div className="flex items-center gap-1.5" title="攻擊力 (ATK)">
            <Swords size={16} className="text-amber-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 leading-none">攻擊</span>
              <span className="font-mono font-bold text-slate-100 text-sm">{player.atk}</span>
            </div>
          </div>
          <div className="h-6 w-px bg-slate-800" />
          <div className="flex items-center gap-1.5" title="防禦力 (DEF)">
            <Shield size={16} className="text-sky-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 leading-none">防禦</span>
              <span className="font-mono font-bold text-slate-100 text-sm">{player.def}</span>
            </div>
          </div>
        </div>

        {/* Gold & Level Perks */}
        <div className="bg-slate-950/60 rounded-lg p-2 border border-slate-800 flex items-center justify-between px-3">
          <div className="flex items-center gap-2" title="持有金幣">
            <Coins size={16} className="text-yellow-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 leading-none">金幣</span>
              <span className="font-mono font-bold text-yellow-300 text-sm">{player.gold}</span>
            </div>
          </div>
          <div className="flex items-center text-[11px] text-emerald-400 font-medium bg-emerald-950/40 px-2 py-1 rounded border border-emerald-800/40" title="升級時生命值全滿">
            <Flame size={12} className="mr-0.5" />
            升級即全滿血
          </div>
        </div>
      </div>
    </header>
  );
};
