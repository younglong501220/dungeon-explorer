import { MonsterData, Player, Tile } from '../types';

export const GRID_SIZE = 6;
export const MAX_FLOOR = 3;

export const MONSTER_TEMPLATES: Record<string, Omit<MonsterData, 'id' | 'maxHp'>> = {
  slime: { name: '史萊姆', icon: '🟢', hp: 16, atk: 7, def: 1, exp: 6, gold: 5 },
  goblin: { name: '哥布林', icon: '👺', hp: 25, atk: 11, def: 2, exp: 10, gold: 12 },
  skeleton: { name: '骷髏兵', icon: '💀', hp: 38, atk: 15, def: 4, exp: 16, gold: 20 },
  boss: { name: '深淵黑龍', icon: '🐉', hp: 120, atk: 24, def: 6, exp: 100, gold: 100, isBoss: true },
};

export const INITIAL_PLAYER: Player = {
  x: 0,
  y: 0,
  hp: 60,
  maxHp: 60,
  atk: 12,
  def: 2,
  gold: 0,
  level: 1,
  exp: 0,
  nextExp: 15,
  floor: 1,
};

export function createInitialBoard(floor: number): { board: Tile[][]; playerX: number; playerY: number } {
  const board: Tile[][] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    const row: Tile[] = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      row.push({
        r,
        c,
        revealed: false,
        type: 'empty',
        data: null,
      });
    }
    board.push(row);
  }

  // Player start pos (0, 0)
  board[0][0].revealed = true;
  board[0][0].type = 'empty';

  // Stairs at (GRID_SIZE - 1, GRID_SIZE - 1)
  board[GRID_SIZE - 1][GRID_SIZE - 1].type = 'stairs';

  // Available slots
  const slots: { r: number; c: number }[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if ((r === 0 && c === 0) || (r === GRID_SIZE - 1 && c === GRID_SIZE - 1)) continue;
      slots.push({ r, c });
    }
  }

  // Shuffle slots
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }

  // Boss on floor 3
  if (floor === MAX_FLOOR && slots.length > 0) {
    const bossPos = slots.pop()!;
    const bossTemplate = MONSTER_TEMPLATES.boss;
    board[bossPos.r][bossPos.c].type = 'enemy';
    board[bossPos.r][bossPos.c].data = {
      ...bossTemplate,
      id: `boss-${floor}-${bossPos.r}-${bossPos.c}`,
      maxHp: bossTemplate.hp,
    };
  }

  // Other entities
  const enemyCount = 6 + floor * 2;
  const potionCount = 3;
  const treasureCount = 4;
  const equipCount = 2;

  // Enemies
  for (let i = 0; i < enemyCount && slots.length > 0; i++) {
    const pos = slots.pop()!;
    let mKey = 'slime';
    if (floor === 1) {
      mKey = Math.random() > 0.4 ? 'slime' : 'goblin';
    } else if (floor === 2) {
      mKey = Math.random() > 0.5 ? 'goblin' : 'skeleton';
    } else {
      mKey = Math.random() > 0.3 ? 'skeleton' : 'goblin';
    }

    const tpl = MONSTER_TEMPLATES[mKey];
    board[pos.r][pos.c].type = 'enemy';
    board[pos.r][pos.c].data = {
      ...tpl,
      id: `${mKey}-${floor}-${pos.r}-${pos.c}-${i}`,
      maxHp: tpl.hp,
    };
  }

  // Potions
  for (let i = 0; i < potionCount && slots.length > 0; i++) {
    const pos = slots.pop()!;
    board[pos.r][pos.c].type = 'potion';
    board[pos.r][pos.c].data = { heal: 25 };
  }

  // Treasures
  for (let i = 0; i < treasureCount && slots.length > 0; i++) {
    const pos = slots.pop()!;
    const goldAmount = 10 + Math.floor(Math.random() * 15);
    board[pos.r][pos.c].type = 'treasure';
    board[pos.r][pos.c].data = { gold: goldAmount };
  }

  // Equipments
  for (let i = 0; i < equipCount && slots.length > 0; i++) {
    const pos = slots.pop()!;
    const isWeapon = Math.random() > 0.5;
    const bonus = floor + (Math.random() > 0.5 ? 1 : 0);
    board[pos.r][pos.c].type = 'equipment';
    board[pos.r][pos.c].data = {
      type: isWeapon ? 'weapon' : 'shield',
      bonus,
      name: isWeapon ? `鋒利長劍 (+${bonus} 攻)` : `堅固盾牌 (+${bonus} 防)`,
    };
  }

  // Reveal around player start (0, 0)
  revealTilesAround(board, 0, 0);

  return { board, playerX: 0, playerY: 0 };
}

export function revealTilesAround(board: Tile[][], x: number, y: number): void {
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = y + dr;
      const nc = x + dc;
      if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
        board[nr][nc].revealed = true;
      }
    }
  }
}

export function isAdjacent(x1: number, y1: number, x2: number, y2: number): boolean {
  const dist = Math.abs(x1 - x2) + Math.abs(y1 - y2);
  return dist <= 1;
}

export function calculateCombatPrediction(
  player: Player,
  monster: MonsterData
): {
  dmgToEnemy: number;
  dmgToPlayer: number;
  willKillEnemy: boolean;
  playerSurvivalHp: number;
  playerDies: boolean;
} {
  const dmgToEnemy = Math.max(1, player.atk - monster.def);
  const remainingMonsterHp = monster.hp - dmgToEnemy;
  const willKillEnemy = remainingMonsterHp <= 0;

  const dmgToPlayer = willKillEnemy ? 0 : Math.max(1, monster.atk - player.def);
  const playerSurvivalHp = player.hp - dmgToPlayer;
  const playerDies = playerSurvivalHp <= 0;

  return {
    dmgToEnemy,
    dmgToPlayer,
    willKillEnemy,
    playerSurvivalHp: Math.max(0, playerSurvivalHp),
    playerDies,
  };
}
