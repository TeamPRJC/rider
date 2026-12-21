/* ตั้งค่าระบบรับข้อมูลจากฟอร์ม (แก้เฉพาะไฟล์นี้)
   endpoint = ลิงก์ Web app ของ Google Apps Script (ขั้นตอนอยู่ในไฟล์ README-ฟอร์ม.md)
   ปล่อยว่างไว้ = โหมดทดลอง ฟอร์มใช้งานได้แต่ยังไม่ส่งข้อมูลไปที่ใด */
window.ROT_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbx3yGeMoAw3w2wJA7UQKFkPaybvvP-6xq8pRGDo6BoO1gynPhWZL0a0o_Z7d2KMoHK0/exec',
  contact: 'ทีมงานโครงการ Rider On Tour',   // ชื่อผู้ติดต่อที่แสดงในหน้าขอความยินยอม
  contactInfo: '',                          // เช่น เบอร์โทรหรือ LINE ของทีมงาน
  formVersion: 'v1'
};
