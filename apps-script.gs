/**
 * Rider On Tour — ตัวรับข้อมูลจากฟอร์ม (Google Apps Script)
 * วางโค้ดนี้ใน Apps Script ของ Google Sheet แล้ว Deploy เป็น Web app (ขั้นตอนใน README-ฟอร์ม.md)
 *  - POST  : ฟอร์มส่งคำตอบ 1 ชุด → เพิ่ม 1 แถวในชีต "ข้อมูลรวม" (คอลัมน์เหมือนไฟล์ Excel เดิม 63 ช่อง)
 *  - GET ?action=count            : ตอบจำนวนผู้ตอบทั้งหมด (ไม่มีข้อมูลรายบุคคล)
 *  - GET ?action=export&key=...   : ตอบข้อมูลทั้งชีต ใช้ได้เฉพาะผู้ที่มีรหัสอ่าน (READ_KEY) สำหรับแดชบอร์ด
 */
var SHEET_NAME = 'ข้อมูลรวม';
var LOG_NAME = '_log';
var HEADERS = ["ประทับเวลา", "ชื่อ", "2.อายุ", "3.อัตลักษณ์ทางเพศ", "4.จังหวัด", "5.ท่านทำอาชีพไรเดอร์มาแล้วกี่ปี เช่น 1 ปี 2 เดือน", "6.ท่านทำอาชีพไรเดอร์เป็นอาชีพหลักหรืออาชีพเสริม", "แพลตฟอร์ม", "1.น้ำหนัก", "2.ส่วนสูง", "3.ท่านสูบบุหรี่ประเภทใด", "4.ความถี่ในการสูบบุหรี่", "5.ท่านดื่มแอลกอฮอล์ (เหล้า เบียร์ ยาดอง โชจู ฯลฯ) หรือไม่", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกพึงพอใจในชีวิต]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกสบายใจ]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกเบื่อหน่ายท้อแท้กับการดำเนินชีวิตประจำวัน]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกผิดหวังในตัวเอง]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกว่าชีวิตของท่านมีแต่ความทุกข์]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านสามารถทำใจยอมรับได้สำหรับปัญหาที่ยากจะแก้ไข (เมื่อมีโอกาส)]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านมั่นใจว่าจะสามารถควบคุมอารมณ์ได้เมื่อมีเหตุการณ์คับขันหรือร้ายแรงเกิดขึ้น]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านมั่นใจที่จะเผชิญกับเหตุการณ์ร้ายแรงที่เกิดขึ้นในชีวิต]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกเห็นอกเห็นใจเมื่อผู้อื่นมีทุกข์]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกเป็นสุขในการช่วยเหลือผู้อื่นที่มีปัญหา]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านให้ความช่วยเหลือแก่ผู้อื่นเมื่อมีโอกาส]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกภูมิใจในตนเอง]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [ท่านรู้สึกมั่นคงปลอดภัยเมื่ออยู่ในครอบครัว]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [หากท่านป่วยหนัก ท่านเชื่อว่าครอบครัวจะดูแลท่านเป็นอย่างดี]", "1.ดัชนีชี้วัดความสุขของคนไทยฉบับสั้น 15 ข้อ [สมาชิกในครอบครัวมีความรักและความผูกพันต่อกัน]", "1.แบบประเมินอาการนอนไม่หลับ [ในช่วง 1 เดือนที่ผ่านมา ท่านพยายามนอนแต่นอนไม่หลับ]", "1.แบบประเมินอาการนอนไม่หลับ [ในช่วง 1 เดือนที่ผ่านมา เมื่อท่านตื่นขึ้นกลางดึก แล้วนอนต่อแต่กลับไม่หลับ]", "1.แบบประเมินอาการนอนไม่หลับ [ในช่วง 1 เดือนที่ผ่านมา ท่านตื่นเร็วมากเกินไป]", "1.แบบประเมินอาการนอนไม่หลับ [ความพึงพอใจกับสภาพการนอนในปัจจุบัน]", "1.แบบประเมินอาการนอนไม่หลับ [ปัญหาการนอนไม่หลับของท่านมีผลต่อการดำเนินชีวิตประจำวันในระดับไหน]", "1.แบบประเมินอาการนอนไม่หลับ [การนอนไม่หลับส่งผลต่อการดำเนินชีวิตของท่านนั้น จนคนอื่นๆสังเกตเห็นได้]", "1.แบบประเมินอาการนอนไม่หลับ [ท่านรู้สึกกังวลหรือหดหู่แค่ไหนกับการนอนไม่หลับ]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [คุยโทรศัพท์ ดูGPS ฟังเพลง ดูคลิป ขณะขับขี่รถ]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ย้อนศร]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ขับขี่รถแซงในระยะกระชั้นชิด]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ขับขี่รถเร็ว]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ขับขี่รถปาดหน้า]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ขับรถฝ่าไฟแดง]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ขนของหนัก เยอะ และรุงรัง]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ดื่มน้ำท่อม กัญชา หรือสารเสพติดอื่นๆ ในช่วงรับงาน]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ดื่มเครื่องดื่มที่มีแอลกอฮอล์ แล้วไปขับรถ]", "ท่านคิดว่าตนเองมีความเสี่ยงในการเกิดอุบัติเหตุบ้างหรือไม่ [ไม่สวมหมวกกันน็อคขณะขับขี่รถ]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [ศีรษะ]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [คอ]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [ไหล่]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [หลังส่วนบน]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [ศอก]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [หลังส่วนล่าง]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [ข้อมือ/มือ]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [สะโพก/ต้นขา]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [หัวเข่า]", "1.ท่านมีอาการปวดเมื่อยล้า หรือ รู้สึกไม่สบายตัวดังข้อความต่อไปนี้หรือไม่ [เท้า/ข้อเท้า]", "2.ท่านมีอาการเหล่านี้ร่วมด้วยหรือไม่ [มีอาการปวดคอ สะบัก ร้าวลงแขน]", "2.ท่านมีอาการเหล่านี้ร่วมด้วยหรือไม่ [มีอาการชามือ ตอนนอนหรือทำงาน เมื่อสะบัดมือแล้วดีขึ้น]", "2.ท่านมีอาการเหล่านี้ร่วมด้วยหรือไม่ [มีอาการปวดหลังร้าวลงขา ชาขา เป็นมากเวลานั่งหรือเดิน]", "2.ท่านมีอาการเหล่านี้ร่วมด้วยหรือไม่ [มีอาการเจ็บส้นเท้า มักเป็นหลังตื่นนอน]", "1.การตรวจสุขภาพของท่าน", "2.สิทธิสุขภาพของท่านมีอะไรบ้าง", "ท่านมีได้รับผลกระทบจากค่าน้ำมันที่สูงขึ้นอย่างไรบ้าง", "จากผลกระทบน้ำมันแพงท่านคิดว่าจะมีวิธีการไหนมาช่วยเหลือผลกระทบนี้ได้บ้าง"];
var L4 = ['ไม่เลย', 'เล็กน้อย', 'มาก', 'มากที่สุด'];
var L5 = ['ไม่มี', 'เล็กน้อย', 'ปานกลาง', 'รุนแรง', 'รุนแรงมาก'];
var L3 = ['ไม่เคยเลย', 'เคยบ้าง', 'เคยบ่อยครั้ง'];
var LP = ['ไม่เลย', 'เล็กน้อย', 'ปานกลาง', 'มาก'];
var YN = ['ไม่มี', 'มี'];

