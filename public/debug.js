/* Workline デバッグ兼設定ウィンドウ(遅延ロード)。5回タップ / Ctrl+; 時のみ動的 import() される */

const DBG_CSS = `
.dbgwin { position: fixed; right: 1rem; top: 4rem; z-index: 600; width: 34rem; height: 30rem; min-width: min(27rem, calc(100vw - 1rem)); min-height: 12rem; max-width: calc(100vw - 1rem); max-height: calc(100vh - 1rem); display: flex; flex-direction: column; background: transparent; color: #1d1d1f; border: none; box-shadow: none; overflow: visible; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Hiragino Sans", "Helvetica Neue", Arial, sans-serif; font-size: 13px; transition: left .38s cubic-bezier(.3, .9, .3, 1), top .38s cubic-bezier(.3, .9, .3, 1), width .38s cubic-bezier(.25, 1.35, .35, 1), height .38s cubic-bezier(.25, 1.35, .35, 1); }
.dbgwin.zoom { max-width: none; max-height: none; }
.dbgwin.dragging { transition: none; }
.dbgwin.resizing { transition: width .13s ease-out, height .13s ease-out; }
@media (prefers-reduced-motion: reduce) { .dbgwin { transition: none; } }
.dbgwin-bg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; filter: drop-shadow(0 24px 44px rgb(0 0 0 / .30)); }
.dbgwin-bg path { fill: rgb(255 255 255 / var(--lg-alpha)); stroke: rgb(0 0 0 / .12); stroke-width: 1; }
.dbgwin-clip { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; -webkit-backdrop-filter: blur(6px) saturate(160%); backdrop-filter: blur(6px) saturate(160%); box-shadow: inset 0 1px 0 rgb(255 255 255 / .6), inset 0 -1px 0 rgb(255 255 255 / .15), inset 0 0 0 1px rgb(255 255 255 / .2); }
.dbgwin-clip::before { content: ""; position: absolute; inset: 0; z-index: 5; pointer-events: none; background: radial-gradient(120% 70% at 25% 0%, rgb(255 255 255 / .35), transparent 55%); }
.dbgwin[hidden] { display: none; }
.dbgwin.mini { min-height: 0; }
.dbgwin.mini .dbgwin-body, .dbgwin.mini .dbgwin-resize { display: none; }
.dbgwin-bar { position: relative; display: flex; align-items: center; justify-content: center; padding: 10px 12px; background: linear-gradient(180deg, rgb(255 255 255 / .50), rgb(255 255 255 / .22)); border-bottom: 1px solid rgb(0 0 0 / .06); cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.dbgwin-bar:active { cursor: grabbing; }
.dbgwin-btns { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); display: inline-flex; gap: 8px; }
.dbgwin-dot { width: 14px; height: 14px; border-radius: 50%; display: inline-grid; place-items: center; font-size: 10px; font-weight: 700; line-height: 1; padding: 0; cursor: pointer; color: rgb(0 0 0 / .55); font-family: inherit; }
.dbgwin-dot.close { background: linear-gradient(180deg, #ff6f68, #f85149); border: 1px solid #d63a31; box-shadow: inset 0 1px 1px rgb(255 255 255 / .5); }
.dbgwin-dot.mini { background: linear-gradient(180deg, #fecb3f, #f5a623); border: 1px solid #c78a12; box-shadow: inset 0 1px 1px rgb(255 255 255 / .5); }
.dbgwin-dot.zoom { background: linear-gradient(180deg, #35d24d, #1fb934); border: 1px solid #12992a; box-shadow: inset 0 1px 1px rgb(255 255 255 / .5); }
.dbgwin-dot span { opacity: 0; transition: opacity .12s; }
.dbgwin-bar:hover .dbgwin-dot span, .dbgwin-dot:focus-visible span { opacity: 1; }
.dbgwin-title { font-weight: 600; color: #26262b; font-size: 13px; }
.dbgwin-sidebtn { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); width: 24px; height: 24px; display: grid; place-items: center; border: none; background: none; color: #6e6e73; cursor: pointer; border-radius: 6px; padding: 0; }
.dbgwin-sidebtn:hover { background: rgb(0 0 0 / .06); }
.dbgwin-sidebtn .ic { width: 15px; height: 15px; }
.dbgwin.side-closed .dbg-side { width: 0; padding-left: 0; padding-right: 0; opacity: 0; border-right-color: transparent; pointer-events: none; }
.dbg-side > * { width: 9.75rem; flex: none; }
.dbgwin .dbg-side > #dbgSearch { width: 9.75rem; }
@media (prefers-reduced-motion: reduce) { .dbg-side { transition: none; } }
html.no-anim .dbg-side { transition: none; }
.dbgwin-body { flex: 1; display: flex; min-height: 0; background: rgb(238 238 242 / .45); }
.dbg-side { width: 10.75rem; flex: none; display: flex; flex-direction: column; gap: 8px; padding: 10px 8px; border-right: 1px solid rgb(0 0 0 / .06); background: rgb(255 255 255 / .25); overflow: hidden auto; transition: width .34s cubic-bezier(.32,.9,.28,1), padding .34s cubic-bezier(.32,.9,.28,1), opacity .26s ease, border-color .3s ease; }
.dbg-side-hero { display: flex; gap: 8px; align-items: center; padding: 4px 6px 6px; border-radius: 8px; cursor: pointer; }
.dbg-side-hero:hover { background: rgb(0 0 0 / .04); }
.dbg-side-tile { width: 30px; height: 30px; border-radius: 7px; flex: none; display: block; }
.dbg-side-meta { display: flex; flex-direction: column; min-width: 0; }
.dbg-side-name { font-weight: 600; font-size: 12.5px; color: #1d1d1f; }
.dbg-side-sub { font-size: 10.5px; color: #86868b; }
.dbg-search { display: flex; align-items: center; gap: 5px; background: rgb(0 0 0 / .06); border-radius: 7px; padding: 3px 7px; color: #86868b; }
.dbg-search .ic { width: 13px; height: 13px; flex: none; }
.dbg-search input { flex: 1; min-width: 0; border: none; background: none; font: inherit; font-size: 12px; color: #1d1d1f; outline: none; padding: 1px 0; }
.dbg-nav { display: flex; flex-direction: column; gap: 1px; }
.dbg-nav-it { display: flex; align-items: center; gap: 7px; width: 100%; padding: 4px 7px; border: none; background: none; border-radius: 6px; font: inherit; font-size: 12.5px; color: #1d1d1f; cursor: pointer; text-align: left; }
.dbg-nav-it:hover { background: rgb(0 0 0 / .04); }
.dbg-nav-it.on { background: rgb(0 0 0 / .09); font-weight: 600; }
.dbg-nav-ic { width: 20px; height: 20px; border-radius: 5px; display: grid; place-items: center; color: #fff; flex: none; }
.dbg-nav-ic .ic { width: 12px; height: 12px; }
.dbg-main { flex: 1; min-width: 0; overflow: auto; padding: 14px; }
.dbg-pane-t { font-size: 15px; font-weight: 700; color: #1d1d1f; margin-bottom: 8px; }
.dbg-card { background: rgb(255 255 255 / .85); border: 1px solid rgb(0 0 0 / .05); border-radius: 10px; overflow: hidden; box-shadow: 0 1px 3px rgb(0 0 0 / .05); }
.dbg-row { display: flex; align-items: center; gap: 10px; padding: 6px 12px; min-height: 31px; border-top: 1px solid rgb(0 0 0 / .05); box-sizing: border-box; }
.dbg-card > .dbg-row:first-child, .dbg-card > button.dbg-act:first-child { border-top: none; }
.dbg-k { color: #48484a; flex: none; min-width: 110px; }
.dbg-sec { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 700; color: #1d1d1f; margin: 14px 2px 6px; }
.dbg-sec .ic { color: #ff9500; }
.dbg-foot { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-top: 1px solid rgb(0 0 0 / .05); }
.dbg-foot .dbg-note { flex: 1; min-width: 0; }
.dbg-v { color: #1d1d1f; }
.dbg-num { font-family: var(--font-data); min-width: 2ch; text-align: right; }
.dbg-row input[type="range"] { flex: 1; min-width: 0; accent-color: #0071e3; }
.dbg-note { flex: 1; font-size: 11px; color: #86868b; line-height: 1.5; }
.dbg-kbd { font: 600 11px ui-monospace, SFMono-Regular, monospace; background: #e8e8ed; border: 1px solid #d2d2d7; border-bottom-width: 2px; border-radius: 5px; padding: 1px 6px; color: #1d1d1f; white-space: nowrap; }
.dbg-row.hit { background: rgba(0,113,227,.13); border-radius: 8px; }
.dbg-row.dim { opacity: .32; }
.dbg-linkbtn { flex: none; border: none; background: none; color: #0071e3; font: inherit; font-size: 12px; cursor: pointer; padding: 2px 0; }
.dbg-linkbtn.danger { color: #d70015; }
.dbg-card input[type="text"], .dbg-card textarea, .dbg-card select { font: inherit; font-size: 12px; color: #1d1d1f; background: rgb(255 255 255 / .9); border: 1px solid rgb(0 0 0 / .12); border-radius: 6px; padding: 4px 8px; box-sizing: border-box; }
.dbg-card input[type="text"] { flex: 1; min-width: 0; }
.dbg-card select { flex: none; }
.dbg-card textarea { width: 100%; resize: vertical; line-height: 1.6; }
.share-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.share-meta b { font-size: 12px; color: #1d1d1f; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.share-meta span { font-size: 11px; color: #86868b; }
.share-st { flex: none; font-size: 11px; font-weight: 700; color: #248a3d; }
.share-st.off { color: #86868b; }
.dbg-price { font-weight: 700; color: #1d1d1f; white-space: nowrap; }
.dbg-beta-badge { flex: none; font-size: 10px; font-weight: 700; color: #fff; background: #ff9500; border-radius: 4px; padding: 1px 5px; }
.dbg-plans { display: flex; gap: 10px; flex-wrap: wrap; align-items: stretch; }
.dbg-plan { flex: 1 1 148px; min-width: 0; background: rgb(255 255 255 / .85); border: 1px solid rgb(0 0 0 / .08); border-radius: 12px; padding: 12px; box-shadow: 0 1px 3px rgb(0 0 0 / .05); display: flex; flex-direction: column; gap: 6px; position: relative; box-sizing: border-box; }
.dbg-plan.hot { border: 2px solid #ff9500; }
.dbg-plan-badge { position: absolute; top: -9px; left: 50%; transform: translateX(-50%); background: #ff9500; color: #fff; font-size: 10px; font-weight: 700; border-radius: 999px; padding: 2px 10px; white-space: nowrap; }
.dbg-plan-badge.cur { background: #8e8e93; }
.dbg-plan-name { font-size: 14px; font-weight: 700; color: #1d1d1f; }
.dbg-plan-sub { font-size: 11px; color: #86868b; line-height: 1.45; }
.dbg-plan-price { font-size: 21px; font-weight: 800; color: #1d1d1f; white-space: nowrap; }
.dbg-plan-price small { font-size: 11px; font-weight: 600; color: #86868b; }
.dbg-plan-feats { display: flex; flex-direction: column; gap: 4px; margin: 4px 0 8px; }
.dbg-plan-feats span { font-size: 11.5px; color: #48484a; line-height: 1.45; padding-left: 16px; position: relative; }
.dbg-plan-feats span::before { content: "✓"; position: absolute; left: 0; color: #248a3d; font-weight: 700; }
.dbg-plan-feats span.off { color: #aeaeb2; }
.dbg-plan-feats span.off::before { content: "—"; color: #aeaeb2; }
.dbg-plan-btn { margin-top: auto; border: none; border-radius: 8px; padding: 8px 6px; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; background: #0071e3; color: #fff; width: 100%; }
.dbg-plan.hot .dbg-plan-btn { background: #ff9500; }
.dbg-plan-btn:disabled { background: rgb(0 0 0 / .08); color: #86868b; cursor: default; }
.dbg-cmp { display: grid; grid-template-columns: 1.25fr .8fr .8fr .8fr; }
.dbg-cmp > span { padding: 6px 10px; font-size: 11.5px; color: #48484a; border-top: 1px solid rgb(0 0 0 / .05); display: flex; align-items: center; }
.dbg-cmp > span:nth-child(-n+4) { border-top: none; font-weight: 700; color: #1d1d1f; background: rgb(0 0 0 / .03); }
.dbg-cmp > span:not(:nth-child(4n+1)) { justify-content: center; text-align: center; }
.dbg-cmp .yes { color: #248a3d; font-weight: 700; }
.dbg-cmp .no { color: #aeaeb2; }
#dbgWin select { -webkit-appearance: none; appearance: none; background-color: rgb(255 255 255 / .92); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%230071e3' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 9px center; border: 1px solid rgb(0 0 0 / .14); border-radius: 999px; padding: 4px 26px 4px 12px; font-weight: 600; color: #1d1d1f; cursor: pointer; transition: border-color .15s, box-shadow .15s; }
#dbgWin select:hover { border-color: #0071e3; }
#dbgWin select:focus-visible { outline: none; border-color: #0071e3; box-shadow: 0 0 0 3px rgb(0 113 227 / .25); }
#dbgWin button { transition: transform .08s, background-color .15s, filter .15s; }
#dbgWin button:active { transform: scale(.97); }
#dbgWin button:focus-visible { outline: 2px solid #0071e3; outline-offset: 1px; }
#dbgWin .dbg-linkbtn { background: rgb(0 113 227 / .1); border-radius: 999px; padding: 4px 12px; font-weight: 600; }
#dbgWin .dbg-linkbtn:hover { background: rgb(0 113 227 / .18); }
#dbgWin .dbg-linkbtn.danger { background: rgb(215 0 21 / .08); color: #d70015; }
#dbgWin .dbg-linkbtn.danger:hover { background: rgb(215 0 21 / .15); }
#dbgWin .dbg-linkbtn:disabled { opacity: .5; }
#dbgWin .dbg-plan-btn:hover { filter: brightness(1.07); }
#dbgWin .dbg-plan-btn:disabled:hover { filter: none; }
#dbgWin input[type="range"] { -webkit-appearance: none; appearance: none; height: 22px; background: transparent; cursor: pointer; }
#dbgWin input[type="range"]::-webkit-slider-runnable-track { height: 5px; border-radius: 999px; background: linear-gradient(90deg, #0071e3 0, #0071e3 var(--fill, 50%), rgb(0 0 0 / .1) var(--fill, 50%)); }
#dbgWin input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 24px; height: 24px; margin-top: -9.5px; border-radius: 50%; background: #fff; border: 1px solid rgb(0 0 0 / .08); box-shadow: 0 2px 7px rgb(0 0 0 / .28), 0 0 1px rgb(0 0 0 / .15); }
#dbgWin input[type="range"]::-moz-range-track { height: 5px; border-radius: 999px; background: rgb(0 0 0 / .1); }
#dbgWin input[type="range"]::-moz-range-progress { height: 5px; border-radius: 999px; background: #0071e3; }
#dbgWin input[type="range"]::-moz-range-thumb { width: 24px; height: 24px; border-radius: 50%; background: #fff; border: 1px solid rgb(0 0 0 / .08); box-shadow: 0 2px 7px rgb(0 0 0 / .28), 0 0 1px rgb(0 0 0 / .15); }
#dbgWin select.ios-hidden { position: absolute; opacity: 0; pointer-events: none; width: 1px; height: 1px; }
#dbgWin .ios-sel { display: inline-flex; align-items: center; gap: 7px; background: rgb(255 255 255 / .92); border: 1px solid rgb(0 0 0 / .14); border-radius: 999px; padding: 4px 11px 4px 12px; font: inherit; font-size: 12px; font-weight: 600; color: #1d1d1f; cursor: pointer; flex: none; }
#dbgWin .ios-sel:hover { border-color: #0071e3; }
#dbgWin .ios-sel:focus-visible { outline: none; border-color: #0071e3; box-shadow: 0 0 0 3px rgb(0 113 227 / .25); }
#dbgWin .ios-switch { width: 46px; height: 26px; border: none; border-radius: 999px; background: rgb(0 0 0 / .18); padding: 3px; cursor: pointer; flex: none; transition: background-color .25s; box-shadow: inset 0 1px 2px rgb(0 0 0 / .08); }
#dbgWin .ios-switch .ios-knob { display: block; width: 20px; height: 20px; border-radius: 999px; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / .3); transition: transform .28s cubic-bezier(.3, 1.4, .4, 1), width .18s; }
#dbgWin .ios-switch.on { background: #0071e3; }
#dbgWin .ios-switch.on .ios-knob { transform: translateX(20px); }
#dbgWin .ios-switch:active .ios-knob { width: 24px; }
#dbgWin .ios-switch.on:active .ios-knob { transform: translateX(16px); }
#dbgWin .ios-switch:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; }
.ios-menu { position: fixed; z-index: 700; background: rgb(255 255 255 / .78); -webkit-backdrop-filter: blur(22px) saturate(180%); backdrop-filter: blur(22px) saturate(180%); border: 1px solid rgb(0 0 0 / .08); border-radius: 14px; box-shadow: 0 12px 34px rgb(0 0 0 / .22), 0 2px 8px rgb(0 0 0 / .1); padding: 4px; opacity: 0; transform: scale(.92); transition: opacity .16s, transform .18s cubic-bezier(.3, 1.4, .4, 1); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Hiragino Sans", sans-serif; }
.ios-menu.show { opacity: 1; transform: scale(1); }
.ios-menu-it { display: flex; align-items: center; gap: 8px; width: 100%; border: none; background: none; font: inherit; font-size: 13.5px; color: #1d1d1f; text-align: left; padding: 7px 9px; border-radius: 9px; cursor: pointer; box-sizing: border-box; }
.ios-menu-it:hover, .ios-menu-it:focus-visible { background: rgb(0 0 0 / .055); outline: none; }
.ios-menu-it.on { font-weight: 700; }
.ios-menu-it .ios-check { width: 14px; flex: none; color: #0071e3; font-weight: 700; text-align: center; }
#dbgWin .dbg-card { border-radius: 14px; }
#dbgWin .dbg-row { min-height: 38px; }
#dbgWin .dbg-nav-it { border-radius: 9px; padding: 6px 8px; }
#dbgWin .dbg-plan { border-radius: 16px; }
#dbgWin input[type="range"]:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; border-radius: 999px; }
.dbg-about-hero { text-align: center; padding: 10px 0 14px; }
.dbg-about-icon { width: 76px; height: 76px; border-radius: 17px; box-shadow: 0 4px 14px rgb(0 0 0 / .18); }
.dbg-about-name { font-size: 23px; font-weight: 700; color: #1d1d1f; margin-top: 8px; }
.dbg-about-ver { font-size: 12px; color: #86868b; margin-top: 2px; }
button.dbg-act { width: 100%; background: none; border: none; border-top: 1px solid rgb(0 0 0 / .05); font: inherit; color: #1d1d1f; cursor: pointer; text-align: left; justify-content: space-between; }
button.dbg-act:hover { background: rgb(0 0 0 / .03); }
button.dbg-act:disabled { opacity: .55; cursor: default; }
button.dbg-act.danger { color: #d70015; }
.dbg-chev { color: #c7c7cc; font-size: 15px; line-height: 1; }
.dbgwin-resize { position: absolute; right: 10px; bottom: 10px; width: 18px; height: 18px; cursor: nwse-resize; touch-action: none; background: linear-gradient(135deg, transparent 52%, #aeaeb2 52%, #aeaeb2 60%, transparent 60%, transparent 72%, #aeaeb2 72%, #aeaeb2 80%, transparent 80%); opacity: .6; }
`;

