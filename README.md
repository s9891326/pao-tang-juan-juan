# 刨糖捲捲

老街花生捲冰淇淋攤。刨花生糖、照泡泡點料、捲起來、裝飲料，在客人等到不耐煩之前拖過去給他。

**線上玩：https://s9891326.github.io/pao-tang-juan-juan/**

- **開店營業**：25 天、兩章。第一章在老街，每天多學一件事：油鍋、飲料機、加冰、梅粉、封蓋、煉乳、各半，賺錢買設備；第二章全台巡迴，有草莓冰、芝麻冰，還會遇到下雨、停電、遊覽車
- **挑戰**：8 種特殊規則，用統一設備
- **無限模式**：氣走三位就收攤
- **連線對戰**：2–6 人，大家拿到同一串客人。搶單賽比誰先做完，限時賽比誰賺得多
- **31 個成就**，以及原創主題曲

手機、電腦都能玩，橫拿直拿都可以。進度存在瀏覽器裡。

## 開發

純靜態網頁，沒有建置步驟，推到 `main` 就上線。

    npm start         # http://localhost:8139
    npm test          # 規則測試
    npm run balance   # 用機器人跑 25 天和 8 個挑戰，看目標合不合理

`http://localhost:8139/?net=local` 可以用同一個瀏覽器的兩個分頁測對戰，不經過網路。

| 要改什麼 | 檔案 |
|---|---|
| 天數、價格、升級、成就 | `js/data.js` |
| 遊戲規則 | `js/game.js` |
| 畫面與操作 | `js/view.js` |
| 選單與流程 | `js/main.js` |
| 對戰房間、連線 | `js/room.js`、`js/net.js` |
| 主題曲歌詞與生成 | `tools/song/` |
| 美術規格 | `docs/ART.md`（SVG；食材、工作台、場景、介面由 agy／Gemini 繪製，提示詞在 `tools/art/agy/`；客人、升級、徽章仍是舊版 `tools/art/*.mjs`） |

## 連線方式

GitHub Pages 只能放靜態檔，所以對戰訊息借道公開的 MQTT broker，內容以房號衍生的金鑰加密。這些是免費公共服務，沒有可用性保證；同時連四台，任一台活著就能玩。成績由各自的瀏覽器回報，適合朋友之間玩，不防作弊。

## 主題曲

原創歌詞在 `tools/song/lyrics.txt`，由開源模型 [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5)（MIT）在本機生成人聲與編曲。在 ACE-Step 的資料夾裡執行：

    uv run --no-sync python <專案>/tools/song/ace.py <輸出資料夾> a 3      # 曲風 a 或 b，生成 3 首
    uv run --no-sync python <專案>/tools/song/ace_shop.py <選定.flac> <輸出資料夾>   # 營業用純音樂版

`tools/song/align.py` 用語音辨識把歌詞逐字對上時間，產生 `assets/music/lyrics.json`。
