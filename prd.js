const kembali = '<button onclick="beranda()">Kembali</button>';
const halaman = (j, isi) => app.innerHTML = `${kembali}<h2>${j}</h2>${isi}`;
const opsi = (arr, pilih) => arr.map(([v, t]) => `<option value="${e(v)}"${v == pilih ? ' selected' : ''}>${e(t)}</option>`).join('');
const waktu = t => new Date(t).toLocaleString('id-ID');

const berandaLama = beranda;
beranda = async function () {
  await berandaLama();
  const m = [['profil()', 'Profil'], ['notif()', 'Notifikasi'], ["daftar('Disetujui')", 'Disetujui'], ["daftar('Ditolak')", 'Ditolak']];
  if (['admin', 'kepsek'].includes(me.role)) m.push(['laporan()', 'Rekap, Statistik & Laporan']);
  if (me.role == 'admin') m.push(['pengguna()', 'Data Siswa & Guru'], ['kelasAdm()', 'Data Kelas'], ['jenisAdm()', 'Jenis Dispensasi'], ['logAdm()', 'Log Aktivitas']);
  app.insertAdjacentHTML('beforeend', `<h3>Menu Lainnya</h3><div class="grid">${m.map(x => `<button class="k" onclick="${x[0]}"><strong>${x[1]}</strong></button>`).join('')}</div>`);
};

const formLama = formAjukan;
formAjukan = async function () {
  const j = cek(await db.from('jenis').select().order('nama'));
  formLama();
  $('select[name=jenis]').innerHTML = opsi(j.map(x => [x.nama, x.nama]));
};

function daftar(s) { halaman('Pengajuan ' + s, data.filter(d => d.status == s).map(kartu).join('') || '<p>Belum ada.</p>'); }
function profil() {
  halaman('Profil', `<article>${[['Nama', me.nama], ['Peran', me.role], ['NIS', me.nis], ['NISN', me.nisn], ['Guru piket', me.is_piket ? 'Ya' : 'Tidak']].map(x => `${x[0]}: ${e(x[1] || '-')}`).join('<br>')}</article><button onclick="gantiSandi()">Ubah Password</button>`);
}
async function notif() {
  const n = cek(await db.from('notifikasi').select().order('id', { ascending: false }).limit(100));
  halaman('Notifikasi', n.map(x => `<article>${e(x.pesan)}<br><small>${waktu(x.dibuat)}</small></article>`).join('') || '<p>Belum ada.</p>');
}

function laporan() {
  halaman('Rekap & Laporan', `<label>Dari<input type="date" id="dari" onchange="isiLaporan()"></label><label>Sampai<input type="date" id="sampai" onchange="isiLaporan()"></label>
  <div id="hasil"></div><button onclick="print()">Cetak / PDF</button><button onclick="excel()">Excel</button><button onclick="csv()">CSV (semua)</button>`);
  isiLaporan();
}
function isiLaporan() {
  const a = $('#dari').value, b = $('#sampai').value;
  const r = data.filter(d => (!a || d.tanggal >= a) && (!b || d.tanggal <= b))
    .sort((x, y) => String(x.kelas).localeCompare(String(y.kelas), 'id', { numeric: true })
      || String(x.nama).localeCompare(String(y.nama), 'id') || x.tanggal.localeCompare(y.tanggal));
  const rekap = k => Object.entries(r.reduce((o, d) => (o[d[k]] = (o[d[k]] || 0) + 1, o), {})).map(x => `${e(x[0])}: ${x[1]}`).join(', ') || '-';
  $('#hasil').innerHTML = `<p><b>Total ${r.length}</b><br>Status: ${rekap('status')}<br>Jenis: ${rekap('jenis')}<br>Kelas: ${rekap('kelas')}</p>
  <div style="overflow:auto"><table border="1" cellpadding="4" style="border-collapse:collapse;background:#fff"><tr><th>Tanggal<th>Nama<th>Kelas<th>Jenis<th>Status</tr>
  ${r.map(d => `<tr>${[d.tanggal, d.nama, d.kelas, d.jenis, d.status].map(v => `<td>${e(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;
}
function excel() {
  const tulis = () => XLSX.writeFile(XLSX.utils.table_to_book($('#hasil table'), { raw: true }), 'laporan.xlsx');
  if (window.XLSX) return tulis();
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  s.onload = tulis; document.head.append(s);
}

let orang = [], kls = [];
async function muat() {
  orang = cek(await db.from('profiles').select().order('nama'));
  kls = cek(await db.from('kelas').select().order('nama'));
}
async function pengguna() {
  await muat();
  halaman('Data Siswa & Guru', orang.map((p, i) => `<article><b>${e(p.nama)}</b> (${e(p.role)}) ${e(p.nis || '')}<br><button onclick="ubah(${i})">Ubah</button></article>`).join(''));
}
function ubah(i) {
  const p = orang[i], f = (n, l) => `<label>${l}<input name="${n}" value="${e(p[n])}"></label>`;
  halaman('Ubah data', `<form onsubmit="simpan(event,${i})">${f('nama', 'Nama')}${f('nis', 'NIS')}${f('nisn', 'NISN')}
  <label>Kelas (siswa)<select name="kelas_id">${opsi([['', '-'], ...kls.map(k => [k.id, k.nama])], p.kelas_id || '')}</select></label>
  <label>Peran<select name="role">${opsi(['siswa', 'guru', 'kepsek', 'admin'].map(r => [r, r]), p.role)}</select></label>
  <label>Guru piket<select name="is_piket">${opsi([[false, 'Tidak'], [true, 'Ya']], p.is_piket)}</select></label><button>Simpan</button></form>`);
}
async function simpan(ev, i) {
  ev.preventDefault();
  const o = Object.fromEntries(new FormData(ev.target));
  o.kelas_id = o.kelas_id || null;
  cek(await db.from('profiles').update(o).eq('id', orang[i].id));
  pengguna();
}
async function kelasAdm() {
  await muat();
  const guru = [['', '- belum ada -'], ...orang.filter(p => p.role == 'guru').map(p => [p.id, p.nama])];
  halaman('Data Kelas', kls.map(k => `<article><b>${e(k.nama)}</b><label>Wali kelas<select onchange="setWali(${k.id},this.value)">${opsi(guru, k.wali_id || '')}</select></label></article>`).join('') + '<button onclick="tambah(\'kelas\')">Tambah kelas</button>');
}
async function setWali(id, w) { cek(await db.from('kelas').update({ wali_id: w || null }).eq('id', id)); }
let jns = [];
async function jenisAdm() {
  jns = cek(await db.from('jenis').select().order('nama'));
  halaman('Jenis Dispensasi', jns.map((j, i) => `<article>${e(j.nama)} <button onclick="hapusJenis(${i})">Hapus</button></article>`).join('') + '<button onclick="tambah(\'jenis\')">Tambah jenis</button>');
}
async function hapusJenis(i) { if (confirm('Hapus jenis ini?')) { cek(await db.from('jenis').delete().eq('nama', jns[i].nama)); jenisAdm(); } }
async function tambah(t) {
  const nama = prompt('Nama baru')?.trim();
  if (!nama) return;
  cek(await db.from(t).insert({ nama }));
  t == 'kelas' ? kelasAdm() : jenisAdm();
}
async function logAdm() {
  const l = cek(await db.from('log_aktivitas').select().order('id', { ascending: false }).limit(100));
  halaman('Log Aktivitas', l.map(x => `<article>${e(x.aksi)}<br><small>${waktu(x.dibuat)}</small></article>`).join('') || '<p>Belum ada.</p>');
}
