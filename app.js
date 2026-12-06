// 需要 lessons.js（提供 LESSONS）
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const state = { i: 0, t: 0, done: new Set(), saved: {}, last: { output: "", error: "" } };
let pyodide = null;
const key = (i = state.i, t = state.t) => `${i}-${t}`;
const task = () => LESSONS[state.i].tasks[state.t];
const TOTAL = LESSONS.reduce((n, l) => n + l.tasks.length, 0);

// ---------- Python 語法上色 ----------
const KW = new Set("and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const CONST = new Set(["True", "False", "None"]);
const BUILTIN = new Set("print len range int float str list dict set tuple input type sum min max abs round sorted enumerate zip bool".split(" "));
const TOKEN = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|[fFrRbB]{0,2}"(?:\\.|[^"\\\n])*"?|[fFrRbB]{0,2}'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_\u4e00-\u9fff][\w\u4e00-\u9fff]*)|(@\w+)/g;

function highlight(src) {
  const re = new RegExp(TOKEN.source, "g");
  let out = "", last = 0, m;
  const span = (c, t) => `<span class="${c}">${t}</span>`;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    last = re.lastIndex;
    const t = m[0];
    if (m[1]) out += span("c", esc(t));
    else if (m[2]) {
      let h = esc(t);
      if (/^[fF]/.test(t)) h = h.replace(/\{[^{}]*\}/g, (x) => span("i", x));
      out += span("s", h);
    } else if (m[3]) out += span("n", t);
    else if (m[4]) {
      const next = src[re.lastIndex];
      if (KW.has(t) || CONST.has(t)) out += span("k", t);
      else if (/\bdef\s+$/.test(src.slice(0, m.index))) out += span("f", t);
      else if (BUILTIN.has(t) && next === "(") out += span("b", t);
      else if (next === "(") out += span("fn", t);
      else out += t;
    } else out += span("d", t);
  }
  return out + esc(src.slice(last));
}

// ---------- 編輯器（textarea 疊在上色的 pre 上） ----------
function syncEditor() {
  const ta = $("code"), hl = $("hl");
  hl.innerHTML = highlight(ta.value) + "\n ";
  hl.scrollTop = ta.scrollTop;
  hl.scrollLeft = ta.scrollLeft;
}
$("code").addEventListener("input", syncEditor);
$("code").addEventListener("scroll", () => { $("hl").scrollTop = $("code").scrollTop; $("hl").scrollLeft = $("code").scrollLeft; });
$("code").addEventListener("keydown", (e) => {
  const t = e.target, s = t.selectionStart;
  if (e.key === "Tab") {
    e.preventDefault();
    t.setRangeText("    ", s, t.selectionEnd, "end");
    syncEditor();
  } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
    // 自動縮排：沿用上一行縮排，遇到冒號再多 4 格
    const line = t.value.slice(0, s).split("\n").pop();
    const indent = line.match(/^ */)[0] + (/:\s*$/.test(line) ? "    " : "");
    e.preventDefault();
    t.setRangeText("\n" + indent, s, t.selectionEnd, "end");
    syncEditor();
  } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    onRun();
  }
});

// ---------- 畫面 ----------
function show(id, cls, html) {
  const el = $(id);
  el.hidden = false;
  if (cls !== null) el.className = "result " + cls;
  el.innerHTML = html;
}

function renderNav() {
  const nav = $("steps");
  nav.innerHTML = "";
  LESSONS.forEach((L, n) => {
    const all = L.tasks.every((_, t) => state.done.has(key(n, t)));
    const b = document.createElement("button");
    b.textContent = n + 1;
    b.title = L.title;
    b.setAttribute("aria-label", `第 ${n + 1} 課：${L.title}`);
    b.className = n === state.i ? "cur" : all ? "done" : "";
    b.onclick = () => go(n, 0);
    nav.appendChild(b);
  });
  $("score").textContent = `已完成 ${state.done.size} / ${TOTAL} 題`;
}

