// Workline Wiki 閲覧画面(読み取り専用・テキスト専用・スマホ対応の1カラムHTML)
// form.js と同じ流儀で Worker から HTML 文字列をそのまま返す。

const HTML = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Workline Wiki</title>
<style>
:root {
  --bg: #f7f9fa;
  --surface: #ffffff;
  --surface-2: #eef2f5;
  --ink: #1e293b;
  --ink-2: #475569;
  --muted: #64748b;
  --rule: #dce3ea;
  --accent: #0e7c86;
  --accent-soft: #e6f4f5;
  --warn: #b45309;
  --warn-soft: #fef3c7;
  --danger: #b91c1c;
  --danger-soft: #fee2e2;
  --ok: #15803d;
  --ok-soft: #dcfce7;
  --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif;
  font-size: 15px;
  line-height: 1.65;
}
a { color: var(--accent); text-underline-offset: 2px; overflow-wrap: anywhere; }
[hidden] { display: none !important; }
header.top {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(247, 249, 250, 0.94);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid var(--rule);
}
.top-inner {
  max-width: 760px;
  margin: 0 auto;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.brand {
  font-weight: 700;
  font-size: 17px;
  color: var(--ink);
  text-decoration: none;
  margin-right: auto;
}
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-size: 13px;
  text-decoration: none;
  cursor: pointer;
}
.btn:hover { background: var(--surface-2); }
.btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.btn.primary:hover { filter: brightness(0.95); }
main {
  max-width: 760px;
  margin: 0 auto;
  padding: 16px 14px 48px;
}
.panel {
  background: var(--surface);
  border: 1px solid var(--rule);
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 14px;
}
.token-row, .search-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.token-row input, .search-row input {
  flex: 1 1 200px;
  min-width: 0;
  min-height: 40px;
  padding: 8px 10px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  font: inherit;
  font-size: 16px;
  background: var(--surface);
  color: var(--ink);
}
.hint { margin: 8px 0 0; font-size: 13px; color: var(--muted); }
.msg {
  padding: 12px 14px;
  border-radius: 10px;
  margin-bottom: 14px;
  font-size: 14px;
  border: 1px solid var(--rule);
  background: var(--surface);
}
.msg.err { background: var(--danger-soft); border-color: #fca5a5; color: var(--danger); }
.chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin: 12px 0 16px;
}
.chip {
  min-height: 32px;
  padding: 0 11px;
  border: 1px solid var(--rule);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-2);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.chip[aria-pressed="true"] {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}
.cat-sec { margin-bottom: 20px; }
.cat-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-2);
  display: flex;
  align-items: center;
  gap: 6px;
}
.cat-cnt { font-weight: 400; color: var(--muted); font-size: 12px; }
.doc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.doc-card {
  display: block;
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border: 1px solid var(--rule);
  border-radius: 10px;
  background: var(--surface);
  color: var(--ink);
  text-decoration: none;
  cursor: pointer;
}
.doc-card:hover { border-color: var(--accent); }
.doc-card[data-status="archived"] { opacity: 0.72; }
.doc-head {
  display: flex;
  align-items: baseline;
  gap: 6px;
  flex-wrap: wrap;
}
.doc-title { font-weight: 700; font-size: 15px; overflow-wrap: anywhere; }
.doc-slug { font-family: var(--mono); font-size: 12px; color: var(--muted); }
.doc-meta {
  margin-top: 6px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  font-size: 12px;
  color: var(--muted);
}
.badge {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
}
.b-new { background: var(--accent); color: #fff; }
.b-active { background: var(--ok-soft); color: var(--ok); }
.b-draft { background: var(--warn-soft); color: var(--warn); }
.b-archived { background: var(--surface-2); color: var(--muted); }
.b-cat { background: var(--accent-soft); color: var(--accent); }
.tag {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--ink-2);
}
.doc-view-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
article.doc-article {
  background: var(--surface);
  border: 1px solid var(--rule);
  border-radius: 12px;
  padding: 18px 16px;
}
article.doc-article h1.page-title {
  margin: 0 0 8px;
  font-size: 21px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.article-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  font-size: 12px;
  color: var(--muted);
  padding-bottom: 12px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--rule);
}
.md { overflow-wrap: anywhere; }
.md h1, .md h2, .md h3, .md h4 { margin: 1.25em 0 0.5em; line-height: 1.35; }
.md h1 { font-size: 1.35em; border-bottom: 1px solid var(--rule); padding-bottom: 4px; }
.md h2 { font-size: 1.18em; }
.md h3 { font-size: 1.05em; }
.md h4 { font-size: 0.98em; }
.md p { margin: 0.7em 0; }
.md ul, .md ol { margin: 0.7em 0; padding-left: 1.4em; }
.md li { margin: 0.25em 0; }
.md blockquote {
  margin: 0.8em 0;
  padding: 4px 12px;
  border-left: 3px solid var(--accent);
  color: var(--ink-2);
  background: var(--bg);
}
.md code {
  font-family: var(--mono);
  font-size: 0.9em;
  background: var(--surface-2);
  padding: 1px 5px;
  border-radius: 4px;
}
.md pre {
  margin: 0.9em 0;
  padding: 12px;
  border-radius: 8px;
  background: #1e293b;
  color: #f1f5f9;
  overflow-x: auto;
  font-family: var(--mono);
  font-size: 13px;
  line-height: 1.5;
}
.md pre code { background: none; padding: 0; color: inherit; font-size: inherit; }
.md hr { border: 0; border-top: 1px solid var(--rule); margin: 1.2em 0; }
.empty { text-align: center; padding: 32px 12px; color: var(--muted); }
</style>
</head>
<body>
<header class="top">
  <div class="top-inner">
    <a class="brand" href="/wiki" id="homeLink">Workline Wiki</a>
    <a class="btn" href="/">← ビューアー</a>
    <button class="btn" type="button" id="tokenToggle">トークン</button>
  </div>