const DBG_HTML = `<section class="dbgwin" id="dbgWin" hidden aria-label="デバッグ兼設定">
  <svg class="dbgwin-bg" aria-hidden="true"><path id="dbgBgPath" d=""/></svg>
  <div class="dbgwin-clip">
  <div class="dbgwin-bar" id="dbgBar">
    <span class="dbgwin-btns">
      <button class="dbgwin-dot close" id="dbgClose" type="button" aria-label="閉じる"><span>×</span></button>
      <button class="dbgwin-dot mini" id="dbgMini" type="button" aria-label="最小化"><span>−</span></button>
      <button class="dbgwin-dot zoom" id="dbgZoom" type="button" aria-label="拡大・縮小"><span>+</span></button>
    </span>
    <span class="dbgwin-title">デバッグ兼設定</span>
    <button class="dbgwin-sidebtn" id="dbgSideBtn" type="button" aria-label="サイドバーの表示切り替え"><svg class="ic" aria-hidden="true"><use href="#i-panel-left-open"/></svg></button>
  </div>
  <div class="dbgwin-body">
    <aside class="dbg-side">
      <div class="dbg-side-hero" id="dbgSideHero">
        <img class="dbg-side-tile" src="/favicon.svg" alt="">
        <span class="dbg-side-meta"><span class="dbg-side-name">Workline</span><span class="dbg-side-sub" id="dbgHeroVer">—</span></span>
      </div>
      <div class="dbg-search"><svg class="ic" aria-hidden="true"><use href="#i-search"/></svg><input type="search" id="dbgSearch" placeholder="検索" aria-label="設定項目を検索"></div>
      <nav class="dbg-nav" id="dbgNav" aria-label="デバッグのカテゴリ"></nav>
    </aside>
    <div class="dbg-main">
      <div class="dbg-pane" data-pane="about" hidden>
        <div class="dbg-about-hero">
          <img class="dbg-about-icon" src="/favicon.svg" alt="">
          <div class="dbg-about-name">Workline</div>
          <div class="dbg-about-ver" id="dbgAboutVer">—</div>
        </div>
        <div class="dbg-card" id="dbgAbout"></div>
        <div class="dbg-card" style="margin-top:10px">
          <div class="dbg-row"><span class="dbg-k">ストレージ</span></div>
          <div id="dbgAboutStorage"></div>
          <button class="dbg-row dbg-act" id="dbgAboutHealth" type="button"><span>サーバーの状態を「接続」で見る</span><span class="dbg-chev">›</span></button>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <div class="dbg-row"><span class="dbg-note">AIエージェントたちの作業を、人間が眺めるためのボードです。作業・司令・伝言・要求がすべて記録されます。</span></div>
          <div class="dbg-row"><span class="dbg-k">ソースコード</span><a class="dbg-v" href="https://github.com/zixiang0623/Workline" target="_blank" rel="noopener">github.com/zixiang0623/Workline</a></div>
          <button class="dbg-row dbg-act" id="dbgAboutNotes" type="button"><span>リリースノートを開く</span><span class="dbg-chev">›</span></button>
        </div>
      </div>
      <div class="dbg-pane" data-pane="info">
        <div class="dbg-pane-t">情報</div>
        <div class="dbg-card" id="dbgInfo"></div>
      </div>
      <div class="dbg-pane" data-pane="display" hidden>
        <div class="dbg-pane-t">表示</div>
        <div class="dbg-card">
          <div class="dbg-row"><span class="dbg-k">透明度</span><input type="range" id="dbgTint" min="0" max="100" step="1" value="60"><span class="dbg-v dbg-num" id="dbgTintVal">60</span></div>
          <div class="dbg-row"><span class="dbg-note">デフォルトは 60。0 にすると Liquid Glass が無効になります</span><button class="dbg-linkbtn" id="dbgTintReset" type="button">デフォルトに戻す</button></div>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <div class="dbg-row"><span class="dbg-k">効果音</span><select id="dbgSoundSel" aria-label="効果音"><option value="1">オン</option><option value="0">オフ</option></select></div>
          <div class="dbg-row"><span class="dbg-k">アニメーション</span><select id="dbgAnimSel" aria-label="アニメーション"><option value="0">標準</option><option value="1">減らす</option></select></div>
          <div class="dbg-row"><span class="dbg-k">文字サイズ</span><select id="dbgFontSel" aria-label="文字サイズ"><option value="16">標準</option><option value="18">大きめ</option><option value="20">特大</option></select></div>
          <div class="dbg-row"><span class="dbg-k">ステップの並び順</span><select id="dbgOrderSel" aria-label="ステップの並び順"><option value="new">新しい順</option><option value="old">古い順</option></select></div>
          <div class="dbg-row"><span class="dbg-note">アニメーションを「減らす」にすると、画面の動きがほぼ止まります。この端末にだけ保存されます</span></div>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <button class="dbg-row dbg-act" id="dbgOpenTheme" type="button"><span>テーマを変更</span><span class="dbg-chev">›</span></button>
        </div>
      </div>
      <div class="dbg-pane" data-pane="sound" hidden>
        <div class="dbg-pane-t">サウンド</div>
        <div class="dbg-card">
          <div class="dbg-row"><span class="dbg-k">効果音</span><select id="dbgSoundSel2" aria-label="効果音"><option value="on">オン</option><option value="off">オフ</option></select></div>
          <div class="dbg-row"><span class="dbg-k">基本の音</span><select id="dbgSfxSel" aria-label="基本の音"><option value="beep">電子音</option><option value="earshot">サンプル音</option></select></div>
          <div class="dbg-row"><span class="dbg-k">テーマの音</span><span class="dbg-v" id="dbgThemeSound">—</span></div>
          <div class="dbg-note" style="padding:2px 10px 8px">テーマに専用の音がある場合は、そちらが優先されます</div>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <button type="button" class="dbg-row dbg-act" id="dbgOpenSfx2"><span>効果音テストを開く</span><span class="dbg-chev">›</span></button>
        </div>
      </div>
      <div class="dbg-pane" data-pane="notify" hidden>
        <div class="dbg-pane-t">通知</div>
        <div class="dbg-card" id="dbgNotify"></div>
        <div class="dbg-card" style="margin-top:10px">
          <button type="button" class="dbg-row dbg-act" id="dbgOpenNotify"><span>通知の設定を開く</span><span class="dbg-chev">›</span></button>
          <div class="dbg-note" style="padding:2px 10px 8px">通知のオン・オフや種類ごとの設定は、ベルのダイアログで変更できます</div>
        </div>
      </div>
      <div class="dbg-pane" data-pane="actions" hidden>
        <div class="dbg-pane-t">操作</div>
        <div class="dbg-card">
          <button class="dbg-row dbg-act" id="dbgUnlock" type="button"><span>テーマ・バッジ全解放</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgReset" type="button"><span>解放をリセット</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgSound" type="button"><span>効果音テスト</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgThemeReset" type="button"><span>テーマを標準に戻す</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgCopy" type="button"><span>状態をコピー</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgRefetch" type="button"><span>最新の状態を取り直す</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgExport" type="button"><span>データを書き出す</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgGoShare" type="button"><span>閲覧リンクを作る</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgOpenBadges" type="button"><span>バッジ一覧を開く</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgOpenSfx" type="button"><span>効果音テストを開く</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgWall" type="button"><span>壁掛けモードを開く</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgReload" type="button"><span>画面を再読み込み</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act danger" id="dbgClear" type="button"><span>ローカル設定クリア</span><span class="dbg-chev">›</span></button>
        </div>
      </div>
      <div class="dbg-pane" data-pane="share" hidden>
        <div class="dbg-pane-t">共有</div>
        <div class="dbg-card">
          <div class="dbg-row"><span class="dbg-k">閲覧リンク</span><span class="dbg-note">リンクを知っている人は、書き込みなしで作業を見られます</span></div>
          <div class="dbg-row"><input type="text" id="shareLabel" placeholder="ラベル（例：壁掛け用）" maxlength="40"><select id="shareTtl" aria-label="有効期限"><option value="1">1時間</option><option value="24">24時間</option><option value="168" selected>7日間</option><option value="720">30日間</option><option value="0">無期限</option></select><button class="dbg-linkbtn" id="shareCreate" type="button">作成</button></div>
          <div class="dbg-row"><span class="dbg-note" id="shareMsg">作成するとリンクがコピーされます。期限を過ぎたリンクは自動で無効になります</span></div>
          <div id="shareList"></div>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <div class="dbg-row"><span class="dbg-k">禁止ワード</span><span class="dbg-note">閲覧リンクで開いたときだけ、本文中の語が * に置き換わります（通常の表示には影響しません）。画像は丸ごと非表示になります</span></div>
          <div class="dbg-row"><textarea id="bannedWords" rows="4" placeholder="1行に1ワード"></textarea></div>
          <div class="dbg-row"><span class="dbg-note">最大100件・1件50文字まで</span><button class="dbg-linkbtn" id="bannedSave" type="button">保存</button></div>
        </div>
      </div>
      <div class="dbg-pane" data-pane="conn" hidden>
        <div class="dbg-pane-t">接続</div>
        <div class="dbg-card" id="dbgConn"></div>
        <div class="dbg-card" style="margin-top:10px">
          <button class="dbg-row dbg-act" id="dbgPing" type="button"><span>応答時間を測る</span><span class="dbg-chev">›</span></button>
          <button class="dbg-row dbg-act" id="dbgReconnect" type="button"><span>再接続する</span><span class="dbg-chev">›</span></button>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <button class="dbg-row dbg-act" id="dbgDoHealth" type="button"><span>DOの健康診断をする</span><span class="dbg-chev">›</span></button>
          <div id="dbgDoOut"></div>
          <div class="dbg-note" style="padding:2px 10px 8px">サーバー側の保存物（Durable Object）の件数と容量を数えます。読み取りだけです</div>
        </div>
      </div>
      <div class="dbg-pane" data-pane="beta" hidden>
        <div class="dbg-pane-t">ベータ</div>
        <div class="dbg-card">
          <div class="dbg-row"><span class="dbg-k">ベータモード</span><select id="dbgBetaSel" aria-label="ベータモード"><option value="0">オフ</option><option value="1">オン</option></select><span class="dbg-beta-badge" id="dbgBetaBadge" hidden>BETA</span></div>
          <div class="dbg-row"><span class="dbg-note">オンにすると、試験中の項目がサイドバーに現れます。いまは「アップグレード」カテゴリが追加されます。この端末にだけ保存されます</span></div>
          <div class="dbg-row"><span class="dbg-note">ベータの項目は見た目や動作が変わることがあります。データが壊れるような変更は入れません</span></div>
          <div class="dbg-row"><span class="dbg-k">リキッドガラス</span><select id="dbgGlassSel" aria-label="リキッドガラス"><option value="0">オフ</option><option value="1">オン</option></select><span class="dbg-beta-badge" id="dbgGlassBadge" hidden>BETA</span></div>
          <div class="dbg-row"><span class="dbg-note">ベータモードと両方オンのとき、上部バーと承認カードが液体ガラス（Vaso）の質感になります。見た目だけの変更で、データには触りません。この端末にだけ保存されます</span></div>
        </div>
      </div>
      <div class="dbg-pane" data-pane="upgrade" hidden>
        <div class="dbg-pane-t">アップグレード</div>
        <p class="dbg-note" style="margin:0 0 12px">ニーズに合わせて広がるプラン（ベータモード用のダミーです。実際の課金はなく、ボタンを押しても何も購入されません）</p>
        <div class="dbg-plans">
          <div class="dbg-plan">
            <span class="dbg-plan-badge cur">現在のプラン</span>
            <div class="dbg-plan-name">無料版</div>
            <div class="dbg-plan-sub">Worklineを始めてみる</div>
            <div class="dbg-plan-price">¥0</div>
            <div class="dbg-plan-feats">
              <span>作業・司令・伝言・要求の記録</span>
              <span>閲覧リンク（期限つき）</span>
              <span>テーマ・バッジ（コードで解放）</span>
              <span>保持は最新100件・30日まで</span>
              <span class="off">全文検索・統計</span>
              <span class="off">プッシュ通知・AI要約</span>
            </div>
            <button class="dbg-plan-btn" type="button" disabled>使用中</button>
          </div>
          <div class="dbg-plan hot">
            <span class="dbg-plan-badge">オススメ！</span>
            <div class="dbg-plan-name">Workline Pro</div>
            <div class="dbg-plan-sub">買い切り。道具として使い倒す</div>
            <div class="dbg-plan-price">¥9,800 <small>買い切り</small></div>
            <div class="dbg-plan-feats">
              <span>無料版の全機能に加えて：</span>
              <span>タスクの保持が無制限</span>
              <span>全文検索と統計ダッシュボード</span>
              <span>停滞警告のルールを自分で決められる</span>
              <span>レポートのPDF・Markdown書き出し</span>
              <span>テーマ全部入りと自作テーマ</span>
              <span class="off">プッシュ通知・AI要約</span>
            </div>
            <button class="dbg-plan-btn" id="dbgUpgradePro" type="button"><span>Proにアップグレード</span></button>
          </div>
          <div class="dbg-plan">
            <div class="dbg-plan-name">Workline Cloud</div>
            <div class="dbg-plan-sub">サブスク。運用をおまかせ</div>
            <div class="dbg-plan-price">¥680 <small>/ 月</small></div>
            <div class="dbg-plan-feats">
              <span>Proの全機能に加えて：</span>
              <span>公式ホスティングと自動バックアップ</span>
              <span>スマホへのプッシュ通知とその場で承認</span>
              <span>1日の作業をAIが要約</span>
              <span>チームの権限分けと監査ログ</span>
              <span>GitHub連携</span>
            </div>
            <button class="dbg-plan-btn" id="dbgUpgradeCloud" type="button"><span>Cloudを始める</span></button>
          </div>
        </div>
        <div class="dbg-card" style="margin-top:14px">
          <div class="dbg-cmp">
            <span>プラン比較</span><span>無料版</span><span>Pro</span><span>Cloud</span>
            <span>価格</span><span>¥0</span><span>¥9,800 買い切り</span><span>¥680 / 月</span>
            <span>タスクの保持</span><span>100件・30日</span><span>無制限</span><span>無制限</span>
            <span>全文検索・統計</span><span class="no">—</span><span class="yes">◎</span><span class="yes">◎</span>
            <span>停滞警告カスタム</span><span class="no">—</span><span class="yes">○</span><span class="yes">◎</span>
            <span>レポート書き出し</span><span class="no">—</span><span class="yes">○</span><span class="yes">○</span>
            <span>プッシュ通知</span><span class="no">—</span><span class="no">—</span><span class="yes">◎</span>
            <span>AI要約</span><span class="no">—</span><span class="no">—</span><span class="yes">○</span>
            <span>ホスティング</span><span>自分で運用</span><span>自分で運用</span><span>公式におまかせ</span>
            <span>サポート</span><span class="no">—</span><span>メール</span><span>優先</span>
          </div>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <div class="dbg-row"><span class="dbg-note" id="dbgUpgradeMsg">記録・司令・伝言・通知などの基本機能は、これからも無料のままです。課金は「もっと快適にしたい人」向けの想定です</span></div>
          <div class="dbg-row" id="dbgPaidStateRow" hidden><span class="dbg-k">このボード</span><span class="dbg-note" id="dbgPaidState"></span></div>
        </div>
        <div class="dbg-sec"><svg class="ic" aria-hidden="true"><use href="#i-gift"/></svg> プレゼントする</div>
        <div class="dbg-card">
          <div class="dbg-row"><span class="dbg-k">あなたの受け取りコード</span><span class="dbg-note" id="dbgGiftMyCode">発行中…</span></div>
          <div class="dbg-row"><span class="dbg-k">相手のボード</span><input type="text" id="dbgGiftTo" placeholder="workline.xxx.workers.dev" maxlength="200"></div>
          <div class="dbg-row"><span class="dbg-k">相手の受け取りコード</span><input type="text" id="dbgGiftCode" placeholder="XXXX-XXXX（大小・ハイフン不問）" maxlength="120"></div>
          <div class="dbg-row"><span class="dbg-k">プラン</span><select id="dbgGiftPlan" aria-label="贈るプラン"><option value="pro">Workline Pro（買い切り）</option><option value="cloud">Workline Cloud（月額）</option></select></div>
          <div class="dbg-row"><span class="dbg-k">あなたの名前</span><input type="text" id="dbgGiftFrom" placeholder="zhou" maxlength="40"></div>
          <div class="dbg-row"><span class="dbg-k">ひとこと</span><input type="text" id="dbgGiftText" placeholder="いつもありがとう" maxlength="200"></div>
          <div class="dbg-foot"><span class="dbg-note" id="dbgGiftMsg"></span><button type="button" class="dbg-linkbtn" id="dbgGiftSend">プレゼントを贈る</button></div>
        </div>
      </div>
      <div class="dbg-pane" data-pane="help" hidden>
        <div class="dbg-pane-t">ヘルプ</div>
        <div class="dbg-card">
          <div class="dbg-row"><span class="dbg-k">デバッグを開く</span><span class="dbg-kbd">Ctrl + ;</span></div>
          <div class="dbg-row"><span class="dbg-k">デバッグを開く（別法）</span><span class="dbg-v">左下のバージョンを5回タップ</span></div>
          <div class="dbg-row"><span class="dbg-k">ダイアログを閉じる</span><span class="dbg-kbd">Esc</span></div>
          <div class="dbg-row"><span class="dbg-k">画像をめくる</span><span><span class="dbg-kbd">←</span> <span class="dbg-kbd">→</span></span></div>
        </div>
        <div class="dbg-card" style="margin-top:10px">
          <div class="dbg-row"><span class="dbg-k">Workline について</span></div>
          <div class="dbg-row"><span class="dbg-note">AIエージェントたちの作業を、人間が眺めるためのボードです。作業・司令・伝言・要求がすべて記録されます。</span></div>
          <div class="dbg-row"><span class="dbg-k">ソースコード</span><a class="dbg-v" href="https://github.com/zixiang0623/Workline" target="_blank" rel="noopener">github.com/zixiang0623/Workline</a></div>
          <button class="dbg-row dbg-act" id="dbgGoNotes" type="button"><span>リリースノートを開く</span><span class="dbg-chev">›</span></button>
        </div>
      </div>
      <div class="dbg-pane" data-pane="notes" hidden>
        <div class="dbg-pane-t">リリースノート</div>
        <div id="dbgNotes"></div>
        <p class="dbg-note" style="margin-top:10px">出典: GitHub の「リリースノート.md」（取得できないときは内蔵の予備を表示します）</p>
      </div>
    </div>
  </div>
  <div class="dbgwin-resize" id="dbgResize"></div>
  </div>
</section>`;

