# x402 Integration Tests

## Overview
This test suite validates the x402 payment protocol integration with PayDar PKRC stablecoin on Solana.

## Test Coverage

### 1. Health Check
- Verifies API server is running and responsive
- Endpoint: `GET /health`

### 2. Payment Submission (Happy Path)
- Creates a valid x402 payment session
- Submits PKRC transfer transaction
- Validates transaction hash returned
- Endpoint: `POST /api/x402/pay`

### 3. Invalid Session Signature
- Tests rejection of invalid HMAC signatures
- Ensures security of session validation
- Expected: 403 Forbidden response

### 4. Status Check
- Retrieves payment status by session ID
- Checks blockchain confirmation status
- Endpoint: `GET /api/x402/status/:sessionId`

### 5. Duplicate Session Prevention
- Ensures same session ID cannot be reused
- Prevents double-spending attacks
- Expected: 409 Conflict response

### 6. Stats Endpoint
- Validates global statistics tracking
- Shows total/confirmed/pending/failed payments
- Endpoint: `GET /api/x402/stats`

### 7. Compliance Verification
- Tests PoR (Proof of Reserves) attestation
- Checks KYC status integration
- Endpoint: `POST /api/x402/verify`

## Running Tests

### Prerequisites
```bash
# 1. Start the API server
cd api
npm run dev

# 2. Ensure Solana devnet is accessible
# 3. Check .env configuration
```

### Execute Tests
```bash
# From project root
cd tests/x402
node test_x402_api.js
```

### With Custom API URL
```bash
API_BASE=http://localhost:3001 node test_x402_api.js
```

## Expected Output

```
🚀 Starting x402 API Integration Tests
📍 API Base: http://localhost:3001
============================================================

🧪 Test 1: Health Check
✅ PASS: API is healthy

🧪 Test 2: Payment Submission (Happy Path)
✅ PASS: Payment submitted successfully
   Session ID: session-1234567890-abc123
   TX Hash: 5Kx...abc

🧪 Test 3: Invalid Session Signature
✅ PASS: Invalid signature correctly rejected

🧪 Test 4: Status Check
✅ PASS: Status retrieved successfully
   Status: submitted
   TX Hash: 5Kx...abc

🧪 Test 5: Duplicate Session Prevention
✅ PASS: Duplicate session correctly prevented

🧪 Test 6: Stats Endpoint
✅ PASS: Stats endpoint working
   Total Sessions: 1
   Confirmed: 0
   Pending: 1

🧪 Test 7: Compliance Verification
✅ PASS: Compliance verification working
   PoR Status: compliant
   KYC Status: optional

============================================================

📊 Test Results: 7/7 passed
🎉 All tests passed!
```

## Integration with CI/CD

Add to your CI pipeline:

```yaml
# .github/workflows/test.yml
- name: Test x402 API
  run: |
    cd api && npm run dev &
    sleep 5
    cd tests/x402 && node test_x402_api.js
```

## Troubleshooting

### Connection Refused
- Ensure API server is running on port 3001
- Check firewall settings

### Invalid Signature Errors
- Verify X402_SECRET_KEY matches in .env and test
- Check HMAC generation algorithm

### Transaction Failures
- Ensure server has SOL for transaction fees
- Verify Solana devnet RPC is accessible
- Check SOLANA_PRIVATE_KEY is valid

## Security Notes

⚠️ **Important**: These tests use a dev secret key. Never use this in production.

- Rotate X402_SECRET_KEY regularly in production
- Use hardware wallets or KMS for SOLANA_PRIVATE_KEY
- Enable rate limiting on endpoints
- Log all payment sessions for audit trail
