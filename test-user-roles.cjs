// Test script untuk verify user roles di Supabase
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ VITE_SUPABASE_URL atau VITE_SUPABASE_ANON_KEY tidak ditemukan!');
  console.log('Pastikan file .env sudah ada dan berisi:');
  console.log('VITE_SUPABASE_URL=your_supabase_url');
  console.log('VITE_SUPABASE_ANON_KEY=your_supabase_anon_key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUserRole(email) {
  console.log(`\n🔍 Checking role for: ${email}`);
  
  try {
    // Try to sign in
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: email,
      password: 'test123' // Ganti dengan password yang benar
    });

    if (authError) {
      console.error('❌ Login failed:', authError.message);
      return;
    }

    const user = authData.user;
    console.log('\n✅ Login successful!');
    console.log('📧 Email:', user.email);
    console.log('🆔 User ID:', user.id);
    console.log('👤 Name:', user.user_metadata?.name || 'N/A');
    console.log('🎭 Role:', user.user_metadata?.role || 'N/A');
    console.log('\n📦 Full metadata:', JSON.stringify(user.user_metadata, null, 2));

    // Sign out
    await supabase.auth.signOut();
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

async function listAllUsers() {
  console.log('\n📋 Listing all users (requires admin access)...\n');
  
  // Note: This requires service role key, not anon key
  // You need to run this query in Supabase SQL Editor instead:
  console.log('Run this query in Supabase SQL Editor:');
  console.log(`
SELECT 
  email, 
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'name' as name,
  created_at
FROM auth.users
ORDER BY created_at DESC;
  `);
}

// Main execution
async function main() {
  console.log('🚀 User Role Test Script');
  console.log('========================\n');

  // Test specific user
  await checkUserRole('rainazariaminerva@gmail.com');

  // Show how to list all users
  await listAllUsers();

  console.log('\n✅ Test completed!');
  process.exit(0);
}

main();
