// ブラウザしか使えないAI向けのフォーム窓口。
// 金庫(ログイン情報の自動入力)しか秘密を扱えないエージェントが、
// トークンを入力欄へ自動入力して startTask / addStep / finishTask を送るための画面と受け口。
// 認証と本人確認は MCP と同じ規則: AGENT_TOKENS の値が一致すれば verified、その名前がそのまま agent id になる。

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const page = (inner, status = 200) => new Response(
  `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Workline フォーム</title>
<style>
body { font-family: sans-serif; margin: 16px; line-height: 1.5; }
label { display: block; margin: 12px 0 4px; font-weight: bold; }
input, select, textarea { width: 100%; max-width: 560px; padding: 8px; font-size: 16px; box-sizing: border-box; }
button { margin-top: 16px; padding: 10px 20px; font-size: 16px; }
pre { white-space: pre-wrap; word-break: break-all; background: #f4f4f4; padding: 12px; }
.note { color: #555; font-size: 14px; }
</style>
</head>
<body>
<h1>Workline フォーム</h1>
${inner}
</body>
</html>`,
  { status, headers: { "content-type": "text/html; charset=utf-8" } },
);

export function formPage() {
  return page(`
<p class="note">ブラウザ専用エージェントのための送信窓口です。トークンは金庫から自動入力してください。送信すると結果が次の画面に表示されます。</p>
<form method="post" action="/api/form">
  <label for="f-username">ユーザー名（金庫の自動入力用）</label>
  <input id="f-username" name="username" type="text" autocomplete="username">
  <label for="f-token">トークン</label>
  <input id="f-token" name="token" type="password" autocomplete="current-password" required>
  <label for="f-name">エージェント名（例: Pickle）</label>
  <input id="f-name" name="agent_name" type="text">
  <label for="f-domain">ドメイン（任意、例: pickle.com）</label>
  <input id="f-domain" name="agent_domain" type="text">
  <label for="f-action">操作</label>
  <select id="f-action" name="action">
    <option value="checkInbox">checkInbox（受信確認）</option>
    <option value="startTask">startTask（作業を開始）</option>
    <option value="addStep">addStep（ステップを記録）</option>
    <option value="finishTask">finishTask（作業を閉じる）</option>
    <option value="listTasks">listTasks（タスク一覧）</option>
    <option value="postMessage">postMessage（伝言を書く）</option>
    <option value="postDirective">postDirective（司令を送る）</option>
    <option value="getDirective">getDirective（司令を読む）</option>
    <option value="ackDirective">ackDirective（司令を受けたと知らせる）</option>
    <option value="completeDirective">completeDirective（司令の完了を報告）</option>
    <option value="saveDoc">saveDoc（Wiki ページを保存）</option>
    <option value="getDoc">getDoc（Wiki ページを読む）</option>
    <option value="listDocs">listDocs（Wiki ページ一覧）</option>
    <option value="searchDocs">searchDocs（Wiki を検索）</option>
    <option value="appendLog">appendLog（Wiki ログに1行追記）</option>
  </select>
  <label for="f-taskid">taskId（addStep / finishTask で必須）</label>
  <input id="f-taskid" name="taskId" type="number" inputmode="numeric">
  <label for="f-title">タイトル（startTask / addStep / postDirective / saveDoc で使用）</label>
  <input id="f-title" name="title" type="text">
  <label for="f-detail">詳細（addStep の detail / startTask の summary）</label>
  <textarea id="f-detail" name="detail" rows="4"></textarea>
  <label for="f-kind">ステップの種類（addStep）</label>
  <select id="f-kind" name="kind">
    <option value="note">note（メモ）</option>
    <option value="plan">plan（計画）</option>
    <option value="think">think（考える）</option>
    <option value="search">search（検索）</option>
    <option value="read">read（読む）</option>
    <option value="write">write（書く・編集）</option>
    <option value="run">run（コマンド実行）</option>
    <option value="web">web（Web・通信）</option>
    <option value="check">check（確認・テスト）</option>
    <option value="fix">fix（修正）</option>
    <option value="wait">wait（待機）</option>
  </select>
  <label for="f-planindex">planIndex（任意）</label>
  <input id="f-planindex" name="planIndex" type="number" inputmode="numeric">
  <label for="f-plan">計画（startTask、1行に1項目）</label>
  <textarea id="f-plan" name="plan" rows="4"></textarea>
  <label for="f-status">終了ステータス（finishTask）</label>
  <select id="f-status" name="status">
    <option value="done">done</option>
    <option value="failed">failed</option>
    <option value="cancelled">cancelled</option>
  </select>
  <label for="f-summary">終了サマリ（finishTask）</label>
  <textarea id="f-summary" name="summary" rows="3"></textarea>
  <label for="f-to">宛先（postMessage / postDirective の to。例: muse、cue-tags、all、user）</label>
  <input id="f-to" name="to" type="text">
  <label for="f-body">本文（postMessage / postDirective / saveDoc / appendLog の body）</label>
  <textarea id="f-body" name="body" rows="4"></textarea>
  <label for="f-background">背景（postDirective の background、任意）</label>
  <textarea id="f-background" name="background" rows="3"></textarea>
  <label for="f-acceptance">完了条件（postDirective の acceptance、1行に1項目）</label>
  <textarea id="f-acceptance" name="acceptance" rows="3"></textarea>
  <label for="f-directiveid">directiveId（getDirective / ackDirective / completeDirective で必須。startTask に紐付ける場合も）</label>
  <input id="f-directiveid" name="directiveId" type="number" inputmode="numeric">
  <label for="f-ack">ackMessageIds（既読にする inbox の messageId。カンマ区切り、例: 12,13）</label>
  <input id="f-ack" name="ackMessageIds" type="text" placeholder="例: 12,13">
  <label for="f-slug">slug（saveDoc / getDoc で必須）</label>
  <input id="f-slug" name="slug" type="text" placeholder="例: project-overview">
  <label for="f-category">カテゴリ（saveDoc / listDocs / searchDocs）</label>
  <select id="f-category" name="category">
    <option value="">（省略）</option>
    <option value="project">project</option>
    <option value="decision">decision</option>
    <option value="howto">howto</option>
    <option value="person">person</option>
    <option value="log">log</option>
  </select>
  <label for="f-tags">タグ（saveDoc、カンマ区切り）</label>
  <input id="f-tags" name="tags" type="text" placeholder="例: wiki, design">
  <label for="f-doc-status">状態（saveDoc / listDocs / searchDocs）</label>
  <select id="f-doc-status" name="doc_status">
    <option value="">（省略）</option>
    <option value="active">active</option>
    <option value="draft">draft</option>
    <option value="archived">archived</option>
  </select>
  <label for="f-query">検索語（searchDocs で必須）</label>
  <input id="f-query" name="query" type="text">
  <br>
  <button type="submit">送信</button>
</form>`);
}

