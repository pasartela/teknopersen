const $ = (s) => document.querySelector(s);
const ikon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const luar = 'target="_blank" rel="noopener"';

const aman = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function tampilKontak(k) {
  $("#wa").innerHTML = k.whatsapp
    ? `<a class="btn kuning" href="https://wa.me/${aman(k.whatsapp)}?text=${encodeURIComponent("Halo Teknopersen, saya mau tanya soal gadget.")}" ${luar} aria-label="Tanya lewat WhatsApp">${ikon("whatsapp")}<span>WhatsApp</span></a>`
    : k.tanpaWa ? "" : `<span class="btn">${ikon("whatsapp")}<span>WhatsApp menyusul</span></span>`;
  const isi = k.sosmed.map((s) => {
    const gambar = document.getElementById(`i-${s.jenis}`) ? ikon(s.jenis) : "";
    if (s.link) return `<li><a href="${aman(s.link)}" ${luar}>${gambar}<span>${aman(s.nama)}<small>${aman(s.akun)}</small></span></a></li>`;
    return k.dariSheet ? "" : `<li><span class="kosong">${gambar}<span>${aman(s.nama)}<small>belum diisi</small></span></span></li>`;
  }).join("");
  $(".sosmed").innerHTML = isi;
  // Simbol di bawah logo: TikTok, Instagram, dan Threads selalu tampil. Yang lain tampil kalau link-nya ada.
  const utama = KONTAK.sosmed.map((u) => k.sosmed.find((s) => s.jenis === u.jenis && s.link) || u);
  const lain = k.sosmed.filter((s) => s.link && !utama.includes(s) && document.getElementById(`i-${s.jenis}`));
  $(".simbol").innerHTML = [...utama, ...lain].map((s) => s.link
    ? `<li><a href="${aman(s.link)}" ${luar} aria-label="${aman(s.nama)}">${ikon(s.jenis)}</a></li>`
    : `<li><span role="img" aria-label="${aman(s.nama)}, link menyusul">${ikon(s.jenis)}</span></li>`).join("");
}

// Katalog: tab (gadget, aplikasi, website), lalu saringan per sub
let kategori = [];
let tab;
let sub = "Semua";
const tombol = (nama, aktif) => `<button data-n="${aman(nama)}" aria-pressed="${nama === aktif}">${aman(nama)}</button>`;

function tandai(wadah, aktif) {
  document.querySelectorAll(`${wadah} button`).forEach((b) => b.setAttribute("aria-pressed", b.dataset.n === aktif));
}
let tampilan = [];
const tautan = (g, kelas = "") => g.link
  ? `<a class="${kelas}${tab.shopee ? " shopee" : ""}" href="${aman(g.link)}" target="_blank" rel="noopener${tab.shopee ? " sponsored" : ""}" aria-label="${aman(`${tab.tombol}: ${g.nama}`)}">${tab.shopee ? `<img src="gambar/shopee.webp" alt="">Shopee` : aman(tab.tombol)}</a>`
  : `<span class="nanti">Link menyusul</span>`;
const daftarSpek = (g) => g.spek?.length ? `<ul class="spek">${g.spek.map((s) => `<li>${aman(s)}</li>`).join("")}</ul>` : "";

const kartu = (g, i) => `<li>
    <div class="foto"><img src="${aman(g.gambar)}" alt="" loading="lazy" referrerpolicy="no-referrer"${!tab.shopee || Object.values(IKON).includes(g.gambar) ? ` class="ikon${g.gambar === IKON.recheck ? " bulat" : ""}"` : ""}>
      ${g.tier ? `<span class="cap tier t-${aman(g.tier[0])}">Tier ${aman(g.tier)}</span>` : ""}
      ${g.kondisi ? `<span class="cap kondisi${/^baru$/i.test(g.kondisi) ? " baru" : ""}">${aman(g.kondisi)}</span>` : ""}
      ${g.label ? `<span class="cap label">${aman(g.label)}</span>` : ""}</div>
    <div class="isi">${g.pilihan ? `<p class="pilihan">${aman(g.pilihan)}</p>` : ""}<h3>${aman(g.nama)}</h3>
      ${daftarSpek(g) || `<p class="redup">${aman(g.alasan)}</p>`}
      <div class="bawah">${g.harga ? `<p class="harga">${aman(g.harga)}</p>` : ""}
      <div class="aksi">${tab.shopee ? `<button data-i="${i}" aria-label="Detail ${aman(g.nama)}">Detail</button>` : ""}${tautan(g, "beli")}</div></div></div></li>`;

