/* ui.js — screens, charts, filters, Excel upload. Data comes from data.json (Excel → data.json via this page). */
(function () {
  'use strict';
  const C = Core, $ = (id) => document.getElementById(id);
  const S = { data: null, all: [], D: [], Dnp: [], f: { plat: -1, reg: '', prov: '', job: '', tm: 'dmh', from: '', to: '' }, view: 'exec', charts: {}, grp: 'plat', me: null, pending: null };
  const nf = (n) => Number(n).toLocaleString('en-US');
  const p1 = (x) => (x == null || isNaN(x) ? '–' : x.toFixed(1));
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const BAND = { b0: '#3A7CBF', b0b: '#9CC3E6', b1: '#F2C14E', b2: '#EE7B30', b3: '#B3261E', bx: '#9AA3AE' };
  const CAT = ['#1B8A94', '#6C7BD9', '#C58B3A', '#A05AA8', '#4D7D5A', '#C4533A'];
  const PCOL = ['#1B8A94', '#6C7BD9', '#C58B3A'];
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thDate = (k) => { const m = /(\d{4})-(\d{2})-(\d{2})/.exec(k || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + (+m[1] + 543) : '–'; };
  const thMonth = (k) => { const m = /(\d{4})-(\d{2})/.exec(k); return MON[+m[2] - 1] + ' ' + String((+m[1] + 543) % 100); };
  function lum(hex) { const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  const textOn = (hex) => (lum(hex) > 0.34 ? '#10202F' : '#FFFFFF');

  /* ---------- predicates ---------- */
  const acc = (i) => (d) => (d.accItems[i] < 0 ? null : d.accItems[i] > 0);
  const PR = {
    ob23: (d) => (d.bc == null ? null : d.bc >= 3), ob25: (d) => (d.bc == null ? null : d.bc >= 4), ob30: (d) => (d.bc == null ? null : d.bc === 5), under: (d) => (d.bc == null ? null : d.bc === 1),
    smoke: (d) => d.smoke, drink: (d) => d.drink, both: (d) => d.smoke && d.drink,
    tlow: (d) => (d.tc == null ? null : d.tc === 1), thigh: (d) => (d.tc == null ? null : d.tc === 3),
    sl8: (d) => (d.sc == null ? null : d.sc >= 2), sl15: (d) => (d.sc == null ? null : d.sc >= 3),
    acm: (d) => (d.ac == null ? null : d.ac <= 2),
    phone: acc(0), wrong: acc(1), close: acc(2), fast: acc(3), cut: acc(4), red: acc(5), load: acc(6), drug: acc(7), alc: acc(8), helmet: acc(9),
    pm1: (d) => d.nmod >= 1, pm4: (d) => d.nmod >= 4, anyp: (d) => d.nany >= 1, co1: (d) => d.nco >= 1,
    never: (d) => d.chk === 0, yearly: (d) => d.chk === 2, notyearly: (d) => d.chk !== 2,
    income: (d) => !!(d.fi & 4), quit: (d) => !!(d.fi & 32), living: (d) => !!(d.fi & 2), stress: (d) => !!(d.fi & 16), queue: (d) => !!(d.fi & 8), nofuel: (d) => !!(d.fi & 1),
    male: (d) => d.sex === 0, main: (d) => d.job === 0,
  };
  function P(fn, D) { let k = 0, n = 0; for (const d of D) { const v = fn(d); if (v === null || v === undefined) continue; n++; if (v) k++; } return { k, n, p: n ? (k / n) * 100 : 0 }; }
  const pc = (fn, D) => P(fn, D || S.D).p;
  const ciTxt = (fn, D) => { const r = P(fn, D || S.D), w = C.wilson(r.k, r.n); return p1(w[0]) + '% (95% CI ' + p1(w[1]) + '–' + p1(w[2]) + ')'; };

  /* ---------- domains (shared by exec chart and "me" page) ---------- */
  const DOMAINS = [
    { k: 'bmi', name: 'น้ำหนัก (BMI)', cats: [['ปกติ 18.5–22.9', 'b0'], ['ผอม <18.5', 'b1'], ['น้ำหนักเกิน 23–24.9', 'b1'], ['อ้วนระดับ 1 (25–29.9)', 'b2'], ['อ้วนระดับ 2 (≥30)', 'b3']], of: (d) => (d.bc == null ? null : { 2: 0, 1: 1, 3: 2, 4: 3, 5: 4 }[d.bc]), adv: 'ปรับอาหารและเพิ่มการเคลื่อนไหวระหว่างวัน ตั้งเป้าลดน้ำหนักช้า ๆ' },
    { k: 'sd', name: 'สูบ / ดื่ม', cats: [['ไม่สูบไม่ดื่ม', 'b0'], ['สูบหรือดื่มอย่างใดอย่างหนึ่ง', 'b1'], ['ทั้งสูบและดื่ม', 'b2']], of: (d) => d.sd - 1, adv: 'ลดหรือเลิกสูบ/ดื่ม สายเลิกบุหรี่แห่งชาติ 1600' },
    { k: 'tmhi', name: 'สุขภาพจิต (TMHI-15)', cats: [['ดีกว่าคนทั่วไป', 'b0'], ['เท่าคนทั่วไป', 'b0b'], ['ต่ำกว่าคนทั่วไป', 'b2']], of: (d) => (d.tc == null ? null : { 3: 0, 2: 1, 1: 2 }[d.tc]), adv: 'พูดคุยกับคนใกล้ชิด หรือสายด่วนสุขภาพจิต 1323' },
    { k: 'sleep', name: 'การนอน (ISI)', cats: [['ไม่มีอาการ 0–7', 'b0'], ['เริ่มมีอาการ 8–14', 'b1'], ['ปานกลาง 15–21', 'b2'], ['รุนแรง 22–28', 'b3']], of: (d) => (d.sc == null ? null : d.sc - 1), adv: 'ปรับเวลานอนให้คงที่ ลดคาเฟอีนช่วงเย็น' },
    { k: 'acc', name: 'พฤติกรรมเสี่ยงขับขี่', cats: [['ไม่เสี่ยงเลย (0)', 'b0'], ['เสี่ยงน้อย (1–9)', 'b0b'], ['ปานกลาง (10–14)', 'b2'], ['มาก (15–20)', 'b3']], of: (d) => (d.ac == null ? null : { 4: 0, 3: 1, 2: 2, 1: 3 }[d.ac]), adv: 'สวมหมวกกันน็อก งดใช้โทรศัพท์ขณะขับ ไม่ขนของเกินพิกัด' },
    { k: 'pain', name: 'ปวดเมื่อย', cats: [['ปกติ', 'b0'], ['เริ่มผิดปกติ', 'b0b'], ['ผิดปกติเล็กน้อย', 'b1'], ['ผิดปกติปานกลาง', 'b2'], ['ผิดปกติมาก', 'b3'], ['ไม่มีข้อมูลมิตินี้', 'bx']], of: (d) => (d.pn == null ? 5 : d.pn - 1), adv: 'ยืดเหยียดระหว่างรอบวิ่ง ปรับท่านั่ง ปรึกษาหน่วยบริการถ้ามีอาการชา' },
  ];

  /* ---------- chart helpers ---------- */
  const segLabels = { id: 'segLabels', afterDatasetsDraw(ch, a, o) { if (!o || !o.on) return; const ctx = ch.ctx; ch.data.datasets.forEach((ds, di) => { ch.getDatasetMeta(di).data.forEach((bar, i) => { const v = ds.data[i]; if (!(v >= o.min)) return; const pr = bar.getProps(['x', 'y', 'base'], true); if (Math.abs(pr.x - pr.base) < 30) return; const col = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[i] : ds.backgroundColor; ctx.save(); ctx.fillStyle = textOn(col); ctx.font = '600 11px "IBM Plex Sans Thai",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(Math.round(v) + '%', (pr.x + pr.base) / 2, pr.y); ctx.restore(); }); }); } };
  const endLabels = { id: 'endLabels', afterDatasetsDraw(ch, a, o) { if (!o || !o.on) return; const ctx = ch.ctx; ch.getDatasetMeta(0).data.forEach((bar, i) => { const v = ch.data.datasets[0].data[i]; const pr = bar.getProps(['x', 'y'], true); ctx.save(); ctx.fillStyle = css('--ink'); ctx.font = '600 12px "IBM Plex Sans Thai",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(o.fmt ? o.fmt(v) : p1(v) + '%', pr.x + 6, pr.y); ctx.restore(); }); } };
  function mk(id, cfg) {
    const el = $(id); if (!el) return;
    if (S.charts[id]) S.charts[id].destroy();
    Chart.defaults.color = css('--muted'); Chart.defaults.borderColor = css('--line'); Chart.defaults.font.family = '"IBM Plex Sans Thai",sans-serif'; Chart.defaults.font.size = 12;
    cfg.options = cfg.options || {}; cfg.options.maintainAspectRatio = false; cfg.options.animation = matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 400 };
    cfg.plugins = (cfg.plugins || []).concat([segLabels, endLabels]);
    if (cfg.options.indexAxis === 'y' && el.parentElement && el.parentElement.clientWidth < 560) { /* มือถือ: ตัดบรรทัดป้ายชื่อ */
      const sc = cfg.options.scales = cfg.options.scales || {}; const y = sc.y = sc.y || {}; const t = y.ticks = y.ticks || {};
      t.font = { size: 11 };
      t.callback = function (v) { const s = String(this.getLabelForValue(v)); const out = []; let cur = ''; s.split(' ').forEach((w) => { if ((cur + ' ' + w).trim().length > 15 && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); if (out.length === 1 && s.length > 18) { out.length = 0; for (let i = 0; i < s.length; i += 16) out.push(s.slice(i, i + 16)); } return out; };
    }
    S.charts[id] = new Chart(el.getContext('2d'), cfg);
  }
  const gridC = () => css('--line');
  const hbar = (labels, data, colors, o = {}) => ({ type: 'bar', data: { labels, datasets: [{ data, backgroundColor: colors, borderRadius: 4, barPercentage: 0.72 }] },
    options: { indexAxis: 'y', layout: { padding: { right: 44 } }, plugins: { legend: { display: false }, endLabels: { on: true, fmt: o.fmt }, tooltip: { callbacks: { label: (c) => (o.fmt ? o.fmt(c.parsed.x) : p1(c.parsed.x) + '%') } } }, scales: { x: { max: o.max === undefined ? 100 : o.max, grid: { color: gridC() }, ticks: { callback: (v) => (o.fmt ? v : v + '%') } }, y: { grid: { display: false }, ticks: { autoSkip: false } } } } });
  const legendHTML = (arr) => arr.map(([l, c]) => '<span><i style="background:' + c + '"></i>' + l + '</span>').join('');

  /* ---------- filters ---------- */
  function syncProv() {
    const sel = $('selProv'); if (!sel) return;
    const f = S.f;
    if (!f.reg) { f.prov = ''; sel.innerHTML = '<option value="">เลือกภาคก่อน</option>'; sel.disabled = true; return; }
    const names = [...new Set(S.all.filter((d) => d.reg === f.reg && d.provName).map((d) => d.provName))].sort((a, b) => a.localeCompare(b, 'th'));
    if (f.prov && !names.includes(f.prov)) f.prov = '';
    sel.innerHTML = '<option value="">ทุกจังหวัดใน' + 'ภาค' + f.reg + '</option>' + names.map((n) => '<option' + (n === f.prov ? ' selected' : '') + '>' + n + '</option>').join('');
    sel.value = f.prov; sel.disabled = false;
  }
  function applyFilters() {
    { const ks = S.data.dates; if (ks && ks.length) { $('dFrom').min = $('dTo').min = ks[0]; $('dFrom').max = $('dTo').max = ks[ks.length - 1]; } }
    S.all = S.data.rows.map((r) => C.derive(r, S.data, { tmhi: S.f.tm }));
    syncProv();
    const f = S.f;
    S.Dnp = S.all.filter((d) => (!f.reg || d.reg === f.reg) && (!f.prov || d.provName === f.prov) && (f.job === '' || d.job === +f.job) && (!f.from || d.dateKey >= f.from) && (!f.to || d.dateKey <= f.to));
    S.D = S.Dnp.filter((d) => f.plat < 0 || d.plat === f.plat);
    $('stat').textContent = 'แสดง ' + nf(S.D.length) + ' จาก ' + nf(S.all.length) + ' คน';
    render();
  }
  function render() {
    if (!S.data) return;
    if (S.D.length < 30) { document.querySelectorAll('.view.on .cv').forEach((c) => c.style.opacity = 0.3); } else document.querySelectorAll('.cv').forEach((c) => c.style.opacity = 1);
    if (S.view === 'exec') renderExec(); else if (S.view === 'academic') renderAcademic(); else renderMe();
    (window.ROT_HOOKS || []).forEach((h) => { try { h(S.view); } catch (e) { console.error(e); } });
  }

  /* ---------- EXECUTIVE ---------- */
  function renderExec() {
    const D = S.D, N = D.length; if (!N) return;
    const ev = new Set(D.map((d) => d.plat + '|' + d.provName)).size, prov = new Set(D.map((d) => d.provName)).size, plats = new Set(D.map((d) => d.plat)).size;
    const dates = D.map((d) => d.dateKey).filter(Boolean).sort(); const ages = D.map((d) => d.age).filter((x) => x != null);
    $('k1').textContent = nf(N); $('k1s').textContent = S.all.length === N ? 'ทุกกิจกรรมรวมกัน' : 'ตามตัวกรองที่เลือก';
    $('k2').textContent = nf(ev); $('k2s').textContent = prov + ' จังหวัด · ' + plats + ' แพลตฟอร์ม';
    $('k3').textContent = p1(C.mean(ages)); $('k3s').textContent = 'SD ' + p1(C.sd(ages)) + ' · ช่วง ' + Math.min(...ages) + '–' + Math.max(...ages);
    $('k4').textContent = p1(pc(PR.main)) + '%'; $('k4s').textContent = 'ชาย ' + p1(pc(PR.male)) + '%';
    $('execSub').innerHTML = 'ข้อมูลจากกิจกรรม Rider On Tour ตามช่วงเวลาที่กำหนดของผู้เข้าร่วมกิจกรรม<br>จึงสะท้อนกลุ่มที่มาร่วมกิจกรรม ไม่ใช่ไรเดอร์ทั้งประเทศ';
    // messages
    const sites = C.PAIN_SITES.map((s, i) => [s, pc((d) => d.painItems[i] >= 2)]).sort((a, b) => b[1] - a[1]);
    const rgP = (g) => { const x = D.filter((d) => d.rg === g); return x.length >= 30 ? p1(pc(PR.yearly, x)) + '%' : '–'; };
    const msgs = [
      ['t2', p1(pc(PR.ob23)) + '%', 'มีน้ำหนักเกินเกณฑ์', 'BMI ≥ 23 · อ้วน (≥30) ' + p1(pc(PR.ob30)) + '% · ผอม ' + p1(pc(PR.under)) + '%'],
      ['t2', p1(pc(PR.pm1)) + '%', 'ปวดปานกลางขึ้นไปอย่างน้อย 1 จุด', 'พบมากที่สุด: ' + sites.slice(0, 3).map((s) => s[0] + ' ' + Math.round(s[1]) + '%').join(' · ')],
      ['t1', p1(pc(PR.yearly)) + '%', 'ตรวจสุขภาพเป็นประจำทุกปี', 'บัตรทอง ' + rgP('บัตรทอง') + ' เทียบ ม.33 ' + rgP('ม.33') + ' · ไม่เคยตรวจเลย ' + p1(pc(PR.never)) + '%'],
      ['t3', p1(pc(PR.income)) + '%', 'รายได้ลดเพราะน้ำมันแพง', p1(pc(PR.quit)) + '% ต้องเปลี่ยนงาน · ' + p1(pc((d) => !!(d.fs & 2))) + '% อยากให้แพลตฟอร์มช่วย'],
    ];
    $('msgs').innerHTML = msgs.map((m) => '<article class="card c3 msg ' + m[0] + '"><div class="big">' + m[1] + '</div><h3>' + m[2] + '</h3><p>' + m[3] + '</p></article>').join('');
    // ranking
    const rank = [
      ['น้ำหนักเกิน (BMI ≥ 23)', PR.ob23, 0], ['ดื่มแอลกอฮอล์', PR.drink, 0], ['สูบบุหรี่', PR.smoke, 0],
      ['ปวดปานกลางขึ้นไป ≥ 1 จุด', PR.pm1, 1], ['ปวดปานกลางขึ้นไป ≥ 4 จุด', PR.pm4, 1],
      ['นอนผิดปกติ (ISI ≥ 8)', PR.sl8, 2], ['สุขภาพจิตต่ำกว่าคนทั่วไป', PR.tlow, 2],
      ['ขับรถเร็ว (เคยบ้างขึ้นไป)', PR.fast, 3], ['ใช้โทรศัพท์ขณะขับ', PR.phone, 3], ['ขนของหนักรุงรัง', PR.load, 3],
      ['ไม่ได้ตรวจสุขภาพทุกปี', PR.notyearly, 4], ['ไม่เคยตรวจสุขภาพเลย', PR.never, 4],
      ['ค่าครองชีพสูงขึ้นจากน้ำมัน', PR.living, 5], ['รายได้ลดจากน้ำมันแพง', PR.income, 5],
    ].map((r) => [r[0], pc(r[1]), r[2]]).sort((a, b) => b[1] - a[1]);
    mk('cRank', hbar(rank.map((r) => r[0]), rank.map((r) => r[1]), rank.map((r) => CAT[r[2]])));
    $('lgRank').innerHTML = legendHTML([['น้ำหนักและสูบดื่ม', CAT[0]], ['ร่างกาย', CAT[1]], ['จิตใจและการนอน', CAT[2]], ['ขับขี่', CAT[3]], ['การเข้าถึงบริการ', CAT[4]], ['น้ำมันแพง', CAT[5]]]);
    // domains
    const slots = 6, dsets = []; for (let s = 0; s < slots; s++) dsets.push({ label: 's' + s, data: [], backgroundColor: [], _cats: [], borderWidth: 1.5, borderColor: css('--surface'), borderRadius: 2 });
    const labels = [];
    DOMAINS.forEach((dm, di) => {
      const cnt = dm.cats.map(() => 0); let n = 0; D.forEach((d) => { const v = dm.of(d); if (v == null || dm.cats[v][1] === 'bx') return; cnt[v]++; n++; });
      labels.push(dm.name + (n < D.length ? ' (n=' + nf(n) + ')' : '')); for (let s = 0; s < slots; s++) { const has = s < dm.cats.length; dsets[s].data.push(has && n ? (cnt[s] / n) * 100 : 0); dsets[s].backgroundColor.push(has ? BAND[dm.cats[s][1]] : 'transparent'); dsets[s]._cats.push(has ? { l: dm.cats[s][0], n: cnt[s] } : null); }
    });
    mk('cDom', { type: 'bar', data: { labels, datasets: dsets }, options: { indexAxis: 'y', plugins: { legend: { display: false }, segLabels: { on: true, min: 6 }, tooltip: { filter: (c) => c.dataset._cats[c.dataIndex], callbacks: { label: (c) => { const k = c.dataset._cats[c.dataIndex]; return k ? k.l + ': ' + nf(k.n) + ' คน (' + p1(c.parsed.x) + '%)' : ''; } } } }, scales: { x: { stacked: true, max: 100, grid: { color: gridC() }, ticks: { callback: (v) => v + '%' } }, y: { stacked: true, grid: { display: false } } } } });
    $('lgDom').innerHTML = legendHTML([['ดี/ปกติ', BAND.b0], ['ปกติเล็กน้อย', BAND.b0b], ['เฝ้าระวัง', BAND.b1], ['เสี่ยง', BAND.b2], ['เสี่ยงสูง', BAND.b3]]);
    // body map
    const mv = C.PAIN_SITES.map((s, i) => ({ s, v: pc((d) => d.painItems[i] >= 2), i })); const mx = Math.max(...mv.map((m) => m.v), 1);
    $('bodymap').innerHTML = bodySVG(mv, mx);
    const FRONT_I = [0, 4, 6, 8, 9], BACK_I = [1, 2, 3, 5, 7];
    const rows = (ix) => mv.filter((m) => ix.includes(m.i)).sort((a, b) => b.v - a.v).map((m) => '<div class="rate"><span>' + m.s + '</span><div class="bar"><i style="width:' + (m.v / mx * 100) + '%"></i></div><span>' + Math.round(m.v) + '%</span></div>').join('');
    $('bodyList').innerHTML = '<div class="bm-lists"><div><h3 class="bm-h">ด้านหน้า</h3>' + rows(FRONT_I) + '</div><div><h3 class="bm-h">ด้านหลัง</h3>' + rows(BACK_I) + '</div></div><p class="note">อาการร่วม: ' + C.CO_SYMP.map((c, i) => c + ' ' + Math.round(pc((d) => d.r[C.R.co + i] === 1)) + '%').join(' · ') + '</p>';
    // rights x checkup
    const groups = ['บัตรทอง', 'ม.39', 'ม.33', 'ม.40', 'เอกชน/อื่น ๆ'].map((g) => [g, D.filter((d) => d.rg === g)]).filter((g) => g[1].length >= 30);
    const ck = [['ไม่เคยตรวจเลย', 0, BAND.b3], ['นาน ๆ ครั้ง', 1, BAND.b1], ['ตรวจทุกปี', 2, BAND.b0]];
    mk('cRights', { type: 'bar', data: { labels: groups.map((g) => g[0] + ' (n=' + nf(g[1].length) + ')'), datasets: ck.map((c) => ({ label: c[0], data: groups.map((g) => pc((d) => d.chk === c[1], g[1])), backgroundColor: c[2], borderWidth: 1.5, borderColor: css('--surface'), borderRadius: 2 })) }, options: { indexAxis: 'y', plugins: { legend: { display: false }, segLabels: { on: true, min: 5 }, tooltip: { callbacks: { label: (c) => c.dataset.label + ': ' + p1(c.parsed.x) + '%' } } }, scales: { x: { stacked: true, max: 100, grid: { color: gridC() }, ticks: { callback: (v) => v + '%' } }, y: { stacked: true, grid: { display: false } } } } });
    $('lgRights').innerHTML = legendHTML(ck.map((c) => [c[0], c[2]]));
    // heat table
    renderHeat();
    // timeline
    const mon = {}; D.forEach((d) => { if (!d.dateKey) return; const m = d.dateKey.slice(0, 7); mon[m] = mon[m] || [0, 0, 0]; mon[m][d.plat]++; });
    const ms = Object.keys(mon).sort(); let cum = 0; const cumv = ms.map((m) => (cum += mon[m][0] + mon[m][1] + mon[m][2]));
    mk('cTime', { type: 'bar', data: { labels: ms.map(thMonth), datasets: [0, 1, 2].map((p) => ({ label: C.PLATS[p], data: ms.map((m) => mon[m][p]), backgroundColor: PCOL[p], stack: 's', borderRadius: 2 })).concat([{ type: 'line', label: 'สะสม', data: cumv, yAxisID: 'y1', borderColor: css('--ink'), backgroundColor: css('--ink'), pointRadius: 2, tension: 0.25, borderWidth: 2 }]) }, options: { plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } } }, scales: { x: { stacked: true, grid: { display: false }, ticks: { maxRotation: 60 } }, y: { stacked: true, grid: { color: gridC() }, title: { display: true, text: 'คนต่อเดือน' } }, y1: { position: 'right', grid: { display: false }, title: { display: true, text: 'สะสม' } } } } });
    // fuel
    const fi = C.FUEL_I.map((f) => [f[1], pc((d) => !!(d.fi & f[0]))]).sort((a, b) => b[1] - a[1]);
    mk('cFuelI', hbar(fi.map((x) => x[0]), fi.map((x) => x[1]), CAT[5], { max: 80 }));
    const fs = C.FUEL_S.map((f) => [f[1], pc((d) => !!(d.fs & f[0]))]).sort((a, b) => b[1] - a[1]);
    mk('cFuelS', hbar(fs.map((x) => x[0]), fs.map((x) => x[1]), CAT[0], { max: 80 }));
    // provinces
    const pm = {}; D.forEach((d) => (pm[d.provName] = (pm[d.provName] || 0) + 1)); const top = Object.entries(pm).sort((a, b) => b[1] - a[1]).slice(0, 10);
    mk('cProv', hbar(top.map((t) => t[0]), top.map((t) => t[1]), CAT[0], { max: Math.ceil(top[0][1] / 50) * 50 + 30, fmt: (v) => nf(Math.round(v)) + ' คน' }));
  }
  function bodySVG(mv, mx) {
    const val = (i) => mv[i].v, col = (v) => { const t = Math.min(1, v / mx); return 'color-mix(in srgb, #EE7B30 ' + Math.round(25 + t * 75) + '%, #FFF1E3)'; };
    const SN = ['ศีรษะ', 'คอ', 'ไหล่', 'หลังบน', 'ศอก', 'หลังล่าง', 'ข้อมือ', 'สะโพก', 'เข่า', 'เท้า'];
    const pill = (i, y) => '<g><rect x="72" y="' + (y - 10) + '" width="96" height="20" rx="10" fill="' + col(val(i)) + '" stroke="#fff" stroke-width="2"/><text x="120" y="' + (y + 4.2) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#10202F">' + SN[i] + ' ' + Math.round(val(i)) + '%</text><title>' + mv[i].s + ' ' + p1(val(i)) + '%</title></g>';
    const brk = (x1, x2, y) => '<path d="M' + x1 + ' ' + (y - 7) + ' V' + (y + 7) + ' M' + x2 + ' ' + (y - 7) + ' V' + (y + 7) + ' M' + x1 + ' ' + y + ' H' + x2 + '" stroke="#10202F" stroke-width="1.6" fill="none"/>';
    const JK = '#EE7B30', JKD = '#C2570F', PANT = '#34495E', SKIN = '#E8C3A0', HEL = '#1F4F5A';
    const front = '<g fill="none" stroke="' + PANT + '" stroke-width="30" stroke-linecap="round"><path d="M100 262 L96 350 L92 420"/><path d="M140 262 L144 350 L148 420"/></g><ellipse cx="88" cy="438" rx="17" ry="9" fill="#10202F"/><ellipse cx="152" cy="438" rx="17" ry="9" fill="#10202F"/>' +
      '<g fill="none" stroke="' + JKD + '" stroke-width="22" stroke-linecap="round"><path d="M66 114 L54 182 L48 240"/><path d="M174 114 L186 182 L192 240"/></g><circle cx="46" cy="254" r="12" fill="' + HEL + '"/><circle cx="194" cy="254" r="12" fill="' + HEL + '"/>' +
      '<path d="M76 104 Q120 92 164 104 L172 124 L162 262 L78 262 L68 124 Z" fill="' + JK + '"/><rect x="80" y="236" width="80" height="7" fill="#FFE2C7"/><path d="M92 104 L96 240 M148 104 L144 240" stroke="' + JKD + '" stroke-width="5" fill="none"/>' +
      '<rect x="109" y="76" width="22" height="22" rx="8" fill="' + SKIN + '"/><circle cx="120" cy="52" r="26" fill="' + SKIN + '"/><path d="M90 56 A30 30 0 0 1 150 56 L150 62 L90 62 Z" fill="' + HEL + '"/><rect x="94" y="52" width="52" height="12" rx="6" fill="#10202F"/><rect x="108" y="38" width="24" height="4" rx="2" fill="#7FB3BD"/>';
    const back = '<g fill="none" stroke="' + PANT + '" stroke-width="30" stroke-linecap="round"><path d="M100 262 L96 350 L92 420"/><path d="M140 262 L144 350 L148 420"/></g><rect x="88" y="284" width="20" height="16" rx="3" fill="none" stroke="#2A3B4C" stroke-width="2"/><rect x="132" y="284" width="20" height="16" rx="3" fill="none" stroke="#2A3B4C" stroke-width="2"/>' +
      '<ellipse cx="90" cy="438" rx="16" ry="8" fill="#10202F"/><ellipse cx="150" cy="438" rx="16" ry="8" fill="#10202F"/><rect x="82" y="420" width="16" height="12" rx="4" fill="#10202F"/><rect x="142" y="420" width="16" height="12" rx="4" fill="#10202F"/>' +
      '<g fill="none" stroke="' + JKD + '" stroke-width="22" stroke-linecap="round"><path d="M66 114 L54 182 L48 240"/><path d="M174 114 L186 182 L192 240"/></g><circle cx="46" cy="254" r="12" fill="' + HEL + '"/><circle cx="194" cy="254" r="12" fill="' + HEL + '"/>' +
      '<path d="M76 104 Q120 94 164 104 L172 124 L162 262 L78 262 L68 124 Z" fill="' + JK + '"/><path d="M120 98 V262" stroke="' + JKD + '" stroke-width="3"/><rect x="80" y="236" width="80" height="7" fill="#FFE2C7"/>' +
      '<rect x="109" y="76" width="22" height="22" rx="8" fill="' + SKIN + '"/><circle cx="120" cy="50" r="27" fill="' + HEL + '"/><path d="M120 24 V76" stroke="#7FB3BD" stroke-width="4"/><rect x="100" y="66" width="40" height="8" rx="4" fill="#10202F"/>';
    const wrap = (inner, lab) => '<svg viewBox="0 0 240 460" role="img" aria-label="' + lab + '">' + inner + '</svg>';
    const F = wrap(front + brk(54, 186, 180) + brk(46, 194, 252) + brk(96, 144, 346) + brk(92, 148, 426) + pill(0, 40) + pill(4, 180) + pill(6, 252) + pill(8, 346) + pill(9, 426), 'ไรเดอร์ด้านหน้า แสดงร้อยละปวดแต่ละตำแหน่ง');
    const B = wrap(back + brk(66, 174, 112) + brk(100, 140, 292) + pill(1, 88) + pill(2, 112) + pill(3, 146) + pill(5, 212) + pill(7, 292), 'ไรเดอร์ด้านหลัง แสดงร้อยละปวดแต่ละตำแหน่ง');
    return '<div class="bm2"><div class="bmp bmf"><b class="bmt">ด้านหน้า</b>' + F + '</div><div class="bmp bmb"><b class="bmt">ด้านหลัง</b>' + B + '</div></div>';
  }
  function renderHeat() {
    const rows = [['BMI ≥ 25', PR.ob25], ['ดื่มแอลกอฮอล์', PR.drink], ['สูบบุหรี่', PR.smoke], ['สุขภาพจิตต่ำกว่าคนทั่วไป', PR.tlow], ['นอนผิดปกติ (ISI ≥ 8)', PR.sl8], ['ปวดปานกลางขึ้นไป ≥ 1 จุด', PR.pm1], ['ปวดปานกลางขึ้นไป ≥ 4 จุด', PR.pm4], ['ใช้โทรศัพท์ขณะขับ', PR.phone], ['ขับรถเร็ว', PR.fast], ['ไม่เคยตรวจสุขภาพเลย', PR.never], ['รายได้ลดจากน้ำมันแพง', PR.income], ['ต้องเปลี่ยนงานเพราะน้ำมัน', PR.quit]];
    const by = [0, 1, 2].map((p) => S.Dnp.filter((d) => d.plat === p));
    let h = '<table class="heat"><thead><tr><th>ตัวชี้วัด</th>' + C.PLATS.map((p, i) => '<th>' + p + '<br><span class="muted">n=' + nf(by[i].length) + '</span></th>').join('') + '<th>รวม</th></tr></thead><tbody>';
    rows.forEach((r) => {
      const v = by.map((b) => (b.length >= 30 ? pc(r[1], b) : null)), ok = v.filter((x) => x != null), lo = Math.min(...ok), hi = Math.max(...ok);
      h += '<tr><td>' + r[0] + '</td>' + v.map((x) => { if (x == null) return '<td class="muted">–</td>'; const top = hi > lo && x === hi; return '<td' + (top ? ' style="background:color-mix(in srgb,#EE7B30 45%,transparent);font-weight:600"' : '') + '>' + p1(x) + '%</td>'; }).join('') + '<td>' + p1(pc(r[1], S.Dnp)) + '%</td></tr>';
    });
    $('heat').innerHTML = h + '</tbody></table><p class="note">ตารางนี้ไม่ใช้ตัวกรองแพลตฟอร์ม เพื่อให้เปรียบเทียบกันได้ (ใช้ตัวกรองภาคและอาชีพ) ความต่างที่เห็นยังไม่ผ่านการทดสอบทางสถิติ ดูในมุมมองวิชาการ</p>';
  }

  /* ---------- ACADEMIC ---------- */
  const GROUPS = {
    plat: { name: 'แพลตฟอร์ม', labels: C.PLATS, vals: [0, 1, 2], get: (d) => d.plat },
    sex: { name: 'เพศ', labels: ['ชาย', 'หญิง'], vals: [0, 1], get: (d) => d.sex },
    job: { name: 'อาชีพ', labels: ['อาชีพหลัก', 'อาชีพเสริม'], vals: [0, 1], get: (d) => d.job },
    ag: { name: 'อายุ', labels: ['<30 ปี', '30–39', '40–49', '50+'], vals: ['<30', '30-39', '40-49', '50+'], get: (d) => d.ag },
    reg: { name: 'ภาค', labels: C.REGIONS, vals: C.REGIONS, get: (d) => d.reg },
  };
  const OUT = [
    { t: 'c', l: 'อายุ (ปี)', f: (d) => d.age, skip: 'ag' }, { t: 'b', l: 'เพศชาย', f: PR.male, skip: 'sex' }, { t: 'b', l: 'ทำเป็นอาชีพหลัก', f: PR.main, skip: 'job' }, { t: 'c', l: 'อายุการเป็นไรเดอร์ (ปี)', f: (d) => d.yrs },
    { t: 'c', l: 'BMI', f: (d) => d.bmi }, { t: 'b', l: 'BMI ≥ 25', f: PR.ob25 }, { t: 'b', l: 'BMI ≥ 30', f: PR.ob30 }, { t: 'b', l: 'สูบบุหรี่', f: PR.smoke }, { t: 'b', l: 'ดื่มแอลกอฮอล์', f: PR.drink },
    { t: 'c', l: 'TMHI-15 (คะแนน)', f: (d) => d.tm }, { t: 'b', l: 'TMHI ต่ำกว่าคนทั่วไป', f: PR.tlow },
    { t: 'c', l: 'ISI การนอน (คะแนน)', f: (d) => d.sl }, { t: 'b', l: 'นอนผิดปกติ (ISI ≥ 8)', f: PR.sl8 },
    { t: 'c', l: 'พฤติกรรมเสี่ยงขับขี่ (0–20)', f: (d) => d.as }, { t: 'b', l: 'เสี่ยงอุบัติเหตุปานกลางขึ้นไป', f: PR.acm }, { t: 'b', l: 'ใช้โทรศัพท์ขณะขับ', f: PR.phone }, { t: 'b', l: 'ขับรถเร็ว', f: PR.fast },
    { t: 'c', l: 'จุดปวดปานกลางขึ้นไป (0–10)', f: (d) => d.nmod }, { t: 'b', l: 'ปวดปานกลางขึ้นไป ≥ 4 จุด', f: PR.pm4 },
    { t: 'b', l: 'ไม่เคยตรวจสุขภาพเลย', f: PR.never }, { t: 'b', l: 'รายได้ลดจากน้ำมันแพง', f: PR.income }, { t: 'b', l: 'ต้องเปลี่ยนงานเพราะน้ำมัน', f: PR.quit },
  ];
  const fp = (p) => (p == null ? '–' : p < 0.001 ? '<0.001' : p.toFixed(3));
  function compareHTML(D, key) {
    const g = GROUPS[key], groups = g.labels.map((l, i) => ({ l, rows: D.filter((d) => g.get(d) === g.vals[i]) })).filter((x) => x.rows.length >= 30);
    if (groups.length < 2) return '<p class="muted">กลุ่มที่เลือกมีกลุ่มย่อยที่ผู้ตอบ ≥ 30 คนน้อยกว่า 2 กลุ่ม</p>';
    const rows = OUT.filter((o) => o.skip !== key), alpha = 0.05 / rows.length;
    let h = '<table><thead><tr><th>ตัวชี้วัด</th>' + groups.map((x) => '<th>' + x.l + '<br><span class="muted">n=' + nf(x.rows.length) + '</span></th>').join('') + '<th>ค่า p</th><th>ขนาดอิทธิพล</th></tr></thead><tbody>';
    rows.forEach((o) => {
      let cells = '', p = null, v = '';
      if (o.t === 'b') {
        const r = groups.map((x) => P(o.f, x.rows)); cells = r.map((q) => '<td>' + p1(q.p) + '%</td>').join('');
        const t = C.chiTest(r.map((q) => [q.k, q.n - q.k])); if (t) { p = t.p; v = 'V = ' + t.v.toFixed(2); }
      } else {
        const arr = groups.map((x) => x.rows.map(o.f).filter((z) => z != null)); cells = arr.map((a) => '<td>' + p1(C.mean(a)) + ' (' + p1(C.sd(a)) + ')</td>').join('');
        const t = C.kruskal(arr); if (t) { p = t.p; v = 'Kruskal-Wallis'; }
      }
      const sig = p != null && p < alpha;
      h += '<tr><td>' + o.l + (o.t === 'c' ? ' <span class="muted">เฉลี่ย (SD)</span>' : ' <span class="muted">%</span>') + '</td>' + cells + '<td class="' + (sig ? 'sig' : '') + '">' + fp(p) + (sig ? ' ✱' : '') + '</td><td class="muted">' + v + '</td></tr>';
    });
    return h + '</tbody></table><!--a=' + alpha + '-->';
  }
  const CORR = [['อายุ', (d) => d.age], ['อายุงาน', (d) => d.yrs], ['BMI', (d) => d.bmi], ['TMHI', (d) => d.tm], ['การนอน', (d) => d.sl], ['เสี่ยงขับขี่', (d) => d.as], ['จุดปวด', (d) => d.nmod], ['อาการร่วม', (d) => d.nco]];
  function renderAcademic() {
    const D = S.D, N = D.length; if (N < 30) { $('acSub').textContent = 'ผู้ตอบตามตัวกรองมี ' + N + ' คน น้อยเกินกว่าจะคำนวณสถิติ'; return; }
    const modeTxt = { dmh: '≤28 / 29–35 / ≥36 (กรมสุขภาพจิต)', nat: '≤27 / 28–34 / ≥35 (รายงานระดับชาติ 2561)', docx: '<22 / 22–34 / ≥35 (เอกสารโครงการ)' }[S.f.tm];
    $('acSub').textContent = 'n = ' + nf(N) + ' · ใช้เกณฑ์ TMHI-15 ' + modeTxt + ' · ช่วงเชื่อมั่น Wilson 95% · ทดสอบ χ² และ Kruskal-Wallis ปรับ Bonferroni';
    const col = (f) => D.map(f).filter((x) => x != null), m = (f) => C.mean(col(f)), s = (f) => C.sd(col(f));
    const sites = C.PAIN_SITES.map((x, i) => [x, pc((d) => d.painItems[i] >= 2)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0] + ' ' + p1(x[1]) + '%').join(', ');
    const rho = (a, b) => { const r = C.spearman(D.map(a), D.map(b)); return r == null ? '–' : r.toFixed(2); };
    const yr = (g) => { const x = D.filter((d) => d.rg === g); return x.length >= 30 ? p1(pc(PR.yearly, x)) + '%' : '–'; };
    const li = [
      'กลุ่มตัวอย่าง ' + nf(N) + ' คน อายุเฉลี่ย ' + p1(m((d) => d.age)) + ' ปี (SD ' + p1(s((d) => d.age)) + ') เป็นชายร้อยละ ' + p1(pc(PR.male)) + ' ทำเป็นอาชีพหลักร้อยละ ' + p1(pc(PR.main)) + ' ประสบการณ์เฉลี่ย ' + p1(m((d) => d.yrs)) + ' ปี',
      'น้ำหนัก: ร้อยละ ' + ciTxt(PR.ob23) + ' มี BMI ≥ 23 กก./ม.² ตามเกณฑ์เอเชีย-แปซิฟิก และอ้วนระดับ 2 (≥30) ร้อยละ ' + ciTxt(PR.ob30),
      'พฤติกรรม: ดื่มแอลกอฮอล์ (ประจำหรือเป็นครั้งคราว) ร้อยละ ' + ciTxt(PR.drink) + ' สูบบุหรี่ร้อยละ ' + ciTxt(PR.smoke) + ' ทั้งสองอย่างร้อยละ ' + p1(pc(PR.both)),
      'สุขภาพจิต: คะแนน TMHI-15 เฉลี่ย ' + p1(m((d) => d.tm)) + ' (SD ' + p1(s((d) => d.tm)) + ') ต่ำกว่าคนทั่วไปร้อยละ ' + p1(pc(PR.tlow)) + ' ดีกว่าคนทั่วไปร้อยละ ' + p1(pc(PR.thigh)) + (S.f.tm === 'docx' ? ' (สัดส่วนกลุ่มต่ำขึ้นกับเกณฑ์ ซึ่งรอยืนยัน ลองสลับเกณฑ์ดู)' : ''),
      'การนอน: คะแนน ISI เฉลี่ย ' + p1(m((d) => d.sl)) + ' (SD ' + p1(s((d) => d.sl)) + ') เริ่มมีอาการ (≥8) ร้อยละ ' + ciTxt(PR.sl8) + ' และเข้าเกณฑ์ทางคลินิก (≥15) ร้อยละ ' + p1(pc(PR.sl15)),
      'ขับขี่: เสี่ยงอุบัติเหตุปานกลางขึ้นไปร้อยละ ' + ciTxt(PR.acm) + ' ระดับรวมต่ำเพราะแต่ละข้อเกิดไม่บ่อย แต่รายข้อพบขับเร็วร้อยละ ' + p1(pc(PR.fast)) + ' ใช้โทรศัพท์ขณะขับร้อยละ ' + p1(pc(PR.phone)) + ' ขนของหนักร้อยละ ' + p1(pc(PR.load)) + ' ดื่มแล้วขับร้อยละ ' + p1(pc(PR.alc)),
      'ปวดเมื่อย: ปวดปานกลางขึ้นไปอย่างน้อย 1 ตำแหน่งร้อยละ ' + ciTxt(PR.pm1) + ' ตั้งแต่ 4 ตำแหน่งขึ้นไปร้อยละ ' + p1(pc(PR.pm4)) + ' ตำแหน่งสูงสุดคือ ' + sites + ' มีอาการร่วมอย่างน้อย 1 ข้อร้อยละ ' + p1(pc(PR.co1)),
      'ความสัมพันธ์: พฤติกรรมเสี่ยงขับขี่สัมพันธ์กับจำนวนจุดปวด (ρ = ' + rho((d) => d.as, (d) => d.nmod) + ') การนอนสัมพันธ์กับจุดปวด (ρ = ' + rho((d) => d.sl, (d) => d.nmod) + ') และสุขภาพจิตสัมพันธ์ทางลบกับพฤติกรรมเสี่ยงขับขี่ (ρ = ' + rho((d) => d.tm, (d) => d.as) + ')',
      'การเข้าถึงบริการ: ตรวจสุขภาพประจำปีร้อยละ ' + p1(pc(PR.yearly)) + ' ไม่เคยตรวจเลยร้อยละ ' + p1(pc(PR.never)) + ' ผู้ใช้สิทธิบัตรทองตรวจประจำปีร้อยละ ' + yr('บัตรทอง') + ' เทียบประกันสังคม ม.33 ร้อยละ ' + yr('ม.33'),
      'น้ำมันแพง: รายได้ลดร้อยละ ' + p1(pc(PR.income)) + ' ค่าครองชีพสูงขึ้นร้อยละ ' + p1(pc(PR.living)) + ' ต้องเปลี่ยนงานร้อยละ ' + p1(pc(PR.quit)) + ' ไม่กระทบร้อยละ ' + p1(pc(PR.nofuel)),
    ];
    $('interp').innerHTML = li.map((x) => '<li>' + x + '</li>').join('');
    // compare table
    $('selGrp').value = S.grp; const html = compareHTML(D, S.grp); $('t1').innerHTML = html;
    const a = /a=([\d.e-]+)/.exec(html); $('t1note').textContent = 'ปรับ Bonferroni: ✱ คือ p < ' + (a ? (+a[1]).toFixed(4) : '0.05') + ' · กลุ่มย่อยที่มีผู้ตอบ < 30 คนไม่แสดง · V ≈ 0.1 เล็ก 0.3 กลาง 0.5 ใหญ่ (สำหรับตาราง 2 ช่อง)';
    // prevalence
    const pv = [['BMI ≥ 23', PR.ob23], ['BMI ≥ 25', PR.ob25], ['BMI ≥ 30', PR.ob30], ['สูบบุหรี่', PR.smoke], ['ดื่มแอลกอฮอล์', PR.drink], ['TMHI ต่ำกว่าคนทั่วไป', PR.tlow], ['ISI ≥ 8', PR.sl8], ['ISI ≥ 15', PR.sl15], ['เสี่ยงขับขี่ปานกลางขึ้นไป', PR.acm], ['ปวดปานกลางขึ้นไป ≥ 1 จุด', PR.pm1], ['ปวดปานกลางขึ้นไป ≥ 4 จุด', PR.pm4], ['ไม่เคยตรวจสุขภาพ', PR.never], ['ตรวจสุขภาพทุกปี', PR.yearly], ['รายได้ลดจากน้ำมัน', PR.income], ['เปลี่ยนงานเพราะน้ำมัน', PR.quit]];
    $('prev').innerHTML = '<table><thead><tr><th>ตัวชี้วัด</th><th>k / n</th><th>%</th><th>95% CI</th><th style="min-width:160px">0 ──────── 100%</th></tr></thead><tbody>' + pv.map((r) => { const q = P(r[1], D), w = C.wilson(q.k, q.n); return '<tr><td>' + r[0] + '</td><td>' + nf(q.k) + ' / ' + nf(q.n) + '</td><td>' + p1(w[0]) + '</td><td>' + p1(w[1]) + '–' + p1(w[2]) + '</td><td><div class="ci"><i style="left:' + w[1] + '%;width:' + Math.max(0.8, w[2] - w[1]) + '%"></i><b style="left:' + w[0] + '%"></b></div></td></tr>'; }).join('') + '</tbody></table>';
    // correlation
    let ch = '<table><thead><tr><th></th>' + CORR.map((c) => '<th>' + c[0] + '</th>').join('') + '</tr></thead><tbody>';
    CORR.forEach((a, i) => { ch += '<tr><td>' + a[0] + '</td>'; CORR.forEach((b, j) => { if (j > i) { ch += '<td></td>'; return; } const r = i === j ? 1 : C.spearman(D.map(a[1]), D.map(b[1])); const t = Math.min(1, Math.abs(r)); const c = r >= 0 ? '#EE7B30' : '#3A7CBF'; ch += '<td style="background:color-mix(in srgb,' + c + ' ' + Math.round(t * 70) + '%,transparent);' + (Math.abs(r) >= 0.3 && i !== j ? 'font-weight:700' : '') + '">' + (r == null ? '–' : r.toFixed(2)) + '</td>'; }); ch += '</tr>'; });
    $('corr').innerHTML = ch + '</tbody></table>';
    // histograms
    const bins = (f, max) => { const a = new Array(max + 1).fill(0); D.forEach((d) => { const v = f(d); if (v != null && v >= 0 && v <= max) a[v]++; }); return a; };
    const tmCol = (v) => { const k = C.TM_CUT[S.f.tm]; return v <= k[0] ? BAND.b2 : v >= k[1] ? BAND.b0 : BAND.b0b; };
    const hist = (id, arr, colf, xt) => mk(id, { type: 'bar', data: { labels: arr.map((_, i) => i), datasets: [{ data: arr, backgroundColor: arr.map((_, i) => colf(i)), barPercentage: 1, categoryPercentage: 0.94 }] }, options: { plugins: { legend: { display: false }, tooltip: { callbacks: { title: (c) => xt + ' ' + c[0].label, label: (c) => nf(c.parsed.y) + ' คน' } } }, scales: { x: { grid: { display: false }, title: { display: true, text: xt }, ticks: { maxTicksLimit: 12 } }, y: { grid: { color: gridC() }, title: { display: true, text: 'จำนวนคน' } } } } });
    hist('cHistT', bins((d) => d.tm, 45), tmCol, 'คะแนน TMHI-15 (เต็ม 45)');
    hist('cHistS', bins((d) => d.sl, 28), (v) => (v <= 7 ? BAND.b0 : v <= 14 ? BAND.b1 : v <= 21 ? BAND.b2 : BAND.b3), 'คะแนน ISI (เต็ม 28)');
    // accident items
    const ai = C.ACC_ITEMS.map((l, i) => { const v = D.map((d) => d.accItems[i]).filter((x) => x >= 0), n = v.length || 1; return { l, a: v.filter((x) => x === 0).length / n * 100, b: v.filter((x) => x === 1).length / n * 100, c: v.filter((x) => x === 2).length / n * 100 }; }).sort((x, y) => (y.b + y.c) - (x.b + x.c));
    const stk = (labels, sets) => ({ type: 'bar', data: { labels, datasets: sets }, options: { indexAxis: 'y', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } }, segLabels: { on: true, min: 7 }, tooltip: { callbacks: { label: (c) => c.dataset.label + ': ' + p1(c.parsed.x) + '%' } } }, scales: { x: { stacked: true, max: 100, grid: { color: gridC() }, ticks: { callback: (v) => v + '%' } }, y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false } } } } });
    const ds = (label, data, color) => ({ label, data, backgroundColor: color, borderWidth: 1.5, borderColor: css('--surface'), borderRadius: 2 });
    mk('cAcc', stk(ai.map((x) => x.l.length > 30 ? x.l.slice(0, 30) + '…' : x.l), [ds('ไม่เคยเลย', ai.map((x) => x.a), BAND.b0b), ds('เคยบ้าง', ai.map((x) => x.b), BAND.b1), ds('เคยบ่อยครั้ง', ai.map((x) => x.c), BAND.b3)]));
    const pi = C.PAIN_SITES.map((l, i) => { const n = D.length; const cnt = [0, 1, 2, 3].map((k) => D.filter((d) => d.painItems[i] === k).length / n * 100); return { l, cnt }; }).sort((x, y) => (y.cnt[2] + y.cnt[3]) - (x.cnt[2] + x.cnt[3]));
    mk('cPain', stk(pi.map((x) => x.l), [ds('ไม่เลย', pi.map((x) => x.cnt[0]), BAND.b0b), ds('เล็กน้อย', pi.map((x) => x.cnt[1]), BAND.b1), ds('ปานกลาง', pi.map((x) => x.cnt[2]), BAND.b2), ds('มาก', pi.map((x) => x.cnt[3]), BAND.b3)]));
    renderComp(); renderDQ();
  }
  function renderComp() {
    const D = S.D, N = D.length, ok = D.filter((d) => d.tot != null), n = ok.length, cnt = { A: 0, B: 0, C: 0 }; ok.forEach((d) => cnt[C.grade(d.tot)]++);
    const rw = (g, l) => '<tr><td><b>' + g + '</b> ' + l + '</td><td>' + nf(cnt[g]) + '</td><td>' + (n ? p1(cnt[g] / n * 100) : '–') + '%</td></tr>';
    $('comp').innerHTML = '<table><thead><tr><th>กลุ่ม</th><th>จำนวนคน</th><th>ร้อยละ</th></tr></thead><tbody>' + rw('A', 'สุขภาพปกติ 16–20') + rw('B', 'เสี่ยงน้อยถึงปานกลาง 21–40') + rw('C', 'เสี่ยงมาก 41–48') + '</tbody></table>' +
      '<p class="note">คำนวณจากผู้ตอบที่มีข้อมูลครบทุกมิติ ' + nf(n) + ' คน จากผู้ตอบทั้งหมด ' + nf(N) + ' คน (' + (N ? p1(n / N * 100) : '–') + '%) · คะแนนเฉลี่ย ' + (n ? p1(C.mean(ok.map((d) => d.tot))) + ' (SD ' + p1(C.sd(ok.map((d) => d.tot))) + ')' : '–') + '</p>';
  }
  function renderDQ() {
    const D = S.all, N = D.length;
    const items = [
      ['BMI สุดโต่ง (<14 หรือ >50) น่าจะคีย์ผิด', D.filter((d) => d.bmi != null && (d.bmi < 14 || d.bmi > 50)).length],
      ['อายุนอกช่วง 18–70 ปี', D.filter((d) => d.age != null && (d.age < 18 || d.age > 70)).length],
      ['อายุการเป็นไรเดอร์ ≥ 10 ปี', D.filter((d) => d.yrs != null && d.yrs >= 10).length],
      ['ไม่ตอบข้อพฤติกรรมเสี่ยงขับขี่ครบ', D.filter((d) => d.as == null).length],
      ['เพศอื่น ๆ (น้อยเกินเปรียบเทียบ)', D.filter((d) => d.sex === 2).length],
    ];
    const up = S.lastIssues && Object.keys(S.lastIssues).length ? '<p class="err" style="margin-top:8px">ไฟล์ล่าสุดมีคำตอบที่ระบบไม่รู้จัก ' + Object.keys(S.lastIssues).length + ' แบบ ดูรายละเอียดในหน้าอัปเดตข้อมูล</p>' : '';
    $('dq').innerHTML = '<table><thead><tr><th>รายการตรวจ (ทั้งชุด ' + nf(N) + ' คน)</th><th>จำนวน</th><th>ร้อยละ</th></tr></thead><tbody>' + items.map((i) => '<tr><td>' + i[0] + '</td><td>' + nf(i[1]) + '</td><td>' + p1(i[1] / N * 100) + '%</td></tr>').join('') + '</tbody></table>' + up +
      '<details><summary>ข้อจำกัดของการศึกษา</summary><ul><li>เก็บข้อมูลจากผู้ที่มาร่วมกิจกรรมแล้วตอบด้วยตนเอง (ไม่ใช่การสุ่ม) จึงอ้างอิงไปยังไรเดอร์ทั้งประเทศไม่ได้</li><li>ข้อมูลตัดขวาง บอกความสัมพันธ์ ไม่บอกเหตุและผล</li><li>ข้อมูลน้ำหนักส่วนสูงและพฤติกรรมเป็นการรายงานเอง อาจต่ำหรือสูงกว่าจริง</li><li>การเปรียบเทียบหลายตัวชี้วัดเสี่ยงต่อผลบวกลวง จึงปรับ Bonferroni</li><li>ดัชนีรวม 6 มิติยังไม่มีหลักฐานความตรงและความเที่ยงรองรับ</li></ul></details>';
  }

  /* ---------- ME ---------- */
  function renderMe() {
    const sel = $('selMe'); if (!sel.options.length) { const ids = S.all.filter((d) => d.tot != null).map((d) => d.rid).filter((_, i) => i % 160 === 20); sel.innerHTML = ids.map((r) => '<option value="' + r + '">R' + String(r).padStart(4, '0') + '</option>').join(''); sel.value = ids[0]; S.me = ids[0]; }
    const p = S.all.find((d) => d.rid === +sel.value) || S.all[0];
    const keys = ['bmi', 'sd', 'tmhi', 'sleep', 'acc', 'pain'], names = DOMAINS.map((x) => x.name);
    const mid = (d, k) => (d.pts[k][0] === d.pts[k][1] ? d.pts[k][0] : 2);
    const mine = keys.map((k) => mid(p, k)), avg = keys.map((k) => C.mean(S.all.filter((d) => d.pts[k][0] === d.pts[k][1]).map((d) => d.pts[k][0])));
    mk('cRadar', { type: 'radar', data: { labels: names.map((n) => n.replace(' (TMHI-15)', '').replace(' (ISI)', '').replace(' (BMI)', '')), datasets: [{ label: 'ฉัน', data: mine, borderColor: BAND.b2, backgroundColor: 'rgba(238,123,48,.25)', pointBackgroundColor: BAND.b2 }, { label: 'ค่าเฉลี่ยไรเดอร์ทั้งหมด', data: avg, borderColor: css('--accent'), backgroundColor: 'rgba(27,138,148,.12)', borderDash: [5, 4], pointRadius: 2 }] }, options: { plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } } }, scales: { r: { min: 0, max: 3, ticks: { stepSize: 1, backdropColor: 'transparent' }, grid: { color: gridC() }, angleLines: { color: gridC() }, pointLabels: { font: { size: 11 }, color: css('--ink') } } } } });
    $('meList').innerHTML = DOMAINS.map((dm) => { const v = dm.of(p), c = v == null ? ['ยังไม่มีข้อมูล', 'bx'] : dm.cats[v]; const risk = c[1] === 'b1' || c[1] === 'b2' || c[1] === 'b3'; return '<div style="margin-bottom:10px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>' + dm.name + '</b><span class="pill"><i class="dot" style="background:' + BAND[c[1]] + '"></i>' + c[0] + '</span></div>' + (risk ? '<p class="note" style="margin-top:2px">' + dm.adv + '</p>' : '') + '</div>'; }).join('') + '<p class="note">ข้อความคำแนะนำเป็นตัวอย่างหน้าตา ยังไม่ผ่านการทบทวนโดยผู้เชี่ยวชาญ</p>';
  }

  /* ---------- upload ---------- */
  const openDlg = (id) => { $(id).classList.add('on'); const b = $(id).querySelector('button,input'); if (b) b.focus(); };
  const closeDlg = (id) => $(id).classList.remove('on');
  function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => e.classList.remove('on'), 3200); }
  function ingest(table, name, src) {
    const out = $('upRes');
    const enc = C.encodeRows(table);
    if (enc.problems.length) { out.innerHTML = '<p class="err"><b>ไฟล์รูปแบบไม่ตรงกับที่ระบบรองรับ</b></p><ul class="err">' + enc.problems.map((p) => '<li>' + p + '</li>').join('') + '</ul>'; return; }
    const pl = [0, 0, 0]; enc.rows.forEach((r) => { if (r[3] >= 0) pl[r[3]]++; }); const iss = Object.entries(enc.issues);
    S.pending = { version: 1, source: src, provinces: enc.provinces, dates: enc.dates, rows: enc.rows }; S.pendingNames = table.slice(1).filter((r) => r && r.some((x) => x !== null && x !== undefined && String(x).trim() !== '')).map((r) => String(r[1] == null ? '' : r[1]).trim()); S.lastIssues = enc.issues;
    out.innerHTML = '<p><b>อ่านได้ ' + nf(enc.rows.length) + ' แถว</b> จากชีต "' + name + '" · ' + enc.provinces.length + ' จังหวัด · ' + thDate(enc.dates[0]) + ' ถึง ' + thDate(enc.dates[enc.dates.length - 1]) + '</p><p class="muted">Grab ' + nf(pl[0]) + ' · Line Man ' + nf(pl[1]) + ' · Shopee Food ' + nf(pl[2]) + ' · ชื่อผู้ตอบถูกตัดออก เหลือเพียงเลขลำดับ</p>' +
      (iss.length ? '<p class="err" style="margin-top:8px">พบคำตอบที่ไม่รู้จัก ' + iss.length + ' แบบ (นับเป็นไม่มีข้อมูล):</p><ul class="err">' + iss.slice(0, 6).map((i) => '<li>' + i[0] + ' × ' + i[1] + '</li>').join('') + '</ul>' : '<p style="margin-top:8px">ตรวจแล้ว ไม่พบคำตอบผิดรูปแบบ</p>') +
      '<div class="row" style="justify-content:flex-start"><button class="btn primary" id="useData">ใช้ข้อมูลนี้ในหน้านี้</button><button class="btn" id="dlJson">ดาวน์โหลด data.json</button></div>';
    $('useData').onclick = () => { S.data = S.pending; S.names = S.pendingNames || null; applyFilters(); closeDlg('dlgUp'); toast('อัปเดตข้อมูลแล้ว ' + nf(S.data.rows.length) + ' คน'); };
    $('dlJson').onclick = () => { try { const b = new Blob([JSON.stringify(S.pending)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'data.json'; document.body.appendChild(a); a.click(); a.remove(); toast('กำลังดาวน์โหลด data.json'); } catch (x) { toast('ดาวน์โหลดไม่ได้ในหน้าตัวอย่างนี้ ใช้ได้เมื่ออยู่บน GitHub Pages'); } };
  }
  function handleFile(file) {
    const out = $('upRes'); out.innerHTML = '<p class="muted">กำลังอ่านไฟล์ ' + file.name + ' …</p>';
    const rd = new FileReader();
    rd.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array', cellDates: true }); const name = wb.SheetNames.indexOf('ข้อมูลรวม') >= 0 ? 'ข้อมูลรวม' : wb.SheetNames[0];
        const table = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null });
        ingest(table, name, file.name);
      } catch (err) { out.innerHTML = '<p class="err">อ่านไฟล์ไม่ได้: ' + (err && err.message ? err.message : err) + '</p>'; }
    };
    rd.readAsArrayBuffer(file);
  }

  /* ---------- wiring ---------- */
  function setView(v, push) {
    S.view = v; document.querySelectorAll('.view').forEach((x) => x.classList.toggle('on', x.id === 'v-' + v));
    document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    if (push) { try { history.replaceState(null, '', '#' + v); } catch (e) { location.hash = v; } }
    window.scrollTo(0, 0); render();
  }
  function init() {
    $('selReg').innerHTML += C.REGIONS.map((r) => '<option>' + r + '</option>').join('');
    document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => setView(b.dataset.view, true)));
    $('selPlat').onchange = (e) => { S.f.plat = +e.target.value; applyFilters(); };
    $('selReg').onchange = (e) => { S.f.reg = e.target.value; S.f.prov = ''; applyFilters(); };
    $('selProv').onchange = (e) => { S.f.prov = e.target.value; applyFilters(); };
    $('selJob').onchange = (e) => { S.f.job = e.target.value; applyFilters(); };
    $('selGrp').onchange = (e) => { S.grp = e.target.value; render(); };
    $('selMe').onchange = render;
    $('dFrom').onchange = (e) => { S.f.from = e.target.value; applyFilters(); }; $('dTo').onchange = (e) => { S.f.to = e.target.value; applyFilters(); };
    $('dClear').onclick = () => { S.f.from = S.f.to = ''; $('dFrom').value = $('dTo').value = ''; applyFilters(); };
    $('btnUp').onclick = () => openDlg('dlgUp'); $('upClose').onclick = () => closeDlg('dlgUp');
    $('btnLogin').onclick = () => openDlg('dlgLogin'); $('lgClose').onclick = () => closeDlg('dlgLogin'); $('lgPrev').onclick = () => { closeDlg('dlgLogin'); setView('me', true); };
    $('btnShare').onclick = () => { const u = location.href; const done = () => toast('คัดลอกลิงก์แล้ว: ส่งให้ผู้อื่นเปิดดูได้ทันที'); try { navigator.clipboard.writeText(u).then(done, () => toast(u)); } catch (e) { toast(u); } };
    $('btnTheme').onclick = () => { const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); const nx = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; try { localStorage.setItem('rot-theme', nx); } catch (e) {} render(); };
    try { const t = localStorage.getItem('rot-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
    $('file').onchange = (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); };
    const dr = $('drop'); ['dragover', 'dragenter'].forEach((ev) => dr.addEventListener(ev, (e) => { e.preventDefault(); dr.classList.add('over'); })); ['dragleave', 'drop'].forEach((ev) => dr.addEventListener(ev, (e) => { e.preventDefault(); dr.classList.remove('over'); })); dr.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f) handleFile(f); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') ['dlgUp', 'dlgLogin'].forEach(closeDlg); });
    document.querySelectorAll('.ov').forEach((o) => o.addEventListener('click', (e) => { if (e.target === o) o.classList.remove('on'); }));
    window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (['exec', 'academic', 'me'].includes(v) && v !== S.view) setView(v, false); });
    const v0 = location.hash.slice(1); if (['exec', 'academic', 'me'].includes(v0)) { S.view = v0; document.querySelectorAll('.view').forEach((x) => x.classList.toggle('on', x.id === 'v-' + v0)); document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v0))); }
    const tk = (new URLSearchParams(location.search).get('k') || '').replace(/[^A-Za-z0-9_-]/g, '');
    try { if (tk) sessionStorage.setItem('rot_k', tk); } catch (e) {}
    const noAccess = () => { document.body.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;font-family:inherit;text-align:center;padding:24px"><div><h1 style="margin:0 0 8px">ต้องใช้ลิงก์ที่ได้รับจากทีมงาน</h1><p style="color:#6b7280;margin:0">หน้านี้เปิดดูได้เฉพาะผู้ที่ได้รับลิงก์โดยตรง กรุณาติดต่อผู้ส่งลิงก์ให้</p></div></div>'; };
    const boot = $('boot');
    const bootOff = () => { if (!boot) return; clearTimeout(bootT); boot.classList.add('off'); setTimeout(() => boot.remove(), 500); };
    const bootErr = (m) => { if (!boot) { $('stat').textContent = m; return; } clearTimeout(bootT); boot.classList.add('err'); $('bootMsg').textContent = m; $('bootSub').textContent = 'ตรวจสอบอินเทอร์เน็ต แล้วลองใหม่อีกครั้ง'; $('bootRetry').hidden = false; };
    const bootT = setTimeout(() => { const b = $('bootSub'); if (b) b.textContent = 'ใช้เวลานานกว่าปกติเล็กน้อย กำลังรอข้อมูลจาก Google Sheet อย่าปิดหน้านี้'; }, 7000);
    const apply = (j) => {
      S.data = j;
      const sc = typeof j.scope === 'number' ? j.scope : -1;
      if (sc >= 0) {
        S.f.plat = sc; S.locked = true;
        const sel = $('selPlat'); sel.value = String(sc); sel.disabled = true;
        [...sel.options].forEach((o) => { if (+o.value !== sc) o.remove(); });
        const up = $('btnUp'); if (up) up.style.display = 'none';
        document.querySelectorAll('.only-all').forEach((x) => x.remove());
      }
      applyFilters();
      bootOff();
    };
    const EP = (window.ROT_CONFIG && window.ROT_CONFIG.endpoint) || '';
    if (EP) {
      if (!tk) noAccess();
      else {
        const CK = 'rot_cache_' + tk.slice(0, 16);
        const build = (j) => {
          const enc = C.encodeRows(j.table);
          if (enc.problems.length) return null;
          enc.rows.forEach((r, i) => { r[62] = (j.rowNos && j.rowNos[i]) || i + 1; });
          return { version: 1, source: 'Google Sheet ' + (j.at || ''), provinces: enc.provinces, dates: enc.dates, rows: enc.rows, scope: j.scope };
        };
        let shownAt = null;
        try { const c = JSON.parse(localStorage.getItem(CK) || 'null'); if (c && c.ok) { const d = build(c); if (d) { apply(d); shownAt = c.at; } } } catch (e) {}
        fetch(EP + (EP.indexOf('?') < 0 ? '?' : '&') + 'action=data&k=' + encodeURIComponent(tk)).then((r) => r.json()).then((j) => {
          if (!j.ok) { try { localStorage.removeItem(CK); } catch (e) {} if (/ลิงก์/.test(j.error || '')) noAccess(); else if (!shownAt) bootErr('โหลดข้อมูลไม่ได้: ' + (j.error || '')); return; }
          const d = build(j);
          if (!d) { if (!shownAt) bootErr('ข้อมูลใน Google Sheet รูปแบบไม่ตรงกับที่ระบบรองรับ'); return; }
          try { localStorage.setItem(CK, JSON.stringify(j)); } catch (e) {}
          if (j.at !== shownAt && !(shownAt && d.rows.length === S.data.rows.length && j.at === shownAt)) apply(d);
        }).catch(() => { if (!shownAt) bootErr('เชื่อมต่อ Google Sheet ไม่ได้'); });
      }
    } else
    if (tk) fetch('d/' + tk + '.json').then((r) => { if (!r.ok) throw 0; return r.json(); }).then(apply).catch(noAccess);
    else fetch('data.json').then((r) => { if (!r.ok) throw 0; return r.json(); }).then(apply).catch(noAccess);
  }
  window.ROT = { S, XLSX_OK: () => typeof XLSX !== 'undefined', C, PR, DOMAINS, mk, nf, p1, pc, css, BAND, CAT, PCOL, toast, ingest, openDlg, closeDlg, applyFilters, thDate, P, legendHTML, hbar };
  init();
})();
