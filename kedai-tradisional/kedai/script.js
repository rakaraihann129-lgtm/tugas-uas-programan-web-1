// ===== DATA (OBJECT & ARRAY) =====
const MENU = [
  {id:1,nama:"Nasi Uduk Komplit",kategori:"Makanan",harga:18000,ikon:"🍚"},
  {id:2,nama:"Soto Betawi",kategori:"Makanan",harga:25000,ikon:"🍲"},
  {id:3,nama:"Gado-gado",kategori:"Makanan",harga:20000,ikon:"🥗"},
  {id:4,nama:"Rawon Daging",kategori:"Makanan",harga:28000,ikon:"🥘"},
  {id:5,nama:"Sate Ayam (10 tusuk)",kategori:"Makanan",harga:27000,ikon:"🍢"},
  {id:6,nama:"Es Cendol",kategori:"Minuman",harga:12000,ikon:"🥤"},
  {id:7,nama:"Wedang Jahe",kategori:"Minuman",harga:10000,ikon:"🍵"},
  {id:8,nama:"Es Teh Manis",kategori:"Minuman",harga:6000,ikon:"🧋"},
  {id:9,nama:"Klepon",kategori:"Camilan",harga:10000,ikon:"🟢"},
  {id:10,nama:"Pisang Goreng",kategori:"Camilan",harga:12000,ikon:"🍌"},
  {id:11,nama:"Pempek Kapal Selam",kategori:"Camilan",harga:15000,ikon:"🐟"}
];
const PROMO = {KEDAI10: 0.1, MERDEKA: 0.17};
let promoAktif = "";

// ===== FUNCTION =====
const rp = n => "Rp " + n.toLocaleString("id-ID");
function ambil(k){ try { return JSON.parse(localStorage.getItem(k)) || []; } catch(e){ return []; } }
function simpan(k,v){ localStorage.setItem(k, JSON.stringify(v)); }
function updateBadge(){
  const total = ambil("cart").reduce((a,i)=>a+i.qty,0);
  document.getElementById("badge").textContent = total;
}
function tambah(id){
  const cart = ambil("cart");
  const ada = cart.find(i=>i.id===id);
  if(ada){ ada.qty++; } else { cart.push({id:id, qty:1}); }
  simpan("cart", cart); updateBadge();
}
function hitung(){
  const cart = ambil("cart"); let sub = 0;
  for(const item of cart){ const m = MENU.find(x=>x.id===item.id); sub += m.harga * item.qty; }
  const persen = PROMO[promoAktif] || 0;
  const dis = Math.round(sub*persen), pjk = Math.round((sub-dis)*0.1);
  return {sub, dis, pjk, total: sub-dis+pjk};
}

// ===== HALAMAN MENU =====
function halamanMenu(){
  let kat = "Semua", kata = "";
  const daftar = document.getElementById("daftar"), kosong = document.getElementById("kosong");
  function render(){
    daftar.innerHTML = ""; let n = 0;
    MENU.forEach(m=>{
      const cocokKat = (kat==="Semua" || m.kategori===kat);
      const cocokCari = m.nama.toLowerCase().includes(kata);
      if(cocokKat && cocokCari){
        n++;
        daftar.innerHTML += `<article class="kartu"><div class="ikon">${m.ikon}</div><h3>${m.nama}</h3><small>${m.kategori}</small><p class="harga">${rp(m.harga)}</p><button data-id="${m.id}">+ Tambah</button></article>`;
      }
    });
    kosong.hidden = n > 0;
  }
  document.querySelectorAll("#filter button").forEach(b=>{
    b.addEventListener("click", ()=>{
      document.querySelectorAll("#filter button").forEach(x=>x.classList.remove("aktif"));
      b.classList.add("aktif"); kat = b.dataset.kat; render();
    });
  });
  daftar.addEventListener("click", e=>{
    if(e.target.dataset.id){
      tambah(Number(e.target.dataset.id));
      e.target.textContent = "✓ Ditambahkan";
      setTimeout(()=>e.target.textContent="+ Tambah", 800);
    }
  });
  // jQuery: live search
  $("#cari").on("input", function(){ kata = $(this).val().toLowerCase().trim(); render(); });
  render();
}