// Jendela detail
const jendela = $("#detail");
$(".daftar").onclick = (e) => {
  const g = tampilan[e.target.dataset.i];
  if (!g) return;
  jendela.innerHTML = `<form method="dialog"><button aria-label="Tutup">&times;</button></form>
    <h2>${aman(g.nama)}</h2>${g.harga ? `<p class="harga">${aman(g.harga)}</p>` : ""}${daftarSpek(g)}
    ${g.alasan ? `<p>${aman(g.alasan)}</p>` : ""}${g.catatan ? `<p class="redup">${aman(g.catatan)}</p>` : ""}
    <div class="aksi">${tautan(g, "beli")}</div>`;
  jendela.showModal();
};
jendela.onclick = (e) => { if (e.target === jendela) jendela.close(); };

// Urutan saringan. Gadget selalu menampilkan kelimanya, jenis lain di sheet menyusul di belakang. Website sementara hanya "Semua".
const URUTAN = { Gadget: ["Laptop", "Android", "iPhone", "TWS", "Aksesori"], Website: null };
function saringan(k) {
  const tetap = URUTAN[k.nama];
  if (tetap === null) return [];
  const awal = tetap || [];
  return [...awal, ...k.sub.map((x) => x.nama).filter((n) => !awal.some((a) => sama(a, n)))];
}
const sama = (a, b) => a.toLowerCase() === b.toLowerCase();

function tampil() {
  // Aplikasi yang sama di dua sub cukup muncul sekali di "Semua".
  const isi = tab.sub.filter((s) => sub === "Semua" || sama(s.nama, sub)).flatMap((s) => s.isi)
    .filter((g, i, semua) => sub !== "Semua" || semua.findIndex((x) => x.nama === g.nama) === i);
  tampilan = isi;
  $(".daftar").innerHTML = isi.map(kartu).join("");
  $(".kosong").hidden = isi.length > 0;
  // Foto yang gagal dimuat diganti ikon.
  document.querySelectorAll(".daftar .foto img").forEach((i, n) => (i.onerror = () => { i.onerror = null; i.src = isi[n].ikon || tab.gambar; if (!Object.values(FOTO).includes(isi[n].ikon)) i.className = "ikon"; }));
}
function bukaTab(k, s = "Semua") {
  tab = k;
  const daftar = ["Semua", ...saringan(k)];
  sub = daftar.includes(s) ? s : "Semua";
  tandai(".tab", k.nama);
  $(".saring").dataset.jumlah = daftar.length;
  $(".saring").innerHTML = daftar.map((n) => tombol(n, sub)).join("");
  tampil();
}
$(".tab").onclick = (e) => { const k = kategori.find((x) => x.nama === e.target.closest("button")?.dataset.n); if (k) bukaTab(k); };
$(".saring").onclick = (e) => { if (e.target.dataset.n) { sub = e.target.dataset.n; tandai(".saring", sub); tampil(); } };

function pasang(data) {
  kategori = data.kategori;
  const k = kategori.find((x) => tab && x.nama === tab.nama) || kategori[0];
  $(".tab").innerHTML = kategori.map((x) => `<button data-n="${aman(x.nama)}" aria-pressed="${x === k}" aria-label="${aman(x.nama)}">
    <img src="${aman(x.gambar)}" alt=""><span>${aman(x.nama)}</span></button>`).join("");
  bukaTab(k, sub);
  tampilKontak(data.kontak);
}
muatData(pasang);

// Tema
$("#tema").onclick = () => {
  const t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = t;
  try { localStorage.tema = t; } catch {}
};
