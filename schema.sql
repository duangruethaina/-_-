-- สร้างตาราง reservations สำหรับเก็บข้อมูลการจองโต๊ะ
CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    booking_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    guest_count INTEGER NOT NULL,
    special_requests TEXT,
    status TEXT NOT NULL DEFAULT 'Booked'
);

-- เพิ่ม Comment เพื่ออธิบาย Table และ Columns (ตามแบบฉบับ Supabase)
COMMENT ON TABLE reservations IS 'ตารางเก็บข้อมูลการจองโต๊ะร้านกาแฟ';
COMMENT ON COLUMN reservations.status IS 'สถานะการจอง: Booked, Arrived, No-show, Cancelled';
