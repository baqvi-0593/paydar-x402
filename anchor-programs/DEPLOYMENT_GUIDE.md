# PKRC Smart Contract Deployment Guide

## ⚠️ CRITICAL: DO NOT USE FOR MAINNET

**This deployment guide is a TEMPLATE showing the deployment process.**

**The smart contracts are INCOMPLETE and NOT safe for production use.**

### Required Before ANY Deployment:

1. ❌ Implement vault-to-token CPI (currently missing)
2. ❌ Integrate real oracle pricing (currently hardcoded $100)
3. ❌ Add proper authorization for vault program CPI
4. ❌ Complete all TODOs in source code
5. ❌ Professional security audit
6. ❌ Extensive devnet testing

**See `SECURITY_WARNINGS.md` for complete checklist**

---

## 🚀 Theoretical Mainnet Deployment Process

If all critical components were completed (they are NOT), this would be the process:

---

## Prerequisites

### 1. **Install Required Tools**

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Install Anchor CLI
cargo install --git https://github.com/coral-xyz/anchor anchor-cli --locked
```

### 2. **Set Up Mainnet Wallet**

```bash
# Create new wallet or import existing
solana-keygen new --outfile ~/.config/solana/mainnet-wallet.json

# Set Solana to mainnet
solana config set --url https://api.mainnet-beta.solana.com

# Set wallet
solana config set --keypair ~/.config/solana/mainnet-wallet.json

# Check balance (you need at least 5 SOL for deployment)
solana balance
```

### 3. **Fund Your Wallet**

Send at least **5 SOL** to your deployment wallet:
```bash
solana address
```

---

## Build & Test

### 1. **Build Programs**

```bash
cd anchor-programs
anchor build
```

This creates:
- `target/deploy/pkrc_token.so` - PKRC Token Program
- `target/deploy/pkrc_vault.so` - Vault Program

### 2. **Run Tests (Devnet)**

```bash
# Switch to devnet for testing
solana config set --url https://api.devnet.solana.com

# Get devnet SOL
solana airdrop 2

