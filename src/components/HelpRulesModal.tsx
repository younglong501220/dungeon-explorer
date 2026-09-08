import React from 'react';
import { X, BookOpen, Sparkles, Sword, Heart, Compass, Shield } from 'lucide-react';

interface HelpRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpRulesModal: React.FC<HelpRulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg max-h-[85vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-200 text-sm">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2 font-bold text-base text-amber-400">
            <BookOpen size={18} />
            <span>地城翻牌冒險者 - 玩法與策略指南</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 overflow-y-auto space-y-4">
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <h3 className="font-bold text-amber-300 flex items-center gap-1.5 mb-1.5">
              <Compass size={16} /> 核心玩法說明
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              本遊戲融合了<b>《地城之日 (Desktop Dungeons)》</b>與傳統迷霧探索 RPG 玩法。你將在 6x6 的格子迷霧中探索，透過翻開相鄰地塊獲取裝備與資源，戰勝守關怪物，最終抵達地下 3 層並擊敗<b>「深淵黑龍 (🐉)」</b>逃出地城！
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h3 className="font-bold text-slate-200 text-sm flex items-center gap-1.5">
              <Sparkles size={16} className="text-yellow-400" /> 地圖物件與圖示
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="font-bold text-slate-200 flex items-center gap-1">
                  <span>🟢 👺 💀 🐉</span>
                  <span className="text-rose-400 ml-1">怪物</span>
                </div>
                <p className="text-slate-400 text-[11px] mt-1">
                  點擊觸發戰鬥。玩家先攻，若未能一擊必殺，怪物將發動反擊！
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="font-bold text-slate-200 flex items-center gap-1">
                  <span>🧪 生命藥水</span>
                </div>
                <p className="text-slate-400 text-[11px] mt-1">
                  立即恢復 25 點 HP（不超過上限）。
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="font-bold text-slate-200 flex items-center gap-1">
                  <span>🗡️ 🛡️ 裝備</span>
                </div>
                <p className="text-slate-400 text-[11px] mt-1">
                  武器增加基礎攻擊力，盾牌增加防禦力，越深層掉落數值越高！
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="font-bold text-slate-200 flex items-center gap-1">
                  <span>🪜 地城樓梯</span>
                </div>
                <p className="text-slate-400 text-[11px] mt-1">
                  前往下一層。第 3 層必須先斬殺深淵黑龍才能從樓梯逃脫通關！
                </p>
              </div>
            </div>
          </div>

          <div className="bg-amber-950/30 rounded-xl p-3 border border-amber-800/40 text-xs space-y-2">
            <h3 className="font-bold text-amber-300 flex items-center gap-1.5">
              <Sword size={16} /> 戰略必勝秘笈 (Desktop Dungeons 經典思維)
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 leading-relaxed text-[11px]">
              <li>
                <b>升級全滿血：</b> 擊敗怪物累積 EXP，每次升級會<span className="text-emerald-400 font-bold">完全恢復滿血</span>！善用即將升級的時機去挑戰高等怪物。
              </li>
              <li>
                <b>傷害計算公式：</b> 傷害為 <code className="bg-slate-900 px-1 py-0.5 rounded text-amber-300">MAX(1, 攻擊力 - 對手防禦力)</code>。玩家先攻，只要你打出的傷害足以擊斃魔物，魔物將不會反擊！
              </li>
              <li>
                <b>戰前懸停預覽：</b> 滑鼠移至相鄰的怪物上，會自動計算預覽你造成的傷害與怪物反擊傷害，避免算錯陣亡。
              </li>
              <li>
                <b>藥水留到關鍵：</b> 若快升級了，先別喝藥水，利用升級滿血節省珍貴的藥水資源！
              </li>
            </ul>
          </div>

          <div className="text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
            <span>操作方式: 方向鍵 [↑ ↓ ← →] / [W A S D] 或直接點擊滑鼠</span>
            <span className="text-amber-400 font-semibold">祝冒險順利！</span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            我瞭解了，開始戰鬥！
          </button>
        </div>
      </div>
    </div>
  );
};
