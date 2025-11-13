const { createClient } = require('@supabase/supabase-js');

// Supabase credentials from your .env file
const supabaseUrl = 'https://hejeieeequslwjxdzscs.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhlamVpZWVlcXVzbHdqeGR6c2NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5NjU5NTcsImV4cCI6MjA3MjU0MTk1N30.3nx2uewabmwEI6zrZZkrfJghS-uyiIqPqHbdaU_D20g';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  console.log('Testing Supabase connection...');
  
  try {
    // Test connection by querying the rooms table
    const { data, error, count } = await supabase
      .from('rooms')
      .select('count', { count: 'exact', head: true });
    
    if (error) {
      console.error('Error connecting to Supabase:', error);
      return;
    }
    
    console.log('Connection successful!');
    console.log('Rooms table exists. Row count:', count);
  } catch (err) {
    console.error('Error:', err);
  }
}

testConnection();