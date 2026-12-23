(function () {
  'use strict';

  var C = window.Chladni;

  /* Daftar pola */
  var patterns = C.PRESETS.concat([
    { name: 'Berlian', m: 2, n: 4, sign: -1 },
    { name: 'Labirin', m: 6, n: 9, sign: 1 },
    { name: 'Renda', m: 7, n: 11, sign: -1 }
  ]);
  var list = document.getElementById('gallery');

  /* Kartu */
  var cards = patterns.map(function (p) {
    var item = document.createElement('li');
    var link = document.createElement('a');
    var canvas = document.createElement('canvas');
    var caption = document.createElement('span');
    var detail = document.createElement('small');

    link.href = 'index.html?m=' + p.m + '&n=' + p.n + '&s=' + p.sign;
    canvas.width = canvas.height = 360;
    canvas.setAttribute('aria-hidden', 'true');
    caption.textContent = p.name;
    detail.textContent = 'm = ' + p.m + ', n = ' + p.n + ', ' + (p.sign > 0 ? 'jumlah' : 'selisih');

    caption.appendChild(detail);
    link.appendChild(canvas);
    link.appendChild(caption);
    item.appendChild(link);
    list.appendChild(item);
    return { pattern: p, canvas: canvas, sand: null };
  });

  /* Gambar bertahap agar halaman tetap responsif */
  function build(i) {
    if (i >= cards.length) return;
    var card = cards[i], p = card.pattern;
    card.sand = C.createSand(5000);
    C.settle(card.sand, p.m, p.n, p.sign, 220);
    C.draw(card.canvas, card.sand, 1.5);
    setTimeout(function () { build(i + 1); }, 0);
  }

  document.addEventListener('themechange', function () {
    cards.forEach(function (card) {
      if (card.sand) C.draw(card.canvas, card.sand, 1.5);
    });
  });

  build(0);
}());
