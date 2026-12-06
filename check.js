// Vercel Serverless Function：把「請 AI 檢查」轉送到 OpenRouter。
// API key 只放在 Vercel 的環境變數 OPENROUTER_API_KEY，不會出現在網頁裡。
import OpenAI from "openai";

const MODEL = "openai/gpt-4o"; // OpenRouter model slug
const ALLOWED_ORIGIN = "https://alvin3392.github.io";
const SYSTEM_PROMPT =
  "你是親切的 Python 家教，學生是初學者。請用繁體中文回答，簡短清楚。" +
  "格式：1) 一句話說明哪裡錯或哪裡可以更好；2) 為什麼會這樣；" +
  "3) 用 ```python 程式碼區塊給出修正後的完整寫法。" +
  "如果學生的答案其實正確，就稱讚並補充一個小技巧。";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "只接受 POST" });

  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return res.status(500).json({ error: "伺服器沒有設定 OPENROUTER_API_KEY" });

  const b = req.body || {};
  const code = String(b.code || "").trim();
  if (!code) return res.status(400).json({ error: "請先寫一點程式碼" });
  if (code.length > 5000) return res.status(400).json({ error: "程式碼太長（上限 5000 字）" });

  const client = new OpenAI({ baseURL: "https://openrouter.ai/api/v1", apiKey: key, timeout: 30000 });
  try {
    const r = await client.chat.completions.create({
      model: MODEL,
      max_tokens: 700,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content:
            `題目：${String(b.task || "").slice(0, 500)}\n預期輸出：${String(b.expected || "").slice(0, 200)}\n\n` +
            `學生的程式碼：\n\`\`\`python\n${code}\n\`\`\`\n\n實際輸出：\n${String(b.output || "(無)").slice(0, 1000)}\n\n` +
            `錯誤訊息：\n${String(b.error || "(無)").slice(0, 1000)}`,
        },
      ],
    });
    return res.status(200).json({ feedback: r.choices[0].message.content });
  } catch (e) {
    return res.status(502).json({ error: `AI 服務錯誤：${e.message || e}` });
  }
}