// ===== HALAMAN KERANJANG =====
function halamanKeranjang(){
  const isi = document.getElementById("isi");
  function render(){
    const cart = ambil("cart");
    if(cart.length===0){ isi.innerHTML = '<p>Keranjang masih kosong. <a href="index.html">Pilih menu</a></p>'; }
    else {
      isi.innerHTML = cart.map(i=>{
        const m = MENU.find(x=>x.id===i.id);
        return `<div class="baris"><span>${m.ikon} <b>${m.nama}</b><br><small>${rp(m.harga)}</small></span>
        <span class="qty"><button data-a="kurang" data-id="${i.id}">-</button> ${i.qty} <button data-a="tambah" data-id="${i.id}">+</button> <button data-a="hapus" data-id="${i.id}">🗑</button></span></div>`;
      }).join("");
    }
    const h = hitung();
    document.getElementById("sub").textContent = rp(h.sub);
    document.getElementById("dis").textContent = "- " + rp(h.dis);
    document.getElementById("pjk").textContent = rp(h.pjk);
    document.getElementById("tot").textContent = rp(h.total);
    updateBadge();
  }
  isi.addEventListener("click", e=>{
    const a = e.target.dataset.a, id = Number(e.target.dataset.id);
    if(!a) return;
    let cart = ambil("cart"); const it = cart.find(i=>i.id===id);
    if(a==="tambah") it.qty++;
    else if(a==="kurang") it.qty--;
    else cart = cart.filter(i=>i.id!==id);
    simpan("cart", cart.filter(i=>i.qty>0)); render();
  });
  document.getElementById("pakai").addEventListener("click", ()=>{
    const k = document.getElementById("kode").value.trim().toUpperCase();
    const info = document.getElementById("infoPromo");
    if(PROMO[k]){ promoAktif = k; info.textContent = `Promo ${k} aktif (${PROMO[k]*100}%)`; info.style.color = "#15803d"; }
    else { promoAktif = ""; info.textContent = "Kode promo tidak valid"; info.style.color = "#dc2626"; }
    render();
  });
  document.getElementById("tipe").addEventListener("change", e=>{
    document.getElementById("wMeja").hidden = e.target.value !== "Makan di Tempat";
  });
  // ===== VALIDASI FORM =====
  document.getElementById("form").addEventListener("submit", e=>{
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const set = (id,msg) => { document.getElementById(id).textContent = msg; return msg === ""; };
    const tipe = v("tipe"), meja = Number(v("meja"));
    const ok = [
      set("eNama", v("nama").length < 3 ? "Nama minimal 3 karakter" : ""),
      set("eHp", /^08\d{8,11}$/.test(v("hp")) ? "" : "No. HP harus diawali 08 (10-13 digit)"),
      set("eTipe", tipe==="" ? "Pilih tipe pesanan" : ""),
      set("eMeja", (tipe==="Makan di Tempat" && (!meja || meja<1 || meja>20)) ? "Nomor meja 1-20" : "")
    ].every(Boolean);
    if(ambil("cart").length===0){ alert("Keranjang masih kosong!"); return; }
    if(!ok) return;
    const h = hitung(), trx = ambil("trx");
    trx.push({
      id: "TRX" + String(Date.now()).slice(-6),
      tanggal: new Date().toLocaleString("id-ID"),
      nama: v("nama"), hp: v("hp"), tipe: tipe, meja: tipe==="Makan di Tempat" ? meja : "-",
      catatan: v("catatan") || "-", promo: promoAktif || "-",
      items: ambil("cart").map(i=>({nama:MENU.find(m=>m.id===i.id).nama, qty:i.qty})),
      total: h.total, status: "Diproses"
    });
    simpan("trx", trx); simpan("cart", []);
    alert("Pesanan berhasil dicatat!"); location.href = "riwayat.html";
  });
  render();
}

// ===== HALAMAN RIWAYAT =====
function halamanRiwayat(){
  const wadah = document.getElementById("trx");
  function render(){
    const trx = ambil("trx");
    wadah.innerHTML = trx.length ? "" : "<p>Belum ada transaksi.</p>";
    let omzet = 0;
    trx.slice().reverse().forEach(t=>{
      omzet += t.total;
      const daftar = t.items.map(i=>`${i.nama} x${i.qty}`).join(", ");
      wadah.innerHTML += `<article class="trx"><header><strong>${t.id}</strong><span class="status ${t.status==="Selesai"?"selesai":""}">${t.status}</span></header>
      <p><small>${t.tanggal}</small></p><p>${t.nama} (${t.hp}) - ${t.tipe}${t.meja!=="-"?" / Meja "+t.meja:""}</p>
      <p>${daftar}</p><p>Catatan: ${t.catatan} | Promo: ${t.promo}</p><p><b>${rp(t.total)}</b></p>
      <button class="selesai-btn" data-id="${t.id}">Tandai Selesai</button> <button class="hapus" data-id="${t.id}">Hapus</button></article>`;
    });
    document.getElementById("jml").textContent = trx.length;
    document.getElementById("omzet").textContent = rp(omzet);
  }
  // jQuery: event + animasi
  $(document).on("click", ".selesai-btn", function(){
    const trx = ambil("trx"); const t = trx.find(x=>x.id===$(this).data("id"));
    t.status = "Selesai"; simpan("trx", trx); render();
  });
  $(document).on("click", ".hapus", function(){
    const id = $(this).data("id");
    $(this).closest("article").fadeOut(300, function(){
      simpan("trx", ambil("trx").filter(x=>x.id!==id)); render();
    });
  });
  render();
}

// ===== INISIALISASI =====
document.addEventListener("DOMContentLoaded", ()=>{
  updateBadge();
  switch(document.body.dataset.page){
    case "menu": halamanMenu(); break;
    case "keranjang": halamanKeranjang(); break;
    case "riwayat": halamanRiwayat(); break;
  }
});