/** รันครั้งเดียวจากเมนู Run เพื่อสร้างชีตและรหัสอ่าน แล้วดูรหัสที่ Execution log */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  sh.getRange('A:A').setNumberFormat('@');   // เก็บวันเวลาเป็นข้อความ กันชีตแปลงรูปแบบเอง
  sh.getRange('F:F').setNumberFormat('@');   // อายุงาน "ปี.เดือน" เช่น 1.02
  if (!ss.getSheetByName(LOG_NAME)) ss.insertSheet(LOG_NAME).appendRow(['id', 'เวลา', 'จังหวัด(QR)', 'แพลตฟอร์ม(QR)', 'วันที่(QR)', 'แถว']);
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('READ_KEY')) p.setProperty('READ_KEY', Utilities.getUuid().replace(/-/g, ''));
  Logger.log('READ_KEY (ใส่ในหน้าอัปเดตข้อมูลของแดชบอร์ด อย่าแจกคนอื่น): ' + p.getProperty('READ_KEY'));
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function nowBkk_() { return Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss.SSS'); }

/** ตรวจคำตอบ คืนข้อความผิดพลาด หรือ '' ถ้าถูกต้อง (แยกเป็นฟังก์ชันเพื่อทดสอบได้) */
function validate_(r) {
  if (!r || r.length !== 63) return 'จำนวนช่องคำตอบไม่ถูกต้อง';
  var age = +r[2], w = +r[8], h = +r[9];
  if (!(age >= 15 && age <= 90)) return 'อายุไม่ถูกต้อง';
  if (!(w >= 30 && w <= 250) || !(h >= 120 && h <= 220)) return 'น้ำหนักหรือส่วนสูงไม่ถูกต้อง';
  if (['ชาย', 'หญิง', 'LGBIQIAN+'].indexOf(r[3]) < 0) return 'เพศไม่ถูกต้อง';
  if (['Grab', 'Lineman', 'Shopee Food'].indexOf(r[7]) < 0) return 'แพลตฟอร์มไม่ถูกต้อง';
  if (!/^\d{1,2}\.\d{2}$/.test(String(r[5])) || +String(r[5]).split('.')[1] > 11) return 'อายุงานไม่ถูกต้อง';
  var i, sets = [[13, 15, L4], [28, 7, L5], [35, 10, L3], [45, 10, LP], [55, 4, YN]];
  for (var s = 0; s < sets.length; s++) for (i = sets[s][0]; i < sets[s][0] + sets[s][1]; i++) if (sets[s][2].indexOf(r[i]) < 0) return 'คำตอบข้อที่ช่อง ' + (i + 1) + ' ไม่ถูกต้อง';
  for (i = 0; i < r.length; i++) { var t = String(r[i]); if (t.length > 400) return 'ข้อความยาวเกินไป'; if (/^[=+\-@]/.test(t) && i !== 8 && i !== 9) return 'ข้อความไม่ถูกต้อง'; }
  return '';
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var item = JSON.parse(e.postData.contents);
    var err = validate_(item.row);
    if (err) return json_({ ok: false, error: err, permanent: true });
    var ev = item.ev || {};
    if (ev.d && /^\d{4}-\d{2}-\d{2}$/.test(ev.d)) {
      var days = Math.abs((Date.parse(nowBkk_().slice(0, 10)) - Date.parse(ev.d)) / 864e5);
      if (days > 2) return json_({ ok: false, error: 'ลิงก์ QR นี้หมดอายุแล้ว', permanent: true });
    }
    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME), log = ss.getSheetByName(LOG_NAME);
    var id = String(item.id || '');
    if (id && log.createTextFinder(id).matchEntireCell(true).findNext()) return json_({ ok: true, dup: true }); // ส่งซ้ำ ไม่เพิ่มแถว
    var row = item.row.map(function (v) { return String(v == null ? '' : v); });
    row[0] = nowBkk_();
    var n = sh.getLastRow(); // แถวข้อมูลถัดไป = n (ไม่นับหัวตาราง) + 1
    row[1] = (row[1] || 'ไรเดอร์') + n;
    var numCols = [2, 8, 9];
    sh.appendRow(row);
    var last = sh.getLastRow();
    numCols.forEach(function (c) { var cell = sh.getRange(last, c + 1); cell.setValue(+row[c]); });
    assignIds_(sh);
    log.appendRow([id, row[0], ev.p || '', ev.f || '', ev.d || '', last]);
    cacheClear_();
    return json_({ ok: true });
  } catch (x) {
    return json_({ ok: false, error: String(x) });
  } finally { try { lock.releaseLock(); } catch (y) {} }
}


