document.head.insertAdjacentHTML('beforeend', `<style>
.kertas{background:#fff;color:#000;max-width:640px;padding:40px;font:11pt/1.6 "Times New Roman",serif;border:1px solid #ddd}
.kop{display:flex;align-items:center;gap:12px;text-align:center;border-bottom:2px solid #000;padding-bottom:12px;line-height:1.3;font-size:15pt}
.kop div{flex:1}.kop img{width:56px}.kop small{display:block;font-size:9pt}
.ttd{display:flex;text-align:center;margin-top:36px}.ttd div{flex:1}.ttd u{display:block;margin-top:56px;font-weight:bold}
@media print{body{background:#fff}main{padding:0;max-width:none}.kertas{border:0;padding:0;max-width:none}}
</style>`);

function surat(id) {
  const d = data.find(x => x.id == id);
  const baris = [['Nama', d.nama], ['NIS / Username', d.nis], ['Kelas', d.kelas], ['Jenis Dispensasi', d.jenis],
    ['Hari / Tanggal', new Date(d.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' })],
    ['Waktu', d.jam_mulai.slice(0, 5) + ' sampai ' + d.jam_selesai.slice(0, 5)],
    ['Tempat', d.tempat], ['Tujuan', d.tujuan], ['Alasan', d.alasan], ['Guru Pendamping', d.pendamping || '-'], ['Keterangan', d.keterangan || '-']];
  app.innerHTML = `<div class="kertas">
  <div class="kop"><img src="kemenag.png" alt=""><div>KEMENTERIAN AGAMA REPUBLIK INDONESIA<br>MADRASAH ALIYAH NEGERI 2<br>KOTA PROBOLINGGO<small>PROBOLINGGO</small></div><img src="kemenag.png" alt=""></div>
  <p style="text-align:center"><u style="font-size:14pt">SURAT DISPENSASI SISWA</u><br>Nomor: ${e(d.nomor_surat)}</p>
  <p>Yang bertanda tangan di bawah ini menerangkan bahwa siswa berikut telah mendapatkan persetujuan dispensasi:</p>
  <table>${baris.map(b => `<tr><td width="170">${b[0]}</td><td>: ${e(b[1])}</td></tr>`).join('')}</table>
  <p>Demikian surat dispensasi ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>
  <div class="ttd"><div>Mengetahui,<br>Guru Piket<u>${e(d.piket_nama)}</u><small>Disetujui ${new Date(d.piket_at).toLocaleDateString('id-ID', { dateStyle: 'long' })}</small></div><div>Mengetahui,<br>Wali Kelas<u>${e(d.wali_nama)}</u><small>Disetujui ${new Date(d.wali_at).toLocaleDateString('id-ID', { dateStyle: 'long' })}</small></div></div>
  <div id="qr" style="margin-top:20px;padding:8px;width:160px;background:#fff"></div></div>
  <button onclick="print()">Cetak / simpan PDF</button><button onclick="beranda()">Kembali</button>`;
  new QRCode($('#qr'), { text: location.origin + location.pathname + '?v=' + d.id, width: 160, height: 160, correctLevel: QRCode.CorrectLevel.M });
}

