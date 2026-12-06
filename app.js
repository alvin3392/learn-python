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

async function onAI() {
  const btn = $("ai");
  btn.disabled = true;
  btn.textContent = "AI 檢查中…";
  try {
    // 還沒執行過就先跑一次，讓 AI 看到真實的輸出與錯誤
    if (!state.last.output && !state.last.error) state.last = await runPython($("code").value);
    const res = await fetch("/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        task: task().q, expected: task().expected, code: $("code").value,
        output: state.last.output, error: state.last.error,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `伺服器錯誤 (${res.status})`);
    show("feedback", null, mdLite(data.feedback));
  } catch (e) {
    show("feedback", null, `<p><strong>AI 檢查失敗：</strong>${esc(e.message)}</p>`);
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
