/* core.js — logic only (no DOM). Same code runs in the browser and in Node tests.
   Row layout (encoded, 63 numbers):
   0 age 1 sex 2 prov 3 plat 4 job 5 yrs 6 weight 7 height 8 smokeTypeBits 9 smokeFreq 10 drinkFreq
   11-25 TMHI(15, raw 0-3) 26-32 sleep(7, 0-4) 33-42 accident(10, 0-2, -1=missing)
   43-52 pain(10, 0-3) 53-56 co-symptoms(4, 0/1) 57 checkup 58 rights bits 59 fuelImpact bits 60 solution bits
   61 date index 62 anonymous id */
(function (root) {
  'use strict';
  const R = { age: 0, sex: 1, prov: 2, plat: 3, job: 4, yrs: 5, w: 6, h: 7, stype: 8, sfreq: 9, drink: 10, tmhi: 11, sleep: 26, acc: 33, pain: 43, co: 53, check: 57, rights: 58, fuelI: 59, fuelS: 60, date: 61, rid: 62 };
  const PLATS = ['Grab', 'Line Man', 'Shopee Food'];
  const SEX = ['ชาย', 'หญิง', 'อื่น ๆ'];
  const PAIN_SITES = ['ศีรษะ', 'คอ', 'ไหล่', 'หลังส่วนบน', 'ศอก', 'หลังส่วนล่าง', 'ข้อมือ/มือ', 'สะโพก/ต้นขา', 'หัวเข่า', 'เท้า/ข้อเท้า'];
  const CO_SYMP = ['ปวดคอ สะบัก ร้าวลงแขน', 'ชามือ สะบัดแล้วดีขึ้น', 'ปวดหลังร้าวลงขา ชาขา', 'เจ็บส้นเท้าหลังตื่นนอน'];
  const ACC_ITEMS = ['คุยโทรศัพท์/ดู GPS/ฟังเพลง/ดูคลิปขณะขับ', 'ย้อนศร', 'แซงในระยะกระชั้นชิด', 'ขับรถเร็ว', 'ปาดหน้า', 'ฝ่าไฟแดง', 'ขนของหนัก เยอะ รุงรัง', 'ใช้น้ำท่อม กัญชา สารเสพติดขณะรับงาน', 'ดื่มแอลกอฮอล์แล้วขับ', 'ไม่สวมหมวกกันน็อก'];
  const FUEL_I = [[2, 'ค่าครองชีพสูงขึ้น'], [4, 'รายได้ลดลง'], [16, 'เครียด กระทบสุขภาพจิต'], [32, 'วิ่งไม่ไหว ต้องเปลี่ยนงาน'], [8, 'หาปั๊มเติมยาก ต้องรอนาน'], [1, 'ไม่กระทบ']];
  const FUEL_S = [[1, 'ช่วยตนเอง ลดค่าใช้จ่าย'], [2, 'แพลตฟอร์มเพิ่มค่ารอบ/คูปองน้ำมัน'], [4, 'รัฐควบคุมราคาน้ำมัน'], [8, 'รัฐมีมาตรการช่วยแรงงานสองล้อ']];
  const REGION = { 'เชียงใหม่': 'เหนือ', 'ลำปาง': 'เหนือ', 'ลำพูน': 'เหนือ', 'นครราชสีมา': 'อีสาน', 'ขอนแก่น': 'อีสาน', 'อุดรธานี': 'อีสาน', 'บุรีรัมย์': 'อีสาน', 'มหาสารคาม': 'อีสาน', 'อุบลราชธานี': 'อีสาน', 'นครพนม': 'อีสาน', 'อยุธยา': 'กลาง', 'สระบุรี': 'กลาง', 'ลพบุรี': 'กลาง', 'นครนายก': 'กลาง', 'สมุทรสาคร': 'กลาง', 'สมุทรสงคราม': 'กลาง', 'เพชรบุรี': 'กลาง', 'ชลบุรี': 'ตะวันออก', 'ระยอง': 'ตะวันออก', 'จันทบุรี': 'ตะวันออก', 'ฉะเชิงเทรา': 'ตะวันออก', 'สุราษฎร์ธานี': 'ใต้', 'ภูเก็ต': 'ใต้', 'ชุมพร': 'ใต้', 'ระนอง': 'ใต้' };
  const REGIONS = ['เหนือ', 'อีสาน', 'กลาง', 'ตะวันออก', 'ใต้'];

  /* ---------- Excel → encoded rows ---------- */
  const M4 = { 'ไม่เลย': 0, 'เล็กน้อย': 1, 'มาก': 2, 'มากที่สุด': 3 };
  const MS = { 'ไม่มี': 0, 'เล็กน้อย': 1, 'ปานกลาง': 2, 'รุนแรง': 3, 'รุนแรงมาก': 4 };
  const MA = { 'ไม่เคยเลย': 0, 'เคยบ้าง': 1, 'เคยบ่อยครั้ง': 2 };
  const MP = { 'ไม่เลย': 0, 'เล็กน้อย': 1, 'ปานกลาง': 2, 'มาก': 3 };
  const SF = { 'สูบเป็นประจำ': 0, 'สูบเป็นครั้งคราว': 1, 'ไม่เคยสูบ': 2, 'เคยสูบแต่เลิกแล้ว': 3 };
  const DF = { 'ดื่มเป็นประจำ': 0, 'ดื่มบ้างเป็นครั้งคราว': 1, 'ไม่เคยดื่ม': 2, 'เคยดื่มแต่เลิกแล้ว': 3 };
  const CK = { 'ไม่เคยตรวจสุขภาพเลย': 0, 'นานๆตรวจครั้ง': 1, 'ตรวจเป็นประจำทุกปี': 2 };
  const clean = (s) => String(s == null ? '' : s).replace(/[\u200b\u200c\u200d\ufeff]/g, '').trim();
  const num = (v) => { const n = parseFloat(clean(v).replace(/[^\d.\-]/g, '')); return isNaN(n) ? null : n; };
  const bits = (s, pairs) => { s = clean(s); let b = 0; for (const [k, v] of pairs) if (s.indexOf(k) >= 0) b |= v; return b; };
  const normProv = (s) => { s = clean(s).replace('สุราษฏร์ธานี', 'สุราษฎร์ธานี').replace('สุราฏร์ธานี', 'สุราษฎร์ธานี'); return s === 'พัทยา/ชลบุรี' ? 'ชลบุรี' : s; };
  const pad = (n) => String(n).padStart(2, '0');
  function dateKey(v) {
    if (v instanceof Date && !isNaN(v)) return v.getFullYear() + '-' + pad(v.getMonth() + 1) + '-' + pad(v.getDate());
    if (typeof v === 'number') { const d = new Date(Math.round((v - 25569) * 86400000)); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
    const m = clean(v).match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0];
    const t = clean(v).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (t) { let y = +t[3]; if (y > 2400) y -= 543; return y + '-' + pad(t[2]) + '-' + pad(t[1]); }
    return '';
  }
  function checkHeader(h) {
    const p = [];
    if (!h || h.length < 63) p.push('คอลัมน์ไม่ครบ: พบ ' + (h ? h.length : 0) + ' จาก 63');
    else {
      const need = [[0, 'ประทับเวลา'], [2, 'อายุ'], [7, 'แพลตฟอร์ม'], [8, 'น้ำหนัก'], [13, 'ดัชนีชี้วัดความสุข'], [28, 'นอนไม่หลับ'], [35, 'อุบัติเหตุ'], [45, 'ปวดเมื่อย'], [59, 'ตรวจสุขภาพ'], [62, 'น้ำมัน']];
      for (const [i, k] of need) if (clean(h[i]).indexOf(k) < 0) p.push('คอลัมน์ที่ ' + (i + 1) + ' ควรมีคำว่า "' + k + '" แต่พบ "' + clean(h[i]).slice(0, 30) + '"');
    }
    return p;
  }
  function encodeRows(table) { // table: array of arrays; first row = header
    const header = table[0], problems = checkHeader(header), issues = {}, rows = [];
    const note = (f, v) => { const k = f + ': "' + clean(v).slice(0, 24) + '"'; issues[k] = (issues[k] || 0) + 1; };
    const look = (map, v, f, dflt) => { const k = clean(v); if (k in map) return map[k]; if (k !== '') note(f, v); return dflt === undefined ? -1 : dflt; };
    if (problems.length) return { rows, provinces: [], dates: [], problems, issues };
    const body = table.slice(1).filter((r) => r && r.some((x) => x !== null && x !== undefined && clean(x) !== ''));
    const provs = [...new Set(body.map((r) => normProv(r[4])))].sort((a, b) => a.localeCompare(b, 'th'));
    const dates = [...new Set(body.map((r) => dateKey(r[0])))].sort();
    body.forEach((v, i) => {
      const plat = clean(v[7]).toLowerCase().replace(/\s/g, '');
      const pl = plat.indexOf('grab') >= 0 ? 0 : plat.indexOf('line') >= 0 ? 1 : plat.indexOf('shopee') >= 0 ? 2 : -1;
      if (pl < 0) note('แพลตฟอร์ม', v[7]);
      const y = num(v[5]); let yrs = null;
      if (y !== null) { const yi = Math.floor(y + 1e-9); yrs = Math.round((yi + Math.round((y - yi) * 100) / 12) * 100) / 100; }
      const sex = { 'ชาย': 0, 'หญิง': 1 }[clean(v[3])]; if (sex === undefined) note('เพศ', v[3]);
      const stb = clean(v[10]).split(',').map(clean).reduce((a, t) => a | ({ 'บุหรี่มวนเอง/ยาเส้น': 1, 'บุหรี่มวน': 2, 'บุหรี่ไฟฟ้าหรือพอต': 4 }[t] || 0), 0);
      const row = [num(v[2]), sex === undefined ? 2 : sex, provs.indexOf(normProv(v[4])), pl, clean(v[6]).indexOf('หลัก') >= 0 ? 0 : 1, yrs, num(v[8]), num(v[9]), stb, look(SF, v[11], 'ความถี่สูบ'), look(DF, v[12], 'ดื่มแอลกอฮอล์')];
      for (let k = 13; k < 28; k++) row.push(look(M4, v[k], 'TMHI-15'));
      for (let k = 28; k < 35; k++) row.push(look(MS, v[k], 'การนอน'));
      for (let k = 35; k < 45; k++) row.push(look(MA, v[k], 'พฤติกรรมเสี่ยง'));
      for (let k = 45; k < 55; k++) row.push(look(MP, v[k], 'ปวดเมื่อย'));
      for (let k = 55; k < 59; k++) row.push(clean(v[k]) === 'มี' ? 1 : 0);
      row.push(look(CK, v[59], 'ตรวจสุขภาพ'),
        bits(v[60], [['บัตรทอง', 1], ['ม.33', 2], ['ม.39', 4], ['ม.40', 8], ['เอกชน', 16]]),
        bits(v[61], [['ไม่กระทบ', 1], ['ค่าครองชีพ', 2], ['รายได้ลดลง', 4], ['หาปั้ม', 8], ['สุขภาพจิต', 16], ['เปลี่ยนงานไปเลย', 32]]),
        bits(v[62], [['ตนเอง', 1], ['แพลตฟอร์ม', 2], ['ควบคุมราคาน้ำมัน', 4], ['มาตรการช่วยเหลือกลุ่มแรงงานสองล้อ', 8]]),
        dates.indexOf(dateKey(v[0])), i + 1);
      rows.push(row);
    });
    return { rows, provinces: provs, dates, problems, issues };
  }

  /* ---------- derive per-person indicators ---------- */
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // TMHI-15 cutoffs on the 0-45 scale: [highest 'lower' score, lowest 'higher' score]
  // dmh = Dept. of Mental Health sheet (15-60: <=43 / 44-50 / >=51 minus 15); nat = 2018 national survey report; docx = project tool sheet
  const TM_CUT = { dmh: [28, 36], nat: [27, 35], docx: [21, 35] };
  function painLevel(nany, nmod, nco) {
    if (nany === 0 && nco === 0) return 1;
    if (nmod === 0 && nco === 0) return 2;
    if (nmod >= 4 && nco >= 3) return 5;
    if (nmod >= 1 && nmod <= 3 && nco === 2) return 4;
    if (nmod >= 1 && nco === 1) return 3;
    return null; // combination not defined by the instrument
  }
  function derive(r, data, opt) {
    const d = { r };
    d.age = r[R.age]; d.yrs = r[R.yrs];
    d.plat = r[R.plat]; d.sex = r[R.sex]; d.job = r[R.job];
    d.provName = data.provinces[r[R.prov]] || '';
    d.reg = REGION[d.provName] || 'อื่น ๆ';
    d.ag = d.age == null ? null : d.age < 30 ? '<30' : d.age < 40 ? '30-39' : d.age < 50 ? '40-49' : '50+';
    const w = r[R.w], h = r[R.h];
    d.bmi = w > 0 && h > 0 ? Math.round(w / ((h / 100) * (h / 100)) * 10) / 10 : null;
    d.bc = d.bmi == null ? null : d.bmi < 18.5 ? 1 : d.bmi < 23 ? 2 : d.bmi < 25 ? 3 : d.bmi < 30 ? 4 : 5;
    d.smoke = r[R.sfreq] === 0 || r[R.sfreq] === 1; d.drink = r[R.drink] === 0 || r[R.drink] === 1;
    d.sd = 1 + (d.smoke ? 1 : 0) + (d.drink ? 1 : 0);
    const t = r.slice(R.tmhi, R.tmhi + 15); const tmOk = t.every((x) => x >= 0);
    d.tm = tmOk ? sum(t.map((x, i) => (i === 2 || i === 3 || i === 4 ? 3 - x : x))) : null;
    { const cut = TM_CUT[opt.tmhi] || TM_CUT.dmh; d.tc = d.tm == null ? null : (d.tm <= cut[0] ? 1 : d.tm >= cut[1] ? 3 : 2); }
    const s = r.slice(R.sleep, R.sleep + 7); d.sl = s.every((x) => x >= 0) ? sum(s) : null;
    d.sc = d.sl == null ? null : d.sl <= 7 ? 1 : d.sl <= 14 ? 2 : d.sl <= 21 ? 3 : 4;
    const a = r.slice(R.acc, R.acc + 10); d.accItems = a;
    d.as = a.every((x) => x >= 0) ? sum(a) : null;
    d.ac = d.as == null ? null : d.as === 0 ? 4 : d.as <= 9 ? 3 : d.as <= 14 ? 2 : 1;
    const p = r.slice(R.pain, R.pain + 10); d.painItems = p;
    d.nany = p.filter((x) => x > 0).length; d.nmod = p.filter((x) => x >= 2).length; d.nco = sum(r.slice(R.co, R.co + 4));
    d.pn = painLevel(d.nany, d.nmod, d.nco);
    d.chk = r[R.check]; d.rights = r[R.rights]; d.fi = r[R.fuelI]; d.fs = r[R.fuelS];
    d.dateKey = data.dates[r[R.date]] || ''; d.rid = r[R.rid];
    d.rg = (d.rights & 1) && !(d.rights & 14) ? 'บัตรทอง' : (d.rights & 2) ? 'ม.33' : (d.rights & 4) ? 'ม.39' : (d.rights & 8) ? 'ม.40' : 'เอกชน/อื่น ๆ';
    // composite score 16–48, as [lo,hi]
    const rng = (v, map) => (v == null ? [1, 3] : [map[v], map[v]]);
    const bp = rng(d.bc, { 1: 3, 2: 1, 3: 2, 4: 3, 5: 3 }), tp = rng(d.tc, { 1: 3, 2: 2, 3: 1 }), sp = rng(d.sc, { 1: 1, 2: 2, 3: 3, 4: 3 }), ap = rng(d.ac, { 1: 3, 2: 2, 3: 1, 4: 1 }), pp = rng(d.pn, { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3 });
    d.tLo = 3 * bp[0] + 2 * d.sd + 3 * tp[0] + 3 * sp[0] + 2 * ap[0] + 3 * pp[0];
    d.tHi = 3 * bp[1] + 2 * d.sd + 3 * tp[1] + 3 * sp[1] + 2 * ap[1] + 3 * pp[1];
    d.tot = d.tLo === d.tHi ? d.tLo : null;
    d.pts = { bmi: bp, sd: [d.sd, d.sd], tmhi: tp, sleep: sp, acc: ap, pain: pp };
    return d;
  }
  const grade = (x) => (x <= 20 ? 'A' : x <= 40 ? 'B' : 'C');

  /* ---------- statistics ---------- */
  function gammaq(a, x) { // upper regularised incomplete gamma Q(a,x)
    if (x <= 0) return 1;
    const gln = lgamma(a);
    if (x < a + 1) { let ap = a, del = 1 / a, s = del; for (let n = 0; n < 300; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 1e-12) break; } return 1 - s * Math.exp(-x + a * Math.log(x) - gln); }
    let b = x + 1 - a, c = 1e300, dd = 1 / b, h = dd;
    for (let i = 1; i < 300; i++) { const an = -i * (i - a); b += 2; dd = an * dd + b; if (Math.abs(dd) < 1e-300) dd = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; dd = 1 / dd; const del = dd * c; h *= del; if (Math.abs(del - 1) < 1e-12) break; }
    return Math.exp(-x + a * Math.log(x) - gln) * h;
  }
  function lgamma(z) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = z, x = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  const chi2p = (x, df) => gammaq(df / 2, x / 2);
  function chiTest(counts) { // counts: [[k0,n0-k0],[k1,n1-k1],...]
    const rows = counts.filter((c) => c[0] + c[1] > 0); if (rows.length < 2) return null;
    const c0 = sum(rows.map((c) => c[0])), c1 = sum(rows.map((c) => c[1])), N = c0 + c1; if (!c0 || !c1) return null;
    let chi = 0; for (const c of rows) { const n = c[0] + c[1]; const e0 = n * c0 / N, e1 = n * c1 / N; chi += (c[0] - e0) ** 2 / e0 + (c[1] - e1) ** 2 / e1; }
    return { chi, df: rows.length - 1, p: chi2p(chi, rows.length - 1), v: Math.sqrt(chi / N) };
  }
  function ranks(a) { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const av = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = av; i = j + 1; } return r; }
  function kruskal(groups) { // arrays of numbers
    const g = groups.filter((x) => x.length > 0); if (g.length < 2) return null;
    const all = [].concat(...g), N = all.length, rk = ranks(all); let pos = 0, H = 0;
    for (const x of g) { const rs = sum(rk.slice(pos, pos + x.length)); H += rs * rs / x.length; pos += x.length; }
    H = 12 / (N * (N + 1)) * H - 3 * (N + 1);
    const tieC = (() => { const m = {}; all.forEach((v) => (m[v] = (m[v] || 0) + 1)); return 1 - Object.values(m).reduce((s, t) => s + t ** 3 - t, 0) / (N ** 3 - N); })();
    if (tieC > 0) H /= tieC; return { h: H, df: g.length - 1, p: chi2p(H, g.length - 1) };
  }
  function spearman(x, y) { const xs = [], ys = []; for (let i = 0; i < x.length; i++) if (x[i] != null && y[i] != null) { xs.push(x[i]); ys.push(y[i]); } if (xs.length < 3) return null; const a = ranks(xs), b = ranks(ys), n = a.length; const ma = sum(a) / n, mb = sum(b) / n; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; } return sab / Math.sqrt(saa * sbb); }

  /* ---------- logistic regression (IRLS) with cluster-robust (CR1) standard errors ---------- */
  function solveInv(A) { // inverse by Gauss-Jordan; returns null if singular
    const n = A.length, M = A.map((r, i) => r.concat(Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-12) return null; [M[c], M[p]] = [M[p], M[c]];
      const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
    }
    return M.map((r) => r.slice(n));
  }
  function normP(z) { return 2 * (1 - normCdf(Math.abs(z))); }
  function normCdf(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2); const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
  // X: rows of predictors (no intercept), y: 0/1, cl: cluster labels. Returns coefficients incl. intercept at index 0.
  function logit(X, y, cl) {
    const n = X.length, k = X[0].length + 1, Z = X.map((r) => [1].concat(r)); let b = new Array(k).fill(0), ll0 = 0;
    const pr = (z, bb) => { let e = 0; for (let j = 0; j < k; j++) e += z[j] * bb[j]; return 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, e)))); };
    let ll = -Infinity, ok = false, H = null;
    for (let it = 0; it < 60; it++) {
      const g = new Array(k).fill(0); H = Array.from({ length: k }, () => new Array(k).fill(0)); let l = 0;
      for (let i = 0; i < n; i++) { const p = pr(Z[i], b), w = p * (1 - p), r = y[i] - p; l += y[i] ? Math.log(Math.max(p, 1e-12)) : Math.log(Math.max(1 - p, 1e-12)); for (let a = 0; a < k; a++) { g[a] += Z[i][a] * r; for (let c = a; c < k; c++) H[a][c] += w * Z[i][a] * Z[i][c]; } }
      for (let a = 0; a < k; a++) { for (let c = 0; c < a; c++) H[a][c] = H[c][a]; H[a][a] += 1e-8; }
      const Hi = solveInv(H); if (!Hi) return { error: 'singular' };
      const step = Hi.map((row) => row.reduce((s, v, j) => s + v * g[j], 0)); b = b.map((v, j) => v + step[j]); const dl = Math.abs(l - ll); ll = l;
      if (dl < 1e-9 && it > 0) { ok = true; break; }
    }
    const Hi = solveInv(H); if (!Hi) return { error: 'singular' };
    const pm = y.reduce((s, v) => s + v, 0) / n; ll0 = n * (pm * Math.log(pm) + (1 - pm) * Math.log(1 - pm));
    // model-based SE and cluster-robust SE
    const se0 = Hi.map((r, j) => Math.sqrt(r[j]));
    const groups = {}; for (let i = 0; i < n; i++) (groups[cl ? cl[i] : i] = groups[cl ? cl[i] : i] || []).push(i);
    const G = Object.keys(groups).length; const Bm = Array.from({ length: k }, () => new Array(k).fill(0));
    Object.values(groups).forEach((idx) => { const s = new Array(k).fill(0); idx.forEach((i) => { const r = y[i] - pr(Z[i], b); for (let a = 0; a < k; a++) s[a] += Z[i][a] * r; }); for (let a = 0; a < k; a++) for (let c = 0; c < k; c++) Bm[a][c] += s[a] * s[c]; });
    const adj = (G / Math.max(G - 1, 1)) * ((n - 1) / Math.max(n - k, 1));
    const V = Hi.map((r, a) => Hi[0].map((_, c) => { let s = 0; for (let u = 0; u < k; u++) for (let v = 0; v < k; v++) s += Hi[a][u] * Bm[u][v] * Hi[v][c]; return s * adj; }));
    const se = V.map((r, j) => Math.sqrt(Math.max(r[j], 0)));
    return { b, se, se0, G, n, converged: ok, ll, ll0, r2: 1 - ll / ll0 };
  }
  const mean = (a) => (a.length ? sum(a) / a.length : null);
  const sd = (a) => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(sum(a.map((x) => (x - m) ** 2)) / (a.length - 1)); };
  function wilson(k, n) { if (!n) return [0, 0, 0]; const p = k / n, z = 1.96, dn = 1 + z * z / n, ce = (p + z * z / (2 * n)) / dn, hw = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / dn; return [p * 100, (ce - hw) * 100, (ce + hw) * 100]; }

  const Core = { TM_CUT, R, PLATS, SEX, PAIN_SITES, CO_SYMP, ACC_ITEMS, FUEL_I, FUEL_S, REGION, REGIONS, encodeRows, checkHeader, derive, grade, painLevel, chiTest, kruskal, spearman, wilson, mean, sd, sum, chi2p, ranks, logit, normP };
  if (typeof module !== 'undefined' && module.exports) module.exports = Core; else root.Core = Core;
})(typeof window !== 'undefined' ? window : globalThis);
