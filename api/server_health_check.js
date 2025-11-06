/**
 * Startup Health Check for x402 API Server
 * Validates all required environment variables and configurations
 */

function validateEnvironment() {
  const errors = [];
  const warnings = [];

  // Required environment variables
  const required = {
    'X402_SECRET_KEY': process.env.X402_SECRET_KEY,
    'SOLANA_RPC_URL': process.env.SOLANA_RPC_URL
  };

  // Optional but recommended
  const optional = {
    'SOLANA_PRIVATE_KEY': process.env.SOLANA_PRIVATE_KEY,
    'PKRC_MINT': process.env.PKRC_MINT,
    'API_PORT': process.env.API_PORT
  };

  // Check required
  for (const [key, value] of Object.entries(required)) {
    if (!value) {
      errors.push(`❌ Missing required env var: ${key}`);
    } else {
      console.log(`✅ ${key}: configured`);
    }
  }

  // Check optional
  for (const [key, value] of Object.entries(optional)) {
    if (!value) {
      warnings.push(`⚠️  Optional env var not set: ${key}`);
    } else {
      console.log(`✅ ${key}: configured`);
    }
  }

  // Validate X402_SECRET_KEY length
  if (required.X402_SECRET_KEY && required.X402_SECRET_KEY.length < 16) {
    warnings.push('⚠️  X402_SECRET_KEY should be at least 16 characters for security');
  }

  return { errors, warnings };
}

function printHealthCheck() {
  console.log('\n🔍 PayDar x402 API - Environment Health Check');
  console.log('='.repeat(60));

  const { errors, warnings } = validateEnvironment();

  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    warnings.forEach(w => console.log(`   ${w}`));
  }

  if (errors.length > 0) {
    console.log('\n❌ Errors:');
    errors.forEach(e => console.log(`   ${e}`));
    console.log('\n🛑 Cannot start server with missing required configuration');
    console.log('   Please check api/.env.example for required variables\n');
    return false;
  }

  console.log('\n✅ All required configuration present');
  console.log('='.repeat(60) + '\n');
  return true;
}

module.exports = { validateEnvironment, printHealthCheck };
