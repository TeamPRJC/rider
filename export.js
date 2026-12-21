/* export.js — เมนูส่งออก: สไลด์ PDF / Excel รหัสสมมุติ / Excel มีชื่อจริง (ต้องใส่รหัส)
   ชื่อจริงไม่ถูกเก็บในเว็บหรือ data.json จะมีเฉพาะเมื่อผู้ใช้อัปโหลด Excel ต้นฉบับในหน้านี้ (อยู่ในหน่วยความจำของเบราว์เซอร์เท่านั้น)
   หมายเหตุ: รหัสผ่านนี้เป็นเพียงด่านกันกดผิด ไม่ใช่ระบบความปลอดภัย ความปลอดภัยจริงคือไม่มีชื่อจริงอยู่ในเว็บเลย */
(function () {
  'use strict';
  const R = window.ROT; if (!R) return;
  const { S, nf, toast } = R, $ = (id) => document.getElementById(id);
  const HASH = '78de15d9886e287c1e3805f384899ca624e2ec39e3e83d422a5026998b9d5b22';
  const rid4 = (r) => 'R' + String(r).padStart(4, '0');
  const PL = ['Grab', 'Line Man', 'Shopee Food'], TC = { 1: 'ดีกว่าคนทั่วไป', 2: 'เท่าคนทั่วไป', 3: 'ต่ำกว่าคนทั่วไป' };
  const ISI = { 1: 'ไม่มีอาการ (0–7)', 2: 'เริ่มมีอาการ (8–14)', 3: 'ปานกลาง (15–21)', 4: 'รุนแรง (22–28)' };
  const BMI = { 1: 'น้ำหนักน้อย', 2: 'ปกติ', 3: 'ท้วม', 4: 'อ้วนระดับ 1', 5: 'อ้วนระดับ 2' };

  async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }

  function rows(named) {
    const D = S.D.slice().sort((a, b) => a.rid - b.rid);
    return D.map((d) => {
      const o = {};
      if (named) o['ชื่อ'] = (S.names && S.names[d.rid - 1]) || '';
      o['รหัส'] = rid4(d.rid); o['วันที่'] = d.dateKey; o['ภาค'] = d.reg; o['จังหวัด'] = d.provName; o['แพลตฟอร์ม'] = PL[d.plat] || '';
      o['อายุ'] = d.age; o['เพศ'] = d.sex === 0 ? 'ชาย' : d.sex === 1 ? 'หญิง' : ''; o['อาชีพไรเดอร์'] = d.job === 0 ? 'หลัก' : 'เสริม'; o['ปีที่ทำอาชีพ'] = d.yrs;
      o['BMI'] = d.bmi; o['กลุ่ม BMI'] = BMI[d.bc] || ''; o['สูบบุหรี่'] = d.smoke ? 'ใช่' : 'ไม่'; o['ดื่มแอลกอฮอล์'] = d.drink ? 'ใช่' : 'ไม่';
      o['คะแนน TMHI-15'] = d.tm; o['สุขภาพจิต'] = TC[d.tc] || ''; o['คะแนนการนอน ISI'] = d.sl; o['การนอน'] = ISI[d.sc] || '';
      o['คะแนนพฤติกรรมเสี่ยงขับขี่'] = d.as; o['จำนวนจุดปวดระดับปานกลางขึ้นไป'] = d.nmod; o['จำนวนอาการร่วม'] = d.nco;
      o['คะแนนรวม (16–48)'] = d.tot == null ? '' : d.tot; o['กลุ่ม A/B/C'] = d.tot == null ? '' : R.C.grade(d.tot);
      return o;
    });
  }
  function save(named) {
    if (typeof XLSX === 'undefined') { toast('โหลดตัวสร้างไฟล์ Excel ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'); return; }
    if (!S.D.length) { toast('ไม่มีข้อมูลตามตัวกรองที่เลือก'); return; }
    const data = rows(named), ws = XLSX.utils.json_to_sheet(data), wb = XLSX.utils.book_new();
    ws['!cols'] = Object.keys(data[0]).map((k) => ({ wch: Math.max(8, Math.min(26, k.length + 4)) }));
    XLSX.utils.book_append_sheet(wb, ws, 'ข้อมูล');
    const note = [['ข้อมูลส่งออกจาก Rider On Tour'], ['ส่งออกเมื่อ', new Date().toLocaleString('th-TH')], ['จำนวนแถว', data.length],
      ['รูปแบบ', named ? 'มีชื่อจริง (ใช้ภายในเท่านั้น ห้ามเผยแพร่)' : 'ไม่ระบุชื่อ ใช้รหัสสมมุติ R0001 ขึ้นไปแทนชื่อ'],
      ['รหัสผู้ตอบ', 'รหัสเรียงตามลำดับแถวในไฟล์ต้นฉบับ ไม่ได้สร้างจากชื่อ'],
      ['คะแนนรวม', 'ผลรวม 6 มิติ ช่วง 16–48 แบ่งกลุ่ม A (16–20) B (21–40) C (41–48) ว่างเมื่อข้อมูลไม่ครบทุกมิติ']];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(note), 'หมายเหตุ');
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    XLSX.writeFile(wb, 'RiderOnTour_' + (named ? 'named_' : 'ID_') + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + '.xlsx');
    toast('ส่งออก Excel แล้ว ' + nf(data.length) + ' แถว');
  }

  function build() {
    if ($('dlgExp')) return;
    const el = document.createElement('div'); el.className = 'ov'; el.id = 'dlgExp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'exT');
    const opt = 'display:block;width:100%;text-align:left;padding:12px 14px;border:1px solid var(--line,#DCE3EA);border-radius:12px;background:var(--surface,#fff);cursor:pointer;margin-bottom:10px;color:inherit;font:inherit';
    el.innerHTML = '<div class="modal"><h2 id="exT">ส่งออก</h2><p class="muted" id="exSub"></p>' +
      '<button type="button" id="exPdf" style="' + opt + '"><b>เอกสารนำเสนอ (PDF)</b><br><span class="muted">สไลด์แนวนอน หน้าปกเปลี่ยนตามตัวกรองและวันที่ส่งออก</span></button>' +
      '<button type="button" id="exAnon" style="' + opt + '"><b>ฐานข้อมูล Excel · ไม่ระบุชื่อ</b><br><span class="muted">ใช้รหัสสมมุติ R0001 แทนชื่อ เหมาะกับส่งต่อและวิเคราะห์</span></button>' +
      '<button type="button" id="exNamed" style="' + opt + '"><b>ฐานข้อมูล Excel · มีชื่อจริง</b><br><span class="muted">ต้องใส่รหัสผ่าน · ใช้ภายในทีมเท่านั้น</span></button>' +
      '<div id="exPw" style="display:none;margin:2px 0 10px"><label for="exPwIn" class="muted" style="display:block;margin-bottom:6px">รหัสผ่านสำหรับไฟล์ที่มีชื่อจริง</label><div class="row" style="justify-content:flex-start;gap:8px"><input id="exPwIn" type="password" autocomplete="off" style="flex:1;min-width:0"><button type="button" class="btn primary" id="exGo">ดาวน์โหลด</button></div><p class="err" id="exErr" style="margin:6px 0 0" role="alert"></p></div>' +
      '<div class="row"><button type="button" class="btn" id="exClose">ปิด</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', (e) => { if (e.target === el) R.closeDlg('dlgExp'); });
    $('exClose').onclick = () => R.closeDlg('dlgExp');
    $('exPdf').onclick = () => { R.closeDlg('dlgExp'); R.exportDeck ? R.exportDeck() : window.print(); };
    $('exAnon').onclick = () => { save(false); R.closeDlg('dlgExp'); };
    $('exNamed').onclick = () => { $('exPw').style.display = 'block'; $('exErr').textContent = ''; $('exPwIn').focus(); };
    const go = async () => {
      const v = $('exPwIn').value; $('exErr').textContent = '';
      if ((await sha(v)) !== HASH) { $('exErr').textContent = 'รหัสผ่านไม่ถูกต้อง'; return; }
      if (!S.names || !S.names.length) { $('exErr').textContent = 'ยังไม่มีชื่อในหน้านี้ ชื่อไม่ถูกเก็บในเว็บ กรุณากด "อัปเดตข้อมูล" แล้วเลือกไฟล์ Excel ต้นฉบับ จากนั้นกด "ใช้ข้อมูลนี้ในหน้านี้" แล้วส่งออกอีกครั้ง'; return; }
      save(true); $('exPwIn').value = ''; R.closeDlg('dlgExp');
    };
    $('exGo').onclick = go; $('exPwIn').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  }
  R.openExport = () => {
    build();
    $('exSub').textContent = 'ตามตัวกรองที่เลือกอยู่ตอนนี้ · ' + nf(S.D.length) + ' แถว';
    $('exPw').style.display = 'none'; $('exPwIn').value = ''; $('exErr').textContent = '';
    $('exNamed').style.display = S.locked ? 'none' : 'block';
    R.openDlg('dlgExp');
  };
})();
