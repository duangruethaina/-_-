# โครงสร้างฐานข้อมูล (Database Schema) - ระบบจองโต๊ะร้านกาแฟ

อ้างอิงจาก SRS ระบบรับจองโต๊ะร้านกาแฟ (Coffee Shop Table Reservation System) เพื่อใช้งานกับ **Supabase** (PostgreSQL)

## 1. ชื่อตาราง (Table Name)
`bookings` (หรือ `reservations`)

## 2. โครงสร้างคอลัมน์ (Columns & Types)

| ชื่อคอลัมน์ (Column) | ประเภทข้อมูล (Type) | เงื่อนไข (Constraints) | คำอธิบาย |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | Primary Key, Default: `uuid_generate_v4()` | รหัสอ้างอิงการจอง (Booking ID) |
| `created_at` | `timestamptz` | Default: `now()` | วันที่และเวลาที่ทำการกดจอง (Timestamp) |
| `customer_name` | `text` | Not Null | ชื่อ-นามสกุลลูกค้า |
| `phone_number` | `text` | Not Null | เบอร์โทรศัพท์ลูกค้า |
| `booking_date` | `date` | Not Null | วันที่ต้องการจอง (YYYY-MM-DD) |
| `time_slot` | `text` | Not Null | รอบเวลาที่จอง เช่น `10:00 - 11:30 น.` |
| `guest_count` | `int4` | Not Null | จำนวนลูกค้าร่วมโต๊ะ |
| `special_requests`| `text` | Nullable | หมายเหตุ / ความต้องการพิเศษ |
| `status` | `text` | Not Null, Default: `'Booked'` | สถานะ: `Booked`, `Arrived`, `No-show`, `Cancelled` |

*(ข้อแนะนำ: สำหรับ `status` สามารถสร้างเป็น Custom Type (Enum) ใน PostgreSQL ได้เพื่อป้องกันการพิมพ์ผิด)*

---

## 3. ข้อมูลตัวอย่าง (Sample Data 5 แถว)

| id | created_at | customer_name | phone_number | booking_date | time_slot | guest_count | special_requests | status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `a1b2...` | `2026-06-21 09:15:00` | สมชาย ใจดี | 0812345678 | `2026-06-24` | `10:00 - 11:30 น.` | 2 | ขอที่นั่งริมหน้าต่าง | `Booked` |
| `c3d4...` | `2026-06-21 09:40:00` | เจนนิเฟอร์ ลี | 0898765432 | `2026-06-24` | `11:30 - 13:00 น.` | 4 | มีเด็กเล็ก 1 คน ขอเก้าอี้เด็ก | `Arrived` |
| `e5f6...` | `2026-06-21 10:05:00` | วิทยา รักเรียน | 0823334444 | `2026-06-24` | `13:00 - 14:30 น.` | 1 | - | `Booked` |
| `g7h8...` | `2026-06-21 11:20:00` | อรอนงค์ บุญมา | 0855556666 | `2026-06-25` | `10:00 - 11:30 น.` | 3 | แพ้นมวัว | `Booked` |
| `i9j0...` | `2026-06-21 14:10:00` | กิตติ ศรีสุข | 0877778888 | `2026-06-25` | `14:30 - 16:00 น.` | 2 | - | `No-show` |

---

## 4. คำแนะนำในการอ่าน/เขียนข้อมูล (Frontend & Backend Integration)

### 🔴 ฝั่งลูกค้า (Customer Frontend)

1. **การอ่านข้อมูล (Read - เช็คคิวว่าง):**
   - **เมื่อลูกค้าเลือกวันที่:** หน้าเว็บควรส่งคำสั่ง Query เพื่อขอดูว่าใน `booking_date` นั้น มี `time_slot` ไหนบ้างที่ถูกจองไปแล้วกี่คิว (เพื่อคำนวณว่าคิวเต็มหรือยัง)
   - *Supabase JS Example:* 
     ```javascript
     const { data, error } = await supabase
       .from('bookings')
       .select('time_slot')
       .eq('booking_date', '2026-06-24')
       .neq('status', 'Cancelled');
     ```
   - นำข้อมูล `data` มานับจำนวนในแต่ละรอบ หากรอบไหนถึง Limit (เช่น รับได้รอบละ 5 โต๊ะ) ให้ล็อกปุ่มรอบเวลานั้นไม่ให้กด (Disable)

2. **การเขียนข้อมูล (Write - สร้างการจองใหม่):**
   - เมื่อลูกค้ากรอกฟอร์มครบ ให้ทำการ `insert` ข้อมูลลงตาราง
   - *ข้อควรระวัง:* เพื่อป้องกันการจองซ้อน (Race Condition) แนะนำให้เขียน Database Function (RPC) ใน Supabase เพื่อเช็คจำนวนคิวที่ว่างก่อน Insert ใน Transaction เดียวกัน หรือใช้ Trigger ใน Database ป้องกัน
   - *Supabase JS Example (Basic Insert):*
     ```javascript
     const { data, error } = await supabase
       .from('bookings')
       .insert([{ 
           customer_name: 'สมชาย ใจดี', 
           phone_number: '0812345678',
           booking_date: '2026-06-24',
           time_slot: '10:00 - 11:30 น.',
           guest_count: 2,
           special_requests: 'ริมหน้าต่าง'
       }]);
     ```

### 🔵 ฝั่งพนักงาน (Admin / Staff Dashboard)

1. **การอ่านข้อมูล (Read - ดูคิวรายวัน):**
   - หน้า Dashboard ของพนักงาน จะ Query ดูคิวของ "วันนี้" เป็นหลัก เรียงลำดับตามรอบเวลา
   - *Supabase JS Example:*
     ```javascript
     const { data, error } = await supabase
       .from('bookings')
       .select('*')
       .eq('booking_date', '2026-06-24')
       .order('time_slot', { ascending: true });
     ```

2. **การอัปเดตข้อมูล (Update - เช็คอิน / ยกเลิกคิว):**
   - เมื่อลูกค้ามาถึง พนักงานกดปุ่ม "เช็คอิน" หน้าเว็บจะยิงคำสั่ง Update สถานะคิวนั้นๆ
   - *Supabase JS Example:*
     ```javascript
     const { data, error } = await supabase
       .from('bookings')
       .update({ status: 'Arrived' })
       .eq('id', 'a1b2...'); // อัปเดตตาม ID ของแถวนั้น
     ```
