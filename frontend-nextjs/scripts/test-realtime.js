#!/usr/bin/env node

/**
 * Test script to verify Supabase realtime setup
 * Run with: node scripts/test-realtime.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRealtimeSetup() {
  console.log('🧪 Testing Supabase Realtime Setup...\n');

  try {
    // Test 1: Check if we can connect to Supabase
    console.log('1. Testing Supabase connection...');
    const { data, error } = await supabase.from('pantry_items').select('count').limit(1);
    if (error) {
      console.error('❌ Failed to connect to Supabase:', error.message);
      return;
    }
    console.log('✅ Successfully connected to Supabase\n');

    // Test 2: Check if realtime is enabled for pantry_items
    console.log('2. Testing realtime subscription for pantry_items...');
    const pantryChannel = supabase
      .channel('test_pantry_realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'pantry_items'
      }, (payload) => {
        console.log('✅ Received pantry_items realtime event:', payload.eventType);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Successfully subscribed to pantry_items realtime');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Failed to subscribe to pantry_items realtime');
        }
      });

    // Test 3: Check if realtime is enabled for shopping_lists
    console.log('3. Testing realtime subscription for shopping_lists...');
    const shoppingChannel = supabase
      .channel('test_shopping_realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'shopping_lists'
      }, (payload) => {
        console.log('✅ Received shopping_lists realtime event:', payload.eventType);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Successfully subscribed to shopping_lists realtime');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Failed to subscribe to shopping_lists realtime');
        }
      });

    // Test 4: Check if realtime is enabled for shopping_list_items
    console.log('4. Testing realtime subscription for shopping_list_items...');
    const itemsChannel = supabase
      .channel('test_items_realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'shopping_list_items'
      }, (payload) => {
        console.log('✅ Received shopping_list_items realtime event:', payload.eventType);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Successfully subscribed to shopping_list_items realtime');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Failed to subscribe to shopping_list_items realtime');
        }
      });

    // Wait a bit for subscriptions to establish
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Clean up
    supabase.removeChannel(pantryChannel);
    supabase.removeChannel(shoppingChannel);
    supabase.removeChannel(itemsChannel);

    console.log('\n🎉 Realtime setup test completed!');
    console.log('\nNext steps:');
    console.log('1. Run "npm run dev" to start the development server');
    console.log('2. Open two browser tabs to test multi-tab synchronization');
    console.log('3. Make changes in one tab and watch for updates in the other');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testRealtimeSetup();
