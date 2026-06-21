// Supabase Configuration
const SUPABASE_URL = 'https://mzcnibjrkmwiqzcrplul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16Y25pYmpya213aXF6Y3JwbHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDgzMjMsImV4cCI6MjA5NzU4NDMyM30.lOoIhKTrAxfxmWcoaw_1RYLI6ETFifMsSskIt19glSc';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('bookingForm');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    const bookingIdDisplay = document.getElementById('bookingIdDisplay');
    const dateInput = document.getElementById('date');

    // Set minimum date to today
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;
    
    // Set max date to 7 days from today
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 7);
    const max_yyyy = maxDate.getFullYear();
    const max_mm = String(maxDate.getMonth() + 1).padStart(2, '0');
    const max_dd = String(maxDate.getDate()).padStart(2, '0');
    const maxStr = `${max_yyyy}-${max_mm}-${max_dd}`;

    dateInput.setAttribute('min', todayStr);
    dateInput.setAttribute('max', maxStr);

    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent page reload
        
        // Hide previous messages
        successMessage.classList.add('hidden');
        successMessage.style.opacity = '0';
        errorMessage.classList.add('hidden');
        errorMessage.style.opacity = '0';
        
        const submitBtn = form.querySelector('.btn-submit');
        const originalText = submitBtn.textContent;
        
        submitBtn.textContent = 'กำลังดำเนินการ...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        // Extract form data
        const formData = new FormData(form);
        const bookingData = {
            customer_name: formData.get('name'),
            phone_number: formData.get('phone'),
            booking_date: formData.get('date'),
            time_slot: formData.get('time'),
            guest_count: parseInt(formData.get('guests')),
            special_requests: formData.get('notes') || null
        };

        try {
            // Insert into Supabase
            const { data, error } = await supabaseClient
                .from('reservations')
                .insert([bookingData])
                .select(); // Ask Supabase to return the inserted row

            if (error) {
                throw error;
            }

            // Success
            const insertedRow = data[0];
            const bookingId = insertedRow.id.split('-')[0].toUpperCase(); // Display a shorter part of UUID
            bookingIdDisplay.textContent = bookingId;

            successMessage.classList.remove('hidden');
            successMessage.style.opacity = '1';
            form.reset();

        } catch (err) {
            console.error('Error inserting booking:', err);
            errorMessage.textContent = 'เกิดข้อผิดพลาดในการบันทึกข้อมูล: ' + (err.message || 'กรุณาลองใหม่อีกครั้ง');
            errorMessage.classList.remove('hidden');
            errorMessage.style.opacity = '1';
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
        }
    });
});