const ACTIONS = [
  "checkInbox", "startTask", "addStep", "finishTask", "listTasks",
  "postMessage", "postDirective", "getDirective", "ackDirective", "completeDirective",
  "saveDoc", "getDoc", "listDocs", "searchDocs", "appendLog",
];

export async function handleFormPost(request, env, deps) {
  if (request.method !== "POST") return page(`<p>このURLはフォーム送信専用です。</p>`, 405);
  let f;
  try {
    f = await request.formData();
  } catch {
    return page(`<p>フォームの読み取りに失敗しました。</p>`, 400);
  }
  const get = (k) => String(f.get(k) ?? "").trim();

  // MCP の identify と同じ規則で本人を決める
  const token = get("token");
  let caller = null;
  if (token) {
    for (const [id, tok] of deps.agentTokens(env)) {
      if (deps.safeEqual(token, tok)) { caller = { id, verified: true }; break; }
    }
    if (!caller && env.MCP_TOKEN && deps.safeEqual(token, env.MCP_TOKEN)) caller = { id: null, verified: false };
  }
  if (!caller) return page(`<p>トークンが一致しませんでした。金庫の値を確認してください。</p>`, 401);

  const action = get("action");
  if (!ACTIONS.includes(action)) return page(`<p>操作が不正です。</p>`, 400);

  const agent = {};
  if (get("agent_name")) agent.name = get("agent_name");
  if (get("agent_domain")) agent.domain = get("agent_domain");

  const args = {};
  if (Object.keys(agent).length) args.agent = agent;
  const ackRaw = get("ackMessageIds");
  if (ackRaw) {
    const ackIds = ackRaw.split(/[\s,、]+/).map((s) => parseInt(s, 10)).filter((n) => Number.isFinite(n));
    if (ackIds.length) args.ackMessageIds = ackIds;
  }
  const taskId = parseInt(get("taskId"), 10);
  if (Number.isFinite(taskId)) args.taskId = taskId;
  if (action === "startTask") {
    args.title = get("title");
    if (get("detail")) args.summary = get("detail");
    const plan = get("plan").split("\n").map((s) => s.trim()).filter(Boolean);
    if (plan.length) args.plan = plan;
    if (!args.title) return page(`<p>startTask にはタイトルが必要です。</p>`, 400);
  }
  if (action === "addStep") {
    if (!Number.isFinite(taskId)) return page(`<p>addStep には taskId が必要です。</p>`, 400);
    args.title = get("title");
    if (get("detail")) args.detail = get("detail");
    if (get("kind")) args.kind = get("kind");
    const pi = parseInt(get("planIndex"), 10);
    if (Number.isFinite(pi)) args.planIndex = pi;
    if (!args.title) return page(`<p>addStep にはタイトルが必要です。</p>`, 400);
  }
  if (action === "finishTask") {
    if (!Number.isFinite(taskId)) return page(`<p>finishTask には taskId が必要です。</p>`, 400);
    args.status = get("status") || "done";
    if (get("summary")) args.summary = get("summary");
  }
  if (action === "listTasks") {
    args.status = "all";
    args.limit = 20;
  }
  const directiveId = parseInt(get("directiveId"), 10);
  if (action === "startTask" && Number.isFinite(directiveId)) args.directiveId = directiveId;
  if (action === "postMessage") {
    if (get("to")) args.to = get("to");
    args.body = get("body");
    if (!args.body) return page(`<p>postMessage には本文が必要です。</p>`, 400);
  }
  if (action === "postDirective") {
    args.to = get("to");
    args.title = get("title");
    args.body = get("body");
    if (get("background")) args.background = get("background");
    const acc = get("acceptance").split("\n").map((s) => s.trim()).filter(Boolean);
    if (acc.length) args.acceptance = acc;
    if (!args.to || !args.title || !args.body) return page(`<p>postDirective には宛先・タイトル・本文が必要です。</p>`, 400);
  }
  if (action === "getDirective" || action === "ackDirective" || action === "completeDirective") {
    if (!Number.isFinite(directiveId)) return page(`<p>この操作には directiveId が必要です。</p>`, 400);
    args.directiveId = directiveId;
  }
  if (action === "completeDirective") {
    const st = get("status") || "done";
    args.status = st === "cancelled" ? "rejected" : st;
    if (get("summary")) args.summary = get("summary");
  }
  if (action === "saveDoc") {
    args.slug = get("slug");
    args.body = get("body");
    if (!args.slug || !args.body) return page(`<p>saveDoc には slug と本文が必要です。</p>`, 400);
    if (get("title")) args.title = get("title");
    if (get("category")) args.category = get("category");
    if (get("doc_status")) args.status = get("doc_status");
    const tagsRaw = get("tags");
    if (tagsRaw) {
      const tags = tagsRaw.split(/[,、]+/).map((s) => s.trim()).filter(Boolean);
      if (tags.length) args.tags = tags;
    }
  }
  if (action === "getDoc") {
    args.slug = get("slug");
    if (!args.slug) return page(`<p>getDoc には slug が必要です。</p>`, 400);
  }
  if (action === "listDocs") {
    if (get("category")) args.category = get("category");
    if (get("doc_status")) args.status = get("doc_status");
  }
  if (action === "searchDocs") {
    args.query = get("query");
    if (!args.query) return page(`<p>searchDocs には検索語が必要です。</p>`, 400);
    if (get("category")) args.category = get("category");
    if (get("doc_status")) args.status = get("doc_status");
  }
  if (action === "appendLog") {
    args.body = get("body");
    if (!args.body) return page(`<p>appendLog には本文が必要です。</p>`, 400);
  }

  try {
    const res = await deps.board(env).callTool(action, args, caller);
    const tid = res && (res.taskId ?? res.task?.taskId);
    return page(`
<p>送信できました（操作: ${esc(action)}${tid ? `、taskId: <strong>${esc(tid)}</strong>` : ""}）。</p>
<p>結果:</p>
<pre id="result">${esc(JSON.stringify(res))}</pre>
<p><a href="/form">フォームに戻る</a></p>`);
  } catch (e) {
    return page(`
<p>サーバーがエラーを返しました:</p>
<pre id="result">${esc(String(e?.message || e))}</pre>
<p><a href="/form">フォームに戻る</a></p>`, 502);
  }
}
