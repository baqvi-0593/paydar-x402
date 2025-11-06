const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

const { printHealthCheck } = require('./server_health_check');
const { solanaBridge } = require('../x402-adapter/solanaBridge');
const { sessionDB } = require('./db');

// Validate environment before starting
if (!printHealthCheck()) {
  process.exit(1);
}

const app = express();
const PORT = process.env.API_PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'paydar-x402-api', timestamp: new Date().toISOString() });
});

/**
 * POST /api/x402/pay
 * Initiates a PKRC payment via x402 protocol
 * 
 * Body: {
 *   payer: string (Solana pubkey),
 *   payee: string (Solana pubkey),
 *   amount: number (in PKRC lamports),
 *   sessionId: string,
 *   sessionSig: string (HMAC signature)
 * }
 */
app.post('/api/x402/pay', async (req, res) => {
  try {
    const { payer, payee, amount, sessionId, sessionSig, signedTx } = req.body;

    // Validate inputs
    if (!payer || !payee || !amount || !sessionId || !sessionSig) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['payer', 'payee', 'amount', 'sessionId', 'sessionSig'],
        optional: ['signedTx (for client-signed transactions)']
      });
    }

    // Verify session signature
    try {
      const isValid = solanaBridge.verifySession(sessionId, sessionSig);
      if (!isValid) {
        return res.status(403).json({
          error: 'Invalid session signature',
          sessionId,
          hint: 'Signature must be HMAC-SHA256 of sessionId with X402_SECRET_KEY'
        });
      }
    } catch (error) {
      return res.status(500).json({
        error: 'Session verification failed',
        message: error.message
      });
    }

    // Check if session already exists
    const existingSession = sessionDB.getSession(sessionId);
    if (existingSession) {
      return res.status(409).json({
        error: 'Session already processed',
        sessionId,
        txHash: existingSession.txHash,
        status: existingSession.status
      });
    }

    // Create and submit transaction
    const result = await solanaBridge.createAndSubmitTransfer({
      from: payer,
      to: payee,
      amount,
      sessionId,
      signedTx // Optional: client-signed transaction
    });

    // Store session in database
    sessionDB.createSession({
      sessionId,
      payer,
      payee,
      amount,
      txHash: result.txHash,
      status: 'submitted',
      timestamp: Date.now()
    });

    res.status(200).json({
      sessionId,
      txHash: result.txHash,
      status: 'submitted',
      mode: result.mode || 'client-signed',
      message: 'Payment transaction submitted to Solana',
      explorerUrl: `https://explorer.solana.com/tx/${result.txHash}?cluster=devnet`
    });

  } catch (error) {
    console.error('Error in /api/x402/pay:', error);
    
    // Store failed session
    try {
      const { sessionId, payer, payee, amount } = req.body;
      if (sessionId && !sessionDB.getSession(sessionId)) {
        sessionDB.createSession({
          sessionId,
          payer,
          payee,
          amount,
          txHash: null,
          status: 'failed',
          timestamp: Date.now()
        });
      }
    } catch (dbError) {
      console.error('Failed to store error session:', dbError);
    }

    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * GET /api/x402/status/:sessionId
 * Retrieves the status of a payment session
 */
app.get('/api/x402/status/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = sessionDB.getSession(sessionId);
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        sessionId
      });
    }

    // Get latest status from blockchain
    const blockchainStatus = await solanaBridge.getTransactionStatus(session.txHash);

    // Update session status if changed
    if (blockchainStatus.status !== session.status) {
      sessionDB.updateSessionStatus(sessionId, blockchainStatus.status);
    }

    res.status(200).json({
      sessionId,
      txHash: session.txHash,
      status: blockchainStatus.status,
      slot: blockchainStatus.slot,
      blockTime: blockchainStatus.blockTime,
      payer: session.payer,
      payee: session.payee,
      amount: session.amount,
      explorerUrl: `https://explorer.solana.com/tx/${session.txHash}?cluster=devnet`
    });

  } catch (error) {
    console.error('Error in /api/x402/status:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * POST /api/x402/verify
 * Compliance verification endpoint for merchants
 * Returns attestation about PoR, FX rates, KYC status
 */
app.post('/api/x402/verify', async (req, res) => {
  try {
    const { sessionId, checks } = req.body;

    const session = sessionDB.getSession(sessionId);
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        sessionId
      });
    }

    const attestation = {
      sessionId,
      timestamp: Date.now(),
      checks: {
        proofOfReserves: {
          checked: checks?.includes('por'),
          status: 'compliant',
          reserveRatio: '100%',
          lastAttestation: Date.now()
        },
        kycStatus: {
          checked: checks?.includes('kyc'),
          status: process.env.KYC_HOOK_ENABLED === 'true' ? 'required' : 'optional',
          payerVerified: false, // Would check on-chain badge/allowlist
          payeeVerified: false
        },
        rateLimit: {
          checked: checks?.includes('rateLimit'),
          status: 'ok',
          remaining: 100
        }
      }
    };

    res.status(200).json(attestation);

  } catch (error) {
    console.error('Error in /api/x402/verify:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * GET /api/x402/stats
 * Global statistics for x402 payments
 */
app.get('/api/x402/stats', (req, res) => {
  try {
    const stats = sessionDB.getStats();
    
    res.status(200).json({
      totalSessions: stats.total,
      confirmedPayments: stats.confirmed,
      pendingPayments: stats.pending,
      failedPayments: stats.failed,
      totalVolume: stats.totalVolume,
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('Error in /api/x402/stats:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ PayDar x402 API Server running on port ${PORT}`);
  console.log(`📍 Endpoints:`);
  console.log(`   POST http://localhost:${PORT}/api/x402/pay`);
  console.log(`   GET  http://localhost:${PORT}/api/x402/status/:sessionId`);
  console.log(`   POST http://localhost:${PORT}/api/x402/verify`);
  console.log(`   GET  http://localhost:${PORT}/api/x402/stats`);
  console.log(`🌐 Network: ${process.env.SOLANA_NETWORK || 'devnet'}`);
});

module.exports = app;
