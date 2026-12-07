# BunnyOffice

Word + Excel sederhana dengan logo kelinci, toolbar biru pastel, dan 10 draft gabungan di localStorage. Vanilla HTML/CSS/JS, tanpa npm, server, akun, API, atau CDN runtime. Ini versi awal yang dapat dicoba, bukan pengganti Office yang sudah teruji untuk dokumen penting.

## Deploy di GitHub Pages (gratis untuk repo publik)

1. Ekstrak ZIP BunnyOffice. Jangan upload ZIP sebagai satu file.
2. Buka https://github.com/new dan buat repository bernama `bunnyoffice`. Pilih Public, aktifkan Add a README agar branch `main` tersedia, lalu Create repository.
3. Masuk ke tab Code, pilih Add file > Upload files. Tarik semua isi folder hasil ekstrak ke area upload (termasuk index.html, semua .js/.css, logo dan manifest). Jangan membuat folder BunnyOffice tambahan di dalam repository. `index.html` harus langsung berada di root.
4. Klik Commit changes. Jika README sudah dibuat, upload README ini untuk menggantikannya.
5. Buka Settings > Pages. Pada Build and deployment, Source pilih Deploy from a branch, Branch `main`, folder `/(root)`. Klik Save.
6. Buka kembali Settings > Pages setelah deployment berhasil. Pilih Visit site. URL biasanya `https://USERNAME.github.io/bunnyoffice/`. Lihat Actions jika gagal.
7. Untuk mengupdate, buka file di GitHub, klik ikon pensil, ubah kode, lalu Commit changes. Bisa juga upload ulang file yang berubah. Pertahankan alamat situs agar draft di origin yang sama tetap bisa diakses.

Panduan resmi: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Menjalankan tanpa GitHub

Ekstrak seluruh ZIP ke satu folder. Buka index.html di Chrome/Edge modern. Browser berbeda bisa memperlakukan localStorage pada file:// secara berbeda; untuk penyimpanan yang konsisten gunakan GitHub Pages HTTPS. Fitur PWA/offline service worker hanya aktif melalui HTTPS/localhost.

## Isi file

| File | Fungsi |
| --- | --- |
| index.html | Dashboard, editor dan dialog |
| style.css | Warna, desain, toolbar, tampilan halaman, print |
| icons.js | Ikon SVG lokal |
| app.js | Ribbon Home / Insert / Layout / View, interaksi |
| word.js | Word: teks, tabel, list, halaman, footer, TOC |
| excel.js | Grid, style, sheet, copy-paste |
| formula.js | Evaluator rumus dasar tanpa eval |
| storage.js | Draft, autosave, undo, redo, backup |
| io.js | Import/export DOCX/XLSX/CSV/JSON/HTML, gambar, print |
| logo.svg | Logo kelinci vektor yang bisa diedit |
| logo-192.png, logo-512.png | Ikon PWA |
| manifest.json, sw.js | Instalasi dan cache offline |

## Cara menggunakan