function renderTabs() {
  const box = $("tabs");
  box.innerHTML = "";
  LESSONS[state.i].tasks.forEach((_, t) => {
    const b = document.createElement("button");
    b.textContent = `第 ${t + 1} 題`;
    b.className = "tab" + (t === state.t ? " cur" : "") + (state.done.has(key(state.i, t)) ? " ok" : "");
    b.onclick = () => go(state.i, t);
    box.appendChild(b);
  });
}

function render() {
  const L = LESSONS[state.i], T = task();
  $("s-title").textContent = `第 ${state.i + 1} 課　${L.title}`;
  $("s-body").innerHTML = L.body;
  document.querySelectorAll("#s-body pre.py").forEach((p) => (p.innerHTML = highlight(p.textContent)));
  $("t-text").textContent = T.q;
  $("t-expect").textContent = T.expected;
  $("code").value = state.saved[key()] ?? T.starter;
  syncEditor();
  $("pos").textContent = `第 ${state.i + 1} / ${LESSONS.length} 課`;
  $("prev").disabled = state.i === 0;
  $("next").disabled = state.i === LESSONS.length - 1;
  for (const id of ["hint-box", "sol-box", "result", "feedback"]) $(id).hidden = true;
  state.last = { output: "", error: "" };
  renderNav();
  renderTabs();
}

function go(i, t = 0) {
  state.saved[key()] = $("code").value;
  state.i = Math.max(0, Math.min(LESSONS.length - 1, i));
  state.t = t;
  render();
  $("s-title").scrollIntoView({ block: "nearest" });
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
    return { output: out.join("\n"), error: String(e.message).trim().split("\n").slice(-4).join("\n") };
  }
}

async function onRun() {
  const btn = $("run");
  btn.disabled = true;
  btn.textContent = "執行中…";
  $("feedback").hidden = true;
  try {
    const { output, error } = await runPython($("code").value);
    state.last = { output, error };
    const norm = (s) => s.trim().replace(/\r/g, "");
    if (error) {
      show("result", "bad", `<strong>程式出錯了</strong><pre>${esc(error)}</pre><p>按「請 AI 檢查」看看哪裡要修正。</p>`);
    } else if (norm(output) === norm(task().expected)) {
      state.done.add(key());
      show("result", "ok", `<strong>答對了！</strong><pre>${esc(output)}</pre>`);
      renderNav();
      renderTabs();
    } else {
      show("result", "bad", `<strong>可以執行，但輸出和預期不同</strong><pre>${esc(output || "(沒有輸出)")}</pre>`);
    }
  } catch (e) {
    show("result", "bad", `<strong>無法載入 Python 執行環境</strong><pre>${esc(String(e))}\n請確認網路可連到 cdn.jsdelivr.net。</pre>`);
  } finally {
    btn.disabled = false;
    btn.textContent = "執行並檢查";
  }
}

// ---------- 請 AI 檢查（透過本機後端 → OpenRouter） ----------
function mdLite(text) {
  return text
    .split(/```(?:python)?\n?([\s\S]*?)```/)
    .map((part, k) =>
      k % 2
        ? `<pre>${highlight(part.trim())}</pre>`
        : esc(part).split(/\n{2,}/).filter((p) => p.trim()).map((p) =>
            `<p>${p.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>")}</p>`).join(""))
    .join("");
}

// 不需要 API 的內建檢查：把錯誤翻成白話，並比對預期輸出
const ERR_TIPS = {
  SyntaxError: "語法錯誤。檢查：引號、括號是否成對？if / for / while / def 那一行最後有冒號嗎？是否把 == 寫成了 =？",
  IndentationError: "縮排錯誤。冒號後面的程式要縮排 4 個空格，同一區塊的縮排要一樣多。",
  NameError: "有名字還沒定義。檢查：變數是否拼錯、大小寫是否一致、使用前是否已經指定？如果是文字，記得加引號。",
  TypeError: "型態不合。常見原因：字串和數字用 + 相接（用 str() 轉換或改用 f-string），或函式給的參數數量不對。",
  ZeroDivisionError: "除以 0 了。檢查除數是否可能是 0。",
  IndexError: "索引超出範圍。有 n 個元素時，最大的索引是 n-1。",
  KeyError: "字典裡沒有這個鍵。檢查拼字，或改用 .get()。",
  ValueError: "值的格式不對，例如 int(\"abc\") 無法轉成整數。",
  AttributeError: "這個東西沒有那個方法或屬性。檢查方法名稱拼字與大小寫（例如 upper、append）。",
};

