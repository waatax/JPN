# WL 學習頻道上傳與網站連結

## 已手動上傳的 45 集

使用一份只含這 45 支影片的 YouTube 播放清單。影片標題請保留原檔名去掉副檔名、完整課名或專案產生的 YouTube 標題。工具不按排列順序猜集數。需在專案根目錄執行，並備有本機影片、Node.js 及 yt-dlp。

```powershell
node scripts/videos/youtube-links.mjs "https://www.youtube.com/playlist?list=播放清單ID"
```

這一步只讀取公開可見的清單資訊，沒有登入或上傳。請核對 scripts/.cache/youtube/review.json 與 Studio 的頻道 ID。私人影片、讀不到的頻道名稱、標題變動、缺集或重複會阻止自動套用。也可提供本機 JSON 陣列，每列包含 id（影片 ID）、title、channel 和 channel_id，資料需來自已核對的頻道。套用時應確認所有影片都適合在公開網站顯示，並允許嵌入。網站公開後，不公開影片的連結也可能被訪客取得。

```powershell
node scripts/videos/youtube-links.mjs "https://www.youtube.com/playlist?list=播放清單ID" --apply --channel=已核對的頻道ID
npm test
npm run build
```

核對 scripts/videos/youtube.json 後，才將需要的變更合併至 main。GitHub Pages 會依專案工作流程部署。以上命令不會推送、發布、變更影片可見性或授予帳戶權限。

## 下次上傳

1. 執行 `node scripts/videos/youtube-links.mjs` 產生 scripts/.cache/youtube/manifest.json 與逐集文字檔，依序包含標題、說明與章節、標籤。linked 為空僅代表尚未登記，務必先比對 Studio 內容。
2. 在 [YouTube Studio](https://studio.youtube.com/) 核對頻道名稱及 ID。選擇「建立」和「上傳影片」，每批最多 15 支。先存私人草稿，核對說明、字幕、觀眾及發布設定。依頻道當天可用額度分批處理。[官方上傳說明](https://support.google.com/youtube/answer/57407)
3. 若需字幕，執行 `npm run render -- --srt K01` 取得該集的字幕檔。每支新片完成後記錄影片 ID。重新上傳會取得新網址，需逐集確認後更新舊對應。[官方換版說明](https://support.google.com/youtube/answer/55770)
4. 日後要無人值守批次上傳，可另建 [Google OAuth 桌面應用程式](https://developers.google.com/identity/protocols/oauth2/native-app)，啟用 YouTube Data API，使用 youtube.readonly 與 youtube.upload。由頻道管理者親自同意授權，授權資料應放在作業系統的安全儲存區，避免放入專案或聊天。先用 channels.list(mine=true) 核對頻道 ID，再從 uploads 清單分頁比對存量。只對確認為新片的項目呼叫 [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert)，明確指定 private，保存回傳 ID。上傳結果不明時先查頻道再重試。這項 API 流程尚未設定或授權。
