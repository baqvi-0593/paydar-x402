/**
 * x402 API Integration Tests
 * Tests the complete payment flow: session creation → payment → status check
 */

const crypto = require('crypto');

// Test configuration
const API_BASE = process.env.API_BASE || 'http://localhost:3001';
const X402_SECRET = process.env.X402_SECRET_KEY || 'paydar-x402-dev-secret-key-2025';

// Helper: Generate session signature
function generateSessionSignature(sessionId) {
  const hmac = crypto.createHmac('sha256', X402_SECRET);
  hmac.update(sessionId);
  return hmac.digest('hex');
}

// Helper: Make API request
async function apiRequest(endpoint, method = 'GET', body = null) {
  const url = `${API_BASE}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const data = await response.json();

  return {
    status: response.status,
    data
  };
}

// Test 1: Health Check
async function testHealthCheck() {
  console.log('\n🧪 Test 1: Health Check');
  const result = await apiRequest('/health');
  
  if (result.status === 200 && result.data.status === 'ok') {
    console.log('✅ PASS: API is healthy');
    return true;
  } else {
    console.log('❌ FAIL: API health check failed');
    return false;
  }
}

// Test 2: Payment Submission (Happy Path)
async function testPaymentSubmission() {
  console.log('\n🧪 Test 2: Payment Submission (Happy Path)');
  
  const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const sessionSig = generateSessionSignature(sessionId);

  const paymentData = {
    payer: 'DemoPayerPubkey1111111111111111111111111111',
    payee: 'DemoPayeePubkey1111111111111111111111111111',
    amount: 1000000, // 0.001 SOL in lamports
    sessionId,
    sessionSig
  };

  const result = await apiRequest('/api/x402/pay', 'POST', paymentData);

  if (result.status === 200 && result.data.txHash) {
    console.log('✅ PASS: Payment submitted successfully');
    console.log(`   Session ID: ${result.data.sessionId}`);
    console.log(`   TX Hash: ${result.data.txHash}`);
    return { success: true, sessionId, txHash: result.data.txHash };
  } else {
    console.log('❌ FAIL: Payment submission failed');
    console.log('   Response:', result.data);
    return { success: false };
  }
}

// Test 3: Invalid Session Signature
async function testInvalidSignature() {
  console.log('\n🧪 Test 3: Invalid Session Signature');
  
  const sessionId = `session-${Date.now()}-invalid`;
  const invalidSig = 'invalid-signature-' + Math.random().toString(36);

  const paymentData = {
    payer: 'DemoPayerPubkey1111111111111111111111111111',
    payee: 'DemoPayeePubkey1111111111111111111111111111',
    amount: 1000000,
    sessionId,
    sessionSig: invalidSig
  };

  const result = await apiRequest('/api/x402/pay', 'POST', paymentData);

  if (result.status === 403 && result.data.error === 'Invalid session signature') {
    console.log('✅ PASS: Invalid signature correctly rejected');
    return true;
  } else {
    console.log('❌ FAIL: Should reject invalid signature');
    return false;
  }
}

// Test 4: Status Check
async function testStatusCheck(sessionId) {
  console.log('\n🧪 Test 4: Status Check');
  
  if (!sessionId) {
    console.log('⏭️  SKIP: No session ID from previous test');
    return false;
  }

  const result = await apiRequest(`/api/x402/status/${sessionId}`);

  if (result.status === 200 && result.data.sessionId === sessionId) {
    console.log('✅ PASS: Status retrieved successfully');
    console.log(`   Status: ${result.data.status}`);
    console.log(`   TX Hash: ${result.data.txHash}`);
    return true;
  } else {
    console.log('❌ FAIL: Status check failed');
    return false;
  }
}

// Test 5: Duplicate Session Prevention
async function testDuplicateSession(sessionId, sessionSig) {
  console.log('\n🧪 Test 5: Duplicate Session Prevention');
  
  if (!sessionId || !sessionSig) {
    console.log('⏭️  SKIP: No session data from previous test');
    return false;
  }

  const paymentData = {
    payer: 'DemoPayerPubkey1111111111111111111111111111',
    payee: 'DemoPayeePubkey1111111111111111111111111111',
    amount: 1000000,
    sessionId,
    sessionSig
  };

  const result = await apiRequest('/api/x402/pay', 'POST', paymentData);

  if (result.status === 409 && result.data.error === 'Session already processed') {
    console.log('✅ PASS: Duplicate session correctly prevented');
    return true;
  } else {
    console.log('❌ FAIL: Should prevent duplicate sessions');
    return false;
  }
}

// Test 6: Stats Endpoint
async function testStatsEndpoint() {
  console.log('\n🧪 Test 6: Stats Endpoint');
  
  const result = await apiRequest('/api/x402/stats');

  if (result.status === 200 && typeof result.data.totalSessions === 'number') {
    console.log('✅ PASS: Stats endpoint working');
    console.log(`   Total Sessions: ${result.data.totalSessions}`);
    console.log(`   Confirmed: ${result.data.confirmedPayments}`);
    console.log(`   Pending: ${result.data.pendingPayments}`);
    return true;
  } else {
    console.log('❌ FAIL: Stats endpoint failed');
    return false;
  }
}

// Test 7: Compliance Verification
async function testComplianceVerify(sessionId) {
  console.log('\n🧪 Test 7: Compliance Verification');
  
  if (!sessionId) {
    console.log('⏭️  SKIP: No session ID from previous test');
    return false;
  }

  const verifyData = {
    sessionId,
    checks: ['por', 'kyc', 'rateLimit']
  };

  const result = await apiRequest('/api/x402/verify', 'POST', verifyData);

  if (result.status === 200 && result.data.checks) {
    console.log('✅ PASS: Compliance verification working');
    console.log(`   PoR Status: ${result.data.checks.proofOfReserves.status}`);
    console.log(`   KYC Status: ${result.data.checks.kycStatus.status}`);
    return true;
  } else {
    console.log('❌ FAIL: Compliance verification failed');
    return false;
  }
}

// Run all tests
async function runTests() {
  console.log('🚀 Starting x402 API Integration Tests');
  console.log(`📍 API Base: ${API_BASE}`);
  console.log('=' .repeat(60));

  const results = [];
  let sessionData = {};

  try {
    // Test 1: Health Check
    results.push(await testHealthCheck());

    // Test 2: Payment Submission
    const payment = await testPaymentSubmission();
    results.push(payment.success);
    if (payment.success) {
      sessionData = {
        sessionId: payment.sessionId,
        sessionSig: generateSessionSignature(payment.sessionId)
      };
    }

    // Test 3: Invalid Signature
    results.push(await testInvalidSignature());

    // Test 4: Status Check
    results.push(await testStatusCheck(sessionData.sessionId));

    // Test 5: Duplicate Session
    results.push(await testDuplicateSession(sessionData.sessionId, sessionData.sessionSig));

    // Test 6: Stats Endpoint
    results.push(await testStatsEndpoint());

    // Test 7: Compliance Verification
    results.push(await testComplianceVerify(sessionData.sessionId));

  } catch (error) {
    console.error('\n❌ Test suite error:', error.message);
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  const passed = results.filter(r => r === true).length;
  const total = results.length;
  console.log(`\n📊 Test Results: ${passed}/${total} passed`);
  
  if (passed === total) {
    console.log('🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log('⚠️  Some tests failed');
    process.exit(1);
  }
}

// Execute if run directly
if (require.main === module) {
  runTests().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}

module.exports = { runTests, generateSessionSignature };
