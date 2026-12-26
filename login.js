document.head.insertAdjacentHTML('beforeend', `<style>
body.masuk{background:url(gedung.jpg) center/cover fixed #1d6b5c}
body.masuk main{max-width:1000px}
.login{min-height:92vh;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif}
.boks{display:flex;flex-wrap:wrap;width:950px;border-radius:20px;overflow:hidden;background:#fff;color:#123a5c}
.boks>*{flex:1 1 300px;padding:80px 42px;box-sizing:border-box}
.boks .kiri{background:rgba(44,95,140,.95);color:#fff;text-align:center}
.kiri img{width:125px;border-radius:50%}
.kiri h3{letter-spacing:5px}
.boks button{width:100%;margin:10px 0;background:#17649f;border:0;border-radius:8px;font-weight:bold}
.boks input{border-radius:8px}
.lihat{position:absolute;right:12px;top:13px;color:#17649f;font-weight:bold;cursor:pointer}
</style>`);

async function mulai() {
  const v = new URLSearchParams(location.search).get('v');
  if (v) {
    const [d] = cek(await db.rpc('verifikasi', { p_id: v }));
    if (!d) return app.innerHTML = '<h1>Surat tidak valid</h1>';
    const baris = [['Nomor', d.nomor_surat], ['Nama', d.nama], ['Kelas', d.kelas],
      ['Hari / Tanggal', new Date(d.tanggal).toLocaleDateString('id-ID', { dateStyle: 'full' })],
      ['Waktu', d.jam_mulai.slice(0, 5) + ' sampai ' + d.jam_selesai.slice(0, 5)]];
    return app.innerHTML = `<div class="kertas" style="padding:20px">
    <div class="kop" style="font-size:11pt;gap:8px"><img src="kemenag.png" alt="" style="width:40px"><div>KEMENTERIAN AGAMA REPUBLIK INDONESIA<br>MADRASAH ALIYAH NEGERI 2<br>KOTA PROBOLINGGO</div></div>
    <h3 style="text-align:center;color:#127a3d">✓ SURAT DISPENSASI SAH</h3>
    <table>${baris.map(x => `<tr><td style="vertical-align:top;width:110px">${x[0]}</td><td>: ${e(x[1])}</td></tr>`).join('')}</table>
    <div class="ttd"><div>Disetujui,<br>Guru Piket<u style="margin-top:24px">${e(d.piket_nama)}</u></div><div>Disetujui,<br>Wali Kelas<u style="margin-top:24px">${e(d.wali_nama)}</u></div></div></div>`;
  }
  const { data: { user } } = await db.auth.getUser();
  document.body.classList.toggle('masuk', !user);
  if (!user) return app.innerHTML = `<div class="login"><div class="boks">
  <div class="kiri"><img src="logo.png" alt="Logo"><h2>MAN 2 KOTA PROBOLINGGO</h2><p>Sistem Informasi Pengajuan dan Pengelolaan Dispensasi Siswa Berbasis Web.</p><h3>DISPENSA</h3></div>
  <form onsubmit="masuk(event)"><h1>Selamat Datang</h1><p>Silakan masuk menggunakan akun Dispensa Anda.</p>
  <label><b>Username</b><input name="user" autocapitalize="none" required></label>
  <label><b>Password</b><span style="position:relative;display:block"><input name="password" type="password" id="pw" required>
  <a class="lihat" onclick="const p=document.getElementById('pw');p.type=p.type=='password'?'text':'password'">Lihat</a></span></label>
  <button>Masuk</button><p style="text-align:center"><small>© 2026 Dispensa MAN 2 Kota Probolinggo</small></p></form></div></div>`;
  me = cek(await db.from('profiles').select().eq('id', user.id).single());
  await beranda();
}

mulai();
if (location.search.includes('v=')) setTimeout(mulai, 1500);
