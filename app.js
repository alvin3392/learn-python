// ---------- 課程內容 ----------
const LESSONS = [
  {
    title: "第一課：用 print 說話",
    body: `<p><code>print()</code> 會把括號裡的內容顯示在畫面上。文字要用引號包起來。</p>
<pre><code>print("哈囉")
print("1 + 1 =", 2)</code></pre>
<p>引號可以用 <code>"</code> 或 <code>'</code>，但前後要一樣。</p>`,
    task: "請印出：你好，Python!",
    expected: "你好，Python!",
    starter: "# 在這裡寫程式\n",
    hint: "print(\"...\")，括號裡放要顯示的文字。",
  },
  {
    title: "第二課：變數",
    body: `<p>變數是替資料取的名字，用 <code>=</code> 放進去。</p>
<pre><code>name = "小美"
age = 10
print(name, "今年", age, "歲")</code></pre>
<p>想把變數塞進句子，可以用 f-string：<code>f"我是{name}"</code>。</p>`,
    task: "建立變數 name 是「小明」、age 是 12，然後印出：小明 今年 12 歲",
    expected: "小明 今年 12 歲",
    starter: "name = \nage = \n",
    hint: "print(name, \"今年\", age, \"歲\") 會自動在每個項目中間加空格。",
  },
  {
    title: "第三課：數字運算",
    body: `<p>Python 可以直接當計算機：<code>+ - * /</code>，次方是 <code>**</code>，整除是 <code>//</code>，餘數是 <code>%</code>。</p>
<pre><code>a = 7
print(a * 3)     # 21
print(a // 2)    # 3
print(a % 2)     # 1</code></pre>`,
    task: "price 是 50、qty 是 3，印出總價 price * qty。",
    expected: "150",
    starter: "price = 50\nqty = 3\n",
    hint: "print(price * qty)",
  },
  {
    title: "第四課：if 判斷",
    body: `<p>用 <code>if</code> 讓程式做選擇。冒號後面要<strong>縮排</strong>（4 個空格）。</p>
<pre><code>if score &gt;= 90:
    print("優秀")
elif score &gt;= 60:
    print("及格")
else:
    print("加油")</code></pre>`,
    task: "score 是 75。如果 score 大於等於 60 印出「及格」，否則印出「不及格」。",
    expected: "及格",
    starter: "score = 75\n",
    hint: "if score >= 60:\n    print(\"及格\")\nelse:\n    ...",
  },
  {
    title: "第五課：for 迴圈",
    body: `<p><code>for</code> 可以重複做事。<code>range(1, 4)</code> 會產生 1、2、3（不含 4）。</p>
<pre><code>for i in range(1, 4):
    print("第", i, "次")</code></pre>`,
    task: "用 for 迴圈印出 1 到 5，每個數字一行。",
    expected: "1\n2\n3\n4\n5",
    starter: "",
    hint: "range(1, 6) 才會包含 5。",
  },
  {
    title: "第六課：函式",
    body: `<p>函式是可重複使用的小工具：用 <code>def</code> 定義，用 <code>return</code> 把結果交回來。</p>
<pre><code>def double(x):
    return x * 2

print(double(4))  # 8</code></pre>`,
    task: "寫一個函式 add(a, b) 回傳兩數相加，然後印出 add(3, 4)。",
    expected: "7",
    starter: "def add(a, b):\n    \n\n",
    hint: "def 那一行最後要有冒號，return 要縮排。",
  },
];

// ---------- 狀態 ----------
const $ = (id) => document.getElementById(id);
const state = { i: 0, done: new Set(), saved: {}, last: { output: "", error: "" } };
let pyodide = null;

// ---------- 畫面 ----------
function render() {
  const L = LESSONS[state.i];
  $("s-title").textContent = L.title;
  $("s-body").innerHTML = L.body;
  $("t-text").textContent = L.task;
  $("t-expect").textContent = L.expected.replace(/\n/g, " ⏎ ");
  $("code").value = state.saved[state.i] ?? L.starter;
  $("pos").textContent = `${state.i + 1} / ${LESSONS.length}`;
  $("prev").disabled = state.i === 0;
  $("next").disabled = state.i === LESSONS.length - 1;
  for (const id of ["hint-box", "result", "feedback", "ai"]) $(id).hidden = true;
  state.last = { output: "", error: "" };
  const nav = $("steps");
  nav.innerHTML = "";
  LESSONS.forEach((_, n) => {
    const b = document.createElement("button");
    b.textContent = n + 1;
    b.setAttribute("aria-label", `第 ${n + 1} 課`);
    b.className = n === state.i ? "cur" : state.done.has(n) ? "done" : "";
    b.onclick = () => go(n);
    nav.appendChild(b);
  });
}

