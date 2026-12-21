/* ส่วนเสริมของแดชบอร์ด: ข้อเสนอเชิงนโยบาย, แผนที่, เทียบค่าระดับชาติ, ตัวแปรร่วม (logistic), ส่งออก PDF/PNG, คัดลอกตาราง, ดึงข้อมูลจากฟอร์มสด */
(function () {
  'use strict';
  const R = window.ROT; if (!R) return;
  const { S, C, PR, nf, p1, pc, css, toast } = R; const $ = (id) => document.getElementById(id);
  const CFG = window.ROT_CONFIG || {};
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const card = (id, cls, h, sub, inner) => '<article class="card ' + cls + '" id="' + id + '"><header><h2>' + h + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</header>' + inner + '</article>';

  /* ---------- inject skeletons once ---------- */
  function inject() {
    if ($('xPolicy')) return;
    const msgs = $('msgs');
    msgs.insertAdjacentHTML('afterend', '<div class="grid">' + card('xPolicy', 'c12', 'ข้อเสนอเชิงนโยบายเบื้องต้น', 'สร้างจากข้อมูลตามตัวกรองที่เลือก จัดลำดับตามความเร่งด่วน', '<div id="xPolicyBody"></div>') + '</div>');
    $('v-exec').insertAdjacentHTML('beforeend', '<div class="grid">' + card('xMap', 'c12', 'แผนที่รายจังหวัด', 'เลือกตัวชี้วัด สีเข้มคือค่าสูง จังหวัดที่มีผู้ตอบน้อยกว่า 30 คนไม่แสดงค่า (กันตัวเลขแกว่ง)',
      '<div class="row" style="margin:-4px 0 10px;justify-content:flex-start"><label class="fld" for="selMap" style="display:grid;gap:6px;font-size:13px">ตัวชี้วัด<select id="selMap"></select></label></div><div class="grid" style="margin:0;align-items:start"><div class="c5"><div id="mapSvg" role="img" aria-label="แผนที่ประเทศไทยแสดงตัวชี้วัดรายจังหวัด"></div><div id="mapLeg"></div></div><div class="c7" id="mapList"></div></div><p class="note">แผนที่: @svg-maps/thailand (CC BY 4.0)</p>') + '</div>');
    const ac = $('dq').closest('.grid');
    ac.insertAdjacentHTML('beforeend',
      card('xNat', 'c12', 'เทียบกับค่าอ้างอิงระดับชาติ (TMHI-15)', 'การสำรวจสุขภาพจิตคนไทยระดับชาติ พ.ศ. 2561 (n = 27,190 อายุ 15 ปีขึ้นไป)', '<div class="tw" id="natBody"></div><p class="note" id="natNote"></p>') +
      card('xReg', 'c12', 'ปัจจัยที่สัมพันธ์กับผลลัพธ์ (logistic regression หลายตัวแปร)', 'ควบคุมตัวแปรอื่นพร้อมกัน และคิดการกระจุกตัวตามกิจกรรม (cluster-robust)',
        '<div class="rail" style="border:0;background:none;margin:-4px 0 6px"><label class="fld" for="selOut" style="display:grid;gap:6px;font-size:13px">ผลลัพธ์ที่สนใจ<select id="selOut"><option value="sl8">นอนผิดปกติ (ISI ≥ 8)</option><option value="tlow">สุขภาพจิตต่ำกว่าคนทั่วไป (TMHI)</option><option value="acm">พฤติกรรมขับขี่เสี่ยงปานกลางขึ้นไป</option><option value="pm4">ปวดปานกลางขึ้นไป ≥ 4 จุด</option><option value="notyearly">ไม่ได้ตรวจสุขภาพทุกปี</option></select></label></div><div class="tw" id="regBody"></div><p class="note" id="regNote"></p>') +
      card('xMeth', 'c12', 'วิธีการเก็บข้อมูล จริยธรรม และข้อจำกัด', null, '<div id="methBody"></div>'));
    $('selMap').innerHTML = MAPM.map((m, i) => '<option value="' + i + '">' + m[0] + '</option>').join('');
    $('selMap').onchange = renderMap; $('selOut').onchange = renderReg;
    $('methBody').innerHTML = METH;
  }

  /* ---------- policy ---------- */
  const share = (fn, D) => { const r = R.P(fn, D || S.D); return r.p; };
  function policy() {
    const D = S.D, N = D.length; if (N < 30) { $('xPolicyBody').innerHTML = '<p class="muted">ข้อมูลน้อยกว่า 30 คน ยังไม่สรุปข้อเสนอ</p>'; return; }
    const P = (f) => share(f), pct = (v) => p1(v) + '%';
    const accIt = C.ACC_ITEMS.map((t, i) => [t, share((d) => (d.accItems[i] < 0 ? null : d.accItems[i] > 0))]).sort((a, b) => b[1] - a[1]);
    const sites = C.PAIN_SITES.map((s, i) => [s, share((d) => d.painItems[i] >= 2)]).sort((a, b) => b[1] - a[1]);
    const gold = D.filter((d) => d.rg === 'บัตรทอง'), ss33 = D.filter((d) => d.rg === 'ม.33');
    const gap = gold.length >= 30 && ss33.length >= 30 ? ' (บัตรทอง ' + pct(share(PR.yearly, gold)) + ' เทียบ ม.33 ' + pct(share(PR.yearly, ss33)) + ')' : '';
    const items = [
      { k: 'safe', t: 'ความปลอดภัยสูงสุด: หมวกกันน็อก แอลกอฮอล์ และสารเสพติดขณะขับ', ev: 'ไม่สวมหมวก ' + pct(P(PR.helmet)) + ' · ดื่มแล้วขับ ' + pct(P(PR.alc)) + ' · ใช้สารเสพติดขณะรับงาน ' + pct(P(PR.drug)), v: Math.max(P(PR.helmet), P(PR.alc) * 3, P(PR.drug) * 3), crit: P(PR.alc) >= 5 || P(PR.drug) >= 5 || P(PR.helmet) >= 10, act: 'รณรงค์และตรวจเป่าแอลกอฮอล์ในจุดรวมตัวไรเดอร์ จัดหาหมวกนิรภัยราคาถูก ร่วมกับแพลตฟอร์มกำหนดมาตรการหยุดงานเมื่อฝ่าฝืนซ้ำ' },
      { k: 'drive', t: 'พฤติกรรมขับขี่เสี่ยง', ev: accIt.slice(0, 3).map((a) => a[0].replace(/ ขณะขับขี่รถ/, '') + ' ' + Math.round(a[1]) + '%').join(' · '), v: accIt[0][1], act: 'อบรมขับขี่ปลอดภัยแบบสั้นในกิจกรรม เน้น 3 พฤติกรรมแรก ใช้อุปกรณ์ยึดโทรศัพท์ และขอให้แพลตฟอร์มลดการแจ้งงานขณะรถวิ่ง' },
      { k: 'pain', t: 'ปวดเมื่อยกล้ามเนื้อและกระดูก', ev: 'ปวดปานกลางขึ้นไป ≥ 1 จุด ' + pct(P(PR.pm1)) + ' · พบมากที่สุด ' + sites.slice(0, 3).map((s) => s[0] + ' ' + Math.round(s[1]) + '%').join(', ') + ' · มีอาการร่วมอย่างน้อย 1 อย่าง ' + pct(P(PR.co1)), v: P(PR.pm1), act: 'ติดตั้งจุดยืดเหยียดและกายภาพบำบัดเบื้องต้นในกิจกรรม ให้ความรู้ท่านั่งและท่ายกของ และส่งต่อผู้ที่มีอาการชาหรือร้าว' },
      { k: 'check', t: 'การตรวจสุขภาพประจำปี', ev: 'ตรวจทุกปีเพียง ' + pct(P(PR.yearly)) + ' · ไม่เคยตรวจเลย ' + pct(P(PR.never)) + gap, v: P(PR.notyearly) * 0.8, act: 'ประชาสัมพันธ์สิทธิตรวจสุขภาพที่ใช้ได้ตามสิทธิของแต่ละคน และจัดจุดตรวจในวันกิจกรรมหรือนัดหมายที่ รพ.สต. ใกล้ที่ทำงาน' },
      { k: 'mind', t: 'การนอนและสุขภาพใจ', ev: 'นอนผิดปกติ (ISI ≥ 8) ' + pct(P(PR.sl8)) + ' · นอนไม่หลับระดับปานกลางขึ้นไป ' + pct(P(PR.sl15)) + ' · สุขภาพจิตต่ำกว่าคนทั่วไป ' + pct(P(PR.tlow)), v: Math.max(P(PR.sl8), P(PR.tlow) * 1.5), act: 'ให้ข้อมูลสุขอนามัยการนอน คัดกรองซ้ำผู้ที่คะแนนสูง และส่งต่อสายด่วนสุขภาพจิต 1323 หรือหน่วยบริการ' },
      { k: 'life', t: 'น้ำหนัก บุหรี่ และแอลกอฮอล์', ev: 'น้ำหนักเกิน (BMI ≥ 23) ' + pct(P(PR.ob23)) + ' · สูบ ' + pct(P(PR.smoke)) + ' · ดื่ม ' + pct(P(PR.drink)), v: P(PR.ob23) * 0.9, act: 'จัดโปรแกรมลดน้ำหนักและเลิกบุหรี่สั้น ๆ ในกิจกรรม แนะนำสายเลิกบุหรี่ 1600 และสายด่วนเลิกเหล้า 1413' },
      { k: 'fuel', t: 'ผลกระทบด้านรายได้จากน้ำมันแพง', ev: 'รายได้ลด ' + pct(P(PR.income)) + ' · ค่าครองชีพสูงขึ้น ' + pct(P(PR.living)) + ' · อยากให้แพลตฟอร์มช่วย ' + pct(share((d) => !!(d.fs & 2))), v: P(PR.income) * 0.9, act: 'รวบรวมข้อมูลนี้เป็นข้อเสนอต่อแพลตฟอร์มและหน่วยงานรัฐ เรื่องค่ารอบ คูปองน้ำมัน และมาตรการช่วยแรงงานสองล้อ' }
    ];
    items.forEach((i) => { i.tier = i.crit || i.v >= 50 ? 0 : i.v >= 25 ? 1 : 2; });
    items.sort((a, b) => a.tier - b.tier || (b.crit ? 1 : 0) - (a.crit ? 1 : 0) || b.v - a.v);
    const TN = ['เร่งด่วน', 'ทำต่อเนื่อง', 'เฝ้าระวัง'], TC = ['#B3261E', '#C47A12', '#3A7CBF'];
    $('xPolicyBody').innerHTML = '<div class="pol">' + items.map((i, n) => '<div class="pi"><span class="pt" style="background:' + TC[i.tier] + '">' + TN[i.tier] + '</span><div><h3>' + (n + 1) + '. ' + esc(i.t) + '</h3><p class="pe">' + esc(i.ev) + '</p><p><b>ควรพิจารณา:</b> ' + esc(i.act) + '</p></div></div>').join('') + '</div>' +
      '<p class="note">เกณฑ์จัดลำดับ: เร่งด่วน = พบในไรเดอร์ตั้งแต่ครึ่งหนึ่ง หรือเป็นพฤติกรรมอันตรายต่อชีวิตที่พบเกินร้อยละ 5–10 · ทำต่อเนื่อง = ร้อยละ 25–49 · เฝ้าระวัง = น้อยกว่าร้อยละ 25 ข้อเสนอเป็นแนวทางตั้งต้นที่คิดจากตัวเลขเท่านั้น ยังไม่ได้ประเมินผลของมาตรการ ผู้บริหารควรปรับตามทรัพยากรและบริบทพื้นที่ (XXX)</p>';
  }

  /* ---------- map ---------- */
  const MAPM = [
    ['จำนวนผู้ประเมิน (คน)', null, 'n'], ['น้ำหนักเกิน BMI ≥ 23 (%)', PR.ob23], ['ปวดปานกลางขึ้นไป ≥ 1 จุด (%)', PR.pm1], ['นอนผิดปกติ ISI ≥ 8 (%)', PR.sl8],
    ['สุขภาพจิตต่ำกว่าคนทั่วไป (%)', PR.tlow], ['ตรวจสุขภาพทุกปี (%)', PR.yearly], ['รายได้ลดจากน้ำมันแพง (%)', PR.income], ['ขับขี่เสี่ยงปานกลางขึ้นไป (%)', PR.acm]
  ];
  let MAP = null, mapLoading = false;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function renderMap() {
    if (!MAP) { if (!mapLoading) { mapLoading = true; fetch('thmap.json').then((r) => r.json()).then((j) => { MAP = j; renderMap(); }).catch(() => { $('mapSvg').textContent = 'โหลดไฟล์แผนที่ไม่ได้ (thmap.json)'; }); } return; }
    const m = MAPM[+$('selMap').value || 0], isN = m[2] === 'n'; const by = {};
    S.D.forEach((d) => { (by[d.provName] = by[d.provName] || []).push(d); });
    const vals = {}; Object.keys(by).forEach((p) => { const x = by[p]; if (isN) vals[p] = x.length; else if (x.length >= 30) vals[p] = share(m[1], x); });
    const arr = Object.values(vals), mx = Math.max(...arr, 1), mn = Math.min(...arr, 0);
    const dark = (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    const lo = hex(dark ? '#16414A' : '#DCEFF1'), hi = hex(dark ? '#7FE0E6' : '#08525A');
    const col = (v) => 'rgb(' + mix(lo, hi, (v - mn) / ((mx - mn) || 1)).join(',') + ')';
    let svg = '<svg viewBox="' + MAP.viewBox + '" style="width:100%;max-height:560px;height:auto" xmlns="http://www.w3.org/2000/svg">';
    Object.keys(MAP.p).forEach((p) => { const v = vals[p], has = v !== undefined, n = by[p] ? by[p].length : 0; svg += '<path d="' + MAP.p[p] + '" fill="' + (has ? col(v) : (n ? 'transparent' : css('--surface2'))) + '" stroke="' + (n && !has ? css('--muted') : css('--surface')) + '" stroke-width="' + (n && !has ? 1.2 : 0.8) + '" ' + (n && !has ? 'stroke-dasharray="3 2"' : '') + '><title>' + esc(p) + (n ? ' · n=' + n : ' · ไม่มีข้อมูล') + (has ? ' · ' + (isN ? nf(v) + ' คน' : p1(v) + '%') : n ? ' · น้อยกว่า 30 คน' : '') + '</title></path>'; });
    $('mapSvg').innerHTML = svg + '</svg>';
    $('mapLeg').innerHTML = '<div style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted)"><span>' + (isN ? nf(mn) : p1(mn) + '%') + '</span><i style="flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,' + col(mn) + ',' + col(mx) + ')"></i><span>' + (isN ? nf(mx) : p1(mx) + '%') + '</span></div>';
    const rows = Object.keys(by).map((p) => [p, by[p].length, vals[p]]).sort((a, b) => (b[2] === undefined ? -1 : b[2]) - (a[2] === undefined ? -1 : a[2]));
    $('mapList').innerHTML = '<div class="tw"><table><thead><tr><th style="text-align:left">จังหวัด</th><th>n</th><th>' + esc(m[0]) + '</th></tr></thead><tbody>' + rows.map((r) => '<tr><td style="text-align:left">' + esc(r[0]) + '</td><td>' + nf(r[1]) + '</td><td>' + (r[2] === undefined ? '<span class="muted">น้อยกว่า 30 คน</span>' : isN ? nf(r[2]) : p1(r[2]) + '%') + '</td></tr>').join('') + '</tbody></table></div>';
  }

  /* ---------- national comparison ---------- */
  function renderNat() {
    const D = S.D.filter((d) => d.tm != null), n = D.length; if (n < 30) { $('natBody').innerHTML = '<p class="muted">ข้อมูลน้อยกว่า 30 คน</p>'; return; }
    const t = D.map((d) => d.tm), m = C.mean(t), sd = C.sd(t), se = sd / Math.sqrt(n), z = (m - 31.6) / se;
    const k = t.filter((v) => v <= 27).length, w = C.wilson(k, n), p0 = 0.158, z2 = (k / n - p0) / Math.sqrt(p0 * (1 - p0) / n);
    const k2 = t.filter((v) => v <= 28).length, w2 = C.wilson(k2, n);
    const fp = (p) => (p < 0.001 ? '<0.001' : p.toFixed(3));
    $('natBody').innerHTML = '<table><thead><tr><th style="text-align:left">ตัวชี้วัด</th><th>กลุ่มนี้ (n=' + nf(n) + ')</th><th>ระดับชาติ 2561</th><th>ผลต่าง / ค่า p</th></tr></thead><tbody>' +
      '<tr><td style="text-align:left">คะแนน TMHI-15 เฉลี่ย (0–45)</td><td>' + p1(m) + ' (95% CI ' + p1(m - 1.96 * se) + '–' + p1(m + 1.96 * se) + ')</td><td>31.6</td><td>' + (m - 31.6 >= 0 ? '+' : '') + p1(m - 31.6) + ' · p ' + (R.C.normP ? fp(C.normP(z)) : '–') + '</td></tr>' +
      '<tr><td style="text-align:left">ต่ำกว่าคนทั่วไป เกณฑ์ ≤27 (ตามรายงานนั้น)</td><td>' + p1(w[0]) + '% (' + p1(w[1]) + '–' + p1(w[2]) + ')</td><td>15.8%</td><td>' + (w[0] - 15.8 >= 0 ? '+' : '') + p1(w[0] - 15.8) + ' จุด · p ' + fp(C.normP(z2)) + '</td></tr>' +
      '<tr><td style="text-align:left">ต่ำกว่าคนทั่วไป เกณฑ์กรมสุขภาพจิต ≤28</td><td>' + p1(w2[0]) + '% (' + p1(w2[1]) + '–' + p1(w2[2]) + ')</td><td colspan="2" class="muted" style="text-align:left">ไม่มีค่าระดับชาติในเกณฑ์นี้ให้เทียบ</td></tr></tbody></table>';
    $('natNote').innerHTML = 'ค่าระดับชาติ (เฉลี่ย 31.6, ต่ำกว่าคนทั่วไป 15.8%) อ้างจากรายงานของ Kittirattanapaiboon และคณะ (วารสารสุขภาพจิตแห่งประเทศไทย 2563;28(2):121–135) ซึ่งผู้จัดทำค้นไว้ ควรตรวจกับต้นฉบับก่อนนำเสนอ (XXX) · เทียบได้อย่างระมัดระวัง เพราะกลุ่มนี้เป็นไรเดอร์ที่มาร่วมกิจกรรม ไม่ใช่ตัวอย่างสุ่มระดับประเทศ และช่วงอายุต่างกัน · ค่า p ใช้การทดสอบแบบกลุ่มเดียวเทียบค่าคงที่ ไม่ได้คิดการกระจุกตัวตามกิจกรรม';
  }

  /* ---------- regression ---------- */
  const OUT = { sl8: PR.sl8, tlow: PR.tlow, acm: PR.acm, pm4: PR.pm4, notyearly: PR.notyearly };
  const PRED = [
    ['อายุ (ต่อ 10 ปี)', (d) => (d.age == null ? null : d.age / 10)], ['เพศหญิง (เทียบชาย)', (d) => (d.sex === 2 ? null : +(d.sex === 1))],
    ['Line Man (เทียบ Grab)', (d) => +(d.plat === 1), 'plat'], ['Shopee Food (เทียบ Grab)', (d) => +(d.plat === 2), 'plat'],
    ['อาชีพหลัก (เทียบเสริม)', (d) => +(d.job === 0)], ['อายุงาน (ต่อ 5 ปี)', (d) => (d.yrs == null ? null : d.yrs / 5)],
    ['BMI ≥ 25', (d) => (d.bc == null ? null : +(d.bc >= 4))], ['สูบบุหรี่', (d) => +d.smoke], ['ดื่มแอลกอฮอล์', (d) => +d.drink]
  ];
  function renderReg() {
    const f = OUT[$('selOut').value]; const rows = [], y = [], cl = [];
    S.D.forEach((d) => { const o = f(d); if (o == null) return; const x = PRED.map((p) => p[1](d)); if (x.some((v) => v == null)) return; rows.push(x); y.push(+o); cl.push(d.plat + '|' + d.provName + '|' + d.dateKey); });
    const keep = PRED.map((p, j) => { const v = rows.map((r) => r[j]); return Math.min(...v) !== Math.max(...v); });
    const X = rows.map((r) => r.filter((_, j) => keep[j])), n = X.length, k1 = y.reduce((a, b) => a + b, 0);
    if (n < 100 || k1 < 20 || n - k1 < 20) { $('regBody').innerHTML = '<p class="muted">ข้อมูลไม่พอสำหรับโมเดล (ต้องมีอย่างน้อย 100 คน และผลลัพธ์แต่ละฝั่งอย่างน้อย 20 คน) ตอนนี้ n = ' + nf(n) + ', เกิดผลลัพธ์ ' + nf(k1) + ' คน</p>'; $('regNote').textContent = ''; return; }
    const r = C.logit(X, y, cl); if (r.error) { $('regBody').innerHTML = '<p class="err">คำนวณโมเดลไม่ได้ (ตัวแปรสัมพันธ์กันเกินไป หรือข้อมูลน้อยเกินไป)</p>'; return; }
    const names = PRED.filter((_, j) => keep[j]).map((p) => p[0]); const fp = (p) => (p < 0.001 ? '<0.001' : p.toFixed(3));
    $('regBody').innerHTML = '<table><thead><tr><th style="text-align:left">ตัวแปร</th><th>OR</th><th>95% CI</th><th>p</th></tr></thead><tbody>' + names.map((nm, j) => { const b = r.b[j + 1], s = r.se[j + 1], p = C.normP(b / s); return '<tr' + (p < 0.05 ? ' style="font-weight:600"' : '') + '><td style="text-align:left">' + esc(nm) + '</td><td>' + Math.exp(b).toFixed(2) + '</td><td>' + Math.exp(b - 1.96 * s).toFixed(2) + '–' + Math.exp(b + 1.96 * s).toFixed(2) + '</td><td>' + fp(p) + '</td></tr>'; }).join('') + '</tbody></table>';
    $('regNote').innerHTML = 'n = ' + nf(n) + ' (เกิดผลลัพธ์ ' + nf(k1) + ' คน, ' + (100 * k1 / n).toFixed(1) + '%) · ' + r.G + ' กลุ่มกิจกรรม (วัน×จังหวัด×แพลตฟอร์ม) · McFadden R² = ' + r.r2.toFixed(3) + ' · ตัวหนา = p &lt; 0.05 · OR คือสัดส่วนออดส์ปรับแล้ว ไม่ใช่ความเสี่ยงสัมพัทธ์ ผลเป็นความสัมพันธ์ ไม่ใช่เหตุและผล' + (r.G < 30 ? ' · <b>กลุ่มกิจกรรมน้อยกว่า 30 กลุ่ม ค่า SE แบบ cluster อาจต่ำเกินจริง ควรตีความอย่างระมัดระวัง</b>' : '') + (r.converged ? '' : ' · <b>โมเดลยังไม่ลู่เข้า</b>') + ' · ตัดคนที่ตอบไม่ครบและเพศ “อื่น ๆ” ออกจากโมเดล (กลุ่มเล็กเกินไป) · ไม่ปรับค่า p หลายครั้ง (5 ผลลัพธ์ × 9 ตัวแปร) ควรใช้เชิงสำรวจ';
  }

  const METH = '<ul class="meth">' +
    '<li><b>รูปแบบการศึกษา:</b> สำรวจแบบตัดขวางในกิจกรรม Rider On Tour ผู้เข้าร่วมตอบแบบประเมินด้วยตนเอง (ผ่านแบบฟอร์มออนไลน์ที่สแกน QR) ไม่ได้สุ่มตัวอย่าง จึงไม่เป็นตัวแทนไรเดอร์ทั้งประเทศ และอาจมีคนที่สนใจสุขภาพมาร่วมมากกว่าปกติ</li>' +
    '<li><b>เครื่องมือ:</b> ดัชนีมวลกาย (เกณฑ์เอเชีย), TMHI-15 (เกณฑ์กรมสุขภาพจิต), ISI 7 ข้อ (ปรับรอบเวลาเป็น 1 เดือน), พฤติกรรมเสี่ยงอุบัติเหตุ 10 ข้อ, อาการปวดเมื่อย 10 ตำแหน่ง และอาการร่วม 4 ข้อ ตามเอกสารเครื่องมือโครงการ รายละเอียดเกณฑ์อยู่ในส่วน “เครื่องมือและเกณฑ์การให้คะแนน”</li>' +
    '<li><b>ข้อมูลส่วนบุคคล:</b> คำตอบสุขภาพเป็นข้อมูลส่วนบุคคลที่อ่อนไหวตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 ต้องได้รับความยินยอมโดยชัดแจ้ง ฟอร์มมีหน้าขอความยินยอมก่อนตอบ ไม่เก็บชื่อ–นามสกุลจริง และรายงานเฉพาะตัวเลขรวม (ไม่แสดงกลุ่มที่น้อยกว่า 30 คนในตารางเปรียบเทียบและแผนที่)</li>' +
    '<li><b>การเข้าถึงข้อมูล:</b> หน้านี้เผยแพร่เฉพาะข้อมูลที่ตัดชื่อแล้ว (data.json) ตารางดิบใน Google Sheet เปิดอ่านได้เฉพาะผู้ที่มีรหัสอ่านของทีมวิจัย</li>' +
    '<li><b>จริยธรรมการวิจัย:</b> ถ้าจะเผยแพร่ในวงวิชาการ ควรขอการรับรองจากคณะกรรมการจริยธรรมการวิจัยในมนุษย์ของสถาบัน และระบุหมายเลขรับรองในบทความ (XXX ต้องตรวจสถานะโครงการจริง)</li>' +
    '<li><b>การวิเคราะห์ทางสถิติ:</b> ความชุกรายงานพร้อมช่วงเชื่อมั่น 95% แบบ Wilson · เปรียบเทียบกลุ่มด้วย χ² / Kruskal–Wallis พร้อมขนาดอิทธิพล · สหสัมพันธ์แบบ Spearman · ตัวแปรร่วมใช้ logistic regression พร้อม SE แบบ cluster-robust (CR1) ตามกิจกรรม · ค่า p ไม่ได้ปรับสำหรับการทดสอบหลายครั้งในตารางเปรียบเทียบ (เว้นแต่ระบุไว้)</li>' +
    '<li><b>ข้อจำกัดสำคัญ:</b> รายงานตนเอง · กลุ่มตัวอย่างสะดวก · กิจกรรมต่างจังหวัดและต่างช่วงเวลากัน จึงปนเปื้อนกับแพลตฟอร์มและฤดูกาล · เครื่องมือบางตัว (ISI รอบ 1 เดือน, เกณฑ์ปวดเมื่อย, ดัชนีรวม A/B/C) ยังไม่ผ่านการตรวจสอบความตรงในประชากรกลุ่มนี้</li></ul>';

  /* ---------- tools: copy table, chart png, print ---------- */
  function tools() {
    document.querySelectorAll('.view .tw').forEach((tw) => {
      if (tw.dataset.cp || !tw.id && !tw.closest('.card')) return; tw.dataset.cp = '1';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm noprint'; b.textContent = 'คัดลอกตาราง';
      b.onclick = () => { const t = tw.querySelector('table'); if (!t) return; const tsv = [...t.rows].map((r) => [...r.cells].map((c) => c.innerText.replace(/\s+/g, ' ').trim()).join('\t')).join('\n'); try { if (window.ClipboardItem) navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([t.outerHTML], { type: 'text/html' }), 'text/plain': new Blob([tsv], { type: 'text/plain' }) })]).then(() => toast('คัดลอกตารางแล้ว วางใน Word หรือ Excel ได้'), () => navigator.clipboard.writeText(tsv).then(() => toast('คัดลอกตารางแล้ว (ข้อความ)'))); else navigator.clipboard.writeText(tsv).then(() => toast('คัดลอกตารางแล้ว (ข้อความ)')); } catch (e) { toast('คัดลอกไม่ได้ในเบราว์เซอร์นี้'); } };
      tw.parentNode.insertBefore(b, tw);
    });
    document.querySelectorAll('.view canvas').forEach((cv) => {
      const c = cv.closest('.card'), h = c && c.querySelector('header'); if (!h || h.dataset.png) return; h.dataset.png = '1';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm noprint pngb'; b.textContent = 'บันทึกรูป PNG'; b.setAttribute('aria-label', 'บันทึกกราฟเป็นรูป PNG ความละเอียดสูง');
      b.onclick = () => { const ch = S.charts[cv.id]; if (!ch) return; const o = ch.options.devicePixelRatio; try { ch.options.devicePixelRatio = 3; ch.resize(); const src = ch.canvas, cc = document.createElement('canvas'); cc.width = src.width; cc.height = src.height; const x = cc.getContext('2d'); x.fillStyle = css('--surface'); x.fillRect(0, 0, cc.width, cc.height); x.drawImage(src, 0, 0); cc.toBlob((bl) => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = (h.querySelector('h2') ? h.querySelector('h2').textContent : 'chart') + '.png'; document.body.appendChild(a); a.click(); a.remove(); }); } finally { ch.options.devicePixelRatio = o; ch.resize(); } };
      h.appendChild(b);
    });
  }
  function acts() {
    const a = document.querySelector('.acts'); if (!a || $('btnPdf')) return;
    const pdf = document.createElement('button'); pdf.className = 'btn'; pdf.id = 'btnPdf'; pdf.textContent = 'ส่งออก'; pdf.onclick = () => (R.openExport ? R.openExport() : R.exportDeck ? R.exportDeck() : window.print());
    const q = document.createElement('a'); q.className = 'btn'; q.id = 'btnQr'; q.href = 'qr.html'; q.innerHTML = 'QR / ฟอร์ม <span class="dev">อยู่ระหว่างพัฒนา</span>';
    a.insertBefore(q, a.firstChild); a.insertBefore(pdf, a.firstChild);
    window.addEventListener('beforeprint', () => Object.values(S.charts).forEach((c) => { try { c.resize(); } catch (e) {} }));
  }

  /* ---------- live pull from the form's Google Sheet ---------- */
  function live() {
    const dlg = $('dlgUp'); if (!dlg || $('liveBox')) return;
    const box = document.createElement('div'); box.id = 'liveBox'; box.style.cssText = 'border:1px solid var(--line);border-radius:12px;padding:12px;margin:14px 0';
    box.innerHTML = '<h3>ดึงข้อมูลสดจากฟอร์ม (Google Sheet) <span class="dev">อยู่ระหว่างพัฒนา</span></h3>' + (CFG.endpoint ? '<p class="muted" style="margin:4px 0 8px">ใส่รหัสอ่านของทีมวิจัย (READ_KEY) ระบบเก็บรหัสไว้เฉพาะในแท็บนี้ ไม่บันทึกลงเว็บ</p><div class="row" style="justify-content:flex-start"><input id="liveKey" type="password" autocomplete="off" placeholder="รหัสอ่าน" style="flex:1;min-width:180px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)"><button class="btn" id="liveGo">ดึงข้อมูลล่าสุด</button></div>' : '<p class="muted" style="margin:4px 0 0">ยังไม่ได้ตั้งค่า endpoint ใน config.js (ดูไฟล์ README-ฟอร์ม.md)</p>');
    const up = $('upRes'); up.parentNode.insertBefore(box, up);
    if (!CFG.endpoint) return;
    try { $('liveKey').value = sessionStorage.getItem('rot-key') || ''; } catch (e) {}
    $('liveGo').onclick = () => { const k = $('liveKey').value.trim(); if (!k) { toast('กรุณาใส่รหัสอ่าน'); return; } try { sessionStorage.setItem('rot-key', k); } catch (e) {} $('upRes').innerHTML = '<p class="muted">กำลังดึงข้อมูล…</p>';
      fetch(CFG.endpoint + '?action=export&key=' + encodeURIComponent(k)).then((r) => r.json()).then((j) => { if (!j.ok) { $('upRes').innerHTML = '<p class="err">' + esc(j.error || 'ดึงข้อมูลไม่ได้') + '</p>'; return; } R.ingest(j.table, 'Google Sheet (' + (j.at || '') + ')', 'Google Sheet'); }).catch(() => { $('upRes').innerHTML = '<p class="err">เชื่อมต่อไม่ได้ ตรวจลิงก์ endpoint และสัญญาณอินเทอร์เน็ต</p>'; }); };
  }

  let done = false;
  window.ROT_HOOKS = window.ROT_HOOKS || [];
  window.ROT_HOOKS.push((view) => {
    if (!done) { inject(); acts(); live(); done = true; }
    if (view === 'exec') { policy(); renderMap(); } else if (view === 'academic') { renderNat(); renderReg(); }
    setTimeout(tools, 60);
  });
  if (S.data) window.ROT_HOOKS[window.ROT_HOOKS.length - 1](S.view);
})();
