import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Player, Tile, LogEntry, LogType, FloatingText, RunStats, MonsterData, EquipmentData, PotionData, TreasureData } from './types';
import {
  GRID_SIZE,
  MAX_FLOOR,
  INITIAL_PLAYER,
  createInitialBoard,
  revealTilesAround,
  isAdjacent,
} from './utils/gameLogic';
import { sound } from './utils/audio';
import { RAW_GAME_HTML } from './data/rawGameHtml';
import { StatusPanel } from './components/StatusPanel';
import { DungeonGrid } from './components/DungeonGrid';
import { CombatLog } from './components/CombatLog';
import { GameOverModal } from './components/GameOverModal';
import { HelpRulesModal } from './components/HelpRulesModal';
import { RawHtmlModal } from './components/RawHtmlModal';
import { MobileControls } from './components/MobileControls';
import { Swords, RefreshCw, Compass } from 'lucide-react';

export default function App() {
  const [player, setPlayer] = useState<Player>({ ...INITIAL_PLAYER });
  const [board, setBoard] = useState<Tile[][]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(sound.getMuted());
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isWin, setIsWin] = useState<boolean>(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isRawCodeOpen, setIsRawCodeOpen] = useState<boolean>(false);

  const [stats, setStats] = useState<RunStats>({
    enemiesDefeated: 0,
    damageDealt: 0,
    damageTaken: 0,
    potionsDrank: 0,
    treasuresFound: 0,
    stepsTaken: 0,
    startTime: Date.now(),
  });

  // Ref to hold latest state for event listeners
  const stateRef = useRef({ player, board, isGameOver });
  useEffect(() => {
    stateRef.current = { player, board, isGameOver };
  }, [player, board, isGameOver]);

  // Logging function
  const addLog = useCallback((message: string, type: LogType = 'info') => {
    const entry: LogEntry = {
      id: `${Date.now()}-${Math.random()}`,
      message,
      type,
      timestamp: new Date(),
    };
    setLogs((prev) => [...prev, entry]);
  }, []);

  // Floating text feedback
  const showFloatingText = useCallback((x: number, y: number, text: string, color: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setFloatingTexts((prev) => [...prev, { id, x, y, text, color }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  }, []);

  // Initialize a new floor
  const initFloor = useCallback((floorNum: number, existingPlayer?: Player) => {
    const { board: newBoard } = createInitialBoard(floorNum);
    setBoard(newBoard);

    setPlayer((prev) => ({
      ...(existingPlayer || prev),
      x: 0,
      y: 0,
      floor: floorNum,
    }));

    addLog(`踏入了第 <b>${floorNum}</b> 層地城...四周瀰漫著危險的迷霧。`, 'info');
  }, [addLog]);

  // Initialize game on mount
  useEffect(() => {
    initFloor(1, { ...INITIAL_PLAYER });
  }, [initFloor]);

  // Restart game
  const restartGame = useCallback(() => {
    setIsGameOver(false);
    setIsWin(false);
    setLogs([]);
    setStats({
      enemiesDefeated: 0,
      damageDealt: 0,
      damageTaken: 0,
      potionsDrank: 0,
      treasuresFound: 0,
      stepsTaken: 0,
      startTime: Date.now(),
    });
    initFloor(1, { ...INITIAL_PLAYER });
  }, [initFloor]);

  // Trigger game over
  const triggerGameOver = useCallback((win: boolean) => {
    setIsGameOver(true);
    setIsWin(win);
    if (win) {
      sound.playVictory();
    } else {
      sound.playGameOver();
    }
  }, []);

  // EXP & Level Up calculation
  const gainExp = useCallback((amount: number) => {
    setPlayer((prev) => {
      let curExp = prev.exp + amount;
      let curLevel = prev.level;
      let curNextExp = prev.nextExp;
      let curMaxHp = prev.maxHp;
      let curHp = prev.hp;
      let curAtk = prev.atk;
      let curDef = prev.def;
      let leveledUp = false;

      while (curExp >= curNextExp) {
        leveledUp = true;
        curLevel++;
        curExp -= curNextExp;
        curNextExp = Math.floor(curNextExp * 1.5);
        curMaxHp += 15;
        curHp = curMaxHp; // Full heal on level up!
        curAtk += 3;
        curDef += 1;
      }

      if (leveledUp) {
        sound.playLevelUp();
        addLog(
          `⭐ <b>升級了！達到 Lv.${curLevel}！</b> 生命完全恢復，攻擊力提升至 ${curAtk}，防禦力提升至 ${curDef}！`,
          'level'
        );
        showFloatingText(prev.x, prev.y, `Lv.${curLevel} 升級滿血!`, 'text-yellow-300');
      }

      return {
        ...prev,
        level: curLevel,
        exp: curExp,
        nextExp: curNextExp,
        maxHp: curMaxHp,
        hp: curHp,
        atk: curAtk,
        def: curDef,
      };
    });
  }, [addLog, showFloatingText]);

  // Tile Interaction
  const handleTileClick = useCallback((targetR: number, targetC: number) => {
    const { player: curPlayer, board: curBoard, isGameOver: over } = stateRef.current;
    if (over || curBoard.length === 0) return;

    // Check distance (only adjacent allowed)
    if (!isAdjacent(curPlayer.x, curPlayer.y, targetC, targetR)) {
      addLog('距離太遠了，你只能移動到相鄰的格子！', 'warning');
      return;
    }

    const newBoard = curBoard.map((row) => row.map((cell) => ({ ...cell })));
    const targetCell = newBoard[targetR][targetC];

    // Combat with Enemy
    if (targetCell.type === 'enemy' && targetCell.data) {
      const monster = { ...(targetCell.data as MonsterData) };

      // 1. Player strikes first
      const dmgToEnemy = Math.max(1, curPlayer.atk - monster.def);
      monster.hp -= dmgToEnemy;

      sound.playHit();
      showFloatingText(targetC, targetR, `-${dmgToEnemy}`, 'text-rose-400');
      addLog(`⚔️ 你對 [${monster.name}] 造成 <b>${dmgToEnemy}</b> 傷害！`, 'combat');

      setStats((prev) => ({
        ...prev,
        damageDealt: prev.damageDealt + dmgToEnemy,
      }));

      // Enemy Defeated
      if (monster.hp <= 0) {
        sound.playDefeatEnemy();
        addLog(
          `💥 成功擊敗了 [${monster.name}]！獲得 ${monster.exp} 經驗, ${monster.gold} 金幣！`,
          'loot'
        );
        showFloatingText(targetC, targetR, `+${monster.gold}🪙`, 'text-amber-300');

        targetCell.type = 'empty';
        targetCell.data = null;
        newBoard[targetR][targetC] = targetCell;
        setBoard(newBoard);

        setPlayer((prev) => ({
          ...prev,
          gold: prev.gold + monster.gold,
        }));

        setStats((prev) => ({
          ...prev,
          enemiesDefeated: prev.enemiesDefeated + 1,
        }));

        gainExp(monster.exp);

        if (monster.isBoss) {
          addLog(`🎉 傳奇黑龍已被斬殺！出口封印解除了！快前往逃生梯！`, 'loot');
        }
        return;
      }

      // 2. Monster retaliates
      const dmgToPlayer = Math.max(1, monster.atk - curPlayer.def);
      const newPlayerHp = Math.max(0, curPlayer.hp - dmgToPlayer);

      targetCell.data = monster;
      newBoard[targetR][targetC] = targetCell;
      setBoard(newBoard);

      showFloatingText(curPlayer.x, curPlayer.y, `-${dmgToPlayer}`, 'text-rose-500');
      addLog(`🩸 [${monster.name}] 反擊，對你造成 <b>${dmgToPlayer}</b> 點傷害！`, 'combat');

      setStats((prev) => ({
        ...prev,
        damageTaken: prev.damageTaken + dmgToPlayer,
      }));

      setPlayer((prev) => ({
        ...prev,
        hp: newPlayerHp,
      }));

      if (newPlayerHp <= 0) {
        triggerGameOver(false);
      }
      return;
    }

    // Move to Tile
    const newPlayerX = targetC;
    const newPlayerY = targetR;

    targetCell.revealed = true;
    revealTilesAround(newBoard, newPlayerX, newPlayerY);
    sound.playStep();

    setStats((prev) => ({
      ...prev,
      stepsTaken: prev.stepsTaken + 1,
    }));

    // Trigger item / cell events
    if (targetCell.type === 'potion' && targetCell.data) {
      const p = targetCell.data as PotionData;
      const heal = Math.min(p.heal, curPlayer.maxHp - curPlayer.hp);
      const updatedHp = curPlayer.hp + heal;

      sound.playPotion();
      showFloatingText(newPlayerX, newPlayerY, `+${heal}❤️`, 'text-emerald-400');
      addLog(`🧪 喝下生命藥水，恢復了 <b>${heal}</b> 點生命！`, 'heal');

      targetCell.type = 'empty';
      targetCell.data = null;

      setPlayer((prev) => ({
        ...prev,
        x: newPlayerX,
        y: newPlayerY,
        hp: updatedHp,
      }));

      setStats((prev) => ({
        ...prev,
        potionsDrank: prev.potionsDrank + 1,
      }));
    } else if (targetCell.type === 'treasure' && targetCell.data) {
      const t = targetCell.data as TreasureData;
      sound.playCoin();
      showFloatingText(newPlayerX, newPlayerY, `+${t.gold}🪙`, 'text-amber-300');
      addLog(`💰 找到寶箱，獲得了 <b>${t.gold}</b> 枚金幣！`, 'loot');

      targetCell.type = 'empty';
      targetCell.data = null;

      setPlayer((prev) => ({
        ...prev,
        x: newPlayerX,
        y: newPlayerY,
        gold: prev.gold + t.gold,
      }));

      setStats((prev) => ({
        ...prev,
        treasuresFound: prev.treasuresFound + 1,
      }));
    } else if (targetCell.type === 'equipment' && targetCell.data) {
      const eq = targetCell.data as EquipmentData;
      sound.playEquip();
      showFloatingText(
        newPlayerX,
        newPlayerY,
        eq.type === 'weapon' ? `+${eq.bonus}攻` : `+${eq.bonus}防`,
        eq.type === 'weapon' ? 'text-amber-400' : 'text-sky-400'
      );

      if (eq.type === 'weapon') {
        addLog(`🗡️ 撿到鋒利長劍！攻擊力 +<b>${eq.bonus}</b>！`, 'loot');
      } else {
        addLog(`🛡️ 撿到堅固盾牌！防禦力 +<b>${eq.bonus}</b>！`, 'loot');
      }

      targetCell.type = 'empty';
      targetCell.data = null;

      setPlayer((prev) => ({
        ...prev,
        x: newPlayerX,
        y: newPlayerY,
        atk: eq.type === 'weapon' ? prev.atk + eq.bonus : prev.atk,
        def: eq.type === 'shield' ? prev.def + eq.bonus : prev.def,
      }));
    } else if (targetCell.type === 'stairs') {
      if (curPlayer.floor < MAX_FLOOR) {
        sound.playStairs();
        const nextFloor = curPlayer.floor + 1;
        addLog(`🪜 走下樓梯，前進至第 ${nextFloor} 層！`, 'info');
        initFloor(nextFloor, {
          ...curPlayer,
          x: 0,
          y: 0,
          floor: nextFloor,
        });
        return;
      } else {
        // Floor 3: Check if Boss is defeated
        const bossAlive = newBoard.some((row) =>
          row.some((cell) => cell.type === 'enemy' && (cell.data as MonsterData)?.isBoss)
        );

        if (bossAlive) {
          addLog(`🔒 黑龍魔王仍在地城中盤踞，必須消滅它才能逃出！`, 'warning');
          setPlayer((prev) => ({
            ...prev,
            x: newPlayerX,
            y: newPlayerY,
          }));
        } else {
          setPlayer((prev) => ({
            ...prev,
            x: newPlayerX,
            y: newPlayerY,
          }));
          triggerGameOver(true);
          return;
        }
      }
    } else {
      // Empty tile
      setPlayer((prev) => ({
        ...prev,
        x: newPlayerX,
        y: newPlayerY,
      }));
    }

    newBoard[targetR][targetC] = targetCell;
    setBoard(newBoard);
  }, [addLog, gainExp, initFloor, showFloatingText, triggerGameOver]);

  // Keyboard navigation
  const moveByOffset = useCallback((dx: number, dy: number) => {
    const { player: curPlayer, isGameOver: over } = stateRef.current;
    if (over) return;

    const nx = curPlayer.x + dx;
    const ny = curPlayer.y + dy;

    if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
      handleTileClick(ny, nx);
    }
  }, [handleTileClick]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dy = -1;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dy = 1;
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dx = -1;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dx = 1;
      else return;

      moveByOffset(dx, dy);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveByOffset]);

  const toggleMute = () => {
    const next = sound.toggleMute();
    setIsMuted(next);
  };

  return (
    <div className="min-h-screen bg-[#0d0e15] text-slate-100 flex flex-col items-center justify-start p-3 sm:p-5 relative select-none">
      {/* App Header */}
      <header className="flex flex-col items-center mb-3">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 drop-shadow flex items-center gap-2">
          <Swords className="text-amber-400" size={24} />
          <span>地城翻牌冒險者</span>
          <span className="text-xs sm:text-sm font-normal text-slate-400 tracking-normal border border-slate-700/80 rounded px-1.5 py-0.5 bg-slate-900/60">
            Grid RPG
          </span>
        </h1>
        <p className="text-slate-400 text-xs mt-0.5 text-center">
          探索迷霧・謹慎計算・擊敗深淵黑龍
        </p>
      </header>

      {/* Main Game Container */}
      <main className="w-full max-w-xl flex flex-col items-center gap-3">
        {/* 手機上：狀態列＋地城盤面＋方向鍵一起縮放到一屏內 */}
        <div data-fit="block" className="w-full flex flex-col items-center gap-3">
        {/* Top Status Panel */}
        <StatusPanel
          player={player}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          onOpenHelp={() => setIsHelpOpen(true)}
          onOpenRawCode={() => setIsRawCodeOpen(true)}
        />

        {/* The 6x6 Dungeon Grid */}
        <DungeonGrid
          board={board}
          player={player}
          onTileClick={handleTileClick}
          floatingTexts={floatingTexts}
        />

        {/* Mobile On-Screen D-Pad */}
        <MobileControls onMove={moveByOffset} />
        </div>

        {/* Adventure / Combat Log */}
        <CombatLog logs={logs} onClear={() => setLogs([])} />

        {/* Quick Restart bar */}
        <div className="w-full max-w-xl flex items-center justify-between text-xs text-slate-500 px-1">
          <div className="flex items-center gap-1">
            <Compass size={14} className="text-slate-400" />
            <span>迷霧翻開周圍 8 格・擊敗黑龍解鎖梯子</span>
          </div>
          <button
            onClick={restartGame}
            className="flex items-center gap-1 text-slate-400 hover:text-amber-300 transition-colors"
          >
            <RefreshCw size={13} />
            <span>重新開局</span>
          </button>
        </div>
      </main>

      {/* Modals */}
      <GameOverModal
        isOpen={isGameOver}
        isWin={isWin}
        player={player}
        stats={stats}
        onRestart={restartGame}
      />

      <HelpRulesModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      <RawHtmlModal
        isOpen={isRawCodeOpen}
        onClose={() => setIsRawCodeOpen(false)}
        rawHtmlContent={RAW_GAME_HTML}
      />
    </div>
  );
}