# Run tests
anchor test
```

### 3. **Verify Build**

```bash
# Check program sizes
ls -lh target/deploy/*.so

# Estimate deployment costs
solana program show target/deploy/pkrc_token.so
solana program show target/deploy/pkrc_vault.so
```

---

## Mainnet Deployment

### 1. **Switch to Mainnet**

```bash
solana config set --url https://api.mainnet-beta.solana.com
solana balance  # Verify you have enough SOL
```

### 2. **Deploy Programs**

#### Option A: Automated Script

```bash
chmod +x deploy-mainnet.sh
./deploy-mainnet.sh
```

#### Option B: Manual Deployment

```bash
# Deploy PKRC Token Program
solana program deploy \
  target/deploy/pkrc_token.so \
  --program-id target/deploy/pkrc_token-keypair.json

# Deploy PKRC Vault Program
solana program deploy \
  target/deploy/pkrc_vault.so \
  --program-id target/deploy/pkrc_vault-keypair.json
```

### 3. **Save Program IDs**

After deployment, save the program IDs:

```bash
# PKRC Token Program
export PKRC_TOKEN_ID="<YOUR_PROGRAM_ID>"

# PKRC Vault Program  
export PKRC_VAULT_ID="<YOUR_PROGRAM_ID>"
```

---

## Initialize Programs

### 1. **Initialize PKRC Token**

```bash
# Using Anchor
anchor run init-token --provider.cluster mainnet

# Or manually with CLI
solana program invoke $PKRC_TOKEN_ID initialize \
  --args decimals:9
```

### 2. **Initialize Vault Config**

```bash
anchor run init-vault --provider.cluster mainnet

# Parameters:
# - min_collateral_ratio: 150 (150%)
# - liquidation_ratio: 125 (125%)
# - liquidation_penalty: 13 (13%)
```

### 3. **Register Collateral Types**

```bash
# Register SOL
anchor run register-collateral --provider.cluster mainnet -- \
  --mint So11111111111111111111111111111111111111112 \
  --min-ratio 150 \
  --liquidation-ratio 125 \
  --stability-fee 200 \
  --debt-ceiling 10000000

# Register USDC
anchor run register-collateral --provider.cluster mainnet -- \
  --mint EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v \
  --min-ratio 120 \
  --liquidation-ratio 110 \
  --stability-fee 100 \
  --debt-ceiling 5000000
```

---

## Update Frontend

### 1. **Update Program IDs**

Edit `src/config/vault.ts`:

```typescript
export const VAULT_CONFIG: VaultConfig = {
  programs: {
    vault: 'YOUR_VAULT_PROGRAM_ID',
    collateralAdapter: 'YOUR_ADAPTER_ID',
    oracleRegistry: 'YOUR_ORACLE_ID',
  },
  // ... rest of config
};
```

### 2. **Update Solana Config**

Edit `src/config/solana.ts`:

```typescript
export const SOLANA_CONFIG = {
  rpcEndpoint: 'https://api.mainnet-beta.solana.com',
  network: 'mainnet-beta',
  programs: {
    pkrc: 'YOUR_PKRC_TOKEN_ID',
    vault: 'YOUR_VAULT_ID',
  },
};
```

---

## Security Checklist

### Pre-Deployment

- [ ] All tests passing
- [ ] Code audited by security firm
- [ ] Multi-sig governance wallet set up
- [ ] Emergency shutdown mechanism tested
- [ ] Oracle price feeds verified
- [ ] Liquidation bot operational

### Post-Deployment

- [ ] Verify program deployment on Solscan
- [ ] Transfer upgrade authority to multi-sig
- [ ] Test with small amounts first
- [ ] Monitor program logs
- [ ] Set up alerts for liquidations
- [ ] Document recovery procedures

---

## Program Upgrade Authority

### Transfer to Multi-Sig (CRITICAL)

```bash
# Create multi-sig wallet using Squads Protocol
# Then transfer upgrade authority

solana program set-upgrade-authority \
  $PKRC_TOKEN_ID \
  --new-upgrade-authority <MULTISIG_ADDRESS>

solana program set-upgrade-authority \
  $PKRC_VAULT_ID \
  --new-upgrade-authority <MULTISIG_ADDRESS>
```

### Verify Authority Transfer

```bash
solana program show $PKRC_TOKEN_ID
solana program show $PKRC_VAULT_ID
```

---

## Monitoring & Maintenance

### 1. **Set Up Monitoring**

```bash
# Watch program logs
solana logs $PKRC_VAULT_ID

# Monitor transactions
solana program-id $PKRC_VAULT_ID
```

### 2. **Health Checks**

```bash
# Check vault statistics
anchor run get-vault-stats --provider.cluster mainnet

# Check collateral info
anchor run get-collateral-info --provider.cluster mainnet
```

### 3. **Emergency Procedures**

If critical issue detected:

1. Pause new vault creation
2. Notify users via social media
3. Execute emergency shutdown if needed
4. Coordinate with governance for resolution

---

## Costs Estimation

### Deployment Costs (Approximate)

- PKRC Token Program: ~0.5 SOL
- Vault Program: ~2.5 SOL
- Oracle Registry: ~0.5 SOL
- Collateral Adapter: ~0.5 SOL
- **Total: ~4-5 SOL**

### Ongoing Costs

- Program rent: Exempt (one-time)
- Account rent: ~0.002 SOL per vault
- Transaction fees: ~0.000005 SOL per tx

---

## Rollback Plan

If issues arise post-deployment:

### 1. **Immediate Actions**

```bash
# Close program to new interactions
anchor run emergency-shutdown --provider.cluster mainnet
```

### 2. **Data Recovery**

```bash
# Export all vault data
anchor run export-vaults --provider.cluster mainnet > vaults-backup.json

# Export collateral positions
anchor run export-collateral --provider.cluster mainnet > collateral-backup.json
```

### 3. **Redeployment**

- Fix issues in code
- Deploy new version
- Migrate user positions
- Notify community

---

## Testing on Mainnet

### Phase 1: Limited Beta (Week 1)

- Deploy with 100 PKRC mint limit
- Whitelist 10 beta testers
- Monitor all transactions
- Test liquidation with small vaults

### Phase 2: Controlled Expansion (Week 2-4)

- Increase limit to 10,000 PKRC
- Open to 100 users
- Add monitoring dashboard
- Test stability fees

### Phase 3: Public Launch (Month 2+)

- Remove mint limits
- Full public access
- Marketing campaign
- Liquidity incentives

---

## Support & Documentation

### Resources

- **Program IDL**: `/anchor-programs/target/idl/`
- **API Docs**: `/anchor-programs/docs/`
- **Security Audit**: `/anchor-programs/audit-report.pdf`

### Community

- Discord: [link]
- Telegram: [link]
- GitHub: [link]

### Contact

For deployment support:
- Email: dev@paydar.io
- Emergency hotline: [number]

---

## Appendix: CLI Commands

### Query Commands

```bash
# Get vault info
solana account <VAULT_ADDRESS>

# Get global config
solana account <CONFIG_PDA>

# Check program balance
solana balance <PROGRAM_ID>
```

### Admin Commands

```bash
# Update collateral params
anchor run update-collateral --provider.cluster mainnet

# Add new collateral type
anchor run add-collateral --provider.cluster mainnet

# Transfer governance
anchor run transfer-authority --provider.cluster mainnet
```

---

**⚠️ IMPORTANT**: Always test thoroughly on devnet before mainnet deployment. Mainnet deployments are irreversible and handle real user funds.