/* ---------- ลิงก์ดูแดชบอร์ดแยกแพลตฟอร์ม (ข้อมูลอยู่ใน Google Sheet ไม่อยู่บน GitHub) ----------
 * SITE_URL = ที่อยู่เว็บแดชบอร์ดบน GitHub Pages
 * รัน makeLinks() ครั้งเดียว (รันซ้ำได้ รหัสเดิมไม่เปลี่ยน) แล้วดูลิงก์ 4 เส้นที่ Execution log
 * ถ้าลิงก์หลุด: รัน revokeLink('<รหัสท้ายลิงก์>') แล้วรัน makeLinks() ใหม่ จะได้ลิงก์ใหม่ของแพลตฟอร์มนั้น */
var SITE_URL = 'https://teamprjc.github.io/rider/';
var SCOPES = { '-1': 'รวมทุกแพลตฟอร์ม', '0': 'Grab', '1': 'Line Man', '2': 'Shopee Food' };

function tokens_() { return JSON.parse(PropertiesService.getScriptProperties().getProperty('TOKENS') || '{}'); } // {รหัส: scope}
function makeLinks() {
  var t = tokens_(), have = {}; Object.keys(t).forEach(function (k) { have[t[k]] = k; });
  Object.keys(SCOPES).forEach(function (sc) {
    if (!have[sc]) { var k = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8); t[k] = +sc; have[sc] = k; }
  });
  PropertiesService.getScriptProperties().setProperty('TOKENS', JSON.stringify(t));
  Object.keys(SCOPES).forEach(function (sc) { Logger.log(SCOPES[sc] + '\n' + SITE_URL + '?k=' + have[sc]); });
}
function revokeLink(token) { var t = tokens_(); delete t[token]; PropertiesService.getScriptProperties().setProperty('TOKENS', JSON.stringify(t)); Logger.log('ยกเลิกแล้ว รัน makeLinks() เพื่อออกลิงก์ใหม่'); }
function platOf_(v) { var p = String(v || '').toLowerCase().replace(/\s/g, ''); return p.indexOf('grab') >= 0 ? 0 : p.indexOf('line') >= 0 ? 1 : p.indexOf('shopee') >= 0 ? 2 : -1; }

