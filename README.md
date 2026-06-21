# ระบบรับจองโต๊ะร้านกาแฟ (Coffee Shop Table Reservation System)

ระบบรับจองโต๊ะร้านกาแฟแบบหน้าเดียว (Single Page Application) สร้างด้วย HTML, CSS (Vanilla) และ JavaScript โดยทำงานร่วมกับฐานข้อมูล Supabase สำหรับจัดการข้อมูลการจองแบบเรียลไทม์

## ไฟล์ในโปรเจกต์
- `index.html` - หน้า Landing Page และแบบฟอร์มการจองสำหรับลูกค้า
- `dashboard.html` - หน้าจัดการข้อมูล (Admin Dashboard) สำหรับพนักงาน
- `style.css` - ไฟล์ตกแต่งหน้าเว็บ (CSS) แบบ Responsive 
- `script.js` - สคริปต์หน้าจองโต๊ะ จัดการฟอร์มและการส่งข้อมูลไปยัง Supabase
- `dashboard.js` - สคริปต์หน้าแดชบอร์ด ดึงข้อมูล อัปเดตสถานะ และลบข้อมูล
- `schema.sql` - คำสั่ง SQL สำหรับสร้างตารางบน Supabase
- `database_schema.md` - เอกสารอธิบายโครงสร้างฐานข้อมูล

## การทำงาน
1. ลูกค้ากรอกข้อมูลผ่านหน้า `index.html` เพื่อทำการจองโต๊ะ
2. ข้อมูลถูกบันทึกเข้าฐานข้อมูล (Supabase) ทันที
3. พนักงานเข้าหน้า `dashboard.html` เพื่อดูคิวการจอง และอัปเดตสถานะ (เช็คอิน, No-show, ยกเลิก) หรือลบข้อมูลขยะทิ้ง

## เครื่องมือที่ใช้
- HTML5 / CSS3 / Vanilla JS
- Google Fonts (Outfit, Prompt)
- Supabase (PostgreSQL Backend as a Service)
