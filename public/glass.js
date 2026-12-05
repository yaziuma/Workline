/* Workline ベータ: リキッドガラス (Vaso)
 * ベータモードと「リキッドガラス」の両方がオンのときだけ読み込まれ、
 * 上部バーと承認カードの背後に屈折するガラス面を差し込む。
 * 見た目だけの変更で、データや操作には触らない。読み込みに失敗したら
 * 何もせず、通常のすりガラス表示のままになる。
 */
const wlGlassOn = () => {
  try {
    return localStorage.getItem('workline.beta') === '1' && localStorage.getItem('workline.glass') === '1';
  } catch { return false; }
};

let wlLib = null;
let wlLoading = null;
const wlRoots = new Map();
let wlObserver = null;

const wlLoad = () => {
  if (wlLib) return Promise.resolve(wlLib);
  if (!wlLoading) wlLoading = import('/vendor/vaso-react.js').then((m) => (wlLib = m));
  return wlLoading;
};

const WL_TARGETS = [
  { sel: 'header.bar', depth: 0.9, tint: 'color-mix(in oklab, var(--color-paper) var(--lg-tint), transparent)' },
  { sel: '.appr-card', depth: 0.55, tint: 'color-mix(in oklab, var(--color-warn) 12%, transparent)' },
];

function wlGlassEl(el, opt) {
  if (!wlLib || el.dataset.glass) return;
  const host = document.createElement('div');
  host.className = 'glass-host';
  const mount = document.createElement('div');
  mount.className = 'glass-mount';
  const tint = document.createElement('div');
  tint.className = 'glass-tint';
  tint.style.background = opt.tint;
  host.append(mount, tint);
  el.prepend(host);
  el.dataset.glass = '1';
  try {
    const root = wlLib.createRoot(mount);
    root.render(wlLib.React.createElement(wlLib.Vaso, {
      style: { position: 'absolute', inset: 0, width: '100%', height: '100%' },
      depth: opt.depth, blur: 1.4, dispersion: 0.35, specular: 0.6,
    }));
    wlRoots.set(el, root);
  } catch {
    host.remove();
    delete el.dataset.glass;
  }
}

function wlUnglassEl(el) {
  const root = wlRoots.get(el);
  if (root) { try { root.unmount(); } catch {} wlRoots.delete(el); }
  const host = el.querySelector(':scope > .glass-host');
  if (host) host.remove();
  delete el.dataset.glass;
}

const wlApplyTo = (opt) => {
  document.querySelectorAll(opt.sel).forEach((el) => { try { wlGlassEl(el, opt); } catch {} });
};

async function wlApply() {
  if (!wlGlassOn()) return;
  try { await wlLoad(); } catch { return; }
  if (!wlGlassOn()) return; /* 読み込み中にオフにされた */
  WL_TARGETS.forEach(wlApplyTo);
  const appr = document.getElementById('appr');
  if (appr && !wlObserver) {
    wlObserver = new MutationObserver(() => { if (wlGlassOn()) wlApplyTo(WL_TARGETS[1]); });
    wlObserver.observe(appr, { childList: true });
  }
}

function wlRemoveAll() {
  if (wlObserver) { wlObserver.disconnect(); wlObserver = null; }
  document.querySelectorAll('[data-glass]').forEach((el) => { try { wlUnglassEl(el); } catch {} });
}

window.addEventListener('wl-glass-change', () => { if (wlGlassOn()) wlApply(); else wlRemoveAll(); });
wlApply();
