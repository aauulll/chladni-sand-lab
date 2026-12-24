# Chladni Sand Lab

Simulasi interaktif pola pasir Chladni berbasis HTML, CSS, dan JavaScript murni (tanpa *build step* dan tanpa *backend*).

## Demo
- Lokal: buka `index.html` di browser (atau jalankan lewat *local server* saat pengembangan).
- GitHub Pages: `https://aauulll.github.io/chladni-sand-lab/`

## Fitur Utama
- Simulasi pola nodal di `<canvas>` dan halaman galeri/teori.
- Penyimpanan tema & preset lokal menggunakan `localStorage`.

## Deploy ke GitHub Pages
1. Unggah seluruh isi folder ke root repositori.
2. Buka **Settings → Pages → Source**, pilih **Deploy from a branch** (`main` / `/ (root)`).

## Struktur Folder
- `index.html` (Lab), `galeri.html`, `teori.html`
- `style.css`, `favicon.svg`
- `js/common.js` (tema, `localStorage`), `js/chladni.js` (model), `js/lab.js`, `js/galeri.js`
