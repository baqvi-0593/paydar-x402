#!/bin/bash

# Paydar PKRC Mainnet Deployment Script
# This script deploys the PKRC token and vault programs to Solana mainnet

set -e

echo "=================================================="
echo "  PKRC Mainnet Deployment Script"
echo "=================================================="
echo ""

# Check Solana CLI is installed
if ! command -v solana &> /dev/null; then
    echo "Error: Solana CLI not found. Please install it first."
    exit 1
fi

# Check Anchor CLI is installed
if ! command -v anchor &> /dev/null; then
    echo "Error: Anchor CLI not found. Please install it first."
    exit 1
fi

# Verify network is mainnet
NETWORK=$(solana config get | grep "RPC URL" | awk '{print $3}')
echo "Current network: $NETWORK"
echo ""

read -p "Are you sure you want to deploy to MAINNET? (yes/no): " confirm
if [ "$confirm" != "yes" ]; then
    echo "Deployment cancelled."
    exit 0
fi

# Check wallet balance
BALANCE=$(solana balance | awk '{print $1}')
echo "Wallet balance: $BALANCE SOL"

if (( $(echo "$BALANCE < 5" | bc -l) )); then
    echo "Warning: Low balance. You need at least 5 SOL for deployment."
    exit 1
fi

echo ""
echo "Building programs..."
anchor build

echo ""
echo "Running tests..."
anchor test --skip-local-validator

echo ""
echo "Deploying PKRC Token Program..."
PKRC_TOKEN_ID=$(solana program deploy target/deploy/pkrc_token.so --program-id target/deploy/pkrc_token-keypair.json | grep "Program Id" | awk '{print $3}')
echo "PKRC Token Program deployed: $PKRC_TOKEN_ID"

echo ""
echo "Deploying PKRC Vault Program..."
PKRC_VAULT_ID=$(solana program deploy target/deploy/pkrc_vault.so --program-id target/deploy/pkrc_vault-keypair.json | grep "Program Id" | awk '{print $3}')
echo "PKRC Vault Program deployed: $PKRC_VAULT_ID"

echo ""
echo "=================================================="
echo "  Deployment Complete!"
echo "=================================================="
echo ""
echo "PKRC Token Program ID: $PKRC_TOKEN_ID"
echo "PKRC Vault Program ID: $PKRC_VAULT_ID"
echo ""
echo "Update these IDs in:"
echo "  - Anchor.toml [programs.mainnet] section"
echo "  - Frontend config files (src/config/vault.ts)"
echo ""
echo "Next steps:"
echo "  1. Initialize PKRC token mint"
echo "  2. Initialize vault configuration"
echo "  3. Register collateral types (SOL, USDC, etc.)"
echo "  4. Update frontend with new program IDs"
echo "  5. Test on mainnet with small amounts first"
echo ""
