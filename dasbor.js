document.head.insertAdjacentHTML('beforeend', `<style>
body{background:#f3f6fb;font-family:Arial,sans-serif;color:#123a5c}
main{max-width:1100px}
button{background:#17649f;border:0;border-radius:8px;font-weight:bold}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
.k{background:#fff;border:1px solid #e6ecf3;border-radius:14px;padding:20px;text-align:left;color:#123a5c;margin:0;font-weight:normal}
.k b{display:block;font-size:1.6em}
.panel{margin:24px 0}
</style>`);

async function beranda() {
  data = cek(await db.from('dispensasi').select().order('dibuat', { ascending: false }));
  const n = cek(await db.from('notifikasi').select().order('id', { ascending: false }).limit(3));
  const hit = s => data.filter(d => d.status.startsWith(s)).length;
  const siswa = me.role == 'siswa';
  const tunggu = data.filter(d => siswa ? d.status.startsWith('Menunggu') :
    (d.status == 'Menunggu Guru Piket' && me.is_piket) || (d.status == 'Menunggu Wali Kelas' && d.wali_id == me.id));
  const menu = (aksi, judul, ket) => `<button class="k" onclick="${aksi}"><strong>${judul}</strong><br>${ket}</button>`;
  app.innerHTML = `<h2>Halo, ${e(me.nama)}</h2>${n.map(x => `<small>🔔 ${e(x.pesan)}</small><br>`).join('')}
  <h3>📊 Statistik Pengajuan</h3><div class="grid">${[['📋', data.length, 'Total Pengajuan'], ['⏳', hit('Menunggu'), 'Menunggu'], ['✓', hit('Disetujui'), 'Disetujui'], ['✕', hit('Ditolak'), 'Ditolak']]
    .map(x => `<div class="k">${x[0]}<b>${x[1]}</b>${x[2]}</div>`).join('')}</div>
  <div class="k panel"><h3>${siswa ? 'Pengajuan Saya yang Menunggu' : 'Menunggu Persetujuan Anda'} (${tunggu.length})</h3>
  ${tunggu.map(kartu).join('') || '<p style="text-align:center">✓<br>Tidak ada pengajuan yang menunggu</p>'}
  <button onclick="semua()">Lihat Semua Pengajuan</button></div>
  <h3>⚡ Menu Utama</h3><div class="grid">
  ${siswa ? menu('formAjukan()', '📝 Ajukan Dispensasi', 'Isi formulir pengajuan baru.') : menu('csv()', '📄 Laporan', 'Unduh laporan CSV.')}
  ${me.role == 'admin' ? menu('akun()', '👤 Buat Akun', 'Tambah akun pengguna.') : ''}
  ${menu('semua()', '📋 ' + (siswa ? 'Pengajuan Saya' : 'Riwayat'), 'Lihat status dan riwayat.')}
  ${menu('gantiSandi()', '🔐 Ubah Password', 'Ganti password akun.')}
  ${menu('keluar()', '🚪 Keluar', 'Akhiri sesi.')}</div>`;
}

function semua() {
  app.innerHTML = `<button onclick="beranda()">Kembali</button><h2>Semua Pengajuan</h2>${data.map(kartu).join('') || '<p>Belum ada pengajuan.</p>'}`;
}

async function gantiSandi() {
  const p = prompt('Password baru (minimal 8 karakter)');
  if (p === null) return;
  if (p.length < 8) return alert('Minimal 8 karakter');
  cek(await db.auth.updateUser({ password: p }));
  alert('Password diganti');
}


// Memuat fitur tambahan tanpa mengubah index.html
if (!document.querySelector('script[src^="prd.js"]')) {
  const s = document.createElement('script');
  s.src = 'prd.js';
  s.onload = () => { if (me) beranda(); };
  document.body.append(s);
}

// Tombol Keluar di kanan atas, untuk semua peran
if (!location.search.includes('v=')) {
  document.head.insertAdjacentHTML('beforeend', '<style>#keluarAtas{position:fixed;top:12px;right:16px;z-index:10;background:#c62828;margin:0}body.masuk #keluarAtas{display:none}@media print{#keluarAtas{display:none}}</style>');
  const t = document.createElement('button');
  t.id = 'keluarAtas';
  t.textContent = 'Keluar';
  t.hidden = !me;
  t.onclick = () => { if (confirm('Keluar dari aplikasi?')) keluar(); };
  document.body.append(t);
  new MutationObserver(() => { t.hidden = !me; }).observe(app, { childList: true });
}