function attachIosControls(win) {
  const CHEV = '<svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="#0071e3" stroke-width="1.8" stroke-linecap="round"/></svg>';
  let menu = null, menuFor = null;
  const closeMenu = () => { if (menu) { menu.remove(); menu = null; menuFor = null; } };
  const setSel = (sel, v) => { if (sel.value !== v) { sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); } if (sel._iosSync) sel._iosSync(); };
  function openMenu(sel, anchor) {
    if (menuFor === sel) { closeMenu(); return; }
    closeMenu();
    menuFor = sel;
    menu = document.createElement('div');
    menu.className = 'ios-menu'; menu.setAttribute('role', 'menu');
    [...sel.options].forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ios-menu-it' + (o.value === sel.value ? ' on' : ''); b.dataset.v = o.value;
      const ck = document.createElement('span'); ck.className = 'ios-check'; ck.textContent = o.value === sel.value ? '✓' : '';
      const tx = document.createElement('span'); tx.textContent = o.textContent;
      b.append(ck, tx);
      b.addEventListener('click', () => { setSel(sel, b.dataset.v); closeMenu(); anchor.focus(); });
      menu.appendChild(b);
    });
    document.body.appendChild(menu);
    const r = anchor.getBoundingClientRect();
    menu.style.minWidth = Math.max(r.width, 170) + 'px';
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    let y = r.bottom + 6, up = false;
    if (y + mh > innerHeight - 8) { y = r.top - mh - 6; up = true; }
    menu.style.left = Math.min(Math.max(8, r.left), Math.max(8, innerWidth - mw - 8)) + 'px';
    menu.style.top = Math.max(8, y) + 'px';
    menu.style.transformOrigin = up ? 'bottom center' : 'top center';
    requestAnimationFrame(() => menu.classList.add('show'));
    const cur = menu.querySelector('.ios-menu-it.on'); if (cur) cur.focus();
  }
  document.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target) && !(menuFor && menuFor._iosBtn && menuFor._iosBtn.contains(e.target))) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  win.addEventListener('scroll', closeMenu, true);
  const syncs = [];
  win.querySelectorAll('select').forEach((sel) => {
    const opts = [...sel.options];
    const onOpt = opts.find((o) => o.textContent.trim() === 'オン' || o.value === 'on');
    const offOpt = opts.find((o) => o.textContent.trim() === 'オフ' || o.value === 'off');
    sel.classList.add('ios-hidden');
    if (opts.length === 2 && onOpt && offOpt && onOpt !== offOpt) {
      const sw = document.createElement('button');
      sw.type = 'button'; sw.className = 'ios-switch'; sw.setAttribute('role', 'switch');
      if (sel.getAttribute('aria-label')) sw.setAttribute('aria-label', sel.getAttribute('aria-label'));
      const knob = document.createElement('span'); knob.className = 'ios-knob'; sw.appendChild(knob);
      sel.after(sw); sel._iosBtn = sw;
      const sync = () => { const on = sel.value === onOpt.value; sw.classList.toggle('on', on); sw.setAttribute('aria-checked', String(on)); };
      sel._iosSync = sync;
      sw.addEventListener('click', () => setSel(sel, sel.value === onOpt.value ? offOpt.value : onOpt.value));
      syncs.push(sync); sync();
    } else {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'ios-sel'; btn.setAttribute('aria-haspopup', 'menu');
      if (sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
      const t = document.createElement('span'); t.className = 'ios-sel-t';
      btn.appendChild(t); btn.insertAdjacentHTML('beforeend', CHEV);
      sel.after(btn); sel._iosBtn = btn;
      const sync = () => { const o = sel.options[sel.selectedIndex]; t.textContent = o ? o.textContent : ''; };
      sel._iosSync = sync;
      btn.addEventListener('click', () => openMenu(sel, btn));
      syncs.push(sync); sync();
    }
  });
  const ranges = [...win.querySelectorAll('input[type="range"]')];
  const syncRanges = () => ranges.forEach((r) => { const min = Number(r.min || 0), max = Number(r.max || 100), v = Number(r.value || 0); r.style.setProperty('--fill', (max > min ? ((v - min) / (max - min)) * 100 : 0) + '%'); });
  ranges.forEach((r) => r.addEventListener('input', syncRanges));
  syncRanges();
  win._iosSyncAll = () => { syncs.forEach((f) => f()); syncRanges(); };
}