function localCheck() {
  const { output, error } = state.last, expected = task().expected;
  const note = "<p class=\"muted\">（內建檢查，沒有連到 AI）</p>";
  if (error) {
    const type = (error.match(/(\w+Error)/) || [])[1] || "Error";
    const line = (error.match(/line (\d+)/) || [])[1];
    const name = (error.match(/name '(\w+)' is not defined/) || [])[1];
    return `<p><strong>${esc(type)}</strong>${line ? `，發生在第 ${line} 行附近` : ""}。</p>` +
      `<p>${esc(ERR_TIPS[type] || "請對照下面的錯誤訊息找問題。")}</p>` +
      (name ? `<p>這次是 <code>${esc(name)}</code> 沒有定義。</p>` : "") + note;
  }
  const norm = (x) => x.trim().replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, ""));
  const a = norm(output), e = norm(expected);
  if (!output.trim()) return `<p>程式沒有任何輸出。記得用 <code>print()</code> 把結果顯示出來。</p>` + note;
  if (a.join("\n") === e.join("\n")) return `<p><strong>輸出完全正確！</strong>可以挑戰下一題。</p>` + note;
  const n = Math.max(a.length, e.length);
  let d = 0;
  while (d < n && a[d] === e[d]) d++;
  let msg = a.length !== e.length ? `<p>行數不同：預期 ${e.length} 行，你印了 ${a.length} 行。</p>` : "";
  msg += `<p>第 ${d + 1} 行開始不一樣：</p><pre>預期：${esc(e[d] ?? "(沒有這行)")}\n實際：${esc(a[d] ?? "(沒有這行)")}</pre>`;
  if ((e[d] ?? "").replace(/\s/g, "") === (a[d] ?? "").replace(/\s/g, "")) msg += "<p>只差在空格，檢查 print 的分隔（逗號會自動加一個空格）。</p>";
  return msg + note;
}

async function onAI() {
  const btn = $("ai");
  btn.disabled = true;
  btn.textContent = "檢查中…";
  try {
    // 還沒執行過就先跑一次，讓檢查看到真實的輸出與錯誤
    if (!state.last.output && !state.last.error) state.last = await runPython($("code").value);
    const endpoint = window.AI_ENDPOINT;
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            task: task().q, expected: task().expected, code: $("code").value,
            output: state.last.output, error: state.last.error,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.feedback) return show("feedback", null, mdLite(data.feedback));
        if (res.status !== 404 && res.status !== 405) throw new Error(data.error || `伺服器錯誤 (${res.status})`);
      } catch (e) {
        show("feedback", null, `<p><strong>AI 暫時無法使用</strong>（${esc(e.message)}），改用內建檢查：</p>` + localCheck());
        return;
      }
    }
    show("feedback", null, localCheck());
  } finally {
    btn.disabled = false;
    btn.textContent = "請 AI 檢查";
  }
}

// ---------- 事件 ----------
$("run").onclick = onRun;
$("ai").onclick = onAI;
$("prev").onclick = () => go(state.i - 1);
$("next").onclick = () => go(state.i + 1);
$("reset").onclick = () => { delete state.saved[key()]; $("code").value = task().starter; syncEditor(); };
$("hint").onclick = () => show("hint-box", null, "提示：" + esc(task().hint).replace(/\n/g, "<br>"));
$("solution").onclick = () => {
  if (!confirm("先自己試試看再看解答比較有收穫，確定要看嗎？")) return;
  show("sol-box", null, `<strong>參考解答</strong><pre>${highlight(task().solution)}</pre>`);
};
render();
