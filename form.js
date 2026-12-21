/* Rider On Tour — แบบประเมินสุขภาพไรเดอร์ (ฟอร์มมือถือ)
   ตอบเสร็จ → สร้างแถว 63 ช่องตรงกับไฟล์ Excel เดิม → ส่งเข้า Google Sheet ผ่าน Apps Script
   ค่าที่เก็บเหมือนฟอร์ม Google เดิมทุกตัวอักษร เพื่อให้แดชบอร์ดอ่านต่อได้ทันที */
(function () {
  'use strict';
  const CFG = window.ROT_CONFIG || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (t, a, ...kids) => { const e = document.createElement(t); if (a) for (const k in a) { if (k === 'class') e.className = a[k]; else if (k === 'html') e.innerHTML = a[k]; else if (k.slice(0, 2) === 'on') e[k] = a[k]; else e.setAttribute(k, a[k]); } kids.flat().forEach((c) => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const qs = new URLSearchParams(location.search);

  const PROV = ['กรุงเทพมหานคร','สมุทรปราการ','นนทบุรี','ปทุมธานี','อยุธยา','อ่างทอง','ลพบุรี','สิงห์บุรี','ชัยนาท','สระบุรี','ชลบุรี','ระยอง','จันทบุรี','ตราด','ฉะเชิงเทรา','ปราจีนบุรี','นครนายก','สระแก้ว','นครราชสีมา','บุรีรัมย์','สุรินทร์','ศรีสะเกษ','อุบลราชธานี','ยโสธร','ชัยภูมิ','อำนาจเจริญ','บึงกาฬ','หนองบัวลำภู','ขอนแก่น','อุดรธานี','เลย','หนองคาย','มหาสารคาม','ร้อยเอ็ด','กาฬสินธุ์','สกลนคร','นครพนม','มุกดาหาร','เชียงใหม่','ลำพูน','ลำปาง','อุตรดิตถ์','แพร่','น่าน','พะเยา','เชียงราย','แม่ฮ่องสอน','นครสวรรค์','อุทัยธานี','กำแพงเพชร','ตาก','สุโขทัย','พิษณุโลก','พิจิตร','เพชรบูรณ์','ราชบุรี','กาญจนบุรี','สุพรรณบุรี','นครปฐม','สมุทรสาคร','สมุทรสงคราม','เพชรบุรี','ประจวบคีรีขันธ์','นครศรีธรรมราช','กระบี่','พังงา','ภูเก็ต','สุราษฎร์ธานี','ระนอง','ชุมพร','สงขลา','สตูล','ตรัง','พัทลุง','ปัตตานี','ยะลา','นราธิวาส'];
  const PLAT = ['Grab', 'Lineman', 'Shopee Food']; // ค่าที่เก็บตรงกับไฟล์เดิม
  const L4 = ['ไม่เลย', 'เล็กน้อย', 'มาก', 'มากที่สุด'];
  const L5 = ['ไม่มี', 'เล็กน้อย', 'ปานกลาง', 'รุนแรง', 'รุนแรงมาก'];
  const L3 = ['ไม่เคยเลย', 'เคยบ้าง', 'เคยบ่อยครั้ง'];
  const LP = ['ไม่เลย', 'เล็กน้อย', 'ปานกลาง', 'มาก'];
  const TM = ['ท่านรู้สึกพึงพอใจในชีวิต', 'ท่านรู้สึกสบายใจ', 'ท่านรู้สึกเบื่อหน่ายท้อแท้กับการดำเนินชีวิตประจำวัน', 'ท่านรู้สึกผิดหวังในตัวเอง', 'ท่านรู้สึกว่าชีวิตของท่านมีแต่ความทุกข์', 'ท่านสามารถทำใจยอมรับได้สำหรับปัญหาที่ยากจะแก้ไข (เมื่อมีปัญหา)', 'ท่านมั่นใจว่าจะสามารถควบคุมอารมณ์ได้เมื่อมีเหตุการณ์คับขันหรือร้ายแรงเกิดขึ้น', 'ท่านมั่นใจที่จะเผชิญกับเหตุการณ์ร้ายแรงที่เกิดขึ้นในชีวิต', 'ท่านรู้สึกเห็นอกเห็นใจเมื่อผู้อื่นมีทุกข์', 'ท่านรู้สึกเป็นสุขในการช่วยเหลือผู้อื่นที่มีปัญหา', 'ท่านให้ความช่วยเหลือแก่ผู้อื่นเมื่อมีโอกาส', 'ท่านรู้สึกภูมิใจในตนเอง', 'ท่านรู้สึกมั่นคงปลอดภัยเมื่ออยู่ในครอบครัว', 'หากท่านป่วยหนัก ท่านเชื่อว่าครอบครัวจะดูแลท่านเป็นอย่างดี', 'สมาชิกในครอบครัวมีความรักและความผูกพันต่อกัน'];
  const ISI = ['ในช่วง 1 เดือนที่ผ่านมา ท่านพยายามนอนแต่นอนไม่หลับ', 'ในช่วง 1 เดือนที่ผ่านมา เมื่อท่านตื่นขึ้นกลางดึก แล้วนอนต่อแต่กลับไม่หลับ', 'ในช่วง 1 เดือนที่ผ่านมา ท่านตื่นเร็วมากเกินไป', 'ความพึงพอใจกับสภาพการนอนในปัจจุบัน', 'ปัญหาการนอนไม่หลับของท่านมีผลต่อการดำเนินชีวิตประจำวันในระดับไหน', 'การนอนไม่หลับส่งผลต่อการดำเนินชีวิตของท่านนั้น จนคนอื่นๆสังเกตเห็นได้', 'ท่านรู้สึกกังวลหรือหดหู่แค่ไหนกับการนอนไม่หลับ'];
  // ข้อ 4 ของ ISI เป็นเรื่องความพึงพอใจ จึงแสดงคำอ่านต่างจากค่าที่เก็บ (ค่าที่เก็บเหมือนเดิมทุกประการ)
  const ISI4_SHOW = { 'ไม่มี': 'พอใจมาก', 'เล็กน้อย': 'พอใจ', 'ปานกลาง': 'เฉย ๆ', 'รุนแรง': 'ไม่พอใจ', 'รุนแรงมาก': 'ไม่พอใจมาก' };
  const ACC = ['คุยโทรศัพท์ ดูGPS ฟังเพลง ดูคลิป ขณะขับขี่รถ', 'ย้อนศร', 'ขับขี่รถแซงในระยะกระชั้นชิด', 'ขับขี่รถเร็ว', 'ขับขี่รถปาดหน้า', 'ขับรถฝ่าไฟแดง', 'ขนของหนัก เยอะ และรุงรัง', 'ดื่มน้ำท่อม กัญชา หรือสารเสพติดอื่นๆ ในช่วงรับงาน', 'ดื่มเครื่องดื่มที่มีแอลกอฮอล์ แล้วไปขับรถ', 'ไม่สวมหมวกกันน็อคขณะขับขี่รถ'];
  const PAIN = ['ศีรษะ', 'คอ', 'ไหล่', 'หลังส่วนบน', 'ศอก', 'หลังส่วนล่าง', 'ข้อมือ/มือ', 'สะโพก/ต้นขา', 'หัวเข่า', 'เท้า/ข้อเท้า'];
  const CO = ['มีอาการปวดคอ สะบัก ร้าวลงแขน', 'มีอาการชามือ ตอนนอนหรือทำงาน เมื่อสะบัดมือแล้วดีขึ้น', 'มีอาการปวดหลังร้าวลงขา ชาขา เป็นมากเวลานั่งหรือเดิน', 'มีอาการเจ็บส้นเท้า มักเป็นหลังตื่นนอน'];
  const SMK = ['บุหรี่มวน', 'บุหรี่มวนเอง/ยาเส้น', 'บุหรี่ไฟฟ้าหรือพอต'];
  const CHK = ['ตรวจเป็นประจำทุกปี', 'นานๆตรวจครั้ง', 'ไม่เคยตรวจสุขภาพเลย'];
  const RIGHTS = ['สิทธิบัตรทอง', 'สิทธิประกันสังคม ม.33', 'สิทธิประกันสังคม ม.39', 'สิทธิประกันสังคม ม.40', 'ประกันสุขภาพเอกชน'];
  const FUELI = ['กระทบต่อค่าครองชีพที่เพิ่มสูงขึ้น', 'กระทบต่อการทำงานทำให้รายได้ลดลง', 'กระทบต่อสุขภาพจิต ทำให้เกิดความเครียด', 'กระทบต่อการทำงาน เช่น หาปั้มเติมยาก ต้องรอนาน', 'กระทบต่อภาระงาน น้ำมันแพงทำให้วิ่งงานไม่ไหว เลยต้องเปลี่ยนงานไปเลย', 'ไม่กระทบ'];
  const FUELS = ['ตนเอง เช่น ลดหรือตัดค่าใช้จ่ายที่ไม่จำเป็นออก', 'แพลตฟอร์ม เพิ่มค่ารอบหรือสนับสนุนคูปองเติมน้ำมัน ให้สอดคล้องกับสถานการณ์', 'หน่วยงานภาครัฐ ควบคุมราคาน้ำมัน', 'หน่วยงานภาครัฐ มีมาตรการช่วยเหลือกลุ่มแรงงานสองล้อ'];

  /* ---------- สถานะคำตอบ ---------- */
  const A = { // คำตอบ: ค่าเดี่ยวเป็นสตริง, หลายตัวเลือกเป็นอาร์เรย์
    code: '', age: '', sex: '', prov: qs.get('p') || '', yy: '', mm: '0', job: '', plat: qs.get('f') || '',
    w: '', h: '', stype: [], sfreq: '', drink: '', tm: Array(15).fill(''), sl: Array(7).fill(''), ac: Array(10).fill(''), pn: Array(10).fill(''), co: Array(4).fill(''),
    chk: '', rights: [], fi: [], fs: [], consent: false
  };
  if (!PROV.includes(A.prov)) A.prov = '';
  if (!PLAT.includes(A.plat)) A.plat = (qs.get('f') || '').toLowerCase().indexOf('line') >= 0 ? 'Lineman' : (qs.get('f') || '').toLowerCase().indexOf('shopee') >= 0 ? 'Shopee Food' : '';
  const EV = { p: qs.get('p') || '', f: A.plat, d: /^\d{4}-\d{2}-\d{2}$/.test(qs.get('d') || '') ? qs.get('d') : '' };
  let lockEvent = !!(A.prov && A.plat); // QR ที่ระบุจังหวัด+แพลตฟอร์มครบ: แสดงเป็นป้ายที่ล็อกไว้ (กด "เปลี่ยน" ได้)

  const todayBkk = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const dayDiff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
  const expired = EV.d && Math.abs(dayDiff(todayBkk(), EV.d)) > 2;

  /* ---------- ช่วยสร้างคำถาม ---------- */
  function field(label, hint, input, key) { const w = el('div', { class: 'q', 'data-k': key || '' }, el('label', { class: 'ql' }, label), hint ? el('p', { class: 'hint' }, hint) : null, input, el('p', { class: 'err', role: 'alert' })); return w; }
  function choice(name, opts, get, set, o) {
    o = o || {}; const multi = !!o.multi; const box = el('div', { class: 'opts' + (o.cols ? ' c' + o.cols : '') + (o.inline ? ' inl n' + opts.length : ''), role: multi ? 'group' : 'radiogroup' });
    const paint = () => { box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(multi ? get().includes(b.dataset.v) : get() === b.dataset.v))); };
    opts.forEach((v) => box.append(el('button', { type: 'button', class: 'opt', 'data-v': v, onclick: () => { if (multi) { let cur = get().slice(); if (cur.includes(v)) cur = cur.filter((x) => x !== v); else { cur.push(v); if (o.excl) { if (v === o.excl) cur = [v]; else cur = cur.filter((x) => x !== o.excl); } } set(cur); } else set(v); paint(); const q = box.closest('.q'); if (q) q.classList.remove('bad'); if (o.after) o.after(); } }, (o.show && o.show[v]) || v)));
    paint(); return box;
  }
  const num = (key, id, o) => el('input', { id, type: 'text', inputmode: o.dec ? 'decimal' : 'numeric', autocomplete: 'off', placeholder: o.ph || '', value: A[key], oninput: (e) => { A[key] = e.target.value.replace(/[^\d.]/g, ''); e.target.value = A[key]; if (o.live) o.live(); const q = e.target.closest('.q'); if (q) q.classList.remove('bad'); } });
  function scaleBlock(items, key, labels, o) {
    o = o || {}; return items.map((t, i) => field((i + 1) + '. ' + t, null, choice(key + i, labels, () => A[key][i], (v) => (A[key][i] = v), { inline: true, show: o.show && o.show[i] }), key + i));
  }

  /* ---------- ขั้นตอน ---------- */
  const bmiLine = el('p', { class: 'live', 'aria-live': 'polite' });
  const bmiLive = () => { const w = parseFloat(A.w), h = parseFloat(A.h); bmiLine.textContent = w > 0 && h > 0 ? 'ดัชนีมวลกาย (BMI) ประมาณ ' + (w / ((h / 100) ** 2)).toFixed(1) : ''; };
  const STEPS0 = [
    { id: 'intro', title: 'ก่อนเริ่ม', body: () => [
      el('p', { class: 'lead' }, 'แบบประเมินสุขภาพไรเดอร์ใช้เวลาประมาณ 8–10 นาที ตอบเสร็จจะเห็นผลสุขภาพของตัวเองทันที'),
      el('div', { class: 'consent' },
        el('h3', null, 'ขอความยินยอมใช้ข้อมูล'),
        el('ul', null,
          el('li', null, 'เก็บข้อมูลสุขภาพ (น้ำหนัก ส่วนสูง การนอน สุขภาพจิต อาการปวด พฤติกรรมการขับขี่) ซึ่งเป็นข้อมูลส่วนบุคคลที่อ่อนไหว'),
          el('li', null, 'ใช้เพื่อสรุปภาพรวมสุขภาพไรเดอร์และวางแผนกิจกรรมดูแลสุขภาพ รายงานเป็นตัวเลขรวม ไม่เปิดเผยรายบุคคล'),
          el('li', null, 'ไม่ต้องกรอกชื่อ–นามสกุลจริง ใส่ชื่อเล่นหรือรหัสที่ทีมงานให้ได้'),
          el('li', null, 'ไม่ตอบข้อใดก็ได้เมื่อรู้สึกไม่สบายใจ และถอนความยินยอมได้โดยแจ้งทีมงานพร้อมรหัสของท่าน'),
          el('li', null, 'ผลที่แสดงให้ท่านดูเป็นการคัดกรองเบื้องต้น ไม่ใช่การวินิจฉัยโรค')),
        CFG.contactInfo ? el('p', { class: 'hint' }, 'ติดต่อ: ' + (CFG.contact || '') + ' ' + CFG.contactInfo) : null),
      field('', null, el('label', { class: 'chk' }, el('input', { type: 'checkbox', id: 'cons', onchange: (e) => { A.consent = e.target.checked; $('.q[data-k=consent]').classList.remove('bad'); } }), el('span', null, 'ข้าพเจ้าอ่านแล้ว และยินยอมให้เก็บและใช้ข้อมูลตามที่ระบุ')), 'consent')
    ], check: () => { if (!A.consent) return ['consent', 'กรุณาติ๊กยินยอมก่อนเริ่ม']; } },
    { id: 'gen', title: 'ข้อมูลทั่วไป', body: () => [
      field('ชื่อเล่น หรือรหัสที่ทีมงานให้ (ไม่บังคับ)', 'ไม่ต้องใส่ชื่อจริง ใช้สำหรับให้ทีมงานช่วยตามถ้าท่านต้องการ', el('input', { type: 'text', maxlength: 30, autocomplete: 'off', value: A.code, oninput: (e) => (A.code = e.target.value) }), 'code'),
      field('อายุ (ปี)', null, num('age', 'age', { ph: 'เช่น 35' }), 'age'),
      field('เพศ / อัตลักษณ์ทางเพศ', null, choice('sex', ['ชาย', 'หญิง', 'LGBIQIAN+'], () => A.sex, (v) => (A.sex = v)), 'sex'),
      lockEvent ? field('จังหวัด และแพลตฟอร์มของกิจกรรมนี้', null, el('div', { class: 'locked' }, el('b', null, A.prov + ' · ' + A.plat), el('button', { type: 'button', class: 'link', onclick: () => { lockEvent = false; render(); } }, 'ไม่ใช่ใช่ไหม? เปลี่ยน')), 'prov')
        : [field('จังหวัดที่ทำงาน', null, el('select', { onchange: (e) => (A.prov = e.target.value) }, el('option', { value: '' }, 'เลือกจังหวัด'), PROV.map((p) => el('option', { value: p, selected: p === A.prov ? '' : null }, p))), 'prov'),
          field('แพลตฟอร์มหลักที่ท่านวิ่งงาน', null, choice('plat', PLAT, () => A.plat, (v) => (A.plat = v)), 'plat')],
      field('ทำอาชีพไรเดอร์มาแล้วนานเท่าไร', 'ใส่ปีและเดือน เช่น 1 ปี 2 เดือน (ถ้าไม่ถึงปีใส่ 0)', el('div', { class: 'two' }, el('label', null, num('yy', 'yy', { ph: 'ปี' }), el('span', null, 'ปี')), el('label', null, num('mm', 'mm', { ph: 'เดือน' }), el('span', null, 'เดือน'))), 'yy'),
      field('เป็นอาชีพหลักหรืออาชีพเสริม', null, choice('job', ['ทำเป็นอาชีพหลัก', 'ทำเป็นอาชีพเสริม'], () => A.job, (v) => (A.job = v)), 'job')
    ], check: () => {
      const a = +A.age; if (!(a >= 15 && a <= 90)) return ['age', 'กรุณาใส่อายุ 15–90 ปี'];
      if (!A.sex) return ['sex', 'กรุณาเลือก']; if (!A.prov) return ['prov', 'กรุณาเลือกจังหวัด']; if (!A.plat) return ['plat', 'กรุณาเลือกแพลตฟอร์ม'];
      if (A.yy === '' || !(+A.yy >= 0 && +A.yy <= 60)) return ['yy', 'กรุณาใส่จำนวนปี (0–60)']; if (A.mm === '' || !(+A.mm >= 0 && +A.mm <= 11)) return ['yy', 'เดือนต้องเป็น 0–11'];
      if (!A.job) return ['job', 'กรุณาเลือก']; } },
    { id: 'body', title: 'รูปร่างและพฤติกรรม', body: () => [
      field('น้ำหนัก (กิโลกรัม)', null, num('w', 'w', { dec: 1, ph: 'เช่น 68', live: bmiLive }), 'w'),
      field('ส่วนสูง (เซนติเมตร)', null, num('h', 'h', { ph: 'เช่น 168', live: bmiLive }), 'h'), bmiLine,
      field('ท่านสูบบุหรี่ประเภทใด', 'เลือกได้มากกว่า 1 ข้อ', choice('stype', ['ไม่สูบ', ...SMK], () => A.stype, (v) => (A.stype = v), { multi: true, excl: 'ไม่สูบ' }), 'stype'),
      field('ความถี่ในการสูบบุหรี่', null, choice('sfreq', ['ไม่เคยสูบ', 'เคยสูบแต่เลิกแล้ว', 'สูบเป็นครั้งคราว', 'สูบเป็นประจำ'], () => A.sfreq, (v) => (A.sfreq = v), { cols: 2 }), 'sfreq'),
      field('ท่านดื่มแอลกอฮอล์ (เหล้า เบียร์ ยาดอง โชจู ฯลฯ) หรือไม่', null, choice('drink', ['ไม่เคยดื่ม', 'เคยดื่มแต่เลิกแล้ว', 'ดื่มบ้างเป็นครั้งคราว', 'ดื่มเป็นประจำ'], () => A.drink, (v) => (A.drink = v), { cols: 2 }), 'drink')
    ], check: () => {
      const w = +A.w, h = +A.h; if (!(w >= 30 && w <= 250)) return ['w', 'น้ำหนักควรอยู่ระหว่าง 30–250 กก.']; if (!(h >= 120 && h <= 220)) return ['h', 'ส่วนสูงควรอยู่ระหว่าง 120–220 ซม.'];
      if (!A.stype.length) return ['stype', 'กรุณาเลือก (ถ้าไม่สูบเลือก "ไม่สูบ")']; if (!A.sfreq) return ['sfreq', 'กรุณาเลือก']; if (!A.drink) return ['drink', 'กรุณาเลือก'];
      if (A.stype.includes('ไม่สูบ') && (A.sfreq === 'สูบเป็นประจำ' || A.sfreq === 'สูบเป็นครั้งคราว')) return ['sfreq', 'ขัดกับข้อก่อนหน้า (เลือก "ไม่สูบ" ไว้) กรุณาตรวจอีกครั้ง'];
      if (!A.stype.includes('ไม่สูบ') && (A.sfreq === 'ไม่เคยสูบ')) return ['sfreq', 'ขัดกับข้อก่อนหน้า (เลือกประเภทบุหรี่ไว้) กรุณาตรวจอีกครั้ง']; } },
    { id: 'tm', title: 'ความรู้สึกและสุขภาพใจ', intro: 'ในระยะ 1 เดือนที่ผ่านมา ท่านมีความรู้สึกหรือพฤติกรรมต่อไปนี้มากน้อยเพียงใด', body: () => scaleBlock(TM, 'tm', L4), check: () => firstMissing('tm', TM.length) },
    { id: 'sl', title: 'การนอนหลับ', intro: 'ตอบตามที่เป็นจริงในช่วง 1 เดือนที่ผ่านมา', body: () => scaleBlock(ISI, 'sl', L5, { show: { 3: ISI4_SHOW } }), check: () => firstMissing('sl', ISI.length) },
    { id: 'ac', title: 'พฤติกรรมการขับขี่', intro: 'ท่านเคยทำสิ่งต่อไปนี้ขณะขับขี่หรือไม่ (ตอบตามจริง ไม่มีถูกผิด และไม่มีผลต่อการทำงาน)', body: () => scaleBlock(ACC, 'ac', L3), check: () => firstMissing('ac', ACC.length) },
    { id: 'pn', title: 'อาการปวดเมื่อย', body: () => [el('p', { class: 'lead' }, 'ท่านมีอาการปวดเมื่อยล้า หรือรู้สึกไม่สบายตัวที่ตำแหน่งต่อไปนี้หรือไม่'), ...scaleBlock(PAIN, 'pn', LP), el('h3', { class: 'sub' }, 'อาการร่วม'), ...CO.map((t, i) => field(t, null, choice('co' + i, ['ไม่มี', 'มี'], () => A.co[i], (v) => (A.co[i] = v), { inline: true }), 'co' + i))], check: () => firstMissing('pn', PAIN.length) || firstMissing('co', CO.length) },
    { id: 'he', title: 'สิทธิ การตรวจสุขภาพ และผลกระทบ', body: () => [
      field('การตรวจสุขภาพของท่าน', null, choice('chk', CHK, () => A.chk, (v) => (A.chk = v)), 'chk'),
      field('สิทธิสุขภาพของท่านมีอะไรบ้าง', 'เลือกได้มากกว่า 1 ข้อ ถ้าไม่แน่ใจให้ถามทีมงาน', choice('rights', RIGHTS, () => A.rights, (v) => (A.rights = v), { multi: true }), 'rights'),
      field('ท่านได้รับผลกระทบจากค่าน้ำมันที่สูงขึ้นอย่างไรบ้าง', 'เลือกได้มากกว่า 1 ข้อ', choice('fi', FUELI, () => A.fi, (v) => (A.fi = v), { multi: true, excl: 'ไม่กระทบ' }), 'fi'),
      field('ท่านคิดว่าวิธีการไหนจะช่วยลดผลกระทบนี้ได้ (ไม่บังคับ)', 'เลือกได้มากกว่า 1 ข้อ', choice('fs', FUELS, () => A.fs, (v) => (A.fs = v), { multi: true }), 'fs')
    ], check: () => { if (!A.chk) return ['chk', 'กรุณาเลือก']; if (!A.rights.length) return ['rights', 'กรุณาเลือกอย่างน้อย 1 ข้อ']; if (!A.fi.length) return ['fi', 'กรุณาเลือกอย่างน้อย 1 ข้อ']; } }
  ];
  /* รวม 8 ส่วนเดิมเป็น 4 ส่วน (คำถามและลำดับข้อเหมือนเดิมทุกข้อ ข้อมูลที่เก็บไม่เปลี่ยน) */
  const byId = {}; STEPS0.forEach((x) => { byId[x.id] = x; });
  const sub = (t) => el('h3', { class: 'sub' }, t);
  const combine = (title, ids, heads) => ({
    id: ids[0], ids, title,
    body: () => ids.flatMap((i, k) => { const x = byId[i]; return [heads[k] ? sub(heads[k]) : null, x.intro ? el('p', { class: 'lead' }, x.intro) : null, ...x.body()].filter(Boolean); }),
    check: () => { for (const i of ids) { const r = byId[i].check && byId[i].check(); if (r) return r; } }
  });
  const STEPS = [
    combine('ก่อนเริ่ม', ['intro'], [null]),
    combine('ข้อมูลทั่วไปและพฤติกรรม', ['gen', 'body'], ['ข้อมูลทั่วไป', 'รูปร่างและพฤติกรรม']),
    combine('สุขภาพใจและการนอนหลับ', ['tm', 'sl'], ['ความรู้สึกและสุขภาพใจ', 'การนอนหลับ']),
    combine('การขับขี่ อาการปวดเมื่อย และสิทธิสุขภาพ', ['ac', 'pn', 'he'], ['พฤติกรรมการขับขี่', 'อาการปวดเมื่อย', 'สิทธิ การตรวจสุขภาพ และผลกระทบ'])
  ];
  const has = (st, id) => st.ids.includes(id);
  function firstMissing(key, n) { for (let i = 0; i < n; i++) if (!A[key][i]) return [key + i, 'กรุณาเลือกคำตอบข้อนี้']; }

  /* ---------- สร้างแถว 63 ช่อง ---------- */
  function buildRow(ts) {
    const r = new Array(63).fill('');
    r[0] = ts; r[1] = A.code.trim(); r[2] = A.age; r[3] = A.sex; r[4] = A.prov;
    r[5] = (+A.yy) + '.' + String(+A.mm).padStart(2, '0'); r[6] = A.job; r[7] = A.plat; r[8] = A.w; r[9] = A.h;
    r[10] = A.stype.join(', '); r[11] = A.sfreq; r[12] = A.drink;
    A.tm.forEach((v, i) => (r[13 + i] = v)); A.sl.forEach((v, i) => (r[28 + i] = v)); A.ac.forEach((v, i) => (r[35 + i] = v)); A.pn.forEach((v, i) => (r[45 + i] = v)); A.co.forEach((v, i) => (r[55 + i] = v));
    r[59] = A.chk; r[60] = A.rights.join(', '); r[61] = A.fi.join(', '); r[62] = A.fs.join(', ');
    return r;
  }
  const stampBkk = () => { const d = new Date(Date.now() + 7 * 3600e3).toISOString(); return d.slice(0, 10) + ' ' + d.slice(11, 23); };

  /* ---------- ผลส่วนตัว ---------- */
  function personal(row) {
    const C = window.Core; if (!C) return null;
    const enc = C.encodeRows([window.ROT_HEADERS, row]); if (enc.problems.length || !enc.rows.length) return null;
    const d = C.derive(enc.rows[0], { provinces: enc.provinces, dates: enc.dates }, { tmhi: 'dmh' });
    const out = [];
    const bm = ['', 'น้ำหนักต่ำกว่าเกณฑ์', 'ปกติ', 'ท้วม (น้ำหนักเกิน)', 'อ้วนระดับ 1', 'อ้วนระดับ 2'][d.bc || 0];
    out.push({ t: 'รูปร่าง (BMI ' + (d.bmi != null ? d.bmi : '–') + ')', v: bm, lvl: d.bc === 2 ? 0 : d.bc === 3 ? 1 : d.bc === 1 || d.bc === 4 ? 2 : 3, tip: d.bc === 2 ? 'รักษาระดับนี้ไว้ด้วยการขยับร่างกายทุกวัน' : 'ปรึกษาเจ้าหน้าที่สาธารณสุขเรื่องอาหารและการออกกำลังกายที่เหมาะกับงานวิ่งส่งของ' });
    out.push({ t: 'บุหรี่และแอลกอฮอล์', v: d.sd === 1 ? 'ไม่สูบ ไม่ดื่มเป็นประจำ' : d.sd === 2 ? (d.smoke ? 'สูบบุหรี่อยู่' : 'ดื่มแอลกอฮอล์อยู่') : 'ทั้งสูบและดื่ม', lvl: d.sd - 1 + (d.sd === 3 ? 1 : 0), tip: d.sd === 1 ? 'ดีมากแล้ว' : 'ถ้าอยากลดหรือเลิก โทรสายเลิกบุหรี่ 1600 หรือสายด่วนเลิกเหล้า 1413 (ฟรี)' });
    if (d.tc != null) out.push({ t: 'สุขภาพใจ (TMHI-15 ' + d.tm + '/45)', v: ['', 'ต่ำกว่าคนทั่วไป', 'เท่าคนทั่วไป', 'ดีกว่าคนทั่วไป'][d.tc], lvl: d.tc === 3 ? 0 : d.tc === 2 ? 1 : 2, tip: d.tc === 1 ? 'ถ้าช่วงนี้รู้สึกเครียดหรือท้อ ลองคุยกับคนที่ไว้ใจ หรือโทรสายด่วนสุขภาพจิต 1323 (ฟรี 24 ชั่วโมง)' : 'รักษาสมดุลชีวิตและพักผ่อนให้พอ' });
    if (d.sc != null) out.push({ t: 'การนอน (ISI ' + d.sl + '/28)', v: ['', 'ไม่พบปัญหานอนไม่หลับ', 'เริ่มมีอาการนอนไม่หลับ', 'นอนไม่หลับระดับปานกลาง', 'นอนไม่หลับรุนแรง'][d.sc], lvl: d.sc === 1 ? 0 : d.sc === 2 ? 1 : 2 + (d.sc === 4 ? 1 : 0), tip: d.sc === 1 ? 'นอนให้เป็นเวลาต่อไป' : 'ลดคาเฟอีนช่วงบ่าย จัดเวลานอนให้สม่ำเสมอ ถ้าเป็นต่อเนื่องควรพบแพทย์' });
    if (d.as != null) { const often = ACC.map((t, i) => (A.ac[i] === 'เคยบ่อยครั้ง' ? ['คุยโทรศัพท์/ดู GPS ขณะขับ', 'ย้อนศร', 'แซงกระชั้นชิด', 'ขับเร็ว', 'ปาดหน้า', 'ฝ่าไฟแดง', 'ขนของหนัก', 'ใช้สารเสพติดขณะรับงาน', 'ดื่มแล้วขับ', 'ไม่สวมหมวกกันน็อก'][i] : null)).filter(Boolean);
      out.push({ t: 'พฤติกรรมขับขี่ (' + d.as + '/20)', v: ['', 'เสี่ยงสูง', 'เสี่ยงปานกลาง', 'เสี่ยงน้อย', 'ไม่พบพฤติกรรมเสี่ยง'][d.ac], lvl: d.ac === 4 ? 0 : d.ac === 3 ? 1 : d.ac === 2 ? 2 : 3, tip: often.length ? 'ที่ทำบ่อย: ' + often.join(', ') + ' — เริ่มลดทีละข้อจะช่วยลดโอกาสเกิดอุบัติเหตุได้' : 'ขับขี่ปลอดภัยต่อไป' }); }
    const sites = PAIN.filter((p, i) => A.pn[i] === 'ปานกลาง' || A.pn[i] === 'มาก');
    out.push({ t: 'อาการปวดเมื่อย', v: d.nany === 0 && d.nco === 0 ? 'ไม่มีอาการปวด' : sites.length ? 'ปวดปานกลางขึ้นไป ' + sites.length + ' ตำแหน่ง' + (d.nco ? ' + อาการร่วม ' + d.nco + ' อย่าง' : '') : 'ปวดเล็กน้อย' + (d.nco ? ' + อาการร่วม ' + d.nco + ' อย่าง' : ''), lvl: d.nco >= 2 || sites.length >= 4 ? 3 : sites.length || d.nco ? 2 : 0, tip: sites.length || d.nco ? (sites.length ? 'ตำแหน่งที่ปวด: ' + sites.join(', ') + ' — ' : '') + 'ยืดเหยียดระหว่างรอรับงาน ปรับท่านั่งและท่ายกของ ถ้ามีอาการชาหรือร้าวควรพบแพทย์' : 'ดี ยืดเหยียดเป็นประจำต่อไป' });
    return out;
  }

  /* ---------- วาดหน้า ---------- */
  let cur = 0; const root = $('#app');
  const total = STEPS.length;
  function render() {
    root.replaceChildren();
    const s = STEPS[cur];
    root.append(el('div', { class: 'prog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': cur + 1, 'aria-label': 'ความคืบหน้า' }, el('i', { style: 'width:' + Math.round(((cur + 1) / (total + 1)) * 100) + '%' })), el('p', { class: 'stp' }, cur === 0 ? 'ก่อนเริ่ม' : 'ส่วนที่ ' + cur + ' จาก ' + (total - 1)), el('h1', null, s.title));
    if (s.intro) root.append(el('p', { class: 'lead' }, s.intro));
    if (has(s, 'intro') && (!CFG.endpoint)) root.append(el('p', { class: 'demo' }, 'โหมดทดลอง: ฟอร์มนี้ยังไม่ได้เชื่อมกับ Google Sheet คำตอบจะไม่ถูกส่งไปที่ใด'));
    if (has(s, 'intro') && expired) root.append(el('p', { class: 'demo bad' }, 'ลิงก์/QR นี้ใช้สำหรับกิจกรรมวันที่ ' + EV.d + ' ซึ่งผ่านมาแล้ว หากท่านเข้าร่วมกิจกรรมนี้จริง กรุณาแจ้งทีมงาน'));
    s.body().flat().forEach((n) => root.append(n));
    if (has(s, 'intro')) { const c = $('#cons', root); if (c) c.checked = A.consent; }
    const nav = el('div', { class: 'nav' }, cur > 0 ? el('button', { type: 'button', class: 'btn', onclick: () => { cur--; render(); scrollTo(0, 0); } }, 'ย้อนกลับ') : el('span'),
      el('button', { type: 'button', class: 'btn primary', id: 'next', onclick: next }, cur === total - 1 ? 'ส่งคำตอบ' : cur === 0 ? 'เริ่มตอบแบบประเมิน' : 'ถัดไป'));
    root.append(nav); if (has(s, 'body')) bmiLive();
  }
  function next() {
    const s = STEPS[cur]; const bad = s.check && s.check();
    $('.q.bad') && document.querySelectorAll('.q.bad').forEach((q) => q.classList.remove('bad'));
    if (bad) { const q = root.querySelector('.q[data-k="' + bad[0] + '"]'); if (q) { q.classList.add('bad'); q.querySelector('.err').textContent = bad[1]; q.scrollIntoView({ block: 'center', behavior: 'smooth' }); const f = q.querySelector('input,select,button'); if (f) f.focus({ preventScroll: true }); } return; }
    if (cur < total - 1) { cur++; render(); scrollTo(0, 0); } else submit();
  }

  /* ---------- ส่งข้อมูล ---------- */
  const QKEY = 'rot-queue';
  const qGet = () => { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch (e) { return []; } };
  const qSet = (a) => { try { localStorage.setItem(QKEY, JSON.stringify(a)); } catch (e) {} };
  const uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'id' + Date.now() + Math.random().toString(16).slice(2));
  async function post(item) {
    const res = await fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(item), redirect: 'follow' });
    const j = await res.json(); if (!j.ok) { const er = new Error(j.error || 'ส่งไม่สำเร็จ'); er.permanent = !!j.permanent; throw er; } return j;
  }
  async function flush() {
    if (!CFG.endpoint) return; const q = qGet(); if (!q.length) return; const left = [];
    for (const it of q) { try { await post(it); } catch (e) { if (!(e && e.permanent)) left.push(it); } }
    qSet(left);
  }
  async function submit() {
    const btn = $('#next'); btn.disabled = true; btn.textContent = 'กำลังส่ง…';
    const row = buildRow(stampBkk()); const item = { id: uid(), v: CFG.formVersion || 'v1', ev: EV, row };
    let state = 'demo';
    if (CFG.endpoint) {
      try { await post(item); state = 'sent'; } catch (e) { if (e && e.permanent) { btn.disabled = false; btn.textContent = 'ส่งคำตอบ'; alert('ส่งไม่สำเร็จ: ' + e.message + '\nกรุณาแจ้งทีมงาน'); return; } const q = qGet(); q.push(item); qSet(q); state = 'queued'; }
    }
    try { localStorage.setItem('rot-done', todayBkk()); } catch (e) {}
    done(row, state);
  }
  function done(row, state) {
    root.replaceChildren(); scrollTo(0, 0);
    root.append(el('h1', null, 'ขอบคุณครับ/ค่ะ'));
    root.append(el('p', { class: 'lead' }, state === 'sent' ? 'ส่งคำตอบเรียบร้อยแล้ว' : state === 'queued' ? 'ยังส่งไม่สำเร็จ (สัญญาณอินเทอร์เน็ตอาจไม่ดี) ระบบเก็บคำตอบไว้ในเครื่องนี้แล้ว และจะส่งให้อัตโนมัติเมื่อเปิดหน้านี้อีกครั้งตอนมีสัญญาณ' : 'โหมดทดลอง: คำตอบยังไม่ถูกส่งไปที่ใด'));
    const res = personal(row);
    if (res) {
      root.append(el('h2', { class: 'sub' }, 'ผลสุขภาพของท่านเบื้องต้น'), el('p', { class: 'hint' }, 'เป็นการคัดกรองจากคำตอบของท่านเท่านั้น ไม่ใช่การวินิจฉัยโรค'));
      const col = ['#3A7CBF', '#C99A1D', '#EE7B30', '#B3261E'];
      res.forEach((r) => root.append(el('div', { class: 'res' }, el('i', { style: 'background:' + col[Math.min(3, r.lvl)] }), el('div', null, el('b', null, r.t), el('p', { class: 'rv' }, r.v), el('p', { class: 'hint' }, r.tip)))));
    }
    if (state === 'demo') root.append(el('button', { class: 'btn', type: 'button', onclick: () => { const b = new Blob(['\ufeff' + window.ROT_HEADERS.map((h) => JSON.stringify(h)).join(',') + '\n' + row.map((v) => JSON.stringify(String(v))).join(',')], { type: 'text/csv;charset=utf-8' }); const a = el('a', { href: URL.createObjectURL(b), download: 'ตัวอย่างคำตอบ.csv' }); document.body.append(a); a.click(); a.remove(); } }, 'ดาวน์โหลดแถวข้อมูลตัวอย่าง (CSV)'));
    root.append(el('p', { class: 'hint', style: 'margin-top:20px' }, 'สายด่วนสุขภาพจิต 1323 · สายเลิกบุหรี่ 1600 · สายด่วนเลิกเหล้า 1413 · ฉุกเฉิน 1669'));
  }

  window.addEventListener('online', flush); flush();
  render();
})();
