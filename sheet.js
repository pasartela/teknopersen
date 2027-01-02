// Membaca katalog dan kontak dari Google Sheets. Kolomnya: tab, jenis, nama, keterangan, harga, link, foto, label.
// Format lama masih dibaca: tampil, sub, alasan, catatan, tier, kondisi, pilihan, spek.

// Kata yang bisa ditulis di kolom foto.
const IKON = {
  laptop: "gambar/laptop.webp", tws: "gambar/tws.webp", ssd: "gambar/simpan.webp", charger: "gambar/charger.webp",
  mouse: "gambar/mouse.webp", aplikasi: "gambar/aplikasi.webp", website: "gambar/website.webp", recheck: "gambar/recheck.png",
  android: "gambar/aplikasi.webp", iphone: "gambar/aplikasi.webp",
  localsend: "gambar/localsend.webp", vlc: "gambar/vlc.webp", photopea: "gambar/photopea.webp", squoosh: "gambar/squoosh.webp", fast: "gambar/fast.webp",
};
// Foto barang yang disimpan di situs, dicari dari namanya. Dipakai kalau kolom foto kosong, berisi kata ikon, atau link-nya gagal.
const FOTO = { "thinkpad t470": "gambar/t470.webp" };
const JENIS_TAB = {
  gadget: { nama: "Gadget", gambar: IKON.tws, tombol: "Beli di Shopee", shopee: true },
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
  const kata = f.toLowerCase(), simpanan = nama.toLowerCase().replace(/^lenovo\s+/, "");
  if ((!f || Object.hasOwn(IKON, kata)) && Object.hasOwn(FOTO, simpanan)) return FOTO[simpanan];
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

const pecah = (t) => t.split(/\n|;|,\s+/).map((x) => x.trim()).filter(Boolean);
// "Tier S, Bekas, #2 Terlaris, Pilihan Mimin" dibagi ke tempatnya masing-masing di kartu.
function bacaLabel(t) {
  const h = {};
  for (const x of pecah(t)) {
    const j = /^tier\s/i.test(x) ? "tier" : /^(baru|bekas)$/i.test(x) ? "kondisi" : /^pilihan\b/i.test(x) ? "pilihan" : "label";
    h[j] = h[j] ? `${h[j]}, ${x}` : x;
  }
  return h;
}
// Daftar berkoma tanpa titik di akhir jadi poin spek. Kalimat biasa: yang pertama di kartu, sisanya di Detail.
function bacaKeterangan(t, gadget) {
  if (!gadget) return { alasan: t };
  if (/,\s|;|\n/.test(t) && !/[.!?]$/.test(t)) return { spek: pecah(t) };
  const m = t.match(/^(.+?[.!?])\s+(.+)$/s);
  return m ? { alasan: m[1], catatan: m[2] } : { alasan: t };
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
    if (!nama || !tab || /^(tidak|no|false)$/i.test(ambil("tampil")) || /^sembunyi/i.test(ambil("label"))) continue;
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
    const namaSub = ambil("jenis") || ambil("sub") || "Lainnya";
    const l = bacaLabel(ambil("label")), t = bacaKeterangan(ambil("keterangan"), k.shopee);
    let s = k.sub.find((x) => x.nama.toLowerCase() === namaSub.toLowerCase());
    if (!s) k.sub.push(s = { nama: namaSub, isi: [] });
    s.isi.push({ nama, harga: rapikanHarga(ambil("harga")), link: rapikanLink(ambil("link")),
      tier: (ambil("tier") || l.tier || "").replace(/^tier\s*/i, "").toUpperCase(), kondisi: ambil("kondisi") || l.kondisi, label: l.label, pilihan: ambil("pilihan") || l.pilihan,
      spek: t.spek || pecah(ambil("spek")),
      alasan: t.alasan || ambil("alasan"), catatan: t.catatan || ambil("catatan"), gambar: rapikanFoto(ambil("foto"), namaSub, k.gambar, nama), ikon: rapikanFoto("", namaSub, k.gambar, nama) });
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
