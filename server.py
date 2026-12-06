"""Python 互動教學 — 後端小代理。
API key 只放在伺服器的環境變數 OPENROUTER_API_KEY，不會送到瀏覽器。
執行：export OPENROUTER_API_KEY=sk-or-... && python server.py
"""
import os

from flask import Flask, jsonify, request
from openai import APIError, APITimeoutError, OpenAI

MODEL = "openai/gpt-4o"  # OpenRouter model slug
app = Flask(__name__, static_folder="static", static_url_path="")

SYSTEM_PROMPT = (
    "你是親切的 Python 家教，學生是初學者。請用繁體中文回答，簡短清楚。"
    "格式：1) 一句話說明哪裡錯或哪裡可以更好；2) 為什麼會這樣；"
    "3) 用 ```python 程式碼區塊給出修正後的完整寫法。"
    "如果學生的答案其實正確，就稱讚並補充一個小技巧。"
)


def get_client():
    key = os.environ.get("OPENROUTER_API_KEY")
    if not key:
        return None
    return OpenAI(base_url="https://openrouter.ai/api/v1", api_key=key, timeout=30)


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.post("/api/check")
def check():
    data = request.get_json(silent=True) or {}
    code = (data.get("code") or "").strip()
    if not code:
        return jsonify(error="請先寫一點程式碼再來問我。"), 400
    if len(code) > 5000:
        return jsonify(error="程式碼太長了（上限 5000 字）。"), 400

    client = get_client()
    if client is None:
        return jsonify(error="伺服器沒有設定 OPENROUTER_API_KEY。請到 https://openrouter.ai/keys 建立一把。"), 500

    user_msg = (
        f"題目：{str(data.get('task', ''))[:500]}\n"
        f"預期輸出：{str(data.get('expected', ''))[:200]}\n\n"
        f"學生的程式碼：\n```python\n{code}\n```\n\n"
        f"實際輸出：\n{str(data.get('output', '(無)'))[:1000]}\n\n"
        f"錯誤訊息：\n{str(data.get('error', '(無)'))[:1000]}"
    )
    try:
        resp = client.chat.completions.create(
            model=MODEL,
            max_tokens=700,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_msg},
            ],
        )
        return jsonify(feedback=resp.choices[0].message.content)
    except APITimeoutError:
        return jsonify(error="OpenRouter 回應逾時，請再試一次。"), 504
    except APIError as e:
        return jsonify(error=f"OpenRouter 錯誤：{getattr(e, 'message', e)}"), 502


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"開啟 http://127.0.0.1:{port}")
    app.run(host="127.0.0.1", port=port)
