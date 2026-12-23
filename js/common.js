(function () {
  'use strict';

  /* Penyimpanan (aman bila localStorage diblokir) */
  var KEY = 'chladni-sand-lab:v1';

  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY));
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }

  function save(patch) {
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.assign(load(), patch)));
    } catch (e) { /* mode privat / kuota penuh: abaikan */ }
  }

  /* Tema */
  // Dijalankan di <head> agar tidak ada kedipan warna saat halaman dimuat.
  var root = document.documentElement;
  var stored = load().theme;
  root.dataset.theme = stored === 'light' || stored === 'dark'
    ? stored
    : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

  document.addEventListener('DOMContentLoaded', function () {
    var button = document.getElementById('theme');
    function label() {
      button.textContent = root.dataset.theme === 'dark' ? 'Tema terang' : 'Tema gelap';
    }
    button.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      save({ theme: root.dataset.theme });
      label();
      document.dispatchEvent(new CustomEvent('themechange'));
    });
    label();
  });

  window.Store = { load: load, save: save };
}());