</header>
<main>
  <section class="panel" id="tokenPanel" hidden>
    <form id="tokenForm" class="token-row">
      <input id="tokenInput" type="password" autocomplete="current-password" placeholder="閲覧トークンを入力">
      <button class="btn primary" type="submit">保存して読み込む</button>
      <button class="btn" type="button" id="tokenClear">消去</button>
    </form>
    <p class="hint">入力した閲覧トークンはこのブラウザの localStorage に保存され、API 呼び出し時の ?token= に使われます。</p>
  </section>

  <div class="msg err" id="errBox" hidden></div>

  <section id="listView">
    <form id="searchForm" class="search-row">
      <input id="searchInput" type="search" placeholder="Wiki を検索（タイトル・本文・タグ）" aria-label="Wiki を検索">
      <button class="btn primary" type="submit">検索</button>
      <button class="btn" type="button" id="searchClear" hidden>クリア</button>
    </form>
    <div class="chips" id="catChips" role="group" aria-label="カテゴリ絞り込み"></div>
    <div id="searchSummary" class="hint" hidden></div>
    <div id="listContent"></div>
  </section>

  <section id="docView" hidden>
    <div class="doc-view-bar">
      <button class="btn" type="button" id="backBtn">← 一覧へ戻る</button>
      <button class="btn" type="button" id="reloadDocBtn">再読み込み</button>
    </div>
    <article class="doc-article" id="docArticle"></article>
  </section>