function go(n) {
  state.saved[state.i] = $("code").value;
  state.i = Math.max(0, Math.min(LESSONS.length - 1, n));
  render();
}

function show(id, cls, html) {
  const el = $(id);
  el.hidden = false;
  if (cls) el.className = "result " + cls;
  el.innerHTML = html;
}

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

// 簡單的 markdown：只處理 ```code``` 與 `inline`
function mdLite(text) {
  return text
    .split(/```(?:python)?\n?([\s\S]*?)```/)
    .map((part, k) =>
      k % 2 ? `<pre><code>${esc(part.trim())}</code></pre>`
        : esc(part).split(/\n{2,}/).map((p) => `<p>${p.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>")}</p>`).join(""))
    .join("");
}

// ---------- 在瀏覽器執行 Python（Pyodide） ----------
async function runPython(code) {
  if (!pyodide) pyodide = await loadPyodide();
  const out = [];
  pyodide.setStdout({ batched: (s) => out.push(s) });
  pyodide.setStderr({ batched: (s) => out.push(s) });
  try {
    await pyodide.runPythonAsync(code);
    return { output: out.join("\n"), error: "" };
  } catch (e) {
    const lines = String(e.message).trim().split("\n");
    return { output: out.join("\n"), error: lines.slice(-4).join("\n") };
  }
}

async function onRun() {
  const L = LESSONS[state.i];
  const btn = $("run");
  btn.disabled = true;
  btn.textContent = "執行中…";
  $("feedback").hidden = true;
  try {
    const { output, error } = await runPython($("code").value);
    state.last = { output, error };
    const norm = (s) => s.trim().replace(/\r/g, "");
    if (error) {
      show("result", "bad", `<strong>程式出錯了</strong><pre>${esc(error)}</pre>`);
      $("ai").hidden = false;
    } else if (norm(output) === norm(L.expected)) {
      state.done.add(state.i);
      show("result", "ok", `<strong>答對了！</strong><pre>${esc(output)}</pre>`);
      $("ai").hidden = true;
      render_keep();
    } else {
      show("result", "bad", `<strong>可以執行，但輸出和預期不同</strong><pre>${esc(output || "(沒有輸出)")}</pre>`);
      $("ai").hidden = false;
    }
  } catch (e) {
    show("result", "bad", `<strong>無法載入 Python 執行環境</strong><pre>${esc(String(e))}\n請確認網路可連到 cdn.jsdelivr.net。</pre>`);
  } finally {
    btn.disabled = false;
    btn.textContent = "執行並檢查";
  }
}

// 答對後只更新進度圓點，不清掉結果區
function render_keep() {
  [...$("steps").children].forEach((b, n) => {
    b.className = n === state.i ? "cur" : state.done.has(n) ? "done" : "";
  });
}

// ---------- 請 GPT-4o（透過本機後端 → OpenRouter） ----------
async function onAI() {
  const L = LESSONS[state.i];
  const btn = $("ai");
  btn.disabled = true;
  btn.textContent = "GPT-4o 思考中…";
  try {
    const res = await fetch("/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        task: L.task, expected: L.expected, code: $("code").value,
        output: state.last.output, error: state.last.error,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `伺服器錯誤 (${res.status})`);
    show("feedback", "", mdLite(data.feedback));
  } catch (e) {
    show("feedback", "", `<p><strong>問 GPT-4o 失敗：</strong>${esc(e.message)}</p>`);
  } finally {
    btn.disabled = false;
    btn.textContent = "請 GPT-4o 幫我看";
  }
}

// ---------- 事件 ----------
$("run").onclick = onRun;
$("ai").onclick = onAI;
$("prev").onclick = () => go(state.i - 1);
$("next").onclick = () => go(state.i + 1);
$("reset").onclick = () => { delete state.saved[state.i]; $("code").value = LESSONS[state.i].starter; };
$("hint").onclick = () => show("hint-box", "", "提示：" + esc(LESSONS[state.i].hint).replace(/\n/g, "<br>"));
$("code").addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    e.preventDefault();
    const t = e.target, s = t.selectionStart;
    t.value = t.value.slice(0, s) + "    " + t.value.slice(t.selectionEnd);
    t.selectionStart = t.selectionEnd = s + 4;
  } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    onRun();
  }
});
render();
