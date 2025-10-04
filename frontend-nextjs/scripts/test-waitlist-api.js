/**
 * Test script for the waitlist API endpoint
 * Run with: node scripts/test-waitlist-api.js
 */

const testEmail = 'test@example.com';
const apiUrl = 'http://localhost:3000/api/waitlist';

async function testWaitlistAPI() {
  console.log('🧪 Testing Waitlist API...\n');

  try {
    // Test 1: Valid email signup
    console.log('Test 1: Valid email signup');
    const response1 = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testEmail,
        source: 'test-script',
        metadata: { test: true }
      }),
    });

    const result1 = await response1.json();
    console.log('Status:', response1.status);
    console.log('Response:', result1);
    console.log('✅ Valid email signup test completed\n');

    // Test 2: Duplicate email (should return 409)
    console.log('Test 2: Duplicate email signup');
    const response2 = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testEmail,
        source: 'test-script-duplicate',
      }),
    });

    const result2 = await response2.json();
    console.log('Status:', response2.status);
    console.log('Response:', result2);
    console.log('✅ Duplicate email test completed\n');

    // Test 3: Invalid email format
    console.log('Test 3: Invalid email format');
    const response3 = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'invalid-email',
        source: 'test-script',
      }),
    });

    const result3 = await response3.json();
    console.log('Status:', response3.status);
    console.log('Response:', result3);
    console.log('✅ Invalid email test completed\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  testWaitlistAPI();
}

module.exports = { testWaitlistAPI };