/** ข้อมูลตามลิงก์: กรองแถวตามแพลตฟอร์มของลิงก์ที่ฝั่งเซิร์ฟเวอร์ และลบคอลัมน์ชื่อออกก่อนส่ง (ชื่อจริงไม่ออกจาก Google) */
/* แคชผลลัพธ์ไว้ 6 ชั่วโมงต่อแพลตฟอร์ม (เร็วขึ้นมาก) และล้างแคชทันทีเมื่อมีคนกรอกฟอร์มเพิ่ม */
var CACHE_TTL = 3600, CHUNK = 90000;
function cacheGet_(sc) {
  var c = CacheService.getScriptCache(), n = +c.get('n' + sc); if (!n) return null;
  var keys = []; for (var i = 0; i < n; i++) keys.push('c' + sc + '_' + i);
  var got = c.getAll(keys), s = '';
  for (var j = 0; j < n; j++) { var part = got[keys[j]]; if (part == null) return null; s += part; }
  return s;
}
function cachePut_(sc, str) {
  try {
    var c = CacheService.getScriptCache(), o = {}, n = Math.ceil(str.length / CHUNK);
    for (var i = 0; i < n; i++) o['c' + sc + '_' + i] = str.substr(i * CHUNK, CHUNK);
    o['n' + sc] = String(n); c.putAll(o, CACHE_TTL);
  } catch (x) {}
}
function cacheClear_() {
  var c = CacheService.getScriptCache(), keys = [];
  Object.keys(SCOPES).forEach(function (sc) { keys.push('n' + sc); });
  c.removeAll(keys);
}
/** รันเองเมื่อแก้หรือลบข้อมูลในชีตแล้วอยากให้แดชบอร์ดเห็นทันที */
function clearCache() { cacheClear_(); Logger.log('ล้างแคชแล้ว เปิดแดชบอร์ดใหม่จะเห็นข้อมูลล่าสุด'); }
/** รันครั้งเดียว: ให้ล้างแคชอัตโนมัติทุกครั้งที่มีการแก้ ลบ หรือแทรกแถวในชีต */
function installChangeTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'onSheetChange_') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('onSheetChange_').forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet()).onChange().create();
  Logger.log('ตั้งค่าแล้ว');
}
function onSheetChange_() { cacheClear_(); }
/** ตั้งให้รันทุก 5 นาที (เมนูนาฬิกา > Add Trigger > warm > Time-driven) เพื่อลดอาการเปิดครั้งแรกช้า */
function warm() { Object.keys(SCOPES).forEach(function (sc) { if (!cacheGet_(sc)) { var t = ''; var tk = tokens_(); for (var k in tk) if (String(tk[k]) === sc) { t = k; break; } if (t) cachePut_(sc, JSON.stringify(dataFor_(t))); } }); }