</main>
<script>
(() => {
  const TOKEN_KEY = "workline.token";
  const VISIT_KEY = "workline.wiki.lastVisit";
  const CAT_ORDER = ["project", "decision", "howto", "person", "log"];
  const CAT_LABEL = {
    project: "プロジェクト (project)",
    decision: "決定事項 (decision)",
    howto: "手順・ハウツー (howto)",
    person: "メンバー・人物 (person)",
    log: "ログ (log)",
  };
  const ST_LABEL = { active: "active", draft: "draft", archived: "archived" };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const store = {
    get(k, d = "") { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  // URL に ?token= があれば取り込んでアドレスバーから除去する
  const initUrl = new URL(location.href);
  const urlToken = initUrl.searchParams.get("token");
  if (urlToken) {
    store.set(TOKEN_KEY, urlToken);
    initUrl.searchParams.delete("token");
    try { history.replaceState(null, "", initUrl.pathname + initUrl.search + initUrl.hash); } catch {}
  }

  const prevVisit = Number(store.get(VISIT_KEY, "0")) || 0;
  let token = store.get(TOKEN_KEY, "");
  let docs = [];
  let activeCat = "all";
  let currentQuery = "";
  let currentSlug = "";

  $("tokenInput").value = token;

  function showErr(text) {
    const el = $("errBox");
    if (!text) { el.hidden = true; el.textContent = ""; return; }
    el.textContent = text;
    el.hidden = false;
  }

  function fmtDate(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return String(isoStr);
    const p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function isNew(doc) {
    if (!prevVisit || !doc || !doc.updatedAt) return false;
    const ms = Date.parse(doc.updatedAt);
    return Number.isFinite(ms) && ms > prevVisit;
  }

  async function api(params) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params || {})) {
      if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
    }
    if (token) sp.set("token", token);
    const qs = sp.toString();
    const res = await fetch("/api/wiki" + (qs ? "?" + qs : ""), { cache: "no-store" });
    if (res.status === 401) {
      $("tokenPanel").hidden = false;
      throw Object.assign(new Error("閲覧トークンが必要です。上の入力欄にトークンを入力してください。"), { status: 401 });
    }
    if (res.status === 404) {
      throw Object.assign(new Error("指定されたページが見つかりませんでした。"), { status: 404 });
    }
    if (!res.ok) {
      let detail = "";
      try { const j = await res.json(); detail = j.error || ""; } catch {}
      throw Object.assign(new Error(detail || ("読み込みに失敗しました (" + res.status + ")")), { status: res.status });
    }
    return res.json();
  }

  // 安全なURL判定(javascript:, data: 等を拒否)
  function safeUrl(raw) {
    const u = String(raw || "").trim();
    if (/^(https?:\\/\\/|\\/|#)/i.test(u)) return u;
    return "";
  }

  // 最小限の Markdown レンダラ(HTML は先に完全エスケープ、画像は扱わない)
  function renderInline(escapedText) {
    const codeSpans = [];
    let s = escapedText.replace(/\`([^\`]+)\`/g, (_, code) => {
      const idx = codeSpans.length;
      codeSpans.push("<code>" + code + "</code>");
      return "\\u0000CODE" + idx + "\\u0000";
    });
    // リンク [label](url)（画像記法 ![alt](url) は画像にせずテキストのまま）
    s = s.replace(/(!?)\\[([^\\]]*)\\]\\(([^)\\s]+)\\)/g, (m, bang, label, url) => {
      if (bang || !label) return m;
      const rawUrl = url.replace(/&amp;/g, "&");
      if (/[<>"']|&(?:quot|#39|lt|gt);/i.test(rawUrl)) return m;
      const ok = safeUrl(rawUrl);
      if (!ok) return m;
      const ext = /^https?:\\/\\//i.test(ok) ? ' target="_blank" rel="noopener noreferrer"' : "";
      return '<a href="' + esc(ok) + '"' + ext + ">" + label + "</a>";
    });
    // 太字 **text**
    s = s.replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>");
    // 退避したインラインコードを戻す
    s = s.replace(/\\u0000CODE(\\d+)\\u0000/g, (_, i) => codeSpans[Number(i)] || "");
    return s;
  }

  function renderMarkdown(md) {
    const lines = String(md ?? "").replace(/\\r\\n?/g, "\\n").split("\\n");
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      // フェンスドコードブロック
      if (/^\\s*\`\`\`/.test(line)) {
        const codeLines = [];
        i++;
        while (i < lines.length && !/^\\s*\`\`\`/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        out.push("<pre><code>" + esc(codeLines.join("\\n")) + "</code></pre>");
        continue;
      }
      if (!line.trim()) { i++; continue; }
      // 水平線
      if (/^\\s*(-{3,}|\\*{3,})\\s*$/.test(line)) {
        out.push("<hr>");
        i++;
        continue;
      }
      // 見出し
      const hm = /^(#{1,4})\\s+(.+)$/.exec(line);
      if (hm) {
        const lv = hm[1].length;
        out.push("<h" + lv + ">" + renderInline(esc(hm[2].trim())) + "</h" + lv + ">");
        i++;
        continue;
      }
      // 引用
      if (/^>\\s?/.test(line)) {
        const bq = [];
        while (i < lines.length && /^>\\s?/.test(lines[i])) {
          bq.push(renderInline(esc(lines[i].replace(/^>\\s?/, ""))));
          i++;
        }
        out.push("<blockquote>" + bq.join("<br>") + "</blockquote>");
        continue;
      }
      // 箇条書き
      if (/^\\s*[-*]\\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\\s*[-*]\\s+/.test(lines[i])) {
          items.push("<li>" + renderInline(esc(lines[i].replace(/^\\s*[-*]\\s+/, ""))) + "</li>");
          i++;
        }
        out.push("<ul>" + items.join("") + "</ul>");
        continue;
      }
      // 番号付きリスト
      if (/^\\s*\\d+\\.\\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\\s*\\d+\\.\\s+/.test(lines[i])) {
          items.push("<li>" + renderInline(esc(lines[i].replace(/^\\s*\\d+\\.\\s+/, ""))) + "</li>");
          i++;
        }
        out.push("<ol>" + items.join("") + "</ol>");
        continue;
      }
      // 通常段落
      const para = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^\\s*\`\`\`/.test(lines[i]) &&
        !/^(#{1,4})\\s+/.test(lines[i]) &&
        !/^>\\s?/.test(lines[i]) &&
        !/^\\s*[-*]\\s+/.test(lines[i]) &&
        !/^\\s*\\d+\\.\\s+/.test(lines[i]) &&
        !/^\\s*(-{3,}|\\*{3,})\\s*$/.test(lines[i])
      ) {
        para.push(renderInline(esc(lines[i])));
        i++;
      }
      out.push("<p>" + para.join("<br>") + "</p>");
    }
    return out.join("\\n");
  }

  function renderCard(d, showCat) {
    const tags = Array.isArray(d.tags) ? d.tags : [];
    const st = ST_LABEL[d.status] || d.status || "active";
    const stCls = d.status === "draft" ? "b-draft" : d.status === "archived" ? "b-archived" : "b-active";
    return (
      '<li><a class="doc-card" href="#' + encodeURIComponent(d.slug) + '" data-slug="' + esc(d.slug) + '" data-status="' + esc(d.status || "active") + '">' +
        '<div class="doc-head">' +
          (isNew(d) ? '<span class="badge b-new">NEW</span>' : "") +
          '<span class="doc-title">' + esc(d.title || d.slug) + "</span>" +
          '<span class="doc-slug">' + esc(d.slug) + "</span>" +
        "</div>" +
        '<div class="doc-meta">' +
          (showCat ? '<span class="badge b-cat">' + esc(d.category || "project") + "</span>" : "") +
          '<span class="badge ' + stCls + '">' + esc(st) + "</span>" +
          "<span>更新: " + esc(fmtDate(d.updatedAt)) + "</span>" +
          "<span>更新者: " + esc(d.updatedBy || "-") + "</span>" +
          tags.map((t) => '<span class="tag">#' + esc(t) + "</span>").join("") +
        "</div>" +
      "</a></li>"
    );
  }

  function renderChips() {
    const el = $("catChips");
    if (currentQuery) { el.hidden = true; return; }
    el.hidden = false;
    const counts = new Map();
    for (const d of docs) counts.set(d.category || "project", (counts.get(d.category || "project") || 0) + 1);
    const cats = [...CAT_ORDER];
    for (const c of counts.keys()) if (!cats.includes(c)) cats.push(c);
    const buttons = ['<button class="chip" type="button" data-cat="all" aria-pressed="' + (activeCat === "all") + '">すべて (' + docs.length + ")</button>"];
    for (const c of cats) {
      const n = counts.get(c) || 0;
      if (!n && activeCat !== c) continue;
      buttons.push('<button class="chip" type="button" data-cat="' + esc(c) + '" aria-pressed="' + (activeCat === c) + '">' + esc(c) + " (" + n + ")</button>");
    }
    el.innerHTML = buttons.join("");
  }

  function renderList() {
    renderChips();
    const box = $("listContent");
    const sum = $("searchSummary");
    if (currentQuery) {
      sum.hidden = false;
      sum.textContent = "検索結果「" + currentQuery + "」: " + docs.length + " 件";
      box.innerHTML = docs.length
        ? '<ul class="doc-list">' + docs.map((d) => renderCard(d, true)).join("") + "</ul>"
        : '<div class="empty">一致するページはありませんでした。</div>';
      return;
    }
    sum.hidden = true;
    const filtered = activeCat === "all" ? docs : docs.filter((d) => (d.category || "project") === activeCat);
    if (!filtered.length) {
      box.innerHTML = '<div class="empty">ページがまだありません。</div>';
      return;
    }
    const groups = new Map();
    for (const d of filtered) {
      const c = d.category || "project";
      if (!groups.has(c)) groups.set(c, []);
      groups.get(c).push(d);
    }
    const orderedCats = [...CAT_ORDER.filter((c) => groups.has(c)), ...[...groups.keys()].filter((c) => !CAT_ORDER.includes(c))];
    box.innerHTML = orderedCats.map((c) => {
      const items = groups.get(c);
      return (
        '<section class="cat-sec">' +
          '<h2 class="cat-title">' + esc(CAT_LABEL[c] || c) + ' <span class="cat-cnt">(' + items.length + ")</span></h2>" +
          '<ul class="doc-list">' + items.map((d) => renderCard(d, false)).join("") + "</ul>" +
        "</section>"
      );
    }).join("");
  }

  async function loadList(query = "") {
    currentSlug = "";
    currentQuery = query.trim();
    $("searchClear").hidden = !currentQuery;
    $("docView").hidden = true;
    $("listView").hidden = false;
    showErr("");
    $("listContent").innerHTML = '<div class="empty">読み込み中…</div>';
    try {
      const data = currentQuery ? await api({ q: currentQuery }) : await api({});
      docs = Array.isArray(data.docs) ? data.docs : [];
      if (!currentQuery) store.set(VISIT_KEY, String(Date.now()));
      renderList();
    } catch (e) {
      $("listContent").innerHTML = "";
      showErr(e.message || "読み込みに失敗しました。");
    }
  }

  async function loadDoc(slug, pushHash = true) {
    currentSlug = slug;
    $("listView").hidden = true;
    $("docView").hidden = false;
    showErr("");
    $("docArticle").innerHTML = '<div class="empty">読み込み中…</div>';
    if (pushHash) {
      const want = "#" + encodeURIComponent(slug);
      if (location.hash !== want) {
        try { history.pushState(null, "", want); } catch { location.hash = want; }
      }
    }
    try {
      const data = await api({ slug });
      const d = data.doc;
      if (!d) throw new Error("ページデータが空です。");
      const tags = Array.isArray(d.tags) ? d.tags : [];
      const stCls = d.status === "draft" ? "b-draft" : d.status === "archived" ? "b-archived" : "b-active";
      $("docArticle").innerHTML =
        '<h1 class="page-title">' + esc(d.title || d.slug) + "</h1>" +
        '<div class="article-meta">' +
          '<span class="doc-slug">' + esc(d.slug) + "</span>" +
          '<span class="badge b-cat">' + esc(d.category || "project") + "</span>" +
          '<span class="badge ' + stCls + '">' + esc(d.status || "active") + "</span>" +
          "<span>更新: " + esc(fmtDate(d.updatedAt)) + " (" + esc(d.updatedBy || "-") + ")</span>" +
          "<span>作成: " + esc(fmtDate(d.createdAt)) + " (" + esc(d.createdBy || "-") + ")</span>" +
          tags.map((t) => '<span class="tag">#' + esc(t) + "</span>").join("") +
        "</div>" +
        '<div class="md">' + renderMarkdown(d.body) + "</div>";
      window.scrollTo(0, 0);
    } catch (e) {
      $("docArticle").innerHTML = "";
      showErr(e.message || "ページの読み込みに失敗しました。");
    }
  }

  function slugFromLocation() {
    const u = new URL(location.href);
    const qs = (u.searchParams.get("slug") || "").trim();
    if (qs) return qs;
    if (location.hash && location.hash.length > 1) {
      try { return decodeURIComponent(location.hash.slice(1)).trim(); } catch { return location.hash.slice(1).trim(); }
    }
    return "";
  }

  function syncFromLocation() {
    const slug = slugFromLocation();
    if (slug) loadDoc(slug, false);
    else loadList(currentQuery);
  }

  $("tokenToggle").addEventListener("click", () => {
    $("tokenPanel").hidden = !$("tokenPanel").hidden;
    if (!$("tokenPanel").hidden) $("tokenInput").focus();
  });

  $("tokenForm").addEventListener("submit", (e) => {
    e.preventDefault();
    token = $("tokenInput").value.trim();
    if (token) store.set(TOKEN_KEY, token);
    else store.del(TOKEN_KEY);
    $("tokenPanel").hidden = true;
    syncFromLocation();
  });

  $("tokenClear").addEventListener("click", () => {
    token = "";
    $("tokenInput").value = "";
    store.del(TOKEN_KEY);
    syncFromLocation();
  });

  $("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    loadList($("searchInput").value);
  });

  $("searchClear").addEventListener("click", () => {
    $("searchInput").value = "";
    loadList("");
  });

  $("catChips").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-cat]");
    if (!btn) return;
    activeCat = btn.dataset.cat || "all";
    renderList();
  });

  $("listContent").addEventListener("click", (e) => {
    const a = e.target.closest("a[data-slug]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    loadDoc(a.dataset.slug, true);
  });

  $("backBtn").addEventListener("click", () => {
    if (location.hash || new URL(location.href).searchParams.has("slug")) {
      try { history.pushState(null, "", "/wiki"); } catch { location.hash = ""; }
    }
    loadList(currentQuery);
  });

  $("reloadDocBtn").addEventListener("click", () => {
    if (currentSlug) loadDoc(currentSlug, false);
  });

  $("homeLink").addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    $("searchInput").value = "";
    activeCat = "all";
    try { history.pushState(null, "", "/wiki"); } catch { location.hash = ""; }
    loadList("");
  });

  window.addEventListener("hashchange", syncFromLocation);
  window.addEventListener("popstate", syncFromLocation);

  syncFromLocation();
})();
</script>
</body>
</html>`;

export function wikiPage() {
  return new Response(HTML, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
