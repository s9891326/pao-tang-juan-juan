# 刨糖捲捲

老街花生捲冰淇淋攤。刨花生糖、鋪餅皮、挖冰、撒香菜、捲起來，在客人等到不耐煩之前送出去。

**線上玩：https://s9891326.github.io/pao-tang-juan-juan/**

- **開店營業**：15 天，配料、油鍋、飲料和怪客人逐日登場，賺錢買設備
- **無限模式**：氣走三位就收攤
- **連線對戰**：2–6 人，大家拿到同一串客人。搶單賽比誰先做完，限時賽比誰賺得多
- **24 個成就**，以及原創主題曲

手機、電腦都能玩，橫拿直拿都可以。進度存在瀏覽器裡。

## 開發

純靜態網頁，沒有建置步驟，推到 `main` 就上線。

    npm start         # http://localhost:8139
    npm test          # 規則測試
    npm run balance   # 用機器人跑 15 天，看目標合不合理

`http://localhost:8139/?net=local` 可以用同一個瀏覽器的兩個分頁測對戰，不經過網路。

| 要改什麼 | 檔案 |
|---|---|
| 天數、價格、升級、成就 | `js/data.js` |
| 遊戲規則 | `js/game.js` |
| 畫面與操作 | `js/view.js` |
| 選單與流程 | `js/main.js` |
| 對戰房間、連線 | `js/room.js`、`js/net.js` |
| 主題曲詞曲與編曲 | `tools/song/` |
| 美術規格 | `docs/ART.md`（SVG 由 Sonnet 5.6 製作，產生器在 `tools/art/`） |

## 連線方式

GitHub Pages 只能放靜態檔，所以對戰訊息借道公開的 MQTT broker，內容以房號衍生的金鑰加密。這些是免費公共服務，沒有可用性保證；同時連四台，任一台活著就能玩。成績由各自的瀏覽器回報，適合朋友之間玩，不防作弊。

## 主題曲

詞曲與編曲都寫在 `tools/song/`。人聲是 Windows 內建中文語音逐字唸出，再用 WORLD 聲碼器調成旋律音高。

    powershell -File tools/song/voice.ps1 <字.txt> <語音資料夾>
    python tools/song/render.py <語音資料夾> assets/music
