// Link Google Sheets yang sudah dipublikasikan ke web (File > Bagikan > Publikasikan ke web).
// Kalau terisi, situs memakai isi spreadsheet. Data di bawah hanya cadangan saat spreadsheet tidak bisa dibuka.
const SPREADSHEET = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSfCKHrtJ4nKaVTgF4dqNO-9ljQvYjKTCIBWFZT18FtkmkuMls-lqQ3SCTghRau_iUG6p01Hdr2HxB6/pubhtml";

// Nomor ini dipakai selama baris WhatsApp di spreadsheet masih kosong.
// Nomor WhatsApp pakai 62, tanpa + dan tanpa spasi. Contoh: "6281234567890"
// Sosmed: isi nama akun dan link lengkapnya. Yang kosong tampil "belum diisi".
const KONTAK = {
  whatsapp: "62859130957253",
  sosmed: [
    { jenis: "tiktok", nama: "TikTok", akun: "", link: "" },
    { jenis: "instagram", nama: "Instagram", akun: "", link: "" },
    { jenis: "youtube", nama: "YouTube", akun: "", link: "" },
  ],
};

// Susunannya: kategori > sub > isi.
// Gadget: tempel link affiliate Shopee di "link". harga boleh kosong.
// gambar bisa diganti foto sendiri, misalnya "gambar/foto-t480.webp".
const KATEGORI = [
  { id: "gadget", nama: "Rekomendasi gadget", pendek: "Gadget", gambar: "gambar/tws.webp", tombol: "Beli di Shopee", shopee: true, sub: [
    { nama: "Laptop", isi: [
      { nama: "Lenovo ThinkPad T480", gambar: "gambar/laptop.webp", harga: "", link: "",
        alasan: "RAM dan SSD bisa diganti sendiri, jadi enak dipakai lama.",
        catatan: "Baterainya ada dua. Cek kesehatan keduanya." },
      { nama: "Dell Latitude 7490", gambar: "gambar/laptop.webp", harga: "", link: "",
        alasan: "Laptop kantor 14 inci dengan dua slot RAM.",
        catatan: "Pastikan BIOS tidak dikunci kantor lama." },
      { nama: "MacBook Air M1", gambar: "gambar/laptop.webp", harga: "", link: "",
        alasan: "Tanpa kipas, jadi tidak berisik sama sekali.",
        catatan: "RAM dan SSD tidak bisa ditambah. Pilih kapasitasnya dari awal." },
    ] },
    { nama: "TWS", isi: [
      { nama: "Soundcore P40i", gambar: "gambar/tws.webp", harga: "", link: "",
        alasan: "Ada peredam bising, dan kotaknya bisa jadi dudukan HP.", catatan: "" },
      { nama: "Moondrop Space Travel", gambar: "gambar/tws.webp", harga: "", link: "",
        alasan: "TWS kecil dengan peredam bising.",
        catatan: "Kotaknya tanpa tutup, jadi simpan di tempat yang aman." },
    ] },
    { nama: "Aksesori", isi: [
      { nama: "SSD NVMe M.2 2280", gambar: "gambar/simpan.webp", harga: "", link: "",
        alasan: "Menambah ruang simpan di laptop yang slotnya cocok.",
        catatan: "Cek dulu slotnya, karena ada laptop yang hanya menerima SATA." },
      { nama: "Charger GaN 65W USB-C", gambar: "gambar/charger.webp", harga: "", link: "",
        alasan: "Satu kepala charger untuk laptop dan HP.",
        catatan: "Laptop harus bisa mengisi daya lewat USB-C." },
      { nama: "Logitech M331 Silent", gambar: "gambar/mouse.webp", harga: "", link: "",
        alasan: "Kliknya pelan, cocok untuk kelas dan perpustakaan.",
        catatan: "Memakai receiver USB-A. Siapkan adaptor kalau laptopmu hanya punya USB-C." },
    ] },
  ] },
  { id: "aplikasi", nama: "Aplikasi", gambar: "gambar/aplikasi.webp", tombol: "Unduh aplikasi", sub: [
    { nama: "Android", isi: [
      { nama: "LocalSend", gambar: "gambar/aplikasi.webp", link: "https://localsend.org/download",
        alasan: "Kirim file antarperangkat tanpa kabel dan tanpa internet.", catatan: "Kedua perangkat harus di Wi-Fi yang sama." },
      { nama: "VLC untuk Android", gambar: "gambar/aplikasi.webp", link: "https://www.videolan.org/vlc/download-android.html",
        alasan: "Memutar hampir semua format video, tanpa iklan.", catatan: "" },
    ] },
    { nama: "iOS", isi: [
      { nama: "LocalSend", gambar: "gambar/aplikasi.webp", link: "https://localsend.org/download",
        alasan: "Kirim file antarperangkat tanpa kabel dan tanpa internet.", catatan: "Kedua perangkat harus di Wi-Fi yang sama." },
      { nama: "VLC untuk iOS", gambar: "gambar/aplikasi.webp", link: "https://www.videolan.org/vlc/download-ios.html",
        alasan: "Memutar hampir semua format video, tanpa iklan.", catatan: "" },
    ] },
    { nama: "Windows", isi: [
      { nama: "Recheck Laptop by Teknopersen", gambar: "gambar/recheck.png", link: "https://pasartela.github.io/recheck/Recheck-1.0.zip",
        alasan: "Cek kesehatan baterai, SSD, dan spek lengkap laptop.", catatan: "Untuk Windows 10 dan 11." },
    ] },
  ] },
  { id: "website", nama: "Website", gambar: "gambar/website.webp", tombol: "Buka website", sub: [
    { nama: "Cek perangkat", isi: [
      { nama: "Recheck Laptop by Teknopersen", gambar: "gambar/recheck.png", link: "https://pasartela.github.io/recheck/",
        alasan: "Tes keyboard, layar, speaker, mic, dan kamera laptop.", catatan: "Gratis, tanpa instalasi." },
      { nama: "Fast.com", gambar: "gambar/website.webp", link: "https://fast.com/",
        alasan: "Cek kecepatan internet. Tesnya langsung jalan saat dibuka.", catatan: "" },
    ] },
    { nama: "Edit gambar", isi: [
      { nama: "Photopea", gambar: "gambar/website.webp", link: "https://www.photopea.com/",
        alasan: "Edit foto dan file PSD langsung di browser.", catatan: "Versi gratisnya menampilkan iklan." },
      { nama: "Squoosh", gambar: "gambar/website.webp", link: "https://squoosh.app/",
        alasan: "Mengecilkan ukuran foto sambil membandingkan hasilnya.", catatan: "" },
    ] },
  ] },
];

// Ceklis sebelum membeli laptop bekas.
const CEKLIS = [
  ["Keyboard", "Tekan semua tombol satu per satu."],
  ["Layar", "Lihat warna polos untuk mencari titik mati dan garis."],
  ["Speaker, mic, dan kamera", "Putar suara kiri dan kanan, lalu coba rekam."],
  ["Baterai", "Bandingkan kapasitas sekarang dengan kapasitas awalnya."],
  ["SSD", "Lihat kesehatan dan suhunya."],
  ["Akun dan BIOS", "Pastikan akun pemilik lama sudah keluar dan BIOS tidak memakai kata sandi."],
];