- Dashboard: klik Word atau Excel untuk draft baru. Import dihitung sebagai satu draft. Klik nama draft untuk buka, ikon pensil untuk rename, ikon duplikat untuk salin, unduh untuk backup JSON dan tong sampah untuk hapus. Maksimum 10 gabungan; tidak ada penghapusan otomatis.
- Word: blok teks, klik ikon B/I/U, warna swatch atau alignment; pilih font dan font size. Font asli Calibri/Times New Roman/Arial bergantung ketersediaan font di perangkat (fallback jika tidak tersedia).
- List: tab Home > ikon list/numbering. Klik preview preset seperti A.) / 1) / (i) atau pilih custom jenis, angka awal, prefix, suffix dan simbol. Enter melanjutkan urutan. Tab memasukkan tab, dialog paragraf mengatur indentasi dan jarak.
- Insert: tabel standar atau jurnal; klik dalam tabel sebelum menambah/menghapus row/column. Insert gambar dari file, gambar dikompresi JPEG untuk hemat penyimpanan. Pilih Heading 1–4 lalu Insert > ikon daftar isi untuk TOC dengan nomor halaman BunnyOffice. TOC diperbarui saat perubahan dokumen. Page break membelah konten di kursor; section break membuat section baru. Layout bisa berlaku pada halaman, section, atau semua halaman.
- Footer: Insert > ikon footer. Misalnya halaman 1–1 pilih tanpa nomor, 2–4 pilih i, ii, iii mulai 1, halaman 5–10 pilih 1, 2, 3 mulai 1. Aturan terakhir menang jika tumpang tindih. Nomor mengikuti posisi halaman, jadi periksa kembali setelah menambah/menghapus halaman.
- Excel: klik sel dan mulai mengetik; double-click atau F2 untuk edit. Enter/Tab untuk commit. Formula bar dapat diisi langsung. Pilih range dengan drag, Shift+klik, Shift+panah, atau ketik A1:D10 di kotak alamat lalu Enter. Klik judul baris/kolom untuk memilih seluruh baris/kolom; klik pojok kiri atas atau Ctrl+A untuk memilih semua. Fill warna dari swatch, border dari ikon, dan format font seperti Word. Insert tab untuk tambah/hapus baris/kolom. Sheet tab di bawah, klik + untuk sheet baru.
- Copy-paste Word selalu plain text. Excel menyalin nilai yang ditampilkan, bukan formula/format; paste TSV dari spreadsheet lain sebagai nilai. Tulis rumus langsung dengan = untuk menghitung.
- PDF / printer: klik ikon PDF atau printer, pilih Save as PDF atau printer yang tersedia di dialog sistem. Printer Bluetooth harus dipasangkan dahulu, dan OS/print service harus mengeksposnya ke browser. Tidak ada Web Bluetooth langsung atau driver printer di aplikasi. Periksa preview ukuran kertas, skala dan margin; nonaktifkan header/footer browser agar nomor halaman BunnyOffice tidak dobel. Untuk Excel, hanya sheet aktif dan area terpakai yang dicetak.
- Export: klik ikon download di editor, pilih DOCX/XLSX/PDF/JSON sesuai kebutuhan. Backup JSON mempertahankan data editor paling lengkap. Simpan backup berkala di folder pribadi, bukan repo publik.
- PWA: setelah site HTTPS pertama kali dimuat, service worker mencoba menyimpan seluruh source/asset agar bisa offline. Menu Chrome > Install app / Add to home screen jika perangkat mendukung.

## Rumus

`=SUM(A1:A10)`, `=AVERAGE(A1:A10)`, `=MIN(A1:A10)`, `=MAX(A1:A10)`, `=COUNT(A1:A10)`, `=COUNTA(A1:A10)`, `=COUNTIF(A1:A10,"Lunas")`, `=SUMIF(A1:A10,"Lunas",B1:B10)`, `=IF(A1>=75,"Lulus","Gagal")`, `=ROUND(A1,2)`, `=A1+B1`, `=A1-B1`, `=A1*B1`, `=A1/B1`, `=A1*10%`. Pemisah argumen koma atau titik koma. Gunakan titik sebagai desimal pada formula. Hanya referensi sel di sheet aktif; formula kompleks, referensi lintas sheet, absolute reference, macro, pivot, array formula dan wildcard lengkap belum didukung.

## Batasan penting

- localStorage adalah penyimpanan lokal per origin/browser, bukan database server. Kapasitas browser terbatas (sering sekitar 5 MB); 10 draft bukan jaminan 10 file besar. Clear site data, mode incognito, pindah browser/perangkat, atau perubahan alamat dapat menyebabkan draft tidak tersedia. Jangan simpan data sensitif pasien/klinik di aplikasi prototipe ini. Tidak ada login/enkripsi/sinkronisasi.
- Grid dibatasi 300 baris x 50 kolom dan import maksimal 30 sheet; performa pada perangkat lama perlu diuji. Undo menyimpan 25 snapshot terakhir. Delete/insert row/column memindahkan isi, tetapi tidak otomatis menyesuaikan referensi formula.
- Pagination sederhana: memindahkan blok utuh ke halaman berikutnya jika penuh, tidak memecah paragraf panjang atau tabel besar secara presisi. Konten yang tidak muat ditandai. Tidak otomatis menarik blok ke halaman sebelumnya. Print/PDF perlu diperiksa; hasil tidak selalu identik Word asli. Section break memakai halaman baru.
- Import/export Office menggunakan Office Open XML sederhana, tanpa CDN. DOCX mendukung teks dasar, heading, tabel, gambar raster dan sebagian section/footer; list DOCX impor dapat menjadi bullet sederhana, list custom ekspor menjadi teks marker, footer ekspor menjadi nomor/teks statis per section (bukan field PAGE dinamis di Word). Format kompleks, tema, shape, equation, gambar floating, tracked changes, formula Excel tidak didukung, dan lainnya bisa berubah/hilang. XLSX mendukung format sel dasar, formula dasar, dan beberapa sheet; gambar sel hanya bertahan di JSON/PDF, bukan XLSX. Import warna/font dipetakan ke pilihan BunnyOffice.
- Tidak ada direct print Bluetooth. Gunakan dialog cetak browser/OS. Tidak ada jaminan printer tertentu kompatibel.
- Tidak ada klaim keamanan/kompatibilitas untuk data atau dokumen produksi. Backup dokumen asli.

