// Membaca katalog dan kontak dari Google Sheets. Kolomnya: tampil, tab, sub, nama, harga, link, alasan, catatan, foto.
// Khusus gadget, boleh kosong: tier, kondisi, label, pilihan, spek (dipisah koma atau baris baru).

// Kata yang bisa ditulis di kolom foto.
const IKON = {
  laptop: "gambar/laptop.webp", tws: "gambar/tws.webp", ssd: "gambar/simpan.webp", charger: "gambar/charger.webp",
  mouse: "gambar/mouse.webp", aplikasi: "gambar/aplikasi.webp", website: "gambar/website.webp", recheck: "gambar/recheck.png",
  localsend: "gambar/localsend.webp", vlc: "gambar/vlc.webp", photopea: "gambar/photopea.webp", squoosh: "gambar/squoosh.webp", fast: "gambar/fast.webp",
};
const JENIS_TAB = {
  gadget: { nama: "Rekomendasi gadget", pendek: "Gadget", gambar: IKON.tws, tombol: "Beli di Shopee", shopee: true },
  aplikasi: { nama: "Aplikasi", gambar: IKON.aplikasi, tombol: "Unduh aplikasi" },
  website: { nama: "Website", gambar: IKON.website, tombol: "Buka website" },
};

function bacaCsv(teks) {
  const baris = [[]];
  let sel = "", kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (kutip) {
      if (c !== '"') sel += c;
      else if (teks[i + 1] === '"') { sel += '"'; i++; }
      else kutip = false;
    } else if (c === '"') kutip = true;
    else if (c === ",") { baris.at(-1).push(sel); sel = ""; }
    else if (c === "\n") { baris.at(-1).push(sel); sel = ""; baris.push([]); }
    else if (c !== "\r") sel += c;
  }
  baris.at(-1).push(sel);
  return baris;
}

function rapikanLink(l) {
  if (!l) return "";
  const u = /^[a-z][a-z0-9+.-]*:/i.test(l) ? l : `https://${l}`;
  try { return /^https?:$/.test(new URL(u).protocol) ? u : ""; } catch { return ""; }
}
function rapikanNomor(n) {
  const a = n.replace(/\D/g, "");
  return a.startsWith("0") ? `62${a.slice(1)}` : a.startsWith("8") ? `62${a}` : a;
}
const rapikanHarga = (h) => /^\d{4,}$/.test(h) ? `Rp${Number(h).toLocaleString("id-ID")}` : h;
function rapikanFoto(f, sub, bawaan, nama) {
  const kata = f.toLowerCase();
  // Foto kosong atau masih ikon umum: pakai logo kalau kata pertama namanya dikenal, misalnya "VLC untuk iOS".
  const awal = nama.toLowerCase().split(/[\s.]/)[0];
  if (["", "aplikasi", "website"].includes(kata) && Object.hasOwn(IKON, awal)) return IKON[awal];
  if (Object.hasOwn(IKON, kata)) return IKON[kata];
  const drive = f.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]+)/);
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w400`;
  if (f.startsWith("gambar/")) return f;
  return rapikanLink(f) || (Object.hasOwn(IKON, sub.toLowerCase()) ? IKON[sub.toLowerCase()] : bawaan);
}
function akunDari(link) {
  const a = decodeURIComponent(new URL(link).pathname).split("/").filter(Boolean)[0] || "";
  return a && !a.startsWith("@") ? `@${a}` : a;
}

function susun(teks) {
  const baris = bacaCsv(teks).map((b) => b.map((s) => s.trim()));
  const judul = baris.shift().map((j) => j.toLowerCase());
  if (!["tab", "nama", "link"].every((j) => judul.includes(j))) throw new Error("Kolom spreadsheet tidak cocok");
  const kontak = { whatsapp: "", sosmed: [], dariSheet: true, tanpaWa: true };
  const kategori = [];
  for (const b of baris) {
    const ambil = (j) => b[judul.indexOf(j)] || "";
    const nama = ambil("nama"), tab = ambil("tab"), kunci = tab.toLowerCase();
    if (!nama || !tab || /^(tidak|no|false)$/i.test(ambil("tampil"))) continue;
    if (kunci === "kontak") {
      if (nama.toLowerCase() === "whatsapp") {
        kontak.tanpaWa = false;
        kontak.whatsapp = rapikanNomor(ambil("link").replace(/.*wa\.me\//, "").replace(/\?.*/, "")) || KONTAK.whatsapp;
      }
      else {
        const link = rapikanLink(ambil("link"));
        kontak.sosmed.push({ jenis: nama.toLowerCase(), nama, link, akun: link && akunDari(link) });
      }
      continue;
    }
    let k = kategori.find((x) => x.kunci === kunci);
    if (!k) {
      const jenis = Object.hasOwn(JENIS_TAB, kunci) ? JENIS_TAB[kunci] : { nama: tab, gambar: IKON.website, tombol: "Buka link" };
      kategori.push(k = { kunci, sub: [], ...jenis });
    }
    const namaSub = ambil("sub") || "Lainnya";
    let s = k.sub.find((x) => x.nama.toLowerCase() === namaSub.toLowerCase());
    if (!s) k.sub.push(s = { nama: namaSub, isi: [] });
    s.isi.push({ nama, harga: rapikanHarga(ambil("harga")), link: rapikanLink(ambil("link")),
      tier: ambil("tier").replace(/^tier\s*/i, "").toUpperCase(), kondisi: ambil("kondisi"), label: ambil("label"), pilihan: ambil("pilihan"),
      spek: ambil("spek").split(/\n|;|,\s+/).map((x) => x.trim()).filter(Boolean),
      alasan: ambil("alasan"), catatan: ambil("catatan"), gambar: rapikanFoto(ambil("foto"), namaSub, k.gambar, nama) });
  }
  if (!kategori.length) throw new Error("Spreadsheet kosong");
  return { kategori, kontak };
}

// Urutan: simpanan kunjungan terakhir (langsung tampil), lalu spreadsheet, lalu data.js kalau dua-duanya tidak ada.
async function muatData(pasang) {
  const cadangan = { kategori: KATEGORI, kontak: KONTAK };
  if (!SPREADSHEET) return pasang(cadangan);
  let lama = null;
  try { lama = localStorage.katalog || null; if (lama) pasang(susun(lama)); } catch { lama = null; }
  try {
    const url = SPREADSHEET.replace(/\/pub(html)?(\?.*)?$/, "/pub?output=csv");
    const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error(`Spreadsheet menjawab ${r.status}`);
    const teks = await r.text();
    if (teks === lama) return;
    pasang(susun(teks));
    try { localStorage.katalog = teks; } catch {}
  } catch (e) {
    console.warn("Spreadsheet tidak terbaca:", e.message);
    if (!lama) pasang(cadangan);
  }
}
