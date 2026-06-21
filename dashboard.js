// Supabase Configuration
const SUPABASE_URL = 'https://mzcnibjrkmwiqzcrplul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16Y25pYmpya213aXF6Y3JwbHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDgzMjMsImV4cCI6MjA5NzU4NDMyM30.lOoIhKTrAxfxmWcoaw_1RYLI6ETFifMsSskIt19glSc';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', () => {
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const errorMessageText = document.getElementById('errorMessageText');
    const emptyState = document.getElementById('emptyState');
    const reservationsList = document.getElementById('reservationsList');
    const refreshBtn = document.getElementById('refreshBtn');
    const dashboardToast = document.getElementById('dashboardToast');

    // Function to format date to Thai locale
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('th-TH', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    // Show Toast
    const showToast = (message, isError = false) => {
        dashboardToast.textContent = message;
        dashboardToast.style.backgroundColor = isError ? '#dc2626' : '#059669';
        dashboardToast.classList.add('show');
        setTimeout(() => {
            dashboardToast.classList.remove('show');
        }, 3000);
    };

    // Expose functions to global window object so inline event handlers can access them
    window.updateStatus = async (id, newStatus) => {
        try {
            const { error } = await supabaseClient
                .from('reservations')
                .update({ status: newStatus })
                .eq('id', id);

            if (error) throw error;
            
            showToast(`อัปเดตสถานะเป็น ${newStatus} สำเร็จ`);
            fetchReservations(); // Refresh data
        } catch (err) {
            console.error('Update Error:', err);
            showToast('อัปเดตสถานะล้มเหลว: ' + err.message, true);
        }
    };

    window.deleteBooking = async (id) => {
        if (!confirm('ยืนยันการลบรายการนี้ใช่หรือไม่? ข้อมูลจะถูกลบถาวร')) {
            return;
        }

        try {
            const { error } = await supabaseClient
                .from('reservations')
                .delete()
                .eq('id', id);

            if (error) throw error;
            
            showToast('ลบรายการสำเร็จ');
            fetchReservations(); // Refresh data
        } catch (err) {
            console.error('Delete Error:', err);
            showToast('ลบรายการล้มเหลว: ' + err.message, true);
        }
    };

    // Function to fetch data from Supabase
    const fetchReservations = async () => {
        // Show Loading, Hide others
        loadingState.classList.remove('hidden');
        errorState.classList.add('hidden');
        emptyState.classList.add('hidden');
        reservationsList.classList.add('hidden');
        reservationsList.innerHTML = ''; // Clear old data

        try {
            const { data, error } = await supabaseClient
                .from('reservations')
                .select('*')
                .order('booking_date', { ascending: true })
                .order('time_slot', { ascending: true });

            if (error) {
                throw error;
            }

            loadingState.classList.add('hidden');

            if (!data || data.length === 0) {
                // No Data
                emptyState.classList.remove('hidden');
            } else {
                // Render Data as Cards
                data.forEach(booking => {
                    const card = document.createElement('div');
                    card.className = 'res-card';
                    
                    let statusClass = 'status-other';
                    let statusText = booking.status;
                    
                    if (statusText === 'Booked') statusClass = 'status-booked';
                    else if (statusText === 'arrived') statusClass = 'status-checkin';
                    else if (statusText === 'no_show') statusClass = 'status-noshow';
                    else if (statusText === 'cancelled') statusClass = 'status-cancel';

                    card.innerHTML = `
                        <div class="res-card-header">
                            <h3>${booking.customer_name}</h3>
                            <span class="status-badge ${statusClass}">${statusText}</span>
                        </div>
                        <div class="res-card-body">
                            <p><strong>เบอร์โทร:</strong> ${booking.phone_number}</p>
                            <p><strong>วันที่:</strong> ${formatDate(booking.booking_date)}</p>
                            <p><strong>เวลา:</strong> ${booking.time_slot}</p>
                            <p><strong>จำนวน:</strong> ${booking.guest_count} ท่าน</p>
                            ${booking.special_requests ? `<p class="notes"><strong>หมายเหตุ:</strong> ${booking.special_requests}</p>` : ''}
                        </div>
                        <div class="card-actions">
                            <button onclick="updateStatus('${booking.id}', 'arrived')" class="btn-action btn-checkin">เช็คอิน</button>
                            <button onclick="updateStatus('${booking.id}', 'no_show')" class="btn-action btn-noshow">No-show</button>
                            <button onclick="updateStatus('${booking.id}', 'cancelled')" class="btn-action btn-cancel">ยกเลิก</button>
                            <button onclick="deleteBooking('${booking.id}')" class="btn-action btn-delete">ลบ</button>
                        </div>
                        <div class="res-card-footer">
                            <small>อ้างอิง: ${booking.id.split('-')[0].toUpperCase()}</small>
                        </div>
                    `;
                    reservationsList.appendChild(card);
                });
                reservationsList.classList.remove('hidden');
            }

        } catch (err) {
            console.error('Fetch error:', err);
            loadingState.classList.add('hidden');
            errorMessageText.textContent = 'ไม่สามารถดึงข้อมูลได้: ' + (err.message || 'โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ต');
            errorState.classList.remove('hidden');
        }
    };

    // Initial fetch
    fetchReservations();

    // Refresh button event
    refreshBtn.addEventListener('click', fetchReservations);
});
