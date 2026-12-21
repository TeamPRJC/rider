/* ส่งออกเป็นสไลด์แนวนอน 16:9 (PDF) พร้อมหน้าปกที่เปลี่ยนตามตัวกรองและวันที่ส่งออก */
(function () {
  'use strict';
  const R = window.ROT; if (!R) return;
  const { S, C, nf, p1 } = R; const $ = (id) => document.getElementById(id);
  const W = 1280, H = 720;
  const INK = '#10202F', MUT = '#5A6876', TEAL = '#0E5560', TEALD = '#0A3A42', OR = '#EE7B30', LINE = '#E3DFD6';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const thLong = (d) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' });
  const thTime = (d) => d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  let busy = false;

  const CSS = `
.dk-root{position:absolute;left:-20000px;top:0;width:${W}px;font-family:'Anuphan','IBM Plex Sans Thai','Noto Sans Thai',sans-serif;color:${INK}}
.dk-s{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#FFFFFF;box-sizing:border-box;line-height:1.35}
.dk-s *{box-sizing:border-box}
.dk-cov{background:linear-gradient(135deg,${TEALD} 0%,${TEAL} 62%,#12707C 100%);color:#fff}
.dk-hd{position:absolute;left:64px;right:64px;top:42px}
.dk-tag{display:inline-block;background:#FFF1E3;color:#B3500C;border:1px solid #F3CFAE;border-radius:999px;padding:3px 16px;font-size:16px;font-weight:600}
.dk-h{margin:10px 0 0;font-size:40px;font-weight:700;line-height:1.2}
.dk-sub{margin:4px 0 0;font-size:19px;color:${MUT}}
.dk-bd{position:absolute;left:64px;right:64px;top:168px;bottom:66px}
.dk-ft{position:absolute;left:64px;right:64px;bottom:20px;display:flex;justify-content:space-between;align-items:center;font-size:14px;color:${MUT};border-top:1px solid ${LINE};padding-top:10px}
.dk-ft b{color:${TEAL}}
.dk-bar{display:flex;align-items:center;margin:0 0 10px}
.dk-bl{flex:0 0 320px;text-align:right;padding-right:16px;font-size:18px;line-height:1.2}
.dk-bt{flex:1;height:24px;background:#EEEBE4;border-radius:12px;overflow:hidden}
.dk-bt i{display:block;height:100%;border-radius:12px}
.dk-bv{flex:0 0 100px;padding-left:12px;font-size:20px;font-weight:700}
.dk-kpi{background:#F7F4EE;border:1px solid ${LINE};border-radius:18px;padding:20px 24px;display:flex;flex-direction:column;justify-content:center}
.dk-big .dk-bt{height:32px;border-radius:16px}.dk-big .dk-bt i{border-radius:16px}.dk-big .dk-bl{font-size:22px}.dk-big .dk-bv{font-size:24px;flex-basis:130px}
.dk-kpi .l{font-size:17px;color:${MUT}}
.dk-kpi .n{font-size:58px;font-weight:700;line-height:1.1;margin-top:4px}
.dk-kpi .s{font-size:16px;color:${TEAL};margin-top:2px}
.dk-msg{border-radius:18px;padding:22px 24px;display:flex;flex-direction:column;justify-content:center;background:#fff;border:1px solid ${LINE};border-left-width:8px}
.dk-msg .n{font-size:60px;font-weight:700;line-height:1.1}
.dk-msg h3{margin:6px 0 6px;font-size:22px}
.dk-msg p{margin:0;font-size:17px;color:${MUT}}
.dk-grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.dk-grid2{display:grid;grid-template-columns:1fr 1fr;gap:36px}
.dk-leg{display:block;font-size:21px;margin:16px 0;line-height:1.3}
.dk-leg i{width:18px;height:18px;border-radius:50%;display:inline-block;margin-right:12px;vertical-align:-2px}
.dk-leg span{display:block;font-weight:700;margin-left:30px;color:#10202F}
.dk-seg{display:flex;align-items:center;justify-content:center;height:100%;font-size:15.5px;font-weight:600;color:#10202F;white-space:nowrap;overflow:hidden}
.dk-pol{background:#F7F4EE;border:1px solid ${LINE};border-radius:16px;padding:18px 22px}
.dk-pol .t{display:inline-block;color:#fff;border-radius:999px;padding:1px 14px;font-size:14px;font-weight:600}
.dk-pol h3{margin:8px 0 6px;font-size:23px;line-height:1.25}
.dk-pol p{margin:0 0 6px;font-size:17.5px;color:${MUT};line-height:1.4}
.dk-note li{margin:0 0 24px;font-size:24px;line-height:1.45}
`;

  /* ---------- ตัวกรองที่ใช้อยู่ ---------- */
  function filterInfo() {
    const f = S.f, parts = [];
    if (f.plat >= 0) parts.push('แพลตฟอร์ม ' + C.PLATS[f.plat]);
    if (f.reg) parts.push('ภาค' + f.reg);
    if (f.prov) parts.push('จังหวัด' + f.prov);
    if (f.job !== '') parts.push(f.job === '0' || f.job === 0 ? 'อาชีพหลัก' : 'อาชีพเสริม');
    if (f.from || f.to) parts.push('ช่วงวันที่ ' + (f.from ? R.thDate(f.from) : 'เริ่มต้น') + ' – ' + (f.to ? R.thDate(f.to) : 'ล่าสุด'));
    const scope = f.prov ? 'จังหวัด' + f.prov : f.reg ? 'ภาค' + f.reg : 'ภาพรวมทุกพื้นที่';
    const scope2 = f.plat >= 0 ? C.PLATS[f.plat] : 'ทุกแพลตฟอร์ม';
    return { parts, scope, scope2, text: parts.length ? parts.join(' · ') : 'ผู้เข้าร่วมทุกกลุ่ม' };
  }
  const dataRange = () => { const k = S.D.map((d) => d.dateKey).filter(Boolean).sort(); return k.length ? (k[0] === k[k.length - 1] ? R.thDate(k[0]) : R.thDate(k[0]) + ' – ' + R.thDate(k[k.length - 1])) : '–'; };

  /* ---------- ส่วนประกอบ ---------- */
  const frame = (tag, title, sub, body) => '<section class="dk-s"><div class="dk-hd"><span class="dk-tag">' + esc(tag) + '</span><h2 class="dk-h">' + esc(title) + '</h2>' + (sub ? '<p class="dk-sub">' + esc(sub) + '</p>' : '') + '</div><div class="dk-bd">' + body + '</div>' +
    '<div class="dk-ft"><span><b>Rider On Tour</b> · สุขภาพไรเดอร์</span><span>{{FT}}</span><span>หน้า {{PG}}</span></div></section>';
  const bars = (labels, vals, colors, max, fmt, rowH) => labels.map((l, i) => {
    const c = Array.isArray(colors) ? colors[i] : colors;
    return '<div class="dk-bar"' + (rowH ? ' style="margin-bottom:' + rowH + 'px"' : '') + '><div class="dk-bl">' + esc(l) + '</div><div class="dk-bt"><i style="width:' + Math.max(0, Math.min(100, vals[i] / max * 100)).toFixed(1) + '%;background:' + c + '"></i></div><div class="dk-bv">' + fmt(vals[i]) + '</div></div>';
  }).join('');
  const chartData = (id) => { const c = S.charts[id]; if (!c) return null; const ds = c.data.datasets[0]; return { labels: c.data.labels.slice(), vals: ds.data.slice(), colors: ds.backgroundColor }; };
  const mixHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const solid = (c) => { const m = /#EE7B30 (\d+)%/.exec(c || ''); return m ? mixHex('#FFF1E3', '#EE7B30', +m[1] / 100) : (c && c.charAt(0) === '#' ? c : '#F4B98A'); };

  /* ---------- สไลด์ ---------- */
  function cover(fi, N, now) {
    const prov = new Set(S.D.map((d) => d.provName)).size, plats = new Set(S.D.map((d) => d.plat)).size;
    const chips = (fi.parts.length ? fi.parts : ['ผู้เข้าร่วมทุกกลุ่ม']).map((t) => '<span style="display:inline-block;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:6px 20px;margin:0 10px 10px 0;font-size:20px">' + esc(t) + '</span>').join('');
    const tile = (n, l) => '<div style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);border-radius:20px;padding:14px 26px;margin-bottom:14px"><div style="font-size:46px;font-weight:700;line-height:1.1">' + n + '</div><div style="font-size:19px;opacity:.9">' + l + '</div></div>';
    return '<section class="dk-s dk-cov">' +
      '<div style="position:absolute;right:-200px;bottom:-290px;width:580px;height:580px;border-radius:50%;background:' + OR + ';opacity:.92"></div>' +
      '<div style="position:absolute;right:-110px;bottom:-220px;width:430px;height:430px;border-radius:50%;border:3px solid rgba(255,255,255,.55)"></div>' +
      '<div style="position:absolute;left:72px;top:52px;background:#fff;border-radius:18px;padding:10px 22px;display:flex;align-items:center;gap:26px"><img src="logo-healthyrider.png" alt="" style="height:70px;width:auto;display:block"><div style="width:2px;height:58px;background:#DCE3EA"></div><img src="logo-thaihealth.png" alt="" style="height:70px;width:auto;display:block"></div>' +
      '<div style="position:absolute;left:72px;top:176px;width:760px"><div style="font-size:96px;font-weight:700;line-height:1.1">สุขภาพไรเดอร์</div>' +
      '<div style="font-size:42px;font-weight:600;color:#FFC799;margin-top:12px">' + esc(fi.scope) + ' · ' + esc(fi.scope2) + '</div>' +
      '<div style="font-size:24px;margin-top:18px;opacity:.92">ผลการประเมินสุขภาพจากกิจกรรม Rider On Tour</div></div>' +
      '<div style="position:absolute;left:72px;top:456px;width:700px"><div style="font-size:16px;opacity:.75;margin-bottom:8px">ขอบเขตข้อมูลที่แสดงในรายงานนี้</div>' + chips + '</div>' +
      '<div style="position:absolute;left:72px;bottom:58px;font-size:20px;line-height:1.6"><div>ข้อมูลช่วง <b>' + esc(dataRange()) + '</b></div><div style="opacity:.85">จัดทำเมื่อ ' + esc(thLong(now)) + ' เวลา ' + esc(thTime(now)) + ' น.</div></div>' +
      '<div style="position:absolute;right:70px;top:70px;width:300px">' + tile(nf(N) + ' คน', 'ผู้ตอบแบบประเมิน') + tile(nf(prov), 'จังหวัด') + tile(nf(plats), 'แพลตฟอร์ม') + '</div></section>';
  }
  function overview() {
    const k = ['k1', 'k2', 'k3', 'k4'].map((id) => ({ l: $(id).parentElement.querySelector('.l').textContent, n: $(id).textContent, s: $(id + 's').textContent }));
    const m = [...document.querySelectorAll('#msgs .msg')].map((a) => ({ c: /t1/.test(a.className) ? '#1B8A94' : /t3/.test(a.className) ? '#B3261E' : OR, n: a.querySelector('.big').textContent, h: a.querySelector('h3').textContent, p: a.querySelector('p').textContent }));
    return frame('ภาพรวม', 'ภาพรวมกลุ่มตัวอย่างและประเด็นเด่น', '', '<div style="display:flex;flex-direction:column;gap:22px;height:100%"><div class="dk-grid4" style="flex:0.8">' + k.map((x) => '<div class="dk-kpi"><div class="l">' + esc(x.l) + '</div><div class="n">' + esc(x.n) + '</div><div class="s">' + esc(x.s) + '</div></div>').join('') + '</div>' +
      '<div class="dk-grid4" style="flex:1.25">' + m.map((x) => '<div class="dk-msg" style="border-left-color:' + x.c + '"><div class="n">' + esc(x.n) + '</div><h3>' + esc(x.h) + '</h3><p>' + esc(x.p) + '</p></div>').join('') + '</div></div>');
  }
  function summary() {
    const sd = R.sumData; if (!sd) return '';
    const GN = { A: 'สุขภาพปกติ', B: 'เสี่ยงน้อยถึงปานกลาง', C: 'เสี่ยงมาก' }, GC = { A: '#3A7CBF', B: '#F2C14E', C: '#EE7B30' };
    const r = 70, c = 2 * Math.PI * r; let off = 0, arcs = '';
    ['A', 'B', 'C'].forEach((g) => { const len = sd.n ? c * sd.cnt[g] / sd.n : 0; arcs += '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="' + GC[g] + '" stroke-width="30" stroke-dasharray="' + len.toFixed(1) + ' ' + (c - len).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 100 100)"/>'; off += len; });
    const donut = '<div style="position:relative;width:300px;height:300px"><svg viewBox="0 0 200 200" width="300" height="300"><circle cx="100" cy="100" r="' + r + '" fill="none" stroke="#EEEBE4" stroke-width="30"/>' + arcs + '</svg>' +
      '<div style="position:absolute;left:0;right:0;top:106px;text-align:center"><div style="font-size:52px;font-weight:700;line-height:1">' + (sd.n ? Math.round(sd.cnt[sd.top] / sd.n * 100) + '%' : '–') + '</div><div style="font-size:19px;color:' + MUT + '">อยู่ในกลุ่ม ' + sd.top + '</div></div></div>';
    const leg = ['A', 'B', 'C'].map((g) => '<div class="dk-leg"><i style="background:' + GC[g] + '"></i><b>' + g + '</b> ' + GN[g] + '<span>' + (sd.n ? p1(sd.cnt[g] / sd.n * 100) : '–') + '%</span></div>').join('');
    const hr = sd.hr;
    const sent = sd.n ? 'ส่วนใหญ่อยู่กลุ่ม ' + sd.top + ' (' + GN[sd.top] + ') ร้อยละ ' + p1(sd.cnt[sd.top] / sd.n * 100) + ' · กลุ่ม C (เสี่ยงมาก) ร้อยละ ' + p1(sd.cnt.C / sd.n * 100) + ' · มิติที่เสี่ยงมากสูงสุดคือ ' + hr[0][0] : '';
    return frame('ภาพรวมคะแนน', 'สรุปผลสุขภาพโดยรวม', 'คะแนนรวม 6 มิติ (16–48) แบ่งเป็นกลุ่ม A / B / C',
      '<div style="display:flex;gap:48px"><div style="flex:0 0 600px"><div style="display:flex;align-items:center;gap:30px">' + donut + '<div style="flex:1">' + leg + '</div></div></div>' +
      '<div style="flex:1"><div style="font-size:22px;font-weight:700;margin-bottom:14px">สัดส่วนที่เสี่ยงมากในแต่ละมิติ</div>' +
      hr.map((x) => '<div class="dk-bar"><div class="dk-bl" style="flex-basis:210px">' + esc(x[0]) + '</div><div class="dk-bt"><i style="width:' + Math.min(100, x[1]).toFixed(1) + '%;background:' + OR + '"></i></div><div class="dk-bv" style="flex-basis:84px">' + p1(x[1]) + '%</div></div>').join('') + '</div></div>' +
      '<div style="position:absolute;left:0;right:0;bottom:0;font-size:19px;line-height:1.45"><div style="background:#FFF4E8;border-radius:12px;padding:10px 18px;font-weight:600">' + esc(sent) + '</div>' +
      '<div style="font-size:15px;color:' + MUT + ';margin-top:6px">ร้อยละคิดจากผู้ตอบที่มีข้อมูลครบทุกมิติ · แท่งด้านขวาคิดร้อยละจากผู้ที่มีข้อมูลในแต่ละมิติ</div></div>');
  }
  function problems() {
    const d = chartData('cRank'); if (!d) return '';
    const n = Math.min(d.labels.length, 11), L = d.labels.slice(0, n), V = d.vals.slice(0, n), Cc = Array.isArray(d.colors) ? d.colors.slice(0, n) : d.colors;
    return frame('ปัญหาสุขภาพ', 'ปัญหาที่พบบ่อยที่สุด', 'ร้อยละของไรเดอร์ที่เข้าเกณฑ์ เรียงจากมากไปน้อย', bars(L, V, Cc, Math.max(60, Math.max.apply(null, V) * 1.1), (v) => p1(v) + '%', n > 9 ? 12 : 16));
  }
  function profile() {
    const c = S.charts.cDom; if (!c) return '';
    const rows = c.data.labels.map((lab, i) => {
      const segs = c.data.datasets.map((ds) => ({ v: ds.data[i], col: ds.backgroundColor[i], cat: ds._cats && ds._cats[i] })).filter((s) => s.cat && s.v > 0);
      return '<div class="dk-bar" style="margin-bottom:22px"><div class="dk-bl" style="flex-basis:250px">' + esc(lab) + '</div><div class="dk-bt" style="height:58px;border-radius:8px;display:flex">' +
        segs.map((s) => '<div style="width:' + s.v.toFixed(2) + '%;background:' + s.col + '"><div class="dk-seg">' + (s.v >= 14 ? esc(s.cat.l) + ' ' + Math.round(s.v) + '%' : s.v >= 5 ? Math.round(s.v) + '%' : '') + '</div></div>').join('') + '</div></div>';
    }).join('');
    return frame('ภาพรวมรายมิติ', 'โปรไฟล์ 6 มิติสุขภาพ', 'สัดส่วนไรเดอร์ในแต่ละระดับ สีเข้มขึ้นคือเสี่ยงมากขึ้น', rows + '<div style="font-size:15px;color:' + MUT + '">ตัวเลขร้อยละคิดจากผู้ที่มีข้อมูลในมิตินั้น (จำนวนที่ใช้ระบุในวงเล็บหลังชื่อมิติ เมื่อไม่ครบทุกคน)</div>');
  }
  function bodyPanels() {
    const src = $('bodymap'); if (!src || !src.querySelector('.bm2')) return '';
    const wrap = document.createElement('div'); wrap.innerHTML = src.innerHTML;
    const BG = ['#E3F1F4', '#FCEFE3'], TG = ['#1F7A8C', '#10202F'], SW = 205, SH = Math.round(205 * 460 / 240), k = SW / 240;
    const panels = [...wrap.querySelectorAll('.bmp')].map((p, idx) => {
      const svg = p.querySelector('svg'); const pills = [];
      [...svg.querySelectorAll('g')].forEach((g) => { const r = g.querySelector(':scope > rect'), t = g.querySelector(':scope > text'); if (r && t) { pills.push({ y: +r.getAttribute('y') + 10, fill: solid(r.getAttribute('fill')), txt: t.textContent }); g.remove(); } });
      svg.setAttribute('width', SW); svg.setAttribute('height', SH); svg.removeAttribute('role'); svg.setAttribute('style', 'display:block');
      const ph = pills.map((q) => '<div style="position:absolute;left:' + (72 * k) + 'px;top:' + (q.y * k - 10 * k) + 'px;width:' + (96 * k) + 'px;height:' + (20 * k) + 'px;line-height:' + (16 * k) + 'px;border:2px solid #fff;border-radius:999px;background:' + q.fill + ';text-align:center;font-size:12px;font-weight:700;color:#10202F;white-space:nowrap">' + esc(q.txt) + '</div>').join('');
      return '<div style="width:' + (SW + 30) + 'px;background:' + BG[idx] + ';border-radius:18px;padding:12px 15px 12px;text-align:center"><span style="display:inline-block;background:' + TG[idx] + ';color:#fff;border-radius:999px;padding:2px 22px;font-size:17px;font-weight:600;margin-bottom:6px">' + (idx ? 'ด้านหลัง' : 'ด้านหน้า') + '</span><div style="position:relative;width:' + SW + 'px;height:' + SH + 'px">' + svg.outerHTML + ph + '</div></div>';
    });
    return '<div style="display:flex;gap:18px">' + panels.join('') + '</div>';
  }
  function pain() {
    const fig = bodyPanels(); if (!fig) return '';
    const cols = [...document.querySelectorAll('#bodyList .bm-lists > div')].map((d) => ({ h: d.querySelector('h3').textContent, rows: [...d.querySelectorAll('.rate')].map((r) => { const s = r.querySelectorAll('span'); return [s[0].textContent, parseFloat(s[1].textContent)]; }) }));
    const note = $('bodyList').querySelector('p.note'); const mx = Math.max.apply(null, [].concat.apply([], cols.map((c) => c.rows.map((r) => r[1]))).concat([1]));
    const lists = cols.map((c) => '<div style="margin-bottom:10px"><div style="font-size:21px;font-weight:700;color:#B3500C;margin-bottom:10px">' + esc(c.h) + '</div>' + c.rows.map((r) => '<div class="dk-bar" style="margin-bottom:8px"><div class="dk-bl" style="flex-basis:190px;font-size:17px">' + esc(r[0]) + '</div><div class="dk-bt" style="height:18px"><i style="width:' + (r[1] / mx * 100).toFixed(1) + '%;background:' + OR + '"></i></div><div class="dk-bv" style="flex-basis:74px;font-size:18px">' + Math.round(r[1]) + '%</div></div>').join('') + '</div>').join('');
    return frame('ปวดเมื่อยตามร่างกาย', 'จุดปวดเมื่อยตามร่างกาย', 'ร้อยละที่ปวดระดับปานกลางขึ้นไป',
      '<div style="display:flex;gap:34px"><div style="flex:0 0 500px;margin-top:-10px">' + fig + '</div><div style="flex:1">' + lists +
      '<div style="font-size:14.5px;color:' + MUT + ';line-height:1.45;margin-top:8px">ตัวเลขนับรวมทั้งซ้ายและขวา เพราะแบบสอบถามไม่ได้แยกข้าง · แต่ละตำแหน่งแสดงในมุมที่เห็นชัดที่สุด' + (note ? '<br>' + esc(note.textContent) : '') + '</div></div></div>');
  }
  function fuel() {
    const a = chartData('cFuelI'), b = chartData('cFuelS'); if (!a || !b) return '';
    const col = (d, t) => '<div style="flex:1"><div style="font-size:23px;font-weight:700;margin-bottom:14px;color:' + t + '">' + (t === '#C4533A' ? 'น้ำมันแพงกระทบอะไร' : 'อยากให้ช่วยอย่างไร') + '</div>' +
      d.labels.map((l, i) => '<div style="margin-bottom:16px"><div style="font-size:18px;margin-bottom:5px;line-height:1.25">' + esc(l) + '</div><div style="display:flex;align-items:center"><div class="dk-bt" style="height:22px"><i style="width:' + Math.min(100, d.vals[i] / 80 * 100).toFixed(1) + '%;background:' + t + '"></i></div><div class="dk-bv" style="flex-basis:92px">' + p1(d.vals[i]) + '%</div></div></div>').join('') + '</div>';
    return frame('ผลกระทบด้านรายได้', 'ผลกระทบจากน้ำมันแพงและสิ่งที่อยากให้ช่วย', 'ร้อยละที่เลือก (เลือกได้หลายข้อ)', '<div style="display:flex;gap:56px">' + col(a, '#C4533A') + col(b, '#1B8A94') + '</div>');
  }
  function provinces() {
    const d = chartData('cProv'); if (!d) return '';
    const mx = Math.max.apply(null, d.vals) * 1.05, half = Math.ceil(d.labels.length / 2);
    const mk = (s, e) => bars(d.labels.slice(s, e), d.vals.slice(s, e), '#1B8A94', mx, (v) => nf(Math.round(v)) + ' คน', 30).replace(/class="dk-bl"/g, 'class="dk-bl" style="flex-basis:190px"');
    return frame('พื้นที่เก็บข้อมูล', 'จังหวัดที่มีผู้ประเมินมากที่สุด', '10 อันดับแรก ตามตัวกรองที่เลือก', '<div class="dk-grid2 dk-big"><div>' + mk(0, half) + '</div><div>' + mk(half, d.labels.length) + '</div></div>');
  }
  function policy() {
    const items = [...document.querySelectorAll('#xPolicyBody .pi')].map((e) => ({ t: e.querySelector('.pt').textContent, c: e.querySelector('.pt').style.background || '#C47A12', h: e.querySelector('h3').textContent, ev: e.querySelector('.pe').textContent, act: e.querySelector('p:last-child').textContent }));
    if (!items.length) return [];
    const card = (i) => '<div class="dk-pol"><span class="t" style="background:' + i.c + '">' + esc(i.t) + '</span><h3>' + esc(i.h) + '</h3><p>' + esc(i.ev) + '</p><p style="color:' + INK + '">' + esc(i.act) + '</p></div>';
    const out = [], per = 4, pages = Math.ceil(items.length / per);
    for (let p = 0; p < pages; p++) out.push(frame('ข้อเสนอ', 'ประเด็นที่ควรพิจารณาต่อ' + (pages > 1 ? ' (' + (p + 1) + '/' + pages + ')' : ''), 'จัดลำดับจากสัดส่วนที่พบในกลุ่มตัวอย่างตามตัวกรองที่เลือก',
      '<div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:18px;height:100%">' + items.slice(p * per, p * per + per).map(card).join('') + '</div>'));
    return out;
  }
  function notes(N) {
    const sd = R.sumData, f = filterInfo();
    const li = [
      'ข้อมูลมาจากแบบประเมินด้วยตนเองของผู้เข้าร่วมกิจกรรม Rider On Tour ช่วง ' + dataRange() + ' จึงสะท้อนกลุ่มที่มาร่วมกิจกรรม ไม่ใช่ไรเดอร์ทั้งประเทศ',
      'ขอบเขตที่แสดงในรายงานนี้: ' + f.text + ' (ผู้ตอบ ' + nf(N) + ' คน)',
      'ร้อยละคิดจากผู้ที่มีข้อมูลในแต่ละหัวข้อ จำนวนผู้ตอบแต่ละหัวข้อจึงอาจต่างกันเล็กน้อย',
      'คะแนนรวม 6 มิติอยู่ในช่วง 16–48 แบ่งกลุ่ม A (16–20) B (21–40) C (41–48)' + (sd ? ' คำนวณจากผู้ที่มีข้อมูลครบทุกมิติ' : ''),
      'ระดับปวดเมื่อยนับตั้งแต่ระดับปานกลางขึ้นไป โดยรวมทั้งซ้ายและขวา · สุขภาพจิตใช้ TMHI-15 ตามเกณฑ์ของกรมสุขภาพจิต',
    ];
    return frame('หมายเหตุ', 'ข้อควรทราบในการอ่านผล', '', '<ul class="dk-note" style="margin:0;padding-left:28px">' + li.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>');
  }

  /* ---------- สร้างไฟล์ ---------- */
  function loadScript(src) { return new Promise((res, rej) => { if ([...document.scripts].some((s) => s.src === src)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(s); }); }
  async function exportDeck() {
    if (busy) return; if (!S.D || !S.D.length) { R.toast('ไม่มีข้อมูลตามตัวกรองนี้ จึงยังส่งออกไม่ได้'); return; }
    busy = true; const btn = $('btnPdf'), label = btn ? btn.textContent : ''; const prevView = S.view;
    const setBtn = (t) => { if (btn) { btn.textContent = t; btn.disabled = true; } };
    let root;
    try {
      setBtn('กำลังเตรียม…');
      try { await Promise.all([loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'), loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')]); } catch (e) { R.toast('โหลดตัวสร้างไฟล์ไม่ได้ (ต้องเชื่อมต่ออินเทอร์เน็ต) จึงใช้การพิมพ์แทน'); window.print(); return; }
      if (prevView !== 'exec') { const t = $('tab-exec'); if (t) t.click(); await sleep(1000); }
      await (document.fonts && document.fonts.ready); await sleep(300); await Promise.all(['logo-healthyrider.png', 'logo-thaihealth.png'].map((s) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = s; })));
      const now = new Date(), fi = filterInfo(), N = S.D.length;
      const body = [overview(), summary(), problems(), profile(), pain(), fuel(), provinces()].concat(policy(), [notes(N)]).filter(Boolean);
      const total = body.length + 1;
      const ft = esc(fi.text + ' · ' + nf(N) + ' คน');
      const slides = [cover(fi, N, now)].concat(body.map((h) => h.replace('{{FT}}', ft)));
      slides.forEach((h, i) => { slides[i] = h.replace('{{PG}}', (i + 1) + ' / ' + total); });
      root = document.createElement('div'); root.className = 'dk-root'; root.innerHTML = '<style>' + CSS + '</style>' + slides.join(''); document.body.appendChild(root);
      await sleep(250);
      const { jsPDF } = window.jspdf; const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [W, H], compress: true, hotfixes: ['px_scaling'] });
      const els = root.querySelectorAll('.dk-s');
      for (let i = 0; i < els.length; i++) {
        setBtn('กำลังสร้าง ' + (i + 1) + '/' + els.length);
        const cv = await window.html2canvas(els[i], { scale: 2, backgroundColor: '#FFFFFF', logging: false, width: W, height: H, windowWidth: W, windowHeight: H });
        if (i) pdf.addPage([W, H], 'landscape');
        pdf.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, W, H, undefined, 'FAST');
        await sleep(20);
      }
      const pad = (n) => String(n).padStart(2, '0');
      const name = 'RiderOnTour_' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '_' + pad(now.getHours()) + pad(now.getMinutes()) + (fi.parts.length ? '_filtered' : '') + '.pdf';
      pdf.save(name); R.toast('บันทึกไฟล์สไลด์แล้ว: ' + name);
    } catch (e) { console.error(e); R.toast('สร้างไฟล์ไม่สำเร็จ ลองอีกครั้ง'); }
    finally {
      if (root) root.remove(); busy = false; if (btn) { btn.textContent = label; btn.disabled = false; }
      if (prevView !== 'exec') { const t = $('tab-' + prevView); if (t) t.click(); }
    }
  }
  R.exportDeck = exportDeck;
})();
