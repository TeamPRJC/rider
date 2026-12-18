/* คะแนนรวม 6 มิติ: การ์ดรายบุคคล (วิชาการ, ของฉัน) และสรุปภาพรวม (ผู้บริหาร) */
(function () {
  'use strict';
  const R = window.ROT; if (!R) return;
  const { S, C, nf, p1, BAND, DOMAINS } = R; const $ = (id) => document.getElementById(id);
  const W = { bmi: 3, sd: 2, tmhi: 3, sleep: 3, acc: 2, pain: 3 };
  const KEYS = ['bmi', 'sd', 'tmhi', 'sleep', 'acc', 'pain'];
  const SHORT = { bmi: 'BMI', sd: 'สูบและดื่ม', tmhi: 'สุขภาพจิต TMHI-15', sleep: 'การนอน ISI', acc: 'พฤติกรรมเสี่ยงอุบัติเหตุ', pain: 'ปวดเมื่อย' };
  const PN = { 1: 'เสี่ยงน้อย', 2: 'เสี่ยงปานกลาง', 3: 'เสี่ยงมาก' }, PB = { 1: 'b0', 2: 'b1', 3: 'b2' };
  const GN = { A: 'สุขภาพปกติ', B: 'เสี่ยงน้อยถึงปานกลาง', C: 'เสี่ยงมาก' }, GC = { A: BAND.b0, B: BAND.b1, C: BAND.b2 };
  const rid4 = (r) => 'R' + String(r).padStart(4, '0');
  const dot = (c) => '<i class="dot" style="background:' + c + '"></i>';

  function info(p, k) {
    const dm = DOMAINS.find((x) => x.k === k), v = dm.of(p), cat = v == null ? 'ประเมินไม่ได้' : dm.cats[v][0];
    let raw, code;
    if (k === 'bmi') { raw = p.bmi == null ? 'ไม่มีข้อมูล' : p.bmi.toFixed(1); code = p.bc; }
    else if (k === 'sd') { raw = p.smoke && p.drink ? 'สูบและดื่ม' : p.smoke ? 'สูบ แต่ไม่ดื่ม' : p.drink ? 'ไม่สูบ แต่ดื่ม' : 'ไม่สูบไม่ดื่ม'; code = p.sd; }
    else if (k === 'tmhi') { raw = p.tm == null ? 'ไม่มีข้อมูล' : p.tm + ' คะแนน'; code = p.tc; }
    else if (k === 'sleep') { raw = p.sl == null ? 'ไม่มีข้อมูล' : p.sl + ' คะแนน'; code = p.sc; }
    else if (k === 'acc') { raw = p.as == null ? 'ไม่มีข้อมูล' : p.as + ' คะแนน'; code = p.ac; }
    else { raw = 'ปวดปานกลางขึ้นไป ' + p.nmod + ' ตำแหน่ง · อาการร่วม ' + p.nco + ' ข้อ'; code = p.pn; }
    const [lo, hi] = p.pts[k], w = W[k], det = lo === hi;
    return { k, name: SHORT[k], w, raw, cat, code: code == null ? '–' : code, lo, hi, det, pt: det ? '' + lo : lo + '–' + hi, wt: det ? '' + lo * w : lo * w + '–' + hi * w };
  }
  const ptPill = (x) => '<span class="pill">' + (x.det ? dot(BAND[PB[x.lo]]) : '') + '<b>' + x.pt + '</b> ' + (x.det ? PN[x.lo] : 'ประเมินไม่ได้') + '</span>';

  function gauge(p) {
    const lo = p.tLo, hi = p.tHi, det = lo === hi, c = 2 * Math.PI * 80, f = (v) => (c * v / 48).toFixed(1);
    const arc = (v, op) => '<circle cx="100" cy="100" r="80" fill="none" stroke="' + BAND.b2 + '" stroke-opacity="' + op + '" stroke-width="18" stroke-linecap="round" stroke-dasharray="' + f(v) + ' ' + c.toFixed(1) + '" transform="rotate(-90 100 100)"/>';
    return '<svg viewBox="0 0 200 200" class="sc-ring" role="img" aria-label="คะแนนรวม ' + (det ? lo : lo + ' ถึง ' + hi) + ' จาก 48"><circle cx="100" cy="100" r="80" fill="none" stroke="var(--surface2)" stroke-width="18"/>' +
      (det ? '' : arc(hi, 0.35)) + arc(lo, 1) +
      '<text x="100" y="' + (det ? 106 : 102) + '" text-anchor="middle" font-size="' + (det ? 52 : 38) + '" font-weight="700" fill="var(--ink)">' + (det ? lo : lo + '–' + hi) + '</text>' +
      '<text x="100" y="132" text-anchor="middle" font-size="14" fill="var(--muted)">จาก 48 คะแนน</text></svg>';
  }
  function scale(p) {
    const lo = p.tLo, hi = p.tHi, z = [['A', '16–20', 5], ['B', '21–40', 20], ['C', '41–48', 8]];
    const left = (lo - 16) / 33 * 100, wid = (hi - lo + 1) / 33 * 100;
    return '<div class="sc-scale"><div class="sc-zones">' + z.map((g) => '<div style="flex:' + g[2] + ' 1 0;background:' + GC[g[0]] + '"><b>' + g[0] + '</b></div>').join('') +
      '</div><div class="sc-mark" style="left:' + left.toFixed(1) + '%;width:' + wid.toFixed(1) + '%"></div><div class="sc-tag" style="left:' + (left + wid / 2).toFixed(1) + '%">' + (lo === hi ? lo : lo + '–' + hi) + '</div>' +
      '<div class="sc-zl">' + z.map((g) => '<div style="flex:' + g[2] + ' 1 0">' + g[1] + '<br>' + GN[g[0]] + '</div>').join('') + '</div></div>';
  }
  function groupOf(p) {
    const g1 = C.grade(p.tLo), g2 = C.grade(p.tHi);
    return { g1, g2, txt: g1 === g2 ? 'กลุ่ม ' + g1 : 'กลุ่ม ' + g1 + ' ถึง ' + g2, sub: g1 === g2 ? GN[g1] : 'ประเมินกลุ่มแน่ชัดไม่ได้', col: GC[g2] };
  }
  function summary(p, id) {
    const g = groupOf(p), ds = KEYS.map((k) => info(p, k)), hi = ds.filter((x) => x.det && x.lo === 3).map((x) => x.name), un = ds.filter((x) => !x.det).length;
    const sentence = (hi.length ? 'เสี่ยงมากที่ <b>' + hi.join('</b> และ <b>') + '</b>' : 'ไม่มีมิติที่เสี่ยงมาก') + (un ? ' · มี ' + un + ' มิติที่คำตอบยังจัดระดับไม่ได้ จึงแสดงคะแนนเป็นช่วง' : '');
    return '<div class="sc-sum"><div class="sc-who">ผู้ตอบรหัส ' + rid4(p.rid) + '</div>' + gauge(p) + '<div class="sc-grp" style="border-color:' + g.col + '"><b>' + g.txt + '</b><span>' + g.sub + '</span></div><p class="sc-sent">' + sentence + '</p>' + scale(p) + '</div>';
  }
  function torTable(p) {
    const ds = KEYS.map((k) => info(p, k));
    const row = (n, t, f, cls) => '<div class="sc-lab"><b>' + (n ? 'ขั้น ' + n : '') + '</b><span>' + t + '</span></div>' + ds.map((x) => '<div class="sc-c ' + (cls || '') + '">' + f(x) + '</div>').join('');
    return '<div class="sc-tor" role="table" aria-label="ตารางวิธีคิดคะแนน">' +
      row('', 'ข้อมูลของผู้ตอบ', (x) => '<b>' + x.name + '</b><span class="pill">ถ่วง ×' + x.w + '</span><span class="sc-raw">' + x.raw + '</span><span class="sc-note">' + x.cat + '</span>', 'sc-h') +
      row(1, 'แปลค่าคำตอบ (รหัส)', (x) => '<b class="sc-n">' + x.code + '</b>') +
      row(2, 'ให้คะแนนตามความเสี่ยง 1–3', (x) => ptPill(x)) +
      row(3, 'คูณค่าถ่วงน้ำหนัก', (x) => '<span class="sc-note">' + x.pt + ' × ' + x.w + ' =</span> <b class="sc-n">' + x.wt + '</b>') + '</div>';
  }
  function totRow(p) {
    const sum = KEYS.map((k) => info(p, k).wt).join(' + ');
    return '<div class="sc-tot"><span class="sc-s4">ขั้น 4 รวมคะแนนที่ถ่วงแล้ว</span><span>' + sum + '</span><b>= ' + (p.tLo === p.tHi ? p.tLo : p.tLo + '–' + p.tHi) + ' คะแนน → ' + groupOf(p).txt + ' : ' + groupOf(p).sub + '</b></div>';
  }
  function cards(p) {
    return '<div class="sc-cards">' + KEYS.map((k) => info(p, k)).map((x) => '<div class="sc-card"><div class="sc-ct"><b>' + x.name + '</b><span class="pill">ถ่วง ×' + x.w + '</span></div><div><b>' + x.raw + '</b><br><span class="sc-note">' + x.cat + ' · รหัส ' + x.code + '</span></div><div class="sc-cf">' + ptPill(x) + '<span class="sc-note">× ' + x.w + ' =</span><b class="sc-box">' + x.wt + '</b></div></div>').join('') + '</div>';
  }
  function body(p) {
    return '<div class="sc-wrap">' + summary(p) + '<details class="sc-det" open><summary>เปิดดูวิธีคิดทีละขั้น (ตามเอกสาร TOR)</summary>' + torTable(p) + cards(p) + totRow(p) +
      '<p class="note">คะแนนแต่ละมิติ 1–3 (1 = เสี่ยงน้อย) คูณค่าถ่วง รวมได้ 16–48 · A 16–20, B 21–40, C 41–48 · ถ้าคำตอบบางมิติจัดระดับไม่ได้ จะแสดงเป็นช่วง ไม่เดาค่า</p></details></div>';
  }
  const find = (v) => S.all.find((d) => d.rid === +v);

  /* ---------- academic ---------- */
  function academic() {
    if (!$('xScore')) {
      $('comp').closest('.grid').insertAdjacentHTML('afterend', '<div class="grid"><article class="card c12" id="xScore"><header><h2>วิธีคิดคะแนนรายบุคคล</h2><p>สรุปผลก่อน แล้วเปิดดูวิธีคิดทีละขั้น ใช้รหัสลำดับแถว ไม่มีชื่อ</p></header>' +
        '<div class="sc-ctl"><label class="fld" for="selSc">เลือกตัวอย่าง<select id="selSc"></select></label><label class="fld" for="inSc">หรือพิมพ์รหัสผู้ตอบ (ตัวเลข)<input id="inSc" type="number" min="1" inputmode="numeric" placeholder="เช่น 41"></label></div><div id="scBody"></div></article></div>');
      const ids = S.all.map((d) => d.rid).filter((_, i) => i % 275 === 40);
      $('selSc').innerHTML = ids.map((r) => '<option value="' + r + '">' + rid4(r) + '</option>').join('');
      $('selSc').onchange = () => { $('inSc').value = ''; academic(); }; $('inSc').oninput = academic;
    }
    const typed = $('inSc').value && find($('inSc').value);
    const p = typed || find($('selSc').value) || S.all[0];
    $('scBody').innerHTML = p ? body(p) : '<p class="muted">ไม่มีข้อมูล</p>';
    const hint = $('inSc').value && !typed ? '<p class="err">ไม่พบรหัสนี้ แสดงตัวอย่างที่เลือกไว้แทน</p>' : '';
    if (hint) $('scBody').insertAdjacentHTML('afterbegin', hint);
  }

  /* ---------- me (mobile first) ---------- */
  function me() {
    if (!$('xScoreMe')) $('v-me').querySelector('.grid').insertAdjacentHTML('afterend', '<div class="grid"><article class="card c12" id="xScoreMe"><header><h2>คะแนนรวมของฉัน</h2><p>วงกลมคือคะแนนรวมจาก 48 · เปิดดูวิธีคิดทีละมิติด้านล่าง</p></header><div id="scMe"></div></article></div>');
    const p = find($('selMe').value) || S.all[0]; $('scMe').innerHTML = p ? body(p) : '';
  }

  /* ---------- exec ---------- */
  function exec() {
    const D = S.D, N = D.length, ok = D.filter((d) => d.tot != null); if (!N) return;
    if (!$('xSum')) $('msgs').insertAdjacentHTML('afterend', '<div class="grid"><article class="card c12" id="xSum"><header><h2>สรุปผลสุขภาพโดยรวม</h2><p>คะแนนรวม 6 มิติ (16–48) แบ่งเป็นกลุ่ม A / B / C</p></header><div id="xSumBody"></div></article></div>');
    const cnt = { A: 0, B: 0, C: 0 }; ok.forEach((d) => cnt[C.grade(d.tot)]++);
    const n = ok.length, mean = n ? C.mean(ok.map((d) => d.tot)) : null, r = 70, c = 2 * Math.PI * r; let off = 0;
    const arcs = n ? ['A', 'B', 'C'].map((g) => { const len = c * cnt[g] / n, s = '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="' + GC[g] + '" stroke-width="28" stroke-dasharray="' + len.toFixed(1) + ' ' + (c - len).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 100 100)"/>'; off += len; return s; }).join('') : '';
    const donut = '<svg viewBox="0 0 200 200" class="sc-ring" role="img" aria-label="สัดส่วนกลุ่ม A B C"><circle cx="100" cy="100" r="' + r + '" fill="none" stroke="var(--surface2)" stroke-width="28"/>' + arcs +
      '<text x="100" y="98" text-anchor="middle" font-size="40" font-weight="700" fill="var(--ink)">' + (mean == null ? '–' : p1(mean)) + '</text><text x="100" y="122" text-anchor="middle" font-size="13" fill="var(--muted)">คะแนนเฉลี่ย (16–48)</text></svg>';
    const leg = ['A', 'B', 'C'].map((g) => '<div class="sc-leg">' + dot(GC[g]) + '<b>' + g + '</b> ' + GN[g] + '<span>' + nf(cnt[g]) + ' คน · ' + (n ? p1(cnt[g] / n * 100) : '–') + '%</span></div>').join('');
    const hr = KEYS.map((k) => { const v = D.filter((d) => d.pts[k][0] === d.pts[k][1]); return [SHORT[k], v.length ? v.filter((d) => d.pts[k][0] === 3).length / v.length * 100 : 0]; }).sort((a, b) => b[1] - a[1]);
    const bars = hr.map((x) => '<div class="sc-bar"><span>' + x[0] + '</span><div class="sc-track"><i style="width:' + Math.min(100, x[1]).toFixed(1) + '%"></i></div><b>' + p1(x[1]) + '%</b></div>').join('');
    const top = ['A', 'B', 'C'].sort((a, b) => cnt[b] - cnt[a])[0];
    $('xSumBody').innerHTML = '<div class="sc-ex"><div class="sc-exl">' + donut + '<div>' + leg + '</div></div><div class="sc-exr"><h3>สัดส่วนที่เสี่ยงมากในแต่ละมิติ</h3>' + bars +
      '<p class="sc-sent">' + (n ? 'ส่วนใหญ่อยู่กลุ่ม <b>' + top + '</b> (' + GN[top] + ') ร้อยละ <b>' + p1(cnt[top] / n * 100) + '</b> · กลุ่ม C (เสี่ยงมาก) ร้อยละ <b>' + p1(cnt.C / n * 100) + '</b> · มิติที่เสี่ยงมากสูงสุดคือ <b>' + hr[0][0] + '</b> (กลุ่ม B กว้าง คือ 21–40 คะแนน จึงควรอ่านร่วมกับแท่งด้านขวา)' : 'ยังไม่มีผู้ตอบที่คำนวณคะแนนรวมครบ') + '</p></div></div>' +
      '<p class="note">วงกลมนับเฉพาะผู้ที่คำนวณคะแนนรวมได้ครบ ' + nf(n) + ' คน (' + p1(n / N * 100) + '% ของ ' + nf(N) + ' คน) ส่วนอีก ' + nf(N - n) + ' คนมีคำตอบปวดเมื่อยที่เกณฑ์ยังจัดระดับไม่ได้ จึงไม่นับ (ดูรายละเอียดในมุมมองวิชาการ) · แท่งด้านขวา นับเฉพาะผู้ที่จัดระดับมิตินั้นได้</p>';
  }

  window.ROT_HOOKS = window.ROT_HOOKS || [];
  window.ROT_HOOKS.push((view) => { try { if (!S.all || !S.all.length) return; if (view === 'exec') exec(); else if (view === 'academic') academic(); else me(); } catch (e) { console.error(e); } });
  if (S.data) window.ROT_HOOKS[window.ROT_HOOKS.length - 1](S.view);
})();
