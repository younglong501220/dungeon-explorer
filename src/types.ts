export type TileType = 'empty' | 'enemy' | 'potion' | 'treasure' | 'equipment' | 'stairs';

export interface MonsterData {
  id: string;
  name: string;
  icon: string;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  exp: number;
  gold: number;
  isBoss?: boolean;
}

export interface PotionData {
  heal: number;
}

export interface TreasureData {
  gold: number;
}

export interface EquipmentData {
  type: 'weapon' | 'shield';
  bonus: number;
  name: string;
}

export type TileData = MonsterData | PotionData | TreasureData | EquipmentData | null;

export interface Tile {
  r: number;
  c: number;
  revealed: boolean;
  type: TileType;
  data: TileData;
}

export interface Player {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  gold: number;
  level: number;
  exp: number;
  nextExp: number;
  floor: number;
}

export type LogType = 'combat' | 'loot' | 'heal' | 'info' | 'warning' | 'level';

export interface LogEntry {
  id: string;
  message: string;
  type: LogType;
  timestamp: Date;
}

export interface FloatingText {
  id: string;
  x: number; // tile coordinates or screen pos
  y: number;
  text: string;
  color: string;
}

export interface RunStats {
  enemiesDefeated: number;
  damageDealt: number;
  damageTaken: number;
  potionsDrank: number;
  treasuresFound: number;
  stepsTaken: number;
  startTime: number;
}