## Pengujian yang dilakukan

Semua JavaScript lolos `node --check`. Uji UI Chromium dengan HTML/JS/CSS yang di-inline hanya untuk test lokal (navigasi file/localhost diblokir lingkungan pengujian, localStorage diganti stub): membuat draft, mengetik, custom list A.), page break, footer i/ii, rumus SUM/COUNTIF/AVERAGE/MIN/MAX/COUNT/IF/persen, fill, border, export DOCX/XLSX, import ulang. File export dibaca dengan python-docx dan openpyxl. Belum menguji deployment live GitHub Pages, service worker offline pada situs live, penyimpanan nyata antar-restart browser, semua kasus import, ukuran PDF, HP, Chromebook, dan printer fisik.

Saat mengubah source, ubah nilai CACHE di sw.js (misalnya `bunnyoffice-v2`) agar cache lama diganti.

## Update v1.1 - Zoom

- Word dan Excel: tombol minus/plus dan slider di kanan bawah, rentang 40–200%, langkah 10%.
- Klik angka persentase untuk kembali ke 100%. Tab View juga memiliki kontrol zoom.
- Zoom hanya mengubah tampilan editor; tidak mengubah ukuran font, margin, isi atau skala hasil cetak.
- Jika sudah deploy versi sebelumnya, ganti index.html, app.js, style.css, dan sw.js di repository yang sama. Draft localStorage tetap memakai key lama.

## Update v1.2 - Seleksi Excel dan zoom

- Drag sel dengan klik kiri tahan, lalu geser dan lepas. Range dan jumlah sel terlihat di status bar.
- Shift+klik, Shift+panah, judul baris/kolom, Ctrl+A, dan kotak range mendukung seleksi.
- Fill, font, border, copy, dan Delete memakai range aktif.
- Zoom Word dan Excel 10–200%, slider di status bar. Klik angka untuk reset 100%.
- Update dari versi sebelumnya: ganti index.html, app.js, excel.js, style.css, sw.js (README.md opsional). Kunci localStorage tidak berubah. Backup dahulu dan buka di URL serta browser yang sama.

## Update v1.3 - Merge / unmerge (Word dan Excel)

- Excel: blok dengan drag, Shift+klik, Shift+panah, header atau ketik range (mis. A1:D3). Home memiliki ikon Merge, Merge & center, Unmerge; Insert juga memiliki Merge dan Unmerge. Merge menyimpan isi kiri atas seperti Excel, dengan konfirmasi jika data/gambar lain akan dihapus. Undo bisa memulihkan isi jika salah.
- Word: buat tabel melalui Insert, klik-tahan dan drag dari sel pertama ke sel terakhir, atau Shift+klik sel terakhir. Pilih Merge di Home atau Insert. Merge mempertahankan isi semua sel. Klik sel gabungan dan pilih Unmerge untuk mengembalikan jumlah baris/kolom asli (isi tetap di sel pertama).
- Merge horizontal dan vertikal disimpan di draft/backup JSON serta impor/ekspor XLSX dan DOCX. PDF/print memakai tampilan tabel editor. CSV tidak mendukung merge.
- Zoom 10–200% di kedua editor, klik angka untuk reset 100%.
- Batasan: pada Word, unmerge tabel dahulu untuk menambah/menghapus baris/kolom. Pada Excel, unmerge dahulu jika menghapus baris/kolom yang memotong merge atau paste banyak sel ke area merge.
- Uji Chromium (localStorage stub): drag A1:D3, fill warna, border, merge/unmerge horizontal+vertikal, zoom 10%, undo/redo, buka ulang draft dan impor/ekspor Office; hasil XLSX dibaca openpyxl dan DOCX dibaca python-docx. Belum menguji perangkat fisik atau deployment GitHub Pages.
- Update dari v1.0/v1.1: ganti `index.html`, `app.js`, `excel.js`, `word.js`, `io.js`, `icons.js`, `style.css`, `sw.js`, dan `README.md` (atau upload seluruh isi ZIP v1.3). Kunci localStorage tetap sama; backup draft dahulu, jangan bersihkan site data, dan gunakan URL/repository/browser yang sama.