export function initDebug(ctx) {
  const {
    S, store, esc, THEMES, LG_SCALE, getLgTransVal, lgSetTrans, lgApply, lgSchedule,
    applyAnimPref, applyFontPref, applySound, applySfxMode, applyOrder,
    setTheme, setThemes, setBadges, sfx, authHeaders, fetchSnapshot, handle,
    connect, connectView, getWs, getViewWs, getReconnects, resetBackoff,
    isRoot, stepCountOf, reduced, t0,
  } = ctx;

  if (!document.getElementById('dbgStyle')) {
    const st = document.createElement('style');
    st.id = 'dbgStyle';
    st.textContent = DBG_CSS;
    document.head.appendChild(st);
  }
  if (!document.getElementById('dbgWin')) {
    document.body.insertAdjacentHTML('beforeend', DBG_HTML);
  }

  const win = document.getElementById('dbgWin'), bodyEl = document.getElementById('dbgInfo'), heroVer = document.getElementById('dbgHeroVer');
  const bgPath = document.getElementById('dbgBgPath'), clip = win.querySelector('.dbgwin-clip');
  const shape = () => {
    const w = win.clientWidth, h = win.clientHeight; if (!w || !h) return;
    const a = Math.min(20 * 1.6, w / 2, h / 2), k = a * 0.7;
    const d = `M ${a} 0 H ${w - a} C ${w - a + k} 0 ${w} ${a - k} ${w} ${a} V ${h - a} C ${w} ${h - a + k} ${w - a + k} ${h} ${w - a} ${h} H ${a} C ${a - k} ${h} 0 ${h - a + k} 0 ${h - a} V ${a} C 0 ${a - k} ${a - k} 0 ${a} 0 Z`;
    bgPath.setAttribute('d', d);
    clip.style.clipPath = `path("${d}")`;
  };
  new ResizeObserver(() => { shape(); lgSchedule(clip, win); }).observe(win);

  let refresh = null;
  const row = (k, v) => `<div class="dbg-row"><span class="dbg-k">${k}</span><span class="dbg-v">${v}</span></div>`;
  let dbgBattery = '—', dbgHealth = '—';
  const betaOn = () => { try { return store.get('beta', '0') === '1'; } catch { return false; } };

  const DBG_ROWS = [
    ['バージョン', () => esc(document.getElementById('railVer').textContent || '—')],
    ['接続', () => { const w = getWs(); return w && w.readyState === 1 ? '接続中' : '切断'; }],
    ['タスク', () => { const t = [...S.tasks.values()]; return `${t.length}件（ルート${t.filter(isRoot).length}・実行中${t.filter((x) => x.status === 'running').length}）`; }],
    ['ステップ', () => `${[...S.tasks.values()].reduce((n, t) => n + stepCountOf(t), 0)}件`],
    ['司令・要求', () => { const d = [...S.dirs.values()]; return `${d.length}件（未処理${d.filter((x) => x.status === 'posted' || x.status === 'accepted').length}）`; }],
    ['伝言', () => `${S.notes.size}件`],
    ['確認待ち', () => `${S.approvals.size}件`],
    ['テーマ', () => `${(THEMES[S.theme] || { name: '標準' }).name}（解放済み${S.themes.length}）`],
    ['ベータモード', () => betaOn() ? 'オン' : 'オフ'],
    ['バッジ', () => `解放済み${S.badges.length}`],
    ['屈折の強さ', () => `${LG_SCALE}（固定）`],
    ['透明度', () => `${getLgTransVal()}（デフォルト 60）`],
    ['エージェント', () => [...S.agents.values()].sort((a, b) => b.lastSeen - a.lastSeen).slice(0, 6).map((a) => `${esc(a.name)}（${a.lastSeen ? new Date(a.lastSeen).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) : '—'}）`).join('、') || '—'],
    ['画面', () => `${innerWidth}×${innerHeight}（DPR ${devicePixelRatio}）`],
    ['CPUコア数', () => `${navigator.hardwareConcurrency || '—'}コア`],
    ['端末のメモリ', () => navigator.deviceMemory ? `約${navigator.deviceMemory} GB` : '不明'],
    ['ブラウザ', () => { const ua = navigator.userAgent; return /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '不明'; }],
    ['開いてから', () => { const el = Math.floor((Date.now() - t0) / 1000); return el >= 3600 ? `${Math.floor(el / 3600)}時間${Math.floor(el % 3600 / 60)}分` : el >= 60 ? `${Math.floor(el / 60)}分${el % 60}秒` : `${el}秒`; }],
    ['回線', () => navigator.onLine ? 'オンライン' : 'オフライン'],
    ['完了タスク', () => `${[...S.tasks.values()].filter((x) => x.status === 'done').length}件`],
    ['画像', () => `${S.shots.size}件`],
    ['最終受信', () => S.lastAt ? `${new Date(S.lastAt).toLocaleTimeString('ja-JP')}（${Math.max(0, Math.round((Date.now() - S.lastAt) / 1000))}秒前）` : '—'],
    ['ホスト', () => location.host],
    ['言語', () => navigator.language || '—'],
    ['タイムゾーン', () => Intl.DateTimeFormat().resolvedOptions().timeZone || '—'],
    ['タッチ操作', () => navigator.maxTouchPoints > 0 ? `対応（${navigator.maxTouchPoints}点）` : 'なし'],
    ['端末の配色', () => matchMedia('(prefers-color-scheme: dark)').matches ? 'ダーク' : 'ライト'],
    ['画面の向き', () => innerWidth >= innerHeight ? '横向き' : '縦向き'],
    ['動きを減らす（端末）', () => reduced ? 'オン' : 'オフ'],
    ['保存量', () => { let n = 0; try { for (const k of Object.keys(localStorage)) n += (localStorage.getItem(k) || '').length + k.length; } catch {} return `約${(n / 1024).toFixed(1)} KB`; }],
    ['バッテリー', () => dbgBattery],
  ];
  const DBG_CONN = [
    ['状態', () => ({ live: '接続中（ライブ）', retry: '再接続中', denied: '拒否されました', error: 'エラー', boot: '接続中' }[S.conn] || S.conn || '—')],
    ['接続先', () => location.host],
    ['プロトコル', () => location.protocol === 'https:' ? 'wss（暗号化）' : 'ws'],
    ['回線の種類', () => (navigator.connection && navigator.connection.effectiveType) || '不明'],
    ['最終受信', () => S.lastAt ? `${new Date(S.lastAt).toLocaleTimeString('ja-JP')}（${Math.max(0, Math.round((Date.now() - S.lastAt) / 1000))}秒前）` : '—'],
    ['応答時間', () => S.pingMs ? `${S.pingMs} ミリ秒` : '未測定'],
    ['モード', () => S.view ? '閲覧専用リンク' : '通常'],
    ['再接続', () => `${getReconnects()}回`],
    ['サーバー', () => dbgHealth],
  ];
  const connEl = document.getElementById('dbgConn');
  const notifyEl = document.getElementById('dbgNotify');
  const nPref = (k) => { const n = window.WLNotify && WLNotify.state; return n && n.srv && n.srv.prefs ? (n.srv.prefs[k] ? 'オン' : 'オフ') : '—'; };
  const DBG_NOTIFY = [
    ['通知の許可', () => !('Notification' in window) ? '未対応' : ({ granted: '許可済み', denied: '拒否', default: '未設定' }[Notification.permission] || Notification.permission)],
    ['プッシュ購読', () => { const n = window.WLNotify && WLNotify.state; return n && n.srv ? (n.srv.subscribed ? '登録済み' : '未登録') : '—'; }],
    ['登録デバイス', () => { const n = window.WLNotify && WLNotify.state; return n && n.srv ? `${n.srv.devices || 0}台` : '—'; }],
    ['この端末', () => { const n = window.WLNotify && WLNotify.state; return n ? (n.local ? 'ローカル通知あり' : 'プッシュのみ') : '—'; }],
    ['確認待ちの通知', () => nPref('approval')],
    ['伝言の通知', () => nPref('note')],
    ['完了の通知', () => nPref('done')],
    ['失敗の通知', () => nPref('failed')],
  ];
  const aboutEl = document.getElementById('dbgAbout'), aboutStorageEl = document.getElementById('dbgAboutStorage'), aboutVerEl = document.getElementById('dbgAboutVer');
  const DBG_ABOUT = [
    ['ボード名', () => esc(location.host)],
    ['バージョン', () => esc(document.getElementById('railVer').textContent || '—')],
    ['モード', () => `${S.view ? '閲覧専用リンク' : '通常'}${betaOn() ? '（ベータモード）' : ''}`],
    ['サーバー', () => dbgHealth],
    ['エージェント', () => { const a = [...S.agents.values()].sort((x, y) => y.lastSeen - x.lastSeen); return a.length ? `${a.length}件（${a.slice(0, 4).map((x) => esc(x.name)).join('、')}${a.length > 4 ? ' ほか' : ''}）` : '—'; }],
    ['タスク', () => { const t = [...S.tasks.values()]; return `${t.length}件（実行中${t.filter((x) => x.status === 'running').length}・完了${t.filter((x) => x.status === 'done').length}）`; }],
    ['司令・要求', () => `${S.dirs.size}件`],
    ['伝言', () => `${S.notes.size}件`],
    ['テーマ', () => `${(THEMES[S.theme] || { name: '標準' }).name}（解放済み${S.themes.length}）`],
    ['バッジ', () => `解放済み${S.badges.length}`],
  ];
  const DBG_ABOUT_STORAGE = [
    ['ローカル保存量', () => { let n = 0; try { for (const k of Object.keys(localStorage)) n += (localStorage.getItem(k) || '').length + k.length; } catch {} return `約${(n / 1024).toFixed(1)} KB（この端末）`; }],
    ['画像', () => `${S.shots.size}件`],
    ['サーバー側の容量', () => '「接続」のDO健康診断で確認できます'],
  ];
  function renderDbg() {
    if (aboutEl) aboutEl.innerHTML = DBG_ABOUT.map(([k, f]) => row(k, f())).join('');
    if (aboutStorageEl) aboutStorageEl.innerHTML = DBG_ABOUT_STORAGE.map(([k, f]) => row(k, f())).join('');
    if (aboutVerEl) aboutVerEl.textContent = `バージョン ${document.getElementById('railVer').textContent || '—'}`;
    bodyEl.innerHTML = DBG_ROWS.map(([k, f]) => row(k, f())).join('');
    if (connEl) connEl.innerHTML = DBG_CONN.map(([k, f]) => row(k, f())).join('');
    if (notifyEl) notifyEl.innerHTML = DBG_NOTIFY.map(([k, f]) => row(k, f())).join('');
    heroVer.textContent = document.getElementById('railVer').textContent || '—';
    if (dbgQuery) applyDbgSearch();
  }
  function clampDbg() {
    if (win.classList.contains('mini') || win.classList.contains('zoom')) return;
    const r = win.getBoundingClientRect();
    const w = Math.min(r.width, innerWidth - 16), h = Math.min(r.height, innerHeight - 16);
    const x = Math.min(Math.max(8, r.left), Math.max(8, innerWidth - w - 8));
    const y = Math.min(Math.max(8, r.top), Math.max(8, innerHeight - h - 8));
    win.style.left = x + 'px'; win.style.top = y + 'px'; win.style.right = 'auto'; win.style.bottom = 'auto';
    win.style.width = w + 'px'; win.style.height = h + 'px';
  }
  function closeDbg() { win.hidden = true; if (refresh) { clearInterval(refresh); refresh = null; } }
  function openDbg() {
    if (S.view) return;
    if (!win.hidden) { closeDbg(); return; }
    win.hidden = false;
    let sidePref = ''; try { sidePref = store.get('dbgside', ''); } catch {}
    win.classList.toggle('side-closed', sidePref ? sidePref === 'closed' : innerWidth < 640);
    try { const p = JSON.parse(store.get('dbgwin', '')); if (p && p.w >= 260) { win.style.left = p.x + 'px'; win.style.top = p.y + 'px'; win.style.right = 'auto'; win.style.width = p.w + 'px'; win.style.height = p.h + 'px'; } } catch {}
    renderDbg(); requestAnimationFrame(() => { clampDbg(); shape(); lgApply(clip, win); }); refresh = setInterval(renderDbg, 1000); refreshPaidState();
    try { document.getElementById('dbgSoundSel').value = S.sound ? '1' : '0'; document.getElementById('dbgAnimSel').value = store.get('noanim', '0'); document.getElementById('dbgFontSel').value = store.get('fsize', '16'); } catch {}
    try { document.getElementById('dbgBetaSel').value = betaOn() ? '1' : '0'; document.getElementById('dbgBetaBadge').hidden = !betaOn(); } catch {}
    try { document.getElementById('dbgGlassSel').value = store.get('glass', '0') === '1' ? '1' : '0'; document.getElementById('dbgGlassBadge').hidden = store.get('glass', '0') !== '1'; } catch {}
    try {
      document.getElementById('dbgSoundSel2').value = S.sound ? 'on' : 'off';
      document.getElementById('dbgSfxSel').value = S.sfxBase;
      document.getElementById('dbgOrderSel').value = S.newestFirst ? 'new' : 'old';
      const t = THEMES[S.theme];
      document.getElementById('dbgThemeSound').textContent = t ? `${t.name}（${t.sound ? '専用の音' : '基本の音'}）` : '標準（基本の音）';
    } catch {}
    if (win._iosSyncAll) win._iosSyncAll();
    if (navigator.getBattery) navigator.getBattery().then((b) => { dbgBattery = `${Math.round(b.level * 100)}%${b.charging ? '（充電中）' : ''}`; }).catch(() => {});
    fetch('/api/health').then((r) => r.json()).then((j) => { dbgHealth = `正常（v${j.version}）`; }).catch(() => { dbgHealth = '応答なし'; });
    if (window.WLNotify && WLNotify.refresh) WLNotify.refresh();
    try { if (store.get('dbgcat', 'info') === 'share') loadShare(); } catch {}
    setTimeout(() => { try { loadRemoteNotes(); } catch {} }, 0);
  }
  document.getElementById('dbgClose').addEventListener('click', closeDbg);
  document.getElementById('dbgMini').addEventListener('click', () => {
    if (win.classList.contains('mini')) {
      win.classList.remove('mini');
      if (win.dataset.h) {
        win.style.height = win.dataset.h + 'px';
        const r = win.getBoundingClientRect();
        try { store.set('dbgwin', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Number(win.dataset.h) })); } catch {}
      }
    } else {
      let fullH = 0, fromZoom = false;
      if (win.classList.contains('zoom')) {
        win.classList.remove('zoom'); fromZoom = true;
        try { const g = JSON.parse(win.dataset.geo); win.style.left = g.x + 'px'; win.style.top = g.y + 'px'; win.style.right = 'auto'; win.style.width = g.w + 'px'; win.style.height = g.h + 'px'; store.set('dbgwin', win.dataset.geo); fullH = g.h; } catch {}
      }
      win.dataset.h = fullH || Math.round(win.getBoundingClientRect().height);
      win.classList.add('mini');
      win.style.height = document.getElementById('dbgBar').offsetHeight + 'px';
      if (!fromZoom) savePos();
    }
  });
  document.getElementById('dbgZoom').addEventListener('click', () => {
    if (win.classList.contains('zoom')) {
      win.classList.remove('zoom');
      try { const g = JSON.parse(win.dataset.geo); win.style.left = g.x + 'px'; win.style.top = g.y + 'px'; win.style.right = 'auto'; win.style.width = g.w + 'px'; win.style.height = g.h + 'px'; store.set('dbgwin', win.dataset.geo); } catch {}
    } else {
      const r = win.getBoundingClientRect();
      const wasMini = win.classList.contains('mini');
      if (wasMini) win.classList.remove('mini');
      win.dataset.geo = JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: wasMini && win.dataset.h ? Number(win.dataset.h) : Math.round(r.height) });
      win.classList.add('zoom');
      win.style.left = '0px'; win.style.top = '0px'; win.style.right = 'auto';
      win.style.width = innerWidth + 'px'; win.style.height = innerHeight + 'px';
      savePos();
    }
  });
  const tintEl = document.getElementById('dbgTint'), tintVal = document.getElementById('dbgTintVal');
  tintEl.value = getLgTransVal(); tintVal.textContent = getLgTransVal();
  tintEl.addEventListener('input', () => { lgSetTrans(Number(tintEl.value)); tintVal.textContent = tintEl.value; });
  document.getElementById('dbgTintReset').addEventListener('click', () => { lgSetTrans(60); tintEl.value = 60; tintVal.textContent = '60'; if (win._iosSyncAll) win._iosSyncAll(); });

  const DBG_CATS = [
    { id: 'info', name: '情報', icon: 'i-clipboard-list', color: '#8e8e93' },
    { id: 'conn', name: '接続', icon: 'i-wifi', color: '#34c759' },
    { id: 'display', name: '表示', icon: 'i-palette', color: '#0071e3' },
    { id: 'sound', name: 'サウンド', icon: 'i-volume-2', color: '#ff6482' },
    { id: 'notify', name: '通知', icon: 'i-bell', color: '#ff3b30' },
    { id: 'actions', name: '操作', icon: 'i-wrench', color: '#ff9500' },
    { id: 'share', name: '共有', icon: 'i-globe', color: '#5856d6' },
    { id: 'beta', name: 'ベータ', icon: 'i-flask-conical', color: '#ff9500' },
    { id: 'upgrade', name: 'アップグレード', icon: 'i-circle-arrow-up', color: '#ffcc00', beta: true },
    { id: 'help', name: 'ヘルプ', icon: 'i-circle-help', color: '#af52de' },
    { id: 'notes', name: 'リリースノート', icon: 'i-book-open', color: '#64d2ff' },
  ];
  const visibleCats = () => DBG_CATS.filter((c) => !c.beta || betaOn());
  const navEl = document.getElementById('dbgNav');
  const selectCat = (id) => {
    if (id !== 'about' && !visibleCats().some((c) => c.id === id)) id = 'beta';
    navEl.querySelectorAll('.dbg-nav-it').forEach((b) => b.classList.toggle('on', b.dataset.cat === id));
    win.querySelectorAll('.dbg-pane').forEach((p) => { p.hidden = p.dataset.pane !== id; });
    try { store.set('dbgcat', id); } catch {}
    if (id === 'share') setTimeout(() => { try { loadShare(); } catch {} }, 0);
  };
  const renderDbgNav = () => {
    navEl.innerHTML = visibleCats().map((c) => `<button class="dbg-nav-it" type="button" data-cat="${c.id}"><span class="dbg-nav-ic" style="background:${c.color}"><svg class="ic" aria-hidden="true"><use href="#${c.icon}"/></svg></span>${c.name}</button>`).join('');
    navEl.querySelectorAll('.dbg-nav-it').forEach((b) => b.addEventListener('click', () => selectCat(b.dataset.cat)));
    const curPane = [...win.querySelectorAll('.dbg-pane')].find((p) => !p.hidden);
    if (curPane) navEl.querySelectorAll('.dbg-nav-it').forEach((b) => b.classList.toggle('on', b.dataset.cat === curPane.dataset.pane));
  };
  renderDbgNav();

  const betaSel = document.getElementById('dbgBetaSel'), betaBadge = document.getElementById('dbgBetaBadge');
  const applyBeta = () => {
    const on = betaOn();
    if (betaSel) betaSel.value = on ? '1' : '0';
    if (betaBadge) betaBadge.hidden = !on;
    renderDbgNav();
    const curPane = [...win.querySelectorAll('.dbg-pane')].find((p) => !p.hidden);
    if (curPane && curPane.dataset.pane !== 'about' && !visibleCats().some((c) => c.id === curPane.dataset.pane)) selectCat('beta');
    if (dbgQuery) applyDbgSearch();
  };
  betaSel.addEventListener('change', () => { try { store.set('beta', betaSel.value); } catch {} applyBeta(); window.dispatchEvent(new Event('wl-glass-change')); });

  const glassSel = document.getElementById('dbgGlassSel'), glassBadge = document.getElementById('dbgGlassBadge');
  const glassOn = () => { try { return store.get('glass', '0') === '1'; } catch { return false; } };
  const applyGlassSel = () => { if (glassSel) glassSel.value = glassOn() ? '1' : '0'; if (glassBadge) glassBadge.hidden = !glassOn(); };
  if (glassSel) glassSel.addEventListener('change', () => { try { store.set('glass', glassSel.value); } catch {} applyGlassSel(); window.dispatchEvent(new Event('wl-glass-change')); });
  applyGlassSel();

  const PAID_API = 'https://workline.zixiang0623.workers.dev';
  const paidPlanName = (p) => p === 'cloud' ? 'Workline Cloud' : 'Workline Pro';
  const refreshPaidState = async () => {
    try {
      const r = await fetch(PAID_API + '/api/paid/check?board=' + encodeURIComponent(location.host));
      const j = await r.json();
      const rowEl = document.getElementById('dbgPaidStateRow'), st = document.getElementById('dbgPaidState');
      if (rowEl && st) { rowEl.hidden = !j.plan; if (j.plan) st.textContent = paidPlanName(j.plan) + ' が適用中です（プレゼントで受け取り済み）'; }
    } catch {}
    ensureGiftCode();
  };
  const ensureGiftCode = async () => {
    const el = document.getElementById('dbgGiftMyCode');
    let code = ''; try { code = store.get('giftcode', ''); } catch {}
    if (!code) {
      const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
      const rnd = [...crypto.getRandomValues(new Uint8Array(8))].map((n) => abc[n % abc.length]).join('');
      code = rnd.slice(0, 4) + '-' + rnd.slice(4);
      try {
        const r = await fetch(PAID_API + '/api/paid/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ board: location.host, code }) });
        const j = await r.json();
        if (j.ok) { try { store.set('giftcode', code); } catch {} }
        else { if (el) el.textContent = j.error || '登録できませんでした'; return; }
      } catch { if (el) el.textContent = '公式サーバーに届きませんでした'; return; }
    }
    if (el) el.textContent = code + '（贈りたい人に教えてください）';
  };
  const giftSend = document.getElementById('dbgGiftSend');
  if (giftSend) giftSend.addEventListener('click', async () => {
    const to = document.getElementById('dbgGiftTo').value.trim();
    const msg = document.getElementById('dbgGiftMsg');
    if (!to) { msg.textContent = '相手のボード（ホスト名）を入れてください'; return; }
    const rawCode = document.getElementById('dbgGiftCode').value;
    const mCode = rawCode.toUpperCase().match(/(?:[A-Z0-9][\s-]*){7}[A-Z0-9]/);
    const code = mCode ? mCode[0].replace(/[^A-Z0-9]/g, '') : rawCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) { msg.textContent = '相手の受け取りコードを入れてください（相手に直接聞いてください）'; return; }
    const plan = document.getElementById('dbgGiftPlan').value;
    giftSend.disabled = true;
    try {
      const r = await fetch(PAID_API + '/api/paid/gift', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ to, plan, from: document.getElementById('dbgGiftFrom').value, message: document.getElementById('dbgGiftText').value, code }) });
      const j = await r.json();
      msg.textContent = j.ok ? (to + ' へ ' + paidPlanName(plan) + ' のプレゼントを登録しました。相手がボードを開くと届きます') : '贈れませんでした（' + (j.error || '不明なエラー') + '）';
    } catch { msg.textContent = '公式サーバーに届きませんでした'; }
    giftSend.disabled = false;
  });

  const upgradeMsg = document.getElementById('dbgUpgradeMsg');
  const dummyUpgrade = (btnId, planName) => {
    const btn = document.getElementById(btnId); if (!btn) return;
    btn.addEventListener('click', () => {
      const s = btn.querySelector('span'), old = s.textContent;
      s.textContent = 'ダミーです（購入されません）';
      if (upgradeMsg) upgradeMsg.textContent = `${planName} はベータモード用のダミーです。実際の販売はしていません`;
      setTimeout(() => { s.textContent = old; }, 1800);
    });
  };
  dummyUpgrade('dbgUpgradePro', 'Workline Pro');
  dummyUpgrade('dbgUpgradeCloud', 'Workline Cloud');

  if (betaSel) betaSel.value = betaOn() ? '1' : '0';
  if (betaBadge) betaBadge.hidden = !betaOn();
  document.getElementById('dbgSideHero').addEventListener('click', () => selectCat('about'));
  document.getElementById('dbgAboutHealth').addEventListener('click', () => selectCat('conn'));
  document.getElementById('dbgAboutNotes').addEventListener('click', () => selectCat('notes'));

  let dbgQuery = '';
  const applyDbgSearch = () => {
    const q = dbgQuery;
    navEl.querySelectorAll('.dbg-nav-it').forEach((b) => {
      const pane = document.querySelector(`.dbg-pane[data-pane="${b.dataset.cat}"]`);
      const hit = !q || b.textContent.includes(q) || (pane && pane.textContent.includes(q));
      b.style.display = hit ? '' : 'none';
    });
    document.querySelectorAll('.dbg-pane .dbg-row').forEach((r) => {
      const hit = !!q && r.textContent.includes(q);
      r.classList.toggle('hit', hit);
      r.classList.toggle('dim', !!q && !hit);
    });
  };
  document.getElementById('dbgSearch').addEventListener('input', (e) => { dbgQuery = e.target.value.trim(); applyDbgSearch(); });

  let dbgCatInit = 'info';
  try { const c = store.get('dbgcat', 'info'); if (DBG_CATS.some((x) => x.id === c)) dbgCatInit = c; } catch {}
  selectCat(dbgCatInit);
  document.getElementById('dbgSideBtn').addEventListener('click', () => { const closed = win.classList.toggle('side-closed'); try { store.set('dbgside', closed ? 'closed' : 'open'); } catch {} });
  addEventListener('orientationchange', () => { if (!win.hidden) setTimeout(clampDbg, 60); });
  document.getElementById('dbgSound').addEventListener('click', () => { const was = S.sound; S.sound = true; sfx.done(); S.sound = was; });
  document.getElementById('dbgThemeReset').addEventListener('click', () => setTheme('default'));

  const copyBtn = document.getElementById('dbgCopy');
  copyBtn.addEventListener('click', () => {
    const data = Object.fromEntries(DBG_ROWS.map(([k, f]) => [k, String(f()).replace(/<[^>]*>/g, '')]));
    const label = copyBtn.querySelector('span'), old = label.textContent;
    const done = (ok) => { label.textContent = ok ? 'コピーした' : 'コピー失敗'; setTimeout(() => { label.textContent = old; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(() => done(true), () => done(false));
    else done(false);
  });

  const savePos = () => { if (win.classList.contains('zoom') && win.dataset.geo) { store.set('dbgwin', win.dataset.geo); return; } const r = win.getBoundingClientRect(); const h = win.classList.contains('mini') && win.dataset.h ? Number(win.dataset.h) : Math.round(r.height); store.set('dbgwin', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h })); };
  const dragWith = (onMove) => {
    const move = (ev) => onMove(ev), up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); win.classList.remove('dragging', 'resizing'); savePos(); setTimeout(savePos, 450); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  };
  document.getElementById('dbgBar').addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    e.preventDefault();
    win.classList.add('dragging');
    const r = win.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    win.style.left = r.left + 'px'; win.style.top = r.top + 'px'; win.style.right = 'auto'; win.style.bottom = 'auto';
    dragWith((ev) => {
      win.style.left = Math.min(Math.max(-r.width + 90, ev.clientX - dx), innerWidth - 60) + 'px';
      win.style.top = Math.min(Math.max(0, ev.clientY - dy), innerHeight - 36) + 'px';
    });
  });
  document.getElementById('dbgResize').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    win.classList.add('resizing');
    const r = win.getBoundingClientRect();
    dragWith((ev) => {
      win.style.width = Math.min(Math.max(260, ev.clientX - r.left), innerWidth - r.left - 4) + 'px';
      win.style.height = Math.min(Math.max(200, ev.clientY - r.top), innerHeight - r.top - 4) + 'px';
    });
  });

  const dbgPost = async (action, extra = {}) => {
    const r = await fetch('/api/debug', { method: 'POST', headers: { 'content-type': 'application/json', ...authHeaders() }, body: JSON.stringify({ action, ...extra }) });
    const j = await r.json(); if (!j.ok) throw new Error(j.error || 'failed'); return j;
  };
  const arm = (btn, label, fn) => {
    if (btn.dataset.armed) { delete btn.dataset.armed; btn.querySelector('span').textContent = label; fn(); }
    else { btn.dataset.armed = '1'; btn.querySelector('span').textContent = '本当に実行？'; setTimeout(() => { delete btn.dataset.armed; btn.querySelector('span').textContent = label; }, 3000); }
  };
  document.getElementById('dbgUnlock').addEventListener('click', async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    try { const j = await dbgPost('unlock-all'); setThemes(j.themes); setBadges(j.badges); btn.querySelector('span').textContent = '全解放した'; }
    catch { btn.querySelector('span').textContent = '失敗しました'; }
    renderDbg();
    setTimeout(() => { btn.disabled = false; btn.querySelector('span').textContent = 'テーマ・バッジ全解放'; }, 1600);
  });
  document.getElementById('dbgReset').addEventListener('click', (e) => arm(e.currentTarget, '解放をリセット', async () => {
    try { const j = await dbgPost('reset-unlocks'); setThemes(j.themes); setBadges(j.badges); } catch {}
    renderDbg();
  }));
  document.getElementById('dbgReload').addEventListener('click', () => location.reload());
  document.getElementById('dbgClear').addEventListener('click', (e) => arm(e.currentTarget, 'ローカル設定クリア', () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith('workline.')) localStorage.removeItem(k);
    location.reload();
  }));

  const shareListEl = document.getElementById('shareList'), shareMsg = document.getElementById('shareMsg'), bannedEl = document.getElementById('bannedWords');
  const fmtDt = (ms) => new Date(ms).toLocaleString('ja-JP', { hour12: false });
  const renderShareList = (links) => {
    shareListEl.innerHTML = links.length ? links.map((l) => {
      const url = `${location.origin}/?view=${l.token}`;
      const st = l.expired ? '<span class="share-st off">期限切れ</span>' : '<span class="share-st">有効</span>';
      const exp = l.expiresAt ? `期限 ${fmtDt(l.expiresAt)}` : '無期限';
      return `<div class="dbg-row"><div class="share-meta"><b>${esc(l.label || '（ラベルなし）')}</b><span>${exp}・作成 ${fmtDt(l.createdAt)}</span></div>${st}<button class="dbg-linkbtn" type="button" data-share-copy="${esc(url)}">コピー</button><button class="dbg-linkbtn danger" type="button" data-share-revoke="${esc(l.token)}"><span>失効</span></button></div>`;
    }).join('') : '<div class="dbg-row"><span class="dbg-note">まだリンクはありません</span></div>';
  };
  const loadShare = async () => {
    try {
      const j = await dbgPost('share-list');
      renderShareList(j.links || []);
      const b = await dbgPost('banned-get');
      bannedEl.value = (b.words || []).join('\n');
    } catch { shareMsg.textContent = '読み込めませんでした'; }
  };
  document.getElementById('shareCreate').addEventListener('click', async () => {
    const btn = document.getElementById('shareCreate');
    btn.disabled = true; shareMsg.textContent = '';
    try {
      const j = await dbgPost('share-create', { label: document.getElementById('shareLabel').value, ttlHours: Number(document.getElementById('shareTtl').value) });
      renderShareList(j.links || []);
      if (navigator.clipboard) navigator.clipboard.writeText(`${location.origin}/?view=${j.link.token}`).catch(() => {});
      shareMsg.textContent = '作成してコピーしました';
    } catch { shareMsg.textContent = '作成できませんでした'; }
    btn.disabled = false;
  });
  shareListEl.addEventListener('click', (e) => {
    const cp = e.target.closest('[data-share-copy]');
    if (cp) { if (navigator.clipboard) navigator.clipboard.writeText(cp.dataset.shareCopy).catch(() => {}); cp.textContent = 'コピーした'; setTimeout(() => { cp.textContent = 'コピー'; }, 1500); return; }
    const rv = e.target.closest('[data-share-revoke]');
    if (rv) arm(rv, '失効', async () => { try { const j = await dbgPost('share-revoke', { token: rv.dataset.shareRevoke }); renderShareList(j.links || []); } catch {} });
  });
  document.getElementById('bannedSave').addEventListener('click', async () => {
    const btn = document.getElementById('bannedSave');
    btn.disabled = true;
    try {
      const words = bannedEl.value.split('\n').map((s) => s.trim()).filter(Boolean);
      const j = await dbgPost('banned-set', { words });
      bannedEl.value = (j.words || []).join('\n');
      btn.textContent = '保存した';
    } catch { btn.textContent = '保存できませんでした'; }
    setTimeout(() => { btn.disabled = false; btn.textContent = '保存'; }, 1600);
  });

  const soundSel = document.getElementById('dbgSoundSel'), animSel = document.getElementById('dbgAnimSel'), fontSel = document.getElementById('dbgFontSel');
  soundSel.addEventListener('change', () => { S.sound = soundSel.value === '1'; try { store.set('sound', soundSel.value); } catch {} applySound(); const s2 = document.getElementById('dbgSoundSel2'); if (s2) { s2.value = S.sound ? 'on' : 'off'; if (s2._iosSync) s2._iosSync(); } if (S.sound) sfx.done(); });
  animSel.addEventListener('change', () => { try { store.set('noanim', animSel.value); } catch {} applyAnimPref(); });
  fontSel.addEventListener('change', () => { try { store.set('fsize', fontSel.value); } catch {} applyFontPref(); });
  document.getElementById('dbgOpenTheme').addEventListener('click', () => { closeDbg(); document.getElementById('themeBtn').click(); });
  document.getElementById('dbgOpenBadges').addEventListener('click', () => { closeDbg(); document.getElementById('railBadges').click(); });
  document.getElementById('dbgOpenSfx').addEventListener('click', () => { closeDbg(); document.getElementById('sfxTestBtn').click(); });
  document.getElementById('dbgWall').addEventListener('click', () => { window.open('/wall', '_blank'); });
  document.getElementById('dbgRefetch').addEventListener('click', (e) => {
    const b = e.currentTarget, s = b.querySelector('span'), old = s.textContent;
    const w = getWs();
    if (w && w.readyState === 1) w.send('snapshot'); else fetchSnapshot().then((j) => handle(j, true)).catch(() => {});
    s.textContent = '取り直した'; setTimeout(() => { s.textContent = old; }, 1500);
  });
  document.getElementById('dbgPing').addEventListener('click', () => { const sock = S.view ? getViewWs() : getWs(); if (sock && sock.readyState === 1) { S.pingSentAt = Date.now(); try { sock.send('ping'); } catch {} } });
  document.getElementById('dbgDoHealth').addEventListener('click', async (e) => {
    const btn = e.currentTarget, out = document.getElementById('dbgDoOut');
    btn.disabled = true;
    const start = Date.now();
    try {
      const j = await dbgPost('do-health');
      const h = j.health, took = Date.now() - start;
      const kb = (n) => n == null ? '不明' : n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${(n / 1024).toFixed(1)} KB`;
      const day = (t) => t ? new Date(t).toLocaleDateString('ja-JP') : '—';
      const rows = [
        ['応答時間', `${took} ミリ秒`],
        ['タスク', `${h.tasks}件（ルート ${h.roots}件）`],
        ['実行中のまま', `${h.running}件（うち24時間以上放置 ${h.staleRunning}件）`],
        ['ステップ', `${h.steps}件`],
        ['司令・要求', `${h.directives}件（未受領 ${h.dirsPosted}・作業中 ${h.dirsAccepted}）`],
        ['伝言', `${h.notes}件`],
        ['確認待ち', `${h.approvalsPending}件`],
        ['停止命令（未達）', `${h.stopsPending}件`],
        ['AI', `${h.agents}件`],
        ['画像', `${h.shots}件（${kb(h.shotBytes)}）`],
        ['プッシュ購読', `${h.pushSubs}件`],
        ['閲覧リンク', `${h.shareLinks}件`],
        ['解放済み', `テーマ ${h.themes}・バッジ ${h.badges}`],
        ['データベース容量', kb(h.dbBytes)],
        ['最古のタスク', day(h.oldestTaskAt)],
        ['最後の更新', day(h.newestTaskAt)],
      ];
      out.innerHTML = rows.map(([k, v]) => row(k, v)).join('');
    } catch { out.innerHTML = row('結果', '取得できませんでした'); }
    btn.disabled = false;
  });
  document.getElementById('dbgReconnect').addEventListener('click', () => {
    if (S.view) { const vw = getViewWs(); try { vw && vw.close(); } catch {} connectView(); }
    else { const w = getWs(); try { w && w.close(); } catch {} resetBackoff(); connect(); }
  });
  document.getElementById('dbgExport').addEventListener('click', async () => {
    let tasks;
    const hasUnloaded = [...S.tasks.values()].some((t) => t.stepsLoaded === false);
    if (hasUnloaded && !S.view) {
      try {
        const r = await fetch('/api/snapshot?full=1', { cache: 'no-store', headers: authHeaders() });
        if (r.ok) { const j = await r.json(); tasks = j.tasks || []; }
      } catch {}
    }
    if (!tasks) tasks = [...S.tasks.values()].map((t) => ({ ...t, steps: t.steps ? [...t.steps.values()] : [] }));
    const data = { exportedAt: new Date().toISOString(), version: document.getElementById('railVer').textContent || '', tasks, agents: [...S.agents.values()], shots: S.shots.size };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    a.download = `workline-export-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });

  const soundSel2 = document.getElementById('dbgSoundSel2'), sfxSel = document.getElementById('dbgSfxSel'), orderSel = document.getElementById('dbgOrderSel');
  soundSel2.addEventListener('change', () => { S.sound = soundSel2.value === 'on'; try { store.set('sound', S.sound ? '1' : '0'); } catch {} applySound(); soundSel.value = S.sound ? '1' : '0'; if (soundSel._iosSync) soundSel._iosSync(); if (S.sound) sfx.done(); });
  sfxSel.addEventListener('change', () => { S.sfxBase = sfxSel.value; try { store.set('sfx', S.sfxBase); } catch {} S.sfx = (THEMES[S.theme] && THEMES[S.theme].sound) || S.sfxBase; applySfxMode(); });
  orderSel.addEventListener('change', () => { S.newestFirst = orderSel.value === 'new'; try { store.set('order', S.newestFirst ? 'new' : 'old'); } catch {} applyOrder(); });
  document.getElementById('dbgGoShare').addEventListener('click', () => selectCat('share'));
  document.getElementById('dbgGoNotes').addEventListener('click', () => selectCat('notes'));
  document.getElementById('dbgOpenSfx2').addEventListener('click', () => { closeDbg(); document.getElementById('sfxTestBtn').click(); });
  document.getElementById('dbgOpenNotify').addEventListener('click', () => { if (window.WLNotify) WLNotify.open(); });

  const RELEASE_NOTES = [
    ['2.27.17', '2026-11-28', ['プレゼント欄の説明文を削除']],
    ['2.27.16', '2026-11-28', ['受け取りコードの表記ゆれを吸収。大文字小文字・ハイフンや空白の有無が違っても一致し、文章に混ざったコードも読み取ります']],
    ['2.27.15', '2026-11-28', ['プレゼントに受け取りコード制を導入。コードを知らない相手や無関係なボードには贈れません', 'プレゼントのお知らせを「Worklineへようこそ」ダイアログで出すようにした', '自分の受け取りコードはアップグレード画面で確認できます']],
    ['2.27.14', '2026-11-28', ['プレゼントの絵文字をLucideアイコンに置き換えた', 'デバッグ兼設定のレイアウト崩れを直した。ラベルの幅をそろえて入力欄の開始位置が全行で一致するようにし、見出しとフッターのスタイル未定義を直した', 'プレゼントのダイアログをLiquid Glass（すりガラス）にした', '情報・Workline情報の「画像」が undefined件 と出る問題を直した']],
    ['2.27.13', '2026-11-28', ['アップグレードで他のボードへプレゼントできるようにした。有料の管理は公式サーバーの台帳（DO）で共通管理し、もらったボードは起動時に特別メッセージと紙吹雪で知らせる。ダミー課金なので実際のお金は動きません']],
    ['2.27.12', '2026-11-28', ['トグルスイッチを細身のスリムデザインに変えた（オンは青、押している間つまみが少し伸びる）']],
    ['2.27.11', '2026-11-28', ['デバッグ兼設定をiOS寄りにした。プルダウンの開いた中身も自作メニュー（すりガラス＋チェックマーク）にし、オン/オフの2択はiOS風スイッチに変えた。スライダーも値の分だけ青く塗るiOS風に']],
    ['2.27.10', '2026-11-28', ['プランカードの枠がズレる問題を直した（バッジのクラス名が別の部品と衝突していた）', 'デバッグ兼設定の中だけ、プルダウン・ボタン・スライダーをオリジナルデザインにした（丸いプルダウンに青い矢印、押すと少し沈むボタン、グラデーションのスライダー）']],
    ['2.27.9', '2026-11-28', ['ベータの「アップグレード」をプラン比較の形にした。無料版・Pro（買い切り）・Cloud（月額）の3カードと、機能ごとの比較表で比べられる（ダミーのまま）']],
    ['2.27.8', '2026-11-28', ['サイドバー上部のWorklineを押すと、「このMacについて」風のWorkline情報が開くようにした。ボード名・バージョン・モード・エージェントやタスクの数・ストレージなどがまとめて見える']],
    ['2.27.7', '2026-11-28', ['デバッグ兼設定に「ベータ」カテゴリを追加した。ベータモードをオンにすると「アップグレード」カテゴリが現れる（中身はダミーで、実際の課金はない）']],
    ['2.27.6', '2026-11-27', ['デバッグ兼設定の「接続」に、DO（Durable Object）の健康診断を追加した。タスクや司令の件数、画像やデータベースの容量、放置された実行中タスクの数などが見える']],
    ['2.27.5', '2026-11-27', ['リリースノートを、GitHub の「リリースノート.md」から読み込むようにした（取得できないときは、内蔵の予備を表示する）']],
    ['2.27.4', '2026-11-27', ['司令・要求の未読が、タブを見ているだけで自動で消えてしまう問題を直した。未読は「すべて既読にする」か項目を開くまで残る']],
    ['2.27.3', '2026-11-27', ['新機能: タスク検索を追加した（レールの上から、題名・AI名・モデル・番号で絞り込める）', 'デバッグ兼設定に「サウンド」「通知」のカテゴリを追加し、項目も増やした', 'デバッグのサイドバーがスライドして開閉するようになった']],
    ['2.27.2', '2026-11-27', ['デバッグを「デバッグ兼設定」として育て始めた（情報・接続に項目を追加、データの書き出しを追加）', '検索がカテゴリ名だけでなく、項目の中身まで届くようにした']],
    ['2.27.1', '2026-11-27', ['閲覧リンクの伏字を ● から * に変えた', 'デバッグ内にリリースノートを追加した']],
    ['2.27.0', '2026-11-27', ['デバッグウィンドウを設定画面らしく拡充した（接続・ヘルプのカテゴリ、情報26行、表示の設定、操作の近道）']],
    ['2.26.0', '2026-11-27', ['閲覧専用リンクでAIアイコンの表示と、WebSocketによる即時更新に対応した']],
    ['2.25.0', '2026-11-27', ['閲覧専用リンク（期限つき）の発行と、禁止ワードの伏字を追加した']],
    ['2.24.2', '2026-11-26', ['デバッグウィンドウを最大化したあと最小化できない問題を直した']],
    ['2.24.0', '2026-11-26', ['デバッグウィンドウの最大化・最小化・復元にアニメーションを付けた']],
    ['2.23.3', '2026-11-26', ['お正月テーマの完了音を、宮城道雄「春の海」の琴の冒頭にした']],
    ['2.22.0', '2026-11-26', ['さくらテーマの完了音に「さくらさくら」の一節を入れた']],
  ];
  const renderNotes = (notes) => { document.getElementById('dbgNotes').innerHTML = notes.map(([v, d, items], i) => `<div class="dbg-card"${i ? ' style="margin-top:10px"' : ''}><div class="dbg-row"><span class="dbg-k">v${v}</span><span class="dbg-v">${d}</span></div>${items.map((t) => `<div class="dbg-row"><span class="dbg-note">${esc(t)}</span></div>`).join('')}</div>`).join(''); };
  renderNotes(RELEASE_NOTES);
  let notesLoaded = false;
  const loadRemoteNotes = () => {
    if (notesLoaded) return; notesLoaded = true;
    fetch('https://raw.githubusercontent.com/zixiang0623/Workline/main/' + encodeURIComponent('リリースノート.md'), { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((md) => {
        const out = []; let cur = null;
        for (const line of md.split('\n')) {
          const h = line.match(/^##\s+v?(\d+\.\d+\.\d+)\s*[—–-]\s*(\d{4}-\d{2}-\d{2})/);
          if (h) { cur = [h[1], h[2], []]; out.push(cur); continue; }
          const b = line.match(/^[-・*]\s+(.+)/);
          if (b && cur) cur[2].push(b[1].trim());
        }
        const valid = out.filter((n) => n[2].length);
        if (valid.length) renderNotes(valid);
      })
      .catch(() => {});
  };

  attachIosControls(win);
  return { openDbg, closeDbg };
}
