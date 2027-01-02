# Situs Teknopersen

Katalog rekomendasi gadget, aplikasi, dan website. Online di https://pasartela.github.io/teknopersen/ lewat GitHub Pages (branch `main`, folder utama).

Balas pemilik dengan Bahasa Indonesia yang sederhana. Pemilik menilai dari hasil jadi, jadi sebutkan link yang bisa langsung dicoba.

## Isi berkas

- HTML, CSS, dan JavaScript biasa, tanpa proses build.
- `data.js`: link Google Sheets, nomor WhatsApp, dan data cadangan kalau sheet tidak bisa dibuka.
- `sheet.js`: membaca sheet. `app.js`: menampilkan tab, kartu, dan jendela Detail.
- `gambar/`: logo dan ikon. Kata yang dikenal di kolom `foto` ada di `IKON` dalam `sheet.js`.

## Google Sheets

- Kolom: tab, jenis, nama, keterangan, harga, link, foto, label. Format lama (tampil, sub, alasan, catatan, tier, kondisi, pilihan, spek) tetap harus terbaca.
- `keterangan` gadget: daftar berkoma tanpa titik di akhir jadi poin spek. Kalimat pertama tampil di kartu, sisanya di Detail.
- `label` dipisah koma: Tier S, Bekas atau Baru, #2 Terlaris, Pilihan Mimin. `sembunyi` menyembunyikan baris.
- `foto` harus link gambar langsung, link Google Drive yang dibagikan, atau kata ikon. Link halaman web tidak bisa.
- Foto barang yang dikirim pemilik disimpan di `gambar/` dan didaftarkan di `FOTO` dalam `sheet.js`.
- Sheet hanya bisa diubah pemilik. Perubahan tampil sekitar 5 menit kemudian.
- Google menolak permintaan dari `file://`, jadi uji lewat alamat https (misalnya dengan mencegat permintaan di Playwright).

## Desain

- Latar abu gelap, bukan hitam pekat. Aksen kuning `#FFE600`, huruf Outfit, sudut membulat. Tanpa efek glow, kecuali tulisan harga dan judul utama.
- Warna lewat variabel di `:root`. Harus benar di tema gelap dan terang.
- Bagian atas ringkas dan rata tengah. Judul dan tab memakai huruf biasa, tidak kapital semua.
- Saringan diatur di `URUTAN` dalam `app.js`: gadget Semua, Laptop, Android, iPhone, TWS, Aksesori. Website sementara hanya Semua. Di HP ukurannya kecil dan sama lebar.
- Tab bergaya Chrome: ikon dan nama. Tanpa garis bawah.
- Nama produk kuning, harga hijau terang menyala dan tebal, tab dan saringan aktif kuning. Di tema terang: nama hitam dengan stabilo kuning, harga hijau tua, tulisan tab aktif hitam.
- Kartu ringkas: 4 per baris di laptop, 2 di HP, 1 di layar sangat kecil.
- Kartu gadget punya tombol Detail dan Shopee (oranye, dengan logo Shopee). Kartu aplikasi dan website hanya logo, keterangan singkat, dan satu tombol link.
- Tombol Katalog dan WhatsApp di atas sama warna dan tingginya. Di HP, WhatsApp berupa ikon bulat tanpa teks.

## Keputusan pemilik

- Pertahankan bagian Recheck di bawah katalog.
- Jangan dimunculkan lagi: ceklis laptop bekas, menu Recheck di atas, kalimat link afiliasi, serta logo dan nama Teknopersen di bagian bawah.
- Jangan mengarang harga, tier, peringkat, atau label.

## Mengerjakan perubahan

1. `git pull` dulu, karena pemilik bisa menyunting langsung di GitHub.
2. Ubah hanya yang diminta. Kalau maksudnya bisa dua, pilih yang paling masuk akal lalu sebutkan.
3. Uji di lebar 1280, 390, dan 320 piksel, di kedua tema, dan lihat tangkapan layarnya.
4. Naikkan angka `?v=` di `index.html` setiap CSS atau JavaScript berubah.
5. Commit dan push langsung ke `main`, tanpa pull request, lalu cek situs yang online.
6. Repo ini publik. Jangan memasukkan email, kunci, atau data pribadi, termasuk di identitas commit.

## Belum selesai

- Foto produk, link affiliate Shopee, serta link TikTok, Instagram, dan Threads. Semuanya diisi pemilik di sheet.