## Update v1.4 - Vertical alignment

- Word dan Excel: ikon rata atas, tengah vertikal, dan bawah di Home serta Insert, di sebelah Merge/Unmerge. Pilih sel biasa, merged cell, atau blok banyak sel. Rata kiri/tengah/kanan tetap terpisah. Merge & center tetap mengatur rata tengah horizontal.
- Alignment vertikal disimpan dalam draft, backup JSON, XLSX dan DOCX, serta dipakai saat cetak.
- Update dari v1.3: ganti app.js, icons.js, excel.js, word.js, io.js, sw.js dan README.md. Kunci localStorage tidak berubah. Backup terlebih dahulu.
- Uji Chromium: rata atas/tengah/bawah pada merged cell Word dan Excel, blok banyak sel, undo/redo Excel, buka ulang draft (localStorage stub), validasi backup dan round-trip DOCX/XLSX. Alignment hasil ekspor bottom juga diverifikasi via python-docx dan openpyxl. PDF/printer fisik dan deployment live belum diuji.

## Update v1.5 - Drag gambar dan text wrapping

- Word: Insert > ikon gambar, pilih file, lebar, dan posisi. Default `In front of text` supaya bisa langsung drag. Klik gambar lalu tahan dan geser ke posisi yang diinginkan. Gambar inline yang di-drag otomatis menjadi front.
- Klik dua kali gambar atau pilih ikon Layout / wrap gambar di tab Insert untuk mengubah lebar, mode `In line with text`, `Through / Wrap text`, atau `In front of text`. Through mengikuti sisi kiri/kanan dan paragraf terdekat dari tempat drop. Hapus gambar melalui ikon tempat sampah di Insert.
- Front dapat digeser bebas di area halaman, termasuk melewati margin. Posisi disimpan dalam piksel halaman asli, tidak berubah akibat zoom. Through memakai float persegi kiri/kanan, bukan mesin wrapping bebas dua sisi atau kontur transparan seperti Microsoft Word.
- Mode, lebar, posisi front dan sisi through dipertahankan dalam draft, backup JSON, serta ekspor/impor DOCX BunnyOffice (OOXML wp:anchor, wrapNone / wrapThrough). Dokumen Word pihak ketiga dengan posisi relatif lain, wrapping kompleks, atau layout berbeda mungkin disederhanakan. Gambar Excel masih berada di dalam sel; fitur drag ini khusus Word.
- Uji Chromium: insert gambar dari file, drag saat zoom 60%, perubahan mode dan sisi, undo/redo, reopen draft (localStorage stub), backup, DOCX round-trip dan validasi XML anchor, serta render PDF via Chromium. Regression: drag sel Excel, fill/border, merge/unmerge dan vertical alignment Word/Excel, XLSX/DOCX round-trip, zoom 10%. Belum diuji di Microsoft Word asli, GitHub Pages live, HP atau printer fisik.
- Update dari v1.4: ganti `app.js`, `icons.js`, `word.js`, `io.js`, `style.css`, `sw.js`, `README.md`. Kunci localStorage tetap sama. Backup dahulu dan refresh setelah deployment. Jika versi lama masih muncul, tutup semua tab BunnyOffice dan buka ulang. Jangan hapus site data karena draft disimpan di sana.
