export const RAW_GAME_HTML = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>地城翻牌冒險者 - Grid RPG</title>
  <style>
    :root {
      --bg: #12131a;
      --card-bg: #1e202c;
      --accent: #f59e0b;
      --danger: #ef4444;
      --success: #10b981;
      --text: #e2e8f0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body {
      background: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      align-items: center;
      min-height: 100vh;
      padding: 15px;
      user-select: none;
    }
    h1 { margin-bottom: 10px; color: var(--accent); text-shadow: 0 2px 4px rgba(0,0,0,0.5); font-size: 1.6rem; }
    
    /* 狀態面板 */
    .status-panel {
      display: flex;
      gap: 12px;
      background: var(--card-bg);
      padding: 10px 16px;
      border-radius: 8px;
      border: 1px solid #334155;
      margin-bottom: 12px;
      flex-wrap: wrap;
      justify-content: center;
      font-size: 0.95rem;
    }
    .stat-item { display: flex; align-items: center; gap: 4px; }
    .hp-bar-container {
      width: 80px; height: 10px; background: #334155; border-radius: 5px; overflow: hidden; display: inline-block;
    }
    .hp-bar { height: 100%; background: var(--danger); width: 100%; transition: width 0.3s; }
    
    /* 遊戲主區域 */
    .game-container {
      display: flex;
      flex-direction: column;
      gap: 12px;
      align-items: center;
      width: 100%;
      max-width: 460px;
    }

    /* 格子地圖 */
    .grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 6px;
      width: 100%;
      aspect-ratio: 1;
      background: #0b0c10;
      padding: 8px;
      border-radius: 12px;
      border: 2px solid #334155;
      box-shadow: 0 8px 24px rgba(0,0,0,0.6);
    }
    .tile {
      background: #272a38;
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      font-size: 1.4rem;
      position: relative;
      transition: all 0.15s ease;
      border: 1px solid #3b4252;
    }
    .tile:hover { transform: scale(1.04); }
    .tile.fog {
      background: #181922;
      border-color: #212530;
      color: #475569;
    }
    .tile.revealed { background: #2f3446; }
    .tile.player { background: #3b4252; border: 2px solid var(--accent); }
    .tile-sub {
      font-size: 0.65rem;
      position: absolute;
      bottom: 2px;
      color: #94a3b8;
    }

    /* 戰鬥日誌訊息 */
    .log-box {
      width: 100%;
      height: 110px;
      background: var(--card-bg);
      border-radius: 8px;
      border: 1px solid #334155;
      padding: 8px 12px;
      overflow-y: auto;
      font-size: 0.85rem;
      line-height: 1.4;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .log-entry { margin: 0; }
    .log-combat { color: #f87171; }
    .log-loot { color: #fbbf24; }
    .log-heal { color: #34d399; }
    .log-info { color: #60a5fa; }

    /* 操作提示 */
    .instructions {
      font-size: 0.8rem;
      color: #64748b;
      text-align: center;
    }

    /* 浮層 Modal */
    .overlay {
      display: none;
      position: fixed;
      top: 0; left: 0; width: 100vw; height: 100vh;
      background: rgba(0,0,0,0.8);
      justify-content: center;
      align-items: center;
      flex-direction: column;
      z-index: 100;
    }
    .overlay h2 { font-size: 2rem; margin-bottom: 12px; }
    .overlay button {
      padding: 10px 24px;
      font-size: 1rem;
      border: none;
      border-radius: 6px;
      background: var(--accent);
      color: #000;
      font-weight: bold;
      cursor: pointer;
    }
  </style>
</head>
<body>

  <h1>🗡️ 地城翻牌冒險者</h1>

  <!-- 角色狀態面板 -->
  <div class="status-panel">
    <div class="stat-item">
      <span>層數: <b id="floor-val" style="color:var(--accent)">1/3</b></span>
    </div>
    <div class="stat-item">
      <span>HP:</span>
      <div class="hp-bar-container"><div class="hp-bar" id="hp-bar"></div></div>
      <span id="hp-val">60/60</span>
    </div>
    <div class="stat-item">⚔️ <span id="atk-val">10</span></div>
    <div class="stat-item">🛡️ <span id="def-val">2</span></div>
    <div class="stat-item">🪙 <span id="gold-val">0</span></div>
    <div class="stat-item">⭐ Lv.<span id="lv-val">1</span> (<span id="exp-val">0/15</span>)</div>
  </div>

  <!-- 主地圖與戰鬥記錄 -->
  <div class="game-container">
    <div class="grid" id="grid"></div>
    <div class="log-box" id="log-box"></div>
    <div class="instructions">💡 點擊「相鄰」的未探索迷霧或地塊來移動 / 戰鬥 / 拾取寶物。支援 [方向鍵 / WASD] 移動。</div>
  </div>

  <!-- 結算畫面 -->
  <div class="overlay" id="overlay">
    <h2 id="end-title">遊戲結束</h2>
    <p id="end-desc" style="margin-bottom: 20px; color:#cbd5e1;"></p>
    <button onclick="restartGame()">重新開始</button>
  </div>

  <script>
    const GRID_SIZE = 6;
    const MAX_FLOOR = 3;

    // 玩家狀態
    let player = {
      x: 0, y: 0,
      hp: 60, maxHp: 60,
      atk: 12, def: 2,
      gold: 0,
      level: 1, exp: 0, nextExp: 15,
      floor: 1
    };

    // 地圖格狀態
    let board = [];

    // 怪物數據字典
    const MONSTERS = {
      slime:   { name: "史萊姆", icon: "🟢", hp: 16, atk: 7,  def: 1, exp: 6, gold: 5 },
      goblin:  { name: "哥布林", icon: "👺", hp: 25, atk: 11, def: 2, exp: 10, gold: 12 },
      skeleton:{ name: "骷髏兵", icon: "💀", hp: 38, atk: 15, def: 4, exp: 16, gold: 20 },
      boss:    { name: "深淵黑龍", icon: "🐉", hp: 120, atk: 24, def: 6, exp: 100, gold: 100 }
    };

    function initBoard() {
      board = [];
      for (let r = 0; r < GRID_SIZE; r++) {
        let row = [];
        for (let c = 0; c < GRID_SIZE; c++) {
          row.push({
            revealed: false,
            type: 'empty', // empty, enemy, potion, treasure, equipment, stairs
            data: null
          });
        }
        board.push(row);
      }

      // 玩家出生點 (0,0)
      player.x = 0;
      player.y = 0;
      board[0][0].revealed = true;
      board[0][0].type = 'empty';

      // 產生出口/樓梯 (固定在右下角附近)
      board[GRID_SIZE - 1][GRID_SIZE - 1].type = 'stairs';

      // 在剩餘格子中隨機塞入物件
      let slots = [];
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if ((r === 0 && c === 0) || (r === GRID_SIZE - 1 && c === GRID_SIZE - 1)) continue;
          slots.push({ r, c });
        }
      }
      slots.sort(() => Math.random() - 0.5);

      // 最後一層放 Boss
      if (player.floor === MAX_FLOOR) {
        let bossPos = slots.pop();
        board[bossPos.r][bossPos.c].type = 'enemy';
        board[bossPos.r][bossPos.c].data = { ...MONSTERS.boss };
      }

      // 生成其餘地圖物件
      let enemyCount = 6 + player.floor * 2;
      let potionCount = 3;
      let treasureCount = 4;
      let equipCount = 2;

      for (let i = 0; i < enemyCount && slots.length; i++) {
        let pos = slots.pop();
        let mType = 'slime';
        if (player.floor === 1) mType = Math.random() > 0.4 ? 'slime' : 'goblin';
        else if (player.floor === 2) mType = Math.random() > 0.5 ? 'goblin' : 'skeleton';
        else mType = Math.random() > 0.3 ? 'skeleton' : 'goblin';

        board[pos.r][pos.c].type = 'enemy';
        board[pos.r][pos.c].data = { ...MONSTERS[mType] };
      }

      for (let i = 0; i < potionCount && slots.length; i++) {
        let pos = slots.pop();
        board[pos.r][pos.c].type = 'potion';
        board[pos.r][pos.c].data = { heal: 25 };
      }

      for (let i = 0; i < treasureCount && slots.length; i++) {
        let pos = slots.pop();
        board[pos.r][pos.c].type = 'treasure';
        board[pos.r][pos.c].data = { gold: 10 + Math.floor(Math.random() * 15) };
      }

      for (let i = 0; i < equipCount && slots.length; i++) {
        let pos = slots.pop();
        board[pos.r][pos.c].type = 'equipment';
        let isWeapon = Math.random() > 0.5;
        board[pos.r][pos.c].data = {
          type: isWeapon ? 'weapon' : 'shield',
          bonus: player.floor + (Math.random() > 0.5 ? 1 : 0)
        };
      }

      // 揭開出生點周圍相鄰的迷霧
      revealAdjacent(player.x, player.y);
      log(\`踏入了第 <b>\${player.floor}</b> 層地城...四周瀰漫著危險的迷霧。\`, 'info');
      render();
    }

    // 揭開周圍一圈格子
    function revealAdjacent(x, y) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          let nr = y + dr;
          let nc = x + dc;
          if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
            board[nr][nc].revealed = true;
          }
        }
      }
    }

    // 點擊格子/移動
    function handleTileClick(x, y) {
      // 判斷是否為相鄰格子 (上下左右或自身)
      let dist = Math.abs(player.x - x) + Math.abs(player.y - y);
      if (dist > 1) {
        log("距離太遠了，你只能移動到相鄰的格子！", "combat");
        return;
      }

      let cell = board[y][x];

      // 戰鬥觸發
      if (cell.type === 'enemy') {
        combat(x, y);
        render();
        return;
      }

      // 移動進入
      player.x = x;
      player.y = y;
      cell.revealed = true;
      revealAdjacent(x, y);

      // 觸發事件
      if (cell.type === 'potion') {
        let heal = Math.min(cell.data.heal, player.maxHp - player.hp);
        player.hp += heal;
        log(\`🧪 喝下生命藥水，恢復了 <b>\${heal}</b> 點生命！\`, 'heal');
        cell.type = 'empty';
      } else if (cell.type === 'treasure') {
        player.gold += cell.data.gold;
        log(\`💰 找到寶箱，獲得了 <b>\${cell.data.gold}</b> 枚金幣！\`, 'loot');
        cell.type = 'empty';
      } else if (cell.type === 'equipment') {
        if (cell.data.type === 'weapon') {
          player.atk += cell.data.bonus;
          log(\`🗡️ 撿到鋒利長劍！攻擊力 +<b>\${cell.data.bonus}</b>！\`, 'loot');
        } else {
          player.def += cell.data.bonus;
          log(\`🛡️ 撿到堅固盾牌！防禦力 +<b>\${cell.data.bonus}</b>！\`, 'loot');
        }
        cell.type = 'empty';
      } else if (cell.type === 'stairs') {
        if (player.floor < MAX_FLOOR) {
          player.floor++;
          log(\`🪜 走下樓梯，前進至第 \${player.floor} 層！\`, 'info');
          initBoard();
          return;
        } else {
          // 最後一層必須幹掉 Boss 才能通關
          let bossExists = board.some(row => row.some(c => c.type === 'enemy' && c.data.name === '深淵黑龍'));
          if (bossExists) {
            log(\`🔒 黑龍魔王仍在地城中盤踞，必須消滅它才能逃出！\`, 'combat');
          } else {
            showGameOver(true);
            return;
          }
        }
      }

      render();
    }

    // 回合戰鬥邏輯
    function combat(x, y) {
      let monster = board[y][x].data;

      // 玩家先攻
      let dmgToEnemy = Math.max(1, player.atk - monster.def);
      monster.hp -= dmgToEnemy;
      log(\`⚔️ 你對 [\${monster.name}] 造成 <b>\${dmgToEnemy}</b> 傷害！\`, 'combat');

      if (monster.hp <= 0) {
        log(\`💥 成功擊敗了 [\${monster.name}]！獲得 \${monster.exp} 經驗, \${monster.gold} 金幣！\`, 'loot');
        player.gold += monster.gold;
        gainExp(monster.exp);
        board[y][x].type = 'empty';

        if (monster.name === '深淵黑龍') {
          log(\`🎉 傳奇黑龍已被斬殺！出口封印解除了！\`, 'loot');
        }
        return;
      }

      // 怪物反擊
      let dmgToPlayer = Math.max(1, monster.atk - player.def);
      player.hp -= dmgToPlayer;
      log(\`🩸 [\${monster.name}] 反擊，對你造成 <b>\${dmgToPlayer}</b> 點傷害！\`, 'combat');

      if (player.hp <= 0) {
        player.hp = 0;
        showGameOver(false);
      }
    }

    // 獲取經驗值 & 升級
    function gainExp(amount) {
      player.exp += amount;
      if (player.exp >= player.nextExp) {
        player.level++;
        player.exp -= player.nextExp;
        player.nextExp = Math.floor(player.nextExp * 1.5);
        player.maxHp += 15;
        player.hp = player.maxHp; // 升級滿血
        player.atk += 3;
        player.def += 1;
        log(\`⭐ <b>升級了！達到 Lv.\${player.level}！</b> 生命完全恢復，屬性大幅提升！\`, 'heal');
      }
    }

    // 畫面更新渲染
    function render() {
      // 屬性更新
      document.getElementById('floor-val').innerText = \`\${player.floor}/\${MAX_FLOOR}\`;
      document.getElementById('hp-val').innerText = \`\${player.hp}/\${player.maxHp}\`;
      document.getElementById('hp-bar').style.width = \`\${Math.max(0, (player.hp / player.maxHp) * 100)}%\`;
      document.getElementById('atk-val').innerText = player.atk;
      document.getElementById('def-val').innerText = player.def;
      document.getElementById('gold-val').innerText = player.gold;
      document.getElementById('lv-val').innerText = player.level;
      document.getElementById('exp-val').innerText = \`\${player.exp}/\${player.nextExp}\`;

      // 地圖繪製
      const grid = document.getElementById('grid');
      grid.innerHTML = '';

      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const tileData = board[r][c];
          const div = document.createElement('div');
          div.className = 'tile';

          if (player.x === c && player.y === r) {
            div.classList.add('player');
            div.innerText = '🧙♂️';
            let sub = document.createElement('span');
            sub.className = 'tile-sub';
            sub.innerText = '你';
            div.appendChild(sub);
          } else if (!tileData.revealed) {
            div.classList.add('fog');
            div.innerText = '❓';
          } else {
            div.classList.add('revealed');
            let icon = '';
            let subText = '';

            switch (tileData.type) {
              case 'empty':     icon = '·'; break;
              case 'enemy':     
                icon = tileData.data.icon; 
                subText = \`HP:\${tileData.data.hp}\`;
                break;
              case 'potion':    icon = '🧪'; subText = '+HP'; break;
              case 'treasure':  icon = '📦'; subText = '金幣'; break;
              case 'equipment': 
                icon = tileData.data.type === 'weapon' ? '🗡️' : '🛡️';
                subText = '裝備'; 
                break;
              case 'stairs':    icon = '🪜'; subText = '下一層'; break;
            }

            div.innerText = icon;
            if (subText) {
              let sub = document.createElement('span');
              sub.className = 'tile-sub';
              sub.innerText = subText;
              div.appendChild(sub);
            }
          }

          div.onclick = () => handleTileClick(c, r);
          grid.appendChild(div);
        }
      }
    }

    function log(msg, type = 'info') {
      const box = document.getElementById('log-box');
      const entry = document.createElement('p');
      entry.className = \`log-entry log-\${type}\`;
      entry.innerHTML = msg;
      box.appendChild(entry);
      box.scrollTop = box.scrollHeight;
    }

    function showGameOver(win) {
      const overlay = document.getElementById('overlay');
      const title = document.getElementById('end-title');
      const desc = document.getElementById('end-desc');
      overlay.style.display = 'flex';

      if (win) {
        title.innerText = "🏆 冒險勝利！";
        title.style.color = "var(--accent)";
        desc.innerText = \`你成功擊敗了深淵黑龍並逃出地城！總共蒐集了 \${player.gold} 枚金幣，等級 Lv.\${player.level}。\`;
      } else {
        title.innerText = "💀 冒險者陣亡";
        title.style.color = "var(--danger)";
        desc.innerText = \`你在第 \${player.floor} 層不幸倒下... 獲得金幣: \${player.gold}\`;
      }
    }

    function restartGame() {
      document.getElementById('overlay').style.display = 'none';
      document.getElementById('log-box').innerHTML = '';
      player = {
        x: 0, y: 0,
        hp: 60, maxHp: 60,
        atk: 12, def: 2,
        gold: 0,
        level: 1, exp: 0, nextExp: 15,
        floor: 1
      };
      initBoard();
    }

    // 鍵盤操作支援
    window.addEventListener('keydown', (e) => {
      let nx = player.x;
      let ny = player.y;
      if (e.key === 'ArrowUp' || e.key === 'w') ny--;
      else if (e.key === 'ArrowDown' || e.key === 's') ny++;
      else if (e.key === 'ArrowLeft' || e.key === 'a') nx--;
      else if (e.key === 'ArrowRight' || e.key === 'd') nx++;
      else return;

      if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
        handleTileClick(nx, ny);
      }
    });

    // 啟動遊戲
    initBoard();
  </script>
</body>
</html>`;
