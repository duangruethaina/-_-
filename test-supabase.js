const { createClient } = require('@supabase/supabase-js');

// Supabase Configuration
const SUPABASE_URL = 'https://mzcnibjrkmwiqzcrplul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16Y25pYmpya213aXF6Y3JwbHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDgzMjMsImV4cCI6MjA5NzU4NDMyM30.lOoIhKTrAxfxmWcoaw_1RYLI6ETFifMsSskIt19glSc';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testSupabase() {
    console.log('Testing Supabase Connection...');

    const dummyBooking = {
        customer_name: 'Test Node User',
        phone_number: '0899999999',
        booking_date: '2026-06-25',
        time_slot: '10:00 - 11:30 น.',
        guest_count: 2,
        special_requests: 'Testing via Node script'
    };

    console.log('Inserting dummy booking:', dummyBooking);

    try {
        const { data, error } = await supabase
            .from('reservations')
            .insert([dummyBooking])
            .select();

        if (error) {
            console.error('❌ Error inserting data:', error.message);
            return;
        }

        console.log('✅ Success! Inserted Data:', data);
        console.log('=============================================');
        console.log('Fetching back the inserted row...');

        const { data: fetchedData, error: fetchError } = await supabase
            .from('reservations')
            .select('*')
            .eq('id', data[0].id);

        if (fetchError) {
            console.error('❌ Error fetching data:', fetchError.message);
            return;
        }

        console.log('✅ Successfully fetched:', fetchedData);
        
    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

testSupabase();
