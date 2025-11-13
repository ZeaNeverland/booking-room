const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://hejeieeequslwjxdzscs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhlamVpZWVlcXVzbHdqeGR6c2NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5NjU5NTcsImV4cCI6MjA3MjU0MTk1N30.3nx2uewabmwEI6zrZZkrfJghS-uyiIqPqHbdaU_D20g';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRooms() {
    console.log('Testing rooms data from Supabase...\n');
    
    try {
        // Test rooms table
        console.log('=== Testing ROOMS table ===');
        const { data: rooms, error: roomsError } = await supabase
            .from('rooms')
            .select('*')
            .limit(3);

        if (roomsError) {
            console.error('Error fetching rooms:', roomsError);
        } else {
            console.log(`Rooms found: ${rooms.length}`);
            console.log('Sample room:', JSON.stringify(rooms[0], null, 2));
        }

        // Test classes table
        console.log('\n=== Testing CLASSES table ===');
        const { data: classes, error: classesError } = await supabase
            .from('classes')
            .select('*')
            .limit(3);

        if (classesError) {
            console.error('Error fetching classes:', classesError);
        } else {
            console.log(`Classes found: ${classes.length}`);
            console.log('Sample class:', JSON.stringify(classes[0], null, 2));
        }

        // Get all rooms data
        console.log('\n=== All ROOMS ===');
        const { data: allRooms, error: allRoomsError } = await supabase
            .from('rooms')
            .select('*')
            .order('name');

        if (!allRoomsError && allRooms) {
            console.log(`Total rooms: ${allRooms.length}`);
            allRooms.forEach((room, idx) => {
                if (idx < 10) { // Show first 10
                    console.log(`  ${idx + 1}. ${room.name} - ${room.description || 'No description'}`);
                }
            });
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

testRooms();
