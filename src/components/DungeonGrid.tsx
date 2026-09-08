import React, { useState } from 'react';
import { Tile, Player, FloatingText, MonsterData, EquipmentData, PotionData, TreasureData } from '../types';
import { isAdjacent, calculateCombatPrediction, GRID_SIZE } from '../utils/gameLogic';

interface DungeonGridProps {
  board: Tile[][];
  player: Player;
  onTileClick: (r: number, c: number) => void;
  floatingTexts: FloatingText[];
}

export const DungeonGrid: React.FC<DungeonGridProps> = ({
  board,
  player,
  onTileClick,
  floatingTexts,
}) => {
  const [hoveredPos, setHoveredPos] = useState<{ r: number; c: number } | null>(null);

  const hoveredTile = hoveredPos ? board[hoveredPos.r]?.[hoveredPos.c] : null;
  const isHoveredAdjacent = hoveredPos ? isAdjacent(player.x, player.y, hoveredPos.c, hoveredPos.r) : false;

  let combatPreview: ReturnType<typeof calculateCombatPrediction> | null = null;
  if (hoveredTile && hoveredTile.revealed && hoveredTile.type === 'enemy' && hoveredTile.data && isHoveredAdjacent) {
    combatPreview = calculateCombatPrediction(player, hoveredTile.data as MonsterData);
  }

  return (
    <div className="relative w-full max-w-xl flex flex-col items-center">
      {/* Grid Container */}
      <div className="relative w-full aspect-square max-w-[460px] bg-slate-950 p-2.5 sm:p-3 rounded-2xl border-2 border-slate-700/80 shadow-2xl shadow-black/80 select-none">
        <div className="grid grid-cols-6 grid-rows-6 gap-1.5 sm:gap-2 w-full h-full">
          {board.map((row, r) =>
            row.map((tile, c) => {
              const isPlayerHere = player.x === c && player.y === r;
              const adjacent = isAdjacent(player.x, player.y, c, r);
              const canInteract = adjacent && !isPlayerHere;

              // Tile content
              let icon = '';
              let subText = '';
              let subColor = 'text-slate-400';
              let badgeBg = '';

              if (isPlayerHere) {
                icon = '🧙‍♂️';
                subText = '你';
                subColor = 'text-amber-300 font-bold';
              } else if (!tile.revealed) {
                icon = '❓';
              } else {
                switch (tile.type) {
                  case 'empty':
                    icon = '·';
                    break;
                  case 'enemy': {
                    const m = tile.data as MonsterData;
                    icon = m.icon;
                    subText = `HP:${m.hp}`;
                    subColor = m.isBoss ? 'text-rose-400 font-bold' : 'text-slate-300';
                    break;
                  }
                  case 'potion': {
                    const p = tile.data as PotionData;
                    icon = '🧪';
                    subText = `+${p.heal} HP`;
                    subColor = 'text-emerald-400 font-bold';
                    break;
                  }
                  case 'treasure': {
                    const t = tile.data as TreasureData;
                    icon = '📦';
                    subText = `${t.gold} 金`;
                    subColor = 'text-amber-300 font-bold';
                    break;
                  }
                  case 'equipment': {
                    const eq = tile.data as EquipmentData;
                    icon = eq.type === 'weapon' ? '🗡️' : '🛡️';
                    subText = eq.type === 'weapon' ? `+${eq.bonus} 攻` : `+${eq.bonus} 防`;
                    subColor = eq.type === 'weapon' ? 'text-amber-400 font-bold' : 'text-sky-400 font-bold';
                    break;
                  }
                  case 'stairs':
                    icon = '🪜';
                    subText = player.floor < 3 ? '下一層' : '逃生梯';
                    subColor = 'text-yellow-400 font-bold';
                    break;
                }
              }

              // Styling classes
              let bgStyle = 'bg-slate-800/80 border-slate-700/60';
              if (isPlayerHere) {
                bgStyle = 'bg-amber-950/40 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)] z-10 scale-[1.02]';
              } else if (!tile.revealed) {
                bgStyle = canInteract
                  ? 'bg-slate-900 border-amber-500/50 hover:border-amber-400 hover:bg-slate-850 hover:scale-[1.03] cursor-pointer'
                  : 'bg-slate-950/90 border-slate-850 text-slate-600 cursor-not-allowed opacity-85';
              } else if (tile.type === 'enemy') {
                const isBoss = (tile.data as MonsterData)?.isBoss;
                bgStyle = isBoss
                  ? 'bg-rose-950/40 border-rose-600/80 hover:scale-[1.04] shadow-[0_0_15px_rgba(225,29,72,0.3)] cursor-pointer'
                  : 'bg-slate-800/95 border-rose-500/40 hover:border-rose-400 hover:scale-[1.03] cursor-pointer';
              } else if (tile.type === 'potion') {
                bgStyle = 'bg-emerald-950/30 border-emerald-500/40 hover:border-emerald-400 hover:scale-[1.03] cursor-pointer';
              } else if (tile.type === 'treasure') {
                bgStyle = 'bg-amber-950/30 border-amber-500/40 hover:border-amber-400 hover:scale-[1.03] cursor-pointer';
              } else if (tile.type === 'equipment') {
                bgStyle = 'bg-sky-950/30 border-sky-500/40 hover:border-sky-400 hover:scale-[1.03] cursor-pointer';
              } else if (tile.type === 'stairs') {
                bgStyle = 'bg-indigo-950/40 border-indigo-500/50 hover:border-indigo-400 hover:scale-[1.03] cursor-pointer animate-pulse';
              } else {
                // empty revealed
                bgStyle = canInteract
                  ? 'bg-slate-850 border-slate-700/60 hover:border-slate-500 hover:scale-[1.02] cursor-pointer text-slate-500'
                  : 'bg-slate-900 border-slate-800 text-slate-600';
              }

              // Reachable highlight indicator ring
              const reachableRings = canInteract
                ? 'ring-1 ring-amber-400/30'
                : '';

              return (
                <div
                  key={`${r}-${c}`}
                  id={`tile-${r}-${c}`}
                  onClick={() => onTileClick(r, c)}
                  onMouseEnter={() => setHoveredPos({ r, c })}
                  onMouseLeave={() => setHoveredPos(null)}
                  className={`relative flex flex-col items-center justify-center rounded-lg border transition-all duration-150 ${bgStyle} ${reachableRings}`}
                  title={!tile.revealed ? '迷霧未探索 (點擊相鄰格揭開)' : `${tile.type}`}
                >
                  {/* Fog overlay pattern */}
                  {!tile.revealed && (
                    <div className="absolute inset-0 rounded-lg bg-black/40 pointer-events-none" />
                  )}

                  {/* Tile Icon */}
                  <span
                    className={`text-xl sm:text-2xl transition-transform ${
                      tile.type === 'empty' && tile.revealed ? 'text-slate-600 text-base' : ''
                    }`}
                  >
                    {icon}
                  </span>

                  {/* Tile Subtext badge */}
                  {subText && (
                    <span
                      className={`text-[9px] sm:text-[11px] leading-tight mt-0.5 tracking-tight px-1 rounded ${subColor} ${badgeBg}`}
                    >
                      {subText}
                    </span>
                  )}

                  {/* Enemy mini health bar if damaged */}
                  {tile.revealed && tile.type === 'enemy' && tile.data && (
                    <div className="w-4/5 h-1 bg-slate-950 rounded-full mt-0.5 overflow-hidden border border-slate-700/60">
                      <div
                        className="h-full bg-rose-500"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, ((tile.data as MonsterData).hp / (tile.data as MonsterData).maxHp) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  )}

                  {/* Coordinate for accessibility/debug */}
                  {canInteract && !tile.revealed && (
                    <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Floating Combat / Loot Texts */}
        {floatingTexts.map((ft) => {
          // Calculate grid percentage position
          const cellWidthPct = 100 / GRID_SIZE;
          const leftPct = (ft.x + 0.5) * cellWidthPct;
          const topPct = (ft.y + 0.4) * cellWidthPct;

          return (
            <div
              key={ft.id}
              className={`absolute pointer-events-none font-bold text-sm sm:text-base font-mono drop-shadow-md z-30 animate-bounce ${ft.color}`}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {ft.text}
            </div>
          );
        })}
      </div>

      {/* Combat Prediction Tooltip / Hint */}
      {combatPreview && hoveredTile && hoveredTile.data && (
        <div className="mt-2 w-full max-w-[460px] bg-slate-900/95 border border-rose-500/50 rounded-lg p-2.5 flex items-center justify-between text-xs shadow-lg text-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-base">{(hoveredTile.data as MonsterData).icon}</span>
            <div>
              <span className="font-bold text-rose-300">{(hoveredTile.data as MonsterData).name}</span>
              <span className="text-slate-400 ml-1.5 font-mono">
                HP {(hoveredTile.data as MonsterData).hp} | ATK {(hoveredTile.data as MonsterData).atk} | DEF {(hoveredTile.data as MonsterData).def}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-right">
            <span className="text-amber-400 font-bold">
              你造成: -{combatPreview.dmgToEnemy}
            </span>
            <span className="text-slate-500">|</span>
            {combatPreview.willKillEnemy ? (
              <span className="text-emerald-400 font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-700/50">
                一擊必殺！
              </span>
            ) : (
              <span className="text-rose-400 font-bold">
                反擊受: -{combatPreview.dmgToPlayer}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
