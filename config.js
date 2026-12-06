// AI 檢查的後端網址。
// - 本機執行 server.py：用 "/api/check"
// - GitHub Pages 是純靜態，沒有後端：預設留空 → 只用內建檢查（免 API）
// - 之後部署了 Vercel 函式，把網址填在下面，例如 "https://你的專案.vercel.app/api/check"
const DEPLOYED_ENDPOINT = "";
window.AI_ENDPOINT = DEPLOYED_ENDPOINT || (location.hostname.endsWith("github.io") ? "" : "/api/check");
