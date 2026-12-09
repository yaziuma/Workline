/* Workline テーマ別効果音シンセ(遅延ロード)。音ONかつテーマ音を使う時だけ読み込まれる */
export function createThemeSynths({ beep, puff, gate, audio, getMaster, isSound }) {
  // ベル: 鐘らしい倍音(1 : 2.76 : 5.4 : 8.93)を重ねて、高い倍音ほど早く消す
  function bell(freq, dur = 0.9, gain = 0.03, delay = 0) {
    for (const [r, a] of [[1, 1], [2.76, 0.42], [5.4, 0.2], [8.93, 0.08]]) {
      if (freq * r < 12000) beep(freq * r, dur / (1 + r * 0.35), 'sine', gain * a, delay);
    }
  }
  // グロッケン(オルゴール)の一音
  function tink(freq, gain = 0.03, delay = 0) {
    beep(freq, 0.28, 'triangle', gain, delay);
    beep(freq * 3.01, 0.09, 'sine', gain * 0.35, delay);
  }
  // そりの鈴: 高い帯域のノイズに、小さな金属の響きを重ねる
  function jingle(n = 3, gain = 0.04, delay = 0, gap = 0.05) {
    for (let i = 0; i < n; i++) {
      const d = delay + i * gap + (i % 2 ? 0.012 : 0);
      puff(0.07, gain, { hp: 6000, delay: d });
      beep(4200 + (i % 3) * 700, 0.1, 'sine', gain * 0.25, d);
      beep(6100, 0.07, 'sine', gain * 0.15, d);
    }
  }
  const synthX = {
    step(kind) {
      if (!gate('step', 140)) return;
      switch (kind) {
        case 'plan': tink(1047, 0.03); tink(1319, 0.03, 0.08); break;
        case 'think': bell(392, 0.7, 0.022); break;
        case 'search': tink(1760, 0.022); tink(2349, 0.022, 0.07); break;
        case 'read': jingle(2, 0.035, 0, 0.07); break;
        case 'write': [1319, 1568, 1319].forEach((f, i) => tink(f, 0.024, i * 0.07)); break;
        case 'run': jingle(4, 0.04, 0, 0.045); break;
        case 'web': bell(880, 0.4, 0.02); bell(659, 0.5, 0.02, 0.09); break;
        case 'check': tink(1568, 0.03); tink(2093, 0.03, 0.08); break;
        case 'fix': [1175, 1175, 1568].forEach((f, i) => tink(f, 0.026, i * 0.07)); break;
        case 'wait': bell(523, 0.5, 0.014); break;
        default: tink(1319, 0.03);
      }
    },
    start() { bell(784, 0.5, 0.03); bell(988, 0.5, 0.03, 0.1); bell(1175, 0.9, 0.03, 0.2); jingle(2, 0.03, 0.2, 0.08); },
    done() { bell(1047, 0.5, 0.03); bell(1319, 0.5, 0.03, 0.1); bell(1568, 0.6, 0.03, 0.2); bell(2093, 1.1, 0.03, 0.3); jingle(5, 0.04, 0.28, 0.05); },
    fail() { bell(293, 1.2, 0.05); bell(220, 1.6, 0.05, 0.22); },
    cancel() { bell(587, 0.5, 0.03); bell(440, 0.8, 0.03, 0.14); },
    ask() { for (let i = 0; i < 2; i++) { bell(1319, 0.8, 0.035, i * 0.34); bell(1047, 0.9, 0.035, i * 0.34 + 0.16); } },
    answered(st) { if (st === 'answered' || st === 'approved') { bell(988, 0.4, 0.03); bell(1319, 0.8, 0.03, 0.1); } else bell(330, 0.5, 0.03); },
    note() { tink(1568, 0.035); tink(2093, 0.03, 0.09); },
    knock() { bell(262, 0.3, 0.05); bell(262, 0.3, 0.05, 0.14); jingle(2, 0.03, 0, 0.13); },
    stop() { if (!gate('stop', 300)) return; for (let i = 0; i < 3; i++) { bell(466, 0.5, 0.045, i * 0.24); bell(659, 0.5, 0.03, i * 0.24 + 0.01); } },
    online() { bell(784, 0.4, 0.025); bell(1175, 0.8, 0.025, 0.1); },
    offline() { bell(659, 0.4, 0.025); bell(440, 0.8, 0.025, 0.1); },
    tap(on) { const f = on === false ? 1568 : 2349; beep(f, 0.05, 'sine', 0.014); beep(f * 2.76, 0.03, 'sine', 0.005); },
  };
  // 琴: 三角波の基音に倍音を重ねて、つま弾く感じにする
  function pluck(freq, gain = 0.03, delay = 0) {
    beep(freq, 0.55, 'triangle', gain, delay);
    beep(freq * 2, 0.22, 'sine', gain * 0.35, delay);
    beep(freq * 4, 0.07, 'sine', gain * 0.1, delay);
  }
  // 太鼓: 低い正弦波を下へ滑らせて「ドン」
  function drum(gain = 0.09, delay = 0) {
    beep(150, 0.28, 'sine', gain, delay, 55);
    puff(0.05, gain * 0.25, { lp: 500, delay });
  }
  // 拍子木: 短いノイズの打撃を間を置いて2つ
  function clack(gain = 0.05, delay = 0) {
    puff(0.03, gain, { hp: 1800, delay });
    puff(0.03, gain * 0.8, { hp: 1800, delay: delay + 0.09 });
  }
  const synthN = {
    step(kind) {
      if (!gate('step', 140)) return;
      switch (kind) {
        case 'plan': pluck(587, 0.03); pluck(880, 0.03, 0.09); break;
        case 'think': pluck(294, 0.028); break;
        case 'search': pluck(1175, 0.022); pluck(1245, 0.022, 0.07); break;
        case 'read': pluck(784, 0.026); pluck(622, 0.026, 0.08); break;
        case 'write': [880, 932, 880].forEach((f, i) => pluck(f, 0.024, i * 0.07)); break;
        case 'run': drum(0.07); pluck(587, 0.026, 0.02); break;
        case 'web': pluck(932, 0.024); pluck(784, 0.024, 0.09); break;
        case 'check': pluck(880, 0.03); pluck(1175, 0.03, 0.08); break;
        case 'fix': [932, 932, 1175].forEach((f, i) => pluck(f, 0.026, i * 0.07)); break;
        case 'wait': pluck(440, 0.016); break;
        default: pluck(880, 0.03);
      }
    },
    start() { drum(0.09); [587, 784, 880].forEach((f, i) => pluck(f, 0.03, 0.06 + i * 0.1)); },
    done() {
      [[165, 0.04, 0], [247, 0.03, 0.28], [294, 0.03, 0.42], [330, 0.032, 0.56], [440, 0.03, 0.84], [494, 0.03, 0.98], [440, 0.03, 1.12], [330, 0.034, 1.26]].forEach(([f, g, d]) => pluck(f, g, d));
      drum(0.05, 2.0);
    },
    fail() { pluck(311, 0.04); pluck(262, 0.04, 0.18); },
    cancel() { pluck(622, 0.03); pluck(466, 0.03, 0.13); },
    ask() { for (let i = 0; i < 2; i++) { pluck(1175, 0.032, i * 0.34); pluck(880, 0.032, i * 0.34 + 0.16); } },
    answered(st) { if (st === 'answered' || st === 'approved') { pluck(932, 0.03); pluck(1245, 0.03, 0.1); } else pluck(311, 0.032); },
    note() { pluck(1175, 0.032); pluck(1568, 0.028, 0.09); },
    knock() { clack(0.055); drum(0.06, 0.02); },
    stop() { if (!gate('stop', 300)) return; for (let i = 0; i < 3; i++) drum(0.08, i * 0.24); },
    online() { pluck(784, 0.026); pluck(1175, 0.026, 0.1); },
    offline() { pluck(622, 0.026); pluck(440, 0.026, 0.1); },
    tap(on) { const f = on === false ? 1568 : 2093; beep(f, 0.04, 'triangle', 0.012); },
  };
  // ねこ用の鳴き声
  const meow = (vol = 0.08, delay = 0, down = false) => {
    if (!isSound()) return;
    try {
      const c = audio(), t0 = c.currentTime + delay, dur = down ? 0.42 : 0.6;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.07);
      g.gain.setValueAtTime(vol, t0 + dur * 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      g.connect(getMaster());
      const contour = down ? [[600, 0], [470, 1]] : [[640, 0], [990, 0.23], [830, 0.55], [430, 1]];
      const oscs = [];
      for (const [mult, amt] of [[1, 1], [2, 0.3], [3.01, 0.09]]) {
        const o = c.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(contour[0][0] * mult, t0);
        for (let i = 1; i < contour.length; i++) o.frequency.exponentialRampToValueAtTime(contour[i][0] * mult, t0 + contour[i][1] * dur);
        const og = c.createGain(); og.gain.value = amt;
        o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
        oscs.push(o);
      }
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 9; lg.gain.value = 10;
      lfo.connect(lg); for (const o of oscs) lg.connect(o.frequency);
      lfo.start(t0); lfo.stop(t0 + dur + 0.05);
    } catch {}
  };
  // テーマ別セット: 桜(風鈴のベル)
  const synthS = {
    step(kind) {
      if (!gate('step', 160)) return;
      const hi = { plan: 1568, think: 1319, search: 2093, read: 1760, write: 1568, run: 1175, web: 1976, check: 1760, fix: 2093, wait: 1568 };
      bell(hi[kind] || 1568, 0.9, 0.02);
    },
    start() { bell(1319, 0.9, 0.024); bell(1760, 0.9, 0.024, 0.14); },
    done() { [880, 880, 988, 880, 880].forEach((f, i) => bell(f, 0.9, 0.026, [0, 0.17, 0.34, 0.68, 0.85][i])); bell(988, 1.4, 0.03, 1.02); },
    fail() { bell(392, 0.9, 0.028); bell(330, 0.9, 0.028, 0.2); },
    cancel() { bell(659, 0.9, 0.022); bell(523, 0.9, 0.022, 0.15); },
    ask() { for (let i = 0; i < 2; i++) { bell(1760, 0.9, 0.024, i * 0.36); bell(1319, 0.9, 0.024, i * 0.36 + 0.17); } },
    answered(st) { if (st === 'answered' || st === 'approved') { bell(1568, 0.9, 0.024); bell(2093, 0.9, 0.024, 0.11); } else bell(392, 0.9, 0.024); },
    note() { bell(2093, 0.9, 0.022); bell(1760, 0.9, 0.02, 0.1); },
    knock() { bell(1175, 0.9, 0.024); bell(1175, 0.9, 0.02, 0.13); },
    stop() { if (!gate('stop', 300)) return; for (let i = 0; i < 3; i++) bell(880, 0.9, 0.026, i * 0.24); },
    online() { bell(1319, 0.9, 0.02); bell(1760, 0.9, 0.02, 0.11); },
    offline() { bell(880, 0.9, 0.02); bell(659, 0.9, 0.02, 0.11); },
    tap(on) { const f = on === false ? 1568 : 2093; beep(f, 0.06, 'triangle', 0.01); },
  };
  // テーマ別セット: 星空(サイン波のきらめき)
  const synthH = {
    step(kind) {
      if (!gate('step', 200)) return;
      const hi = { plan: 1568, think: 1047, search: 2093, read: 1319, write: 1760, run: 1175, web: 1568, check: 1760, fix: 2093, wait: 880 };
      beep(hi[kind] || 1568, 0.3, 'sine', 0.016);
    },
    start() { [1047, 1319, 1568].forEach((f, i) => beep(f, 0.35, 'sine', 0.02, i * 0.13)); },
    done() { [1047, 1047, 1568, 1568, 1760, 1760].forEach((f, i) => beep(f, 0.35, 'sine', 0.022, i * 0.15)); beep(1568, 0.7, 'sine', 0.026, 0.92); },
    fail() { beep(660, 0.4, 'sine', 0.024); beep(440, 0.5, 'sine', 0.024, 0.2); },
    cancel() { beep(784, 0.35, 'sine', 0.02); beep(587, 0.4, 'sine', 0.02, 0.16); },
    ask() { for (let i = 0; i < 2; i++) { beep(1760, 0.4, 'sine', 0.02, i * 0.4); beep(1319, 0.4, 'sine', 0.02, i * 0.4 + 0.19); } },
    answered(st) { if (st === 'answered' || st === 'approved') { beep(1568, 0.35, 'sine', 0.02); beep(2093, 0.4, 'sine', 0.02, 0.12); } else beep(440, 0.4, 'sine', 0.02); },
    note() { beep(2093, 0.3, 'sine', 0.018); beep(1568, 0.35, 'sine', 0.016, 0.12); },
    knock() { beep(1175, 0.3, 'sine', 0.02); beep(1175, 0.3, 'sine', 0.018, 0.15); },
    stop() { if (!gate('stop', 300)) return; for (let i = 0; i < 3; i++) beep(1047, 0.35, 'sine', 0.022, i * 0.26); },
    online() { beep(1319, 0.3, 'sine', 0.018); beep(1760, 0.35, 'sine', 0.018, 0.12); },
    offline() { beep(880, 0.3, 'sine', 0.018); beep(659, 0.35, 'sine', 0.018, 0.12); },
    tap(on) { const f = on === false ? 1568 : 2093; beep(f, 0.06, 'sine', 0.01); },
  };
  // テーマ別セット: 紅葉(低い弦)
  const synthM = {
    step(kind) {
      if (!gate('step', 150)) return;
      const mid = { plan: 587, think: 349, search: 880, read: 523, write: 659, run: 440, web: 784, check: 880, fix: 698, wait: 440 };
      pluck(mid[kind] || 587, 0.03);
    },
    start() { drum(0.05); pluck(440, 0.03, 0.05); pluck(587, 0.03, 0.16); },
    done() { [784, 659, 587, 523].forEach((f, i) => pluck(f, 0.032, i * 0.12)); drum(0.05, 0.5); },
    fail() { pluck(330, 0.036); pluck(262, 0.036, 0.19); },
    cancel() { pluck(523, 0.03); pluck(392, 0.03, 0.14); },
    ask() { for (let i = 0; i < 2; i++) { pluck(880, 0.03, i * 0.36); pluck(659, 0.03, i * 0.36 + 0.17); } },
    answered(st) { if (st === 'answered' || st === 'approved') { pluck(784, 0.03); pluck(1047, 0.03, 0.11); } else pluck(330, 0.03); },
    note() { pluck(1047, 0.03); pluck(1319, 0.026, 0.1); },
    knock() { drum(0.05); pluck(440, 0.026, 0.03); },
    stop() { if (!gate('stop', 300)) return; for (let i = 0; i < 3; i++) drum(0.06, i * 0.24); },
    online() { pluck(587, 0.026); pluck(880, 0.026, 0.11); },
    offline() { pluck(523, 0.026); pluck(392, 0.026, 0.11); },
    tap(on) { const f = on === false ? 1319 : 1760; beep(f, 0.035, 'triangle', 0.01); },
  };
  // テーマ別セット: ねこ(鳴き声と小鈴)
  const synthK = {
    step(kind) {
      if (!gate('step', 150)) return;
      const hi = { plan: 1568, think: 1175, search: 2093, read: 1319, write: 1760, run: 1047, web: 1568, check: 1760, fix: 1976, wait: 1319 };
      beep(hi[kind] || 1568, 0.12, 'triangle', 0.02);
    },
    start() { beep(1319, 0.12, 'triangle', 0.024); beep(1760, 0.12, 'triangle', 0.024, 0.1); meow(0.07, 0.18); },
    done() { meow(0.085); beep(1760, 0.14, 'triangle', 0.022, 0.68); beep(2093, 0.16, 'triangle', 0.022, 0.78); },
    fail() { meow(0.08, 0, true); },
    cancel() { beep(880, 0.12, 'triangle', 0.022); beep(659, 0.14, 'triangle', 0.022, 0.12); },
    ask() { meow(0.075); meow(0.075, 0.85); },
    answered(st) { if (st === 'answered' || st === 'approved') { beep(1568, 0.12, 'triangle', 0.022); meow(0.07, 0.1); } else meow(0.065, 0, true); },
    note() { beep(2093, 0.12, 'triangle', 0.02); beep(1760, 0.12, 'triangle', 0.018, 0.09); },
    knock() { beep(1568, 0.1, 'triangle', 0.024); beep(1568, 0.1, 'triangle', 0.02, 0.11); },
    stop() { if (!gate('stop', 300)) return; for (let i = 0; i < 3; i++) beep(1047, 0.12, 'triangle', 0.024, i * 0.22); },
    online() { beep(1319, 0.12, 'triangle', 0.02); beep(1760, 0.12, 'triangle', 0.02, 0.1); },
    offline() { beep(880, 0.12, 'triangle', 0.02); beep(659, 0.12, 'triangle', 0.02, 0.1); },
    tap(on) { const f = on === false ? 1568 : 2093; beep(f, 0.06, 'triangle', 0.012); },
  };
  // テーマ別セット: 深海(ソナー)
  const synthD = {
    step(kind) {
      if (!gate('step', 380)) return;
      const mid = { plan: 740, think: 587, search: 880, read: 660, write: 740, run: 523, web: 830, check: 880, fix: 784, wait: 494 };
      beep(mid[kind] || 740, 0.5, 'sine', 0.045);
    },
    start() { beep(660, 0.5, 'sine', 0.05); beep(880, 0.5, 'sine', 0.05, 0.3); },
    done() { beep(880, 0.5, 'sine', 0.05); beep(660, 0.6, 'sine', 0.05, 0.32); drum(0.05, 0.6); },
    fail() { beep(330, 0.6, 'sine', 0.05); beep(262, 0.7, 'sine', 0.05, 0.3); },
    cancel() { beep(587, 0.5, 'sine', 0.045); beep(440, 0.5, 'sine', 0.045, 0.24); },
    ask() { for (let i = 0; i < 2; i++) { beep(880, 0.5, 'sine', 0.045, i * 0.55); beep(660, 0.5, 'sine', 0.045, i * 0.55 + 0.28); } },
    answered(st) { if (st === 'answered' || st === 'approved') { beep(740, 0.5, 'sine', 0.045); beep(988, 0.5, 'sine', 0.045, 0.26); } else beep(330, 0.5, 'sine', 0.045); },
    note() { beep(988, 0.45, 'sine', 0.04); beep(880, 0.45, 'sine', 0.04, 0.26); },
    knock() { beep(740, 0.5, 'sine', 0.05); beep(740, 0.5, 'sine', 0.045, 0.3); },
    stop() { if (!gate('stop', 400)) return; for (let i = 0; i < 3; i++) drum(0.06, i * 0.34); },
    online() { beep(660, 0.45, 'sine', 0.04); beep(880, 0.45, 'sine', 0.04, 0.26); },
    offline() { beep(587, 0.45, 'sine', 0.04); beep(440, 0.45, 'sine', 0.04, 0.26); },
    tap(on) { const f = on === false ? 880 : 1175; beep(f, 0.08, 'sine', 0.012); },
  };
  return { xmas: synthX, newyear: synthN, sakura: synthS, hoshizora: synthH, momiji: synthM, neko: synthK, shinkai: synthD };
}
