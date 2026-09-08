# 🗡️ 地城翻牌冒險者 (Dungeon Explorer)

一邊翻開迷霧、一邊步步為營的復古格子地城冒險 RPG 網頁遊戲！

## 🌟 遊戲特色
- **暗黑迷霧機制**：6×6 地城格子，每走一步照亮周圍迷霧。
- **經典戰術決策**：先手攻擊機制、戰前懸停傷害與生還預覽、升級即滿血策略。
- **地城物件**：史萊姆、哥布林、骷髏兵、守關巨龍、生命藥水、神兵盾甲與金幣寶箱。
- **全平台控制**：支援鍵盤方向鍵 / WASD、滑鼠點擊與行動裝置虛擬十字鍵。
- **復古音效**：Web Audio 原生合成 8-bit 音效。
- **雙版本整合**：完整的現代 React + Vite 應用程式，並附帶可完全離線雙擊執行的單檔 `game.html`。

---

## 🚀 GitHub Pages 部署步驟

本專案已配置完整的 GitHub Actions 自動化工作流 (`.github/workflows/deploy.yml`)：
- **Node.js 版本**：22
- **依賴安裝**：標準 `npm install`（無強制 lockfile 快取限制，有無 `package-lock.json` 皆可順暢建置）
- **打包工具**：Vite（已配置 `base: './'` 支援任何儲存庫子路徑）

### 啟用 GitHub Pages：
1. 將此專案程式碼推送 (push) 至您的 GitHub 倉庫主分支 (`main` 或 `master`)。
2. 進入倉庫的 **Settings** > **Pages**。
3. 在 **Build and deployment** 下方的 **Source**，切換為 **GitHub Actions**。
4. 推送後工作流將自動觸發，數十秒內即可在 `https://<您的帳號>.github.io/<倉庫名稱>/` 暢玩！
5. 同時也可以在 `https://<您的帳號>.github.io/<倉庫名稱>/game.html` 直接存取單檔獨立版本。

---

## 💻 本地端開發與建置

```bash
# 安裝依賴
npm install

# 啟動本地開發伺服器
npm run dev

# 專案建置 (輸出於 dist/)
npm run build

# 本地預覽建置成果
npm run preview
```
