const $ = (s) => document.querySelector(s);
const ikon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const luar = 'target="_blank" rel="noopener"';

const aman = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function tampilKontak(k) {
  $("#wa").innerHTML = k.whatsapp
    ? `<a class="btn kuning" href="https://wa.me/${aman(k.whatsapp)}?text=${encodeURIComponent("Halo Teknopersen, saya mau tanya soal gadget.")}" ${luar}>${ikon("whatsapp")}Tanya lewat WhatsApp</a>`
    : k.dariSheet ? "" : `<span class="btn">${ikon("whatsapp")}Nomor WhatsApp belum diisi</span>`;
  const isi = k.sosmed.map((s) => {
    const gambar = document.getElementById(`i-${s.jenis}`) ? ikon(s.jenis) : "";
    if (s.link) return `<li><a href="${aman(s.link)}" ${luar}>${gambar}<span>${aman(s.nama)}<small>${aman(s.akun)}</small></span></a></li>`;
    return k.dariSheet ? "" : `<li><span class="kosong">${gambar}<span>${aman(s.nama)}<small>belum diisi</small></span></span></li>`;
  }).join("");
  document.querySelectorAll(".sosmed").forEach((u) => (u.innerHTML = isi));
}

// Katalog: tab (gadget, aplikasi, website), lalu saringan per sub
let kategori = [];
let tab;
let sub = "Semua";
const tombol = (nama, aktif) => `<button data-n="${aman(nama)}" aria-pressed="${nama === aktif}">${aman(nama)}</button>`;

function tandai(wadah, aktif) {
  document.querySelectorAll(`${wadah} button`).forEach((b) => b.setAttribute("aria-pressed", b.dataset.n === aktif));
}
function tampil() {
  // Aplikasi yang sama di dua sub cukup muncul sekali di "Semua".
  const isi = tab.sub.filter((s) => sub === "Semua" || s.nama === sub).flatMap((s) => s.isi)
    .filter((g, i, semua) => sub !== "Semua" || semua.findIndex((x) => x.nama === g.nama) === i);
  $(".daftar").innerHTML = isi.map((g) => `<li>
    <img src="${aman(g.gambar)}" alt="" referrerpolicy="no-referrer"${g.gambar === IKON.recheck ? ' class="bulat"' : ""}>
    <div><h3>${aman(g.nama)}</h3>${g.harga ? `<p class="harga">${aman(g.harga)}</p>` : ""}
    <p>${aman(g.alasan)}</p>${g.catatan ? `<p class="redup">${aman(g.catatan)}</p>` : ""}
    ${g.link ? `<a href="${aman(g.link)}" target="_blank" rel="noopener${tab.shopee ? " sponsored" : ""}" aria-label="${aman(`${tab.tombol}: ${g.nama}`)}">${aman(tab.tombol)}</a>`
      : `<span class="nanti">Link menyusul</span>`}</div></li>`).join("");
  // Foto yang gagal dimuat diganti ikon.
  document.querySelectorAll(".daftar img").forEach((i) => (i.onerror = () => { i.onerror = null; i.src = tab.gambar; }));
  $(".afiliasi").hidden = !tab.shopee;
}
function bukaTab(k, s = "Semua") {
  tab = k;
  sub = k.sub.some((x) => x.nama === s) ? s : "Semua";
  tandai(".tab", k.nama);
  $(".saring").innerHTML = ["Semua", ...k.sub.map((x) => x.nama)].map((n) => tombol(n, sub)).join("");
  tampil();
}
$(".tab").onclick = (e) => { const k = kategori.find((x) => x.nama === e.target.closest("button")?.dataset.n); if (k) bukaTab(k); };
$(".saring").onclick = (e) => { if (e.target.dataset.n) { sub = e.target.dataset.n; tandai(".saring", sub); tampil(); } };

function pasang(data) {
  kategori = data.kategori;
  const k = kategori.find((x) => tab && x.nama === tab.nama) || kategori[0];
  $(".tab").innerHTML = kategori.map((x) => `<button data-n="${aman(x.nama)}" aria-pressed="${x === k}" aria-label="${aman(x.nama)}">
    <img src="${aman(x.gambar)}" alt=""><span class="panjang">${aman(x.nama)}</span><span class="pendek">${aman(x.pendek || x.nama)}</span></button>`).join("");
  bukaTab(k, sub);
  tampilKontak(data.kontak);
}
muatData(pasang);

// Ceklis
$("#ceklis ul").innerHTML = CEKLIS.map(([a, b]) => `<li><label><input type="checkbox"><span><b>${a}</b>${b}</span></label></li>`).join("");
const hitung = () => {
  const n = document.querySelectorAll("#ceklis input:checked").length;
  $(".hitung").textContent = n === CEKLIS.length ? "Semua sudah dicek." : `${n} dari ${CEKLIS.length} sudah dicek`;
};
$("#ceklis ul").onchange = hitung;
hitung();

// Tema
$("#tema").onclick = () => {
  const t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = t;
  try { localStorage.tema = t; } catch {}
};
