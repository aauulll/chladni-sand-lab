(function () {
  'use strict';

  /* Preset */
  var PRESETS = [
    { name: 'Bintang', m: 1, n: 3, sign: -1 },
    { name: 'Salib', m: 1, n: 3, sign: 1 },
    { name: 'Cincin', m: 2, n: 4, sign: 1 },
    { name: 'Anyaman', m: 3, n: 5, sign: -1 },
    { name: 'Kisi', m: 4, n: 7, sign: 1 },
    { name: 'Mandala', m: 5, n: 8, sign: -1 }
  ];

  // Saat m = n, selisih selalu nol di seluruh pelat.
  function effectiveSign(m, n, sign) {
    return m === n ? 1 : sign;
  }

  /* Pasir */
  // Koordinat disimpan dalam rentang 0..1.
  function createSand(count) {
    var sand = { x: new Float32Array(count), y: new Float32Array(count) };
    for (var i = 0; i < count; i++) {
      sand.x[i] = Math.random();
      sand.y[i] = Math.random();
    }
    return sand;
  }

  // Ubah jumlah butir tanpa mengacak ulang butir yang sudah ada.
  function resizeSand(sand, count) {
    var next = createSand(count);
    var keep = Math.min(count, sand.x.length);
    next.x.set(sand.x.subarray(0, keep));
    next.y.set(sand.y.subarray(0, keep));
    return next;
  }

  function reflect(v) {
    if (v < 0) v = -v;
    if (v > 1) v = 2 - v;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  /* Satu langkah getaran */
  function step(sand, m, n, sign, power) {
    var a = m * Math.PI, b = n * Math.PI;
    var s = effectiveSign(m, n, sign);
    var jump = 0.022 * power;
    var maxPull = 0.004 * power;
    var soft = (a * a + b * b) * 0.02; // mencegah lompatan saat gradien ~0
    var xs = sand.x, ys = sand.y;

    for (var i = 0; i < xs.length; i++) {
      var x = xs[i], y = ys[i];
      var cax = Math.cos(a * x), cby = Math.cos(b * y);
      var cbx = Math.cos(b * x), cay = Math.cos(a * y);
      var u = cax * cby + s * cbx * cay;
      var ux = -a * Math.sin(a * x) * cby - s * b * Math.sin(b * x) * cay;
      var uy = -b * cax * Math.sin(b * y) - s * a * cbx * Math.sin(a * y);

      // Geser menuju garis simpul (u = 0).
      var k = 0.12 * u / (ux * ux + uy * uy + soft);
      var dx = -k * ux, dy = -k * uy;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > maxPull) {
        dx *= maxPull / d;
        dy *= maxPull / d;
      }

      // Lompatan acak sebanding dengan |u|.
      var r = jump * Math.abs(u) * 0.5 + 0.0004;
      xs[i] = reflect(x + dx + (Math.random() - 0.5) * r);
      ys[i] = reflect(y + dy + (Math.random() - 0.5) * r);
    }
  }

  function settle(sand, m, n, sign, steps) {
    for (var i = 0; i < steps; i++) step(sand, m, n, sign, 1);
  }

  /* Gambar */
  function draw(canvas, sand, grain) {
    var ctx = canvas.getContext('2d');
    var css = getComputedStyle(document.documentElement);
    var pad = canvas.width * 0.012;
    var span = canvas.width - pad * 2 - grain;
    ctx.fillStyle = css.getPropertyValue('--plate').trim();
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = css.getPropertyValue('--sand').trim();
    for (var i = 0; i < sand.x.length; i++) {
      ctx.fillRect(pad + sand.x[i] * span, pad + sand.y[i] * span, grain, grain);
    }
  }

  window.Chladni = {
    PRESETS: PRESETS,
    effectiveSign: effectiveSign,
    createSand: createSand,
    resizeSand: resizeSand,
    step: step,
    settle: settle,
    draw: draw
  };
}());
