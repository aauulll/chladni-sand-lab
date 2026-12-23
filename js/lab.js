(function () {
  'use strict';

  var C = window.Chladni;
  var SETTLE_STEPS = 220;

  function $(id) { return document.getElementById(id); }

  /* Elemen */
  var canvas = $('plate');
  var toggle = $('toggle');
  var signButtons = document.querySelectorAll('[data-sign]');
  var inputs = { m: $('m'), n: $('n'), count: $('count'), power: $('power') };

  /* Pengaturan */
  function clamp(value, input, fallback) {
    var v = Math.round(Number(value));
    if (value === null || value === undefined || !isFinite(v)) return fallback;
    return Math.min(Number(input.max), Math.max(Number(input.min), v));
  }

  var saved = window.Store.load();
  var query = new URLSearchParams(location.search); // tautan dari Galeri
  function pick(key, param) {
    return query.has(param) ? query.get(param) : saved[key];
  }

  var state = {
    m: clamp(pick('m', 'm'), inputs.m, 3),
    n: clamp(pick('n', 'n'), inputs.n, 5),
    sign: Number(pick('sign', 's')) === 1 ? 1 : -1,
    count: clamp(saved.count, inputs.count, 9000),
    power: clamp(saved.power, inputs.power, 100)
  };

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var paused = motion.matches || saved.paused === true;
  var sand = C.createSand(state.count);
  var frame = 0;

  function persist() { window.Store.save(state); }

  /* Render & animasi */
  function render() { C.draw(canvas, sand, 1.6); }

  function tick() {
    C.step(sand, state.m, state.n, state.sign, state.power / 100);
    render();
    frame = requestAnimationFrame(tick);
  }

  // Tampilan pola jadi tanpa animasi.
  function showStill() {
    C.settle(sand, state.m, state.n, state.sign, SETTLE_STEPS);
    render();
  }

  function setPaused(value) {
    paused = value;
    cancelAnimationFrame(frame);
    if (!paused) frame = requestAnimationFrame(tick);
    toggle.textContent = paused ? 'Lanjut' : 'Jeda';
    updateStatus();
  }

  /* Antarmuka */
  function updateStatus() {
    $('status').textContent = !paused ? 'Berjalan'
      : motion.matches ? 'Gerak dikurangi: pola statis' : 'Dijeda';
  }

  function updateUI() {
    var sign = C.effectiveSign(state.m, state.n, state.sign);
    Object.keys(inputs).forEach(function (key) {
      inputs[key].value = state[key];
    });
    $('mOut').textContent = state.m;
    $('nOut').textContent = state.n;
    $('countOut').textContent = state.count.toLocaleString('id-ID');
    $('powerOut').textContent = state.power + '%';
    $('freq').textContent = state.m * state.m + state.n * state.n;
    $('signHint').hidden = state.m !== state.n;

    signButtons.forEach(function (b) {
      var value = Number(b.dataset.sign);
      b.setAttribute('aria-pressed', String(value === sign));
      b.disabled = state.m === state.n && value === -1;
    });
    document.querySelectorAll('#presets button').forEach(function (b, i) {
      var p = C.PRESETS[i];
      b.setAttribute('aria-pressed',
        String(p.m === state.m && p.n === state.n && p.sign === sign));
    });

    var text = 'cos(' + state.m + 'πx)cos(' + state.n + 'πy) ' + (sign > 0 ? '+' : '−') +
      ' cos(' + state.n + 'πx)cos(' + state.m + 'πy)';
    $('formula').textContent = 'u = ' + text;
    canvas.setAttribute('aria-label', 'Pelat Chladni, mode m ' + state.m + ', n ' + state.n);
  }

  function modeChanged() {
    updateUI();
    persist();
    if (paused && motion.matches) showStill();
  }

  /* Kejadian */
  ['m', 'n'].forEach(function (key) {
    inputs[key].addEventListener('input', function () {
      state[key] = Number(inputs[key].value);
      updateUI();
      persist();
    });
    // Perhitungan statis cukup sekali, saat slider dilepas.
    inputs[key].addEventListener('change', modeChanged);
  });

  inputs.count.addEventListener('input', function () {
    state.count = Number(inputs.count.value);
    sand = C.resizeSand(sand, state.count);
    updateUI();
    persist();
    render();
  });
  inputs.count.addEventListener('change', function () {
    if (paused && motion.matches) showStill();
  });

  inputs.power.addEventListener('input', function () {
    state.power = Number(inputs.power.value);
    updateUI();
    persist();
  });

  signButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      state.sign = Number(b.dataset.sign);
      modeChanged();
    });
  });

  C.PRESETS.forEach(function (p) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.name + ' ' + p.m + '·' + p.n;
    b.addEventListener('click', function () {
      state.m = p.m;
      state.n = p.n;
      state.sign = p.sign;
      modeChanged();
    });
    $('presets').appendChild(b);
  });

  $('scatter').addEventListener('click', function () {
    sand = C.createSand(state.count);
    if (paused && motion.matches) showStill();
    else render();
  });

  toggle.addEventListener('click', function () {
    setPaused(!paused);
    window.Store.save({ paused: paused });
  });

  $('download').addEventListener('click', function () {
    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'chladni-m' + state.m + '-n' + state.n + '-' +
        (C.effectiveSign(state.m, state.n, state.sign) > 0 ? 'jumlah' : 'selisih') + '.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }, 'image/png');
  });

  document.addEventListener('themechange', render);

  motion.addEventListener('change', function () {
    setPaused(motion.matches || window.Store.load().paused === true);
  });

  /* Mulai */
  updateUI();
  persist();
  if (location.search) history.replaceState(null, '', location.pathname);
  if (paused) showStill();
  setPaused(paused);
}());