/* ---------- รหัสไรเดอร์ถาวร (คอลัมน์ที่ 64 ชื่อ "รหัสถาวร") ----------
 * แถวที่มีอยู่แล้วได้รหัส = เลขแถวข้อมูลปัจจุบัน (ตรงกับ R0001… ที่ใช้อยู่) ส่วนแถวใหม่ได้เลขถัดจากค่าสูงสุดเสมอ
 * ลบแถวกลางตารางแล้วรหัสของคนอื่นจะไม่เลื่อน และรหัสที่เคยใช้แล้วจะไม่ถูกนำกลับมาใช้ซ้ำ (ยกเว้นลบแถวท้ายสุดแล้วเพิ่มใหม่) */
var ID_COL = 64;
function assignIds_(sh) {
  var last = sh.getLastRow(); if (last < 2) return;
  var rng = sh.getRange(2, ID_COL, last - 1, 1), ids = rng.getValues();
  var a = sh.getRange(2, 1, last - 1, 1).getValues(), max = 0, any = false, i;
  for (i = 0; i < ids.length; i++) { var v = +ids[i][0]; if (v > 0) { any = true; if (v > max) max = v; } }
  var todo = false;
  for (i = 0; i < ids.length; i++) {
    if (String(a[i][0]).trim() === '' && String(ids[i][0]).trim() === '') continue;   // แถวว่าง
    if (!(+ids[i][0] > 0)) { ids[i][0] = any ? ++max : i + 1; todo = true; }
  }
  if (!sh.getRange(1, ID_COL).getValue()) sh.getRange(1, ID_COL).setValue('รหัสถาวร');
  if (todo) rng.setValues(ids);
}
function ensureIds_(sh) {
  var last = sh.getLastRow(); if (last < 2) return;
  var ids = sh.getRange(2, ID_COL, last - 1, 1).getValues(), a = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(a[i][0]).trim() !== '' && !(+ids[i][0] > 0)) {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { assignIds_(sh); } finally { lock.releaseLock(); }
    return;
  }
}

function dataFor_(token) {
  var sc = tokens_()[token];
  if (sc === undefined || sc === null) return { ok: false, error: 'ลิงก์ไม่ถูกต้องหรือถูกยกเลิก' };
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  ensureIds_(sh);
  var all = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), ID_COL).getDisplayValues(), out = [all[0].slice(0, 63)], nos = [];
  for (var i = 1; i < all.length; i++) {
    var r = all[i]; if (!r.slice(0, 63).some(function (x) { return String(x).trim() !== ''; })) continue;
    if (sc >= 0 && platOf_(r[7]) !== sc) continue;
    var id = +r[ID_COL - 1] || i;
    r = r.slice(0, 63); r[1] = ''; out.push(r); nos.push(id);   // nos = รหัสถาวร ใช้เป็น R0001 ให้คงที่ทุกลิงก์
  }
  return { ok: true, scope: sc, table: out, rowNos: nos, at: nowBkk_() };
}

function doGet(e) {
  var a = (e && e.parameter && e.parameter.action) || 'count';
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sh) return json_({ ok: false, error: 'ยังไม่ได้รัน setup()' });
  if (a === 'data') {
    var tk0 = String(e.parameter.k || ''), sc0 = tokens_()[tk0];
    if (sc0 === undefined || sc0 === null) return json_({ ok: false, error: 'ลิงก์ไม่ถูกต้องหรือถูกยกเลิก' });
    var hit = cacheGet_(sc0);
    if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
    var res = JSON.stringify(dataFor_(tk0)); cachePut_(sc0, res);
    return ContentService.createTextOutput(res).setMimeType(ContentService.MimeType.JSON);
  }
  if (a === 'count') return json_({ ok: true, n: Math.max(0, sh.getLastRow() - 1) });
  if (a === 'export') {
    var key = PropertiesService.getScriptProperties().getProperty('READ_KEY');
    if (!key || e.parameter.key !== key) return json_({ ok: false, error: 'รหัสอ่านไม่ถูกต้อง' });
    return json_({ ok: true, table: sh.getDataRange().getDisplayValues(), at: nowBkk_() });
  }
  return json_({ ok: false, error: 'ไม่รู้จักคำสั่ง' });
}
