const { 
  Connection, 
  PublicKey, 
  Transaction, 
  SystemProgram, 
  Keypair,
  LAMPORTS_PER_SOL
} = require('@solana/web3.js');
const crypto = require('crypto');
require('dotenv').config();

// Solana connection
const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
  'confirmed'
);

// Load server keypair (for signing transactions)
let serverKeypair;
try {
  if (process.env.SOLANA_PRIVATE_KEY) {
    // Parse base58 private key
    const bs58 = require('bs58');
    const secretKey = bs58.decode(process.env.SOLANA_PRIVATE_KEY);
    serverKeypair = Keypair.fromSecretKey(secretKey);
  } else {
    console.warn('⚠️  No SOLANA_PRIVATE_KEY found, using temporary keypair');
    serverKeypair = Keypair.generate();
  }
} catch (error) {
  console.error('Error loading server keypair:', error.message);
  serverKeypair = Keypair.generate();
}

// PKRC Token configuration (from main app)
const PKRC_MINT = new PublicKey(
  process.env.PKRC_MINT || 'PKRC11111111111111111111111111111111111111'
);

/**
 * Solana Bridge for x402 Protocol
 * Handles session verification, transaction creation, and status tracking
 */
const solanaBridge = {
  
  /**
   * Verify x402 session signature using HMAC
   * @param {string} sessionId - Unique session identifier
   * @param {string} sessionSig - HMAC signature to verify
   * @returns {boolean} - True if signature is valid
   */
  verifySession: (sessionId, sessionSig) => {
    try {
      const secret = process.env.X402_SECRET_KEY;
      
      if (!secret) {
        console.error('❌ X402_SECRET_KEY not configured in environment');
        throw new Error('X402_SECRET_KEY not configured');
      }

      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(sessionId);
      const expectedSig = hmac.digest('hex');
      
      const isValid = expectedSig === sessionSig;
      
      if (!isValid) {
        console.warn(`⚠️  Invalid session signature for ${sessionId}`);
      }
      
      return isValid;
    } catch (error) {
      console.error('Session verification error:', error);
      return false;
    }
  },

  /**
   * Generate session signature (for testing/client use)
   * @param {string} sessionId - Session ID to sign
   * @returns {string} - HMAC signature
   */
  generateSessionSignature: (sessionId) => {
    const secret = process.env.X402_SECRET_KEY;
    
    if (!secret) {
      throw new Error('X402_SECRET_KEY not configured');
    }
    
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(sessionId);
    return hmac.digest('hex');
  },

  /**
   * Create and submit a PKRC transfer transaction
   * @param {Object} params
   * @param {string} params.from - Payer's public key
   * @param {string} params.to - Payee's public key
   * @param {number} params.amount - Amount in lamports
   * @param {string} params.sessionId - x402 session ID
   * @param {string} params.signedTx - (Optional) Pre-signed transaction as base64
   * @returns {Promise<Object>} - Transaction result with txHash or unsigned tx
   */
  createAndSubmitTransfer: async ({ from, to, amount, sessionId, signedTx }) => {
    try {
      const fromPubkey = new PublicKey(from);
      const toPubkey = new PublicKey(to);

      // If client provided signed transaction, submit it directly
      if (signedTx) {
        const txBuffer = Buffer.from(signedTx, 'base64');
        
        const signature = await connection.sendRawTransaction(txBuffer, {
          skipPreflight: false,
          preflightCommitment: 'confirmed'
        });

        console.log(`✅ Signed transaction submitted: ${signature}`);
        console.log(`   Session: ${sessionId}`);
        console.log(`   Amount: ${amount} lamports`);

        return {
          txHash: signature,
          sessionId,
          status: 'submitted'
        };
      }

      // Otherwise, for DEMO purposes, use server-funded transfer
      // In production, client should always provide signed transaction
      console.warn('⚠️  Using server-funded demo transfer (not production-ready)');

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: serverKeypair.publicKey, // Server pays from its own funds
          toPubkey,
          lamports: amount
        })
      );

      // Get latest blockhash
      const { blockhash } = await connection.getLatestBlockhash('confirmed');
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = serverKeypair.publicKey;

      // Server signs since it's paying
      transaction.sign(serverKeypair);

      // Send transaction
      const signature = await connection.sendRawTransaction(transaction.serialize(), {
        skipPreflight: false,
        preflightCommitment: 'confirmed'
      });

      console.log(`✅ Server-funded transaction submitted: ${signature}`);
      console.log(`   Session: ${sessionId}`);
      console.log(`   Amount: ${amount} lamports to ${to.slice(0, 8)}...`);

      return {
        txHash: signature,
        sessionId,
        status: 'submitted',
        mode: 'server-funded-demo'
      };

    } catch (error) {
      console.error('Transfer error:', error);
      throw new Error(`Failed to create transfer: ${error.message}`);
    }
  },

  /**
   * Create an unsigned transaction for client to sign
   * This is the proper x402 flow: server prepares, client signs, server submits
   * @param {Object} params
   * @returns {Promise<Object>} - Unsigned transaction details
   */
  prepareUnsignedTransaction: async ({ from, to, amount }) => {
    try {
      const fromPubkey = new PublicKey(from);
      const toPubkey = new PublicKey(to);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports: amount
        })
      );

      const { blockhash } = await connection.getLatestBlockhash('confirmed');
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = fromPubkey;

      // Serialize unsigned transaction
      const serialized = transaction.serialize({
        requireAllSignatures: false,
        verifySignatures: false
      });

      return {
        transaction: serialized.toString('base64'),
        blockhash,
        message: 'Client must sign and return via signedTx parameter'
      };

    } catch (error) {
      console.error('Error preparing transaction:', error);
      throw new Error(`Failed to prepare transaction: ${error.message}`);
    }
  },

  /**
   * Get transaction status from blockchain
   * @param {string} txHash - Transaction signature
   * @returns {Promise<Object>} - Status info
   */
  getTransactionStatus: async (txHash) => {
    try {
      const status = await connection.getSignatureStatus(txHash);
      
      if (!status || !status.value) {
        return {
          status: 'pending',
          slot: null,
          blockTime: null
        };
      }

      const confirmationStatus = status.value.confirmationStatus;
      const err = status.value.err;

      let finalStatus = 'pending';
      if (err) {
        finalStatus = 'failed';
      } else if (confirmationStatus === 'confirmed' || confirmationStatus === 'finalized') {
        finalStatus = 'confirmed';
      }

      // Get block time if transaction is confirmed
      let blockTime = null;
      if (finalStatus === 'confirmed') {
        try {
          const tx = await connection.getTransaction(txHash, {
            commitment: 'confirmed',
            maxSupportedTransactionVersion: 0
          });
          blockTime = tx?.blockTime || null;
        } catch (e) {
          console.warn('Could not fetch block time:', e.message);
        }
      }

      return {
        status: finalStatus,
        slot: status.value.slot,
        blockTime,
        confirmations: status.value.confirmations
      };

    } catch (error) {
      console.error('Status check error:', error);
      return {
        status: 'unknown',
        slot: null,
        blockTime: null,
        error: error.message
      };
    }
  },

  /**
   * Get server public key
   */
  getServerPublicKey: () => {
    return serverKeypair.publicKey.toBase58();
  },

  /**
   * Get connection info
   */
  getConnectionInfo: () => {
    return {
      rpcUrl: connection.rpcEndpoint,
      commitment: connection.commitment,
      serverPubkey: serverKeypair.publicKey.toBase58()
    };
  }
};

module.exports = { solanaBridge, connection, serverKeypair };
