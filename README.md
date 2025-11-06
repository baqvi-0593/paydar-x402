# Paydar PKRC - Pakistan's Blockchain Stablecoin

> A comprehensive DAI-style collateralized stablecoin system built on Solana, featuring the PKRC token (1 PKRC = 1 PKR).

[![Solana](https://img.shields.io/badge/Solana-Devnet-9945FF?logo=solana)](https://solana.com)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🌟 Overview

Paydar is Pakistan's first Solana-powered digital economy platform featuring **PKRC**, a PKR-pegged stablecoin with compliance-oriented design. The platform provides:

- 💰 **PKRC Stablecoin** - 1:1 PKR peg with fiat backing
- 🏦 **DAI-Style Vaults** - Collateralized debt positions
- 💱 **Multi-Currency Remittance** - Low-fee international transfers  
- 🏪 **Merchant Portal** - Invoice management & payments
- 🗳️ **DAO Governance** - Community decision-making

---

## ✨ Key Features

### Implemented ✅

- **Frontend Application** (React + TypeScript + Vite)
  - Multi-language support (English/Urdu)
  - Wallet integration (Phantom)
  - Dashboard, Merchant Portal, Remittance, Vaults, DAO pages
  - Real blockchain integration on Solana Devnet
  
- **Logo & Branding**
  - Professional SVG logo
  - PKRC token branding throughout

- **Smart Contract Framework** (Rust + Anchor) - ⚠️ TEMPLATE ONLY
  - PKRC Token Program structure (needs CPI completion)
  - Vault Program with CDP mechanics (needs oracle integration)
  - Oracle Registry structure (needs real implementation)
  - Deployment scripts and documentation
  - **NOT production-ready - see SECURITY_WARNINGS.md**

### In Progress 🚧

- **Smart Contract Completion**
  - CPI implementations for mint/burn
  - Real Pyth oracle integration
  - Liquidation bot infrastructure
  - Security audits

---

## 🚀 Quick Start

### Prerequisites

```bash
# Node.js 20+ and npm
node --version
npm --version

# For smart contract development
# Rust, Solana CLI, and Anchor (see docs)
```

### Run Frontend

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Access at `http://localhost:5000`

### Smart Contract Development

```bash
cd anchor-programs

# Build programs
anchor build

# Run tests
anchor test

# Deploy to devnet
anchor deploy --provider.cluster devnet
```

---

## 📁 Project Structure

```
paydar-pkrc/
├── src/                          # Frontend React app
│   ├── components/              # UI components
│   │   ├── Dashboard.tsx        # Wallet management
│   │   ├── VaultPage.tsx        # CDP vaults
│   │   ├── MerchantPortal.tsx   # Merchant tools
│   │   ├── RemittancePage.tsx   # Cross-border transfers
│   │   └── DAOPage.tsx          # Governance
│   ├── config/                  # Configuration
│   │   ├── token.ts             # PKRC token config
│   │   ├── vault.ts             # Vault parameters
│   │   └── solana.ts            # Blockchain config
│   └── hooks/                   # Custom React hooks
│
├── anchor-programs/             # Solana smart contracts
│   ├── programs/
│   │   ├── pkrc-token/         # Token minting/burning
│   │   ├── pkrc-vault/         # CDP vault logic
│   │   └── oracle-registry/    # Price feed integration
│   ├── deploy-mainnet.sh        # Deployment script
│   ├── DEPLOYMENT_GUIDE.md      # Deployment instructions
│   └── SECURITY_WARNINGS.md     # ⚠️ READ BEFORE DEPLOY
│
├── USER_MANUAL.md               # End-user guide
├── VAULT_SYSTEM_GUIDE.md        # Vault technical guide
├── NETLIFY_DEPLOYMENT.md        # Frontend deployment
└── SMART_CONTRACT_README.md     # Smart contract docs
```

---

## 🔐 Security Status

### ⚠️ Current State: TEMPLATE/REFERENCE ONLY - NOT FUNCTIONAL

The smart contracts are **incomplete frameworks** demonstrating architecture only. They are NOT functional and contain critical gaps:

**✅ Completed**:
- Account structures and PDAs
- Authorization checks (improved)
- Math safety (overflow protection)
- Collateralization logic
- Liquidation flow
- Fee accrual calculations

**❌ Not Yet Implemented**:
- Real oracle integration (using placeholder)
- CPI calls for token mint/burn
- Liquidation bot infrastructure
- Security audit

**📋 Before Mainnet**:
1. Complete all TODOs in smart contract code
2. Integrate Pyth oracle properly
3. Add CPI for actual token operations
4. Professional security audit
5. Extensive testing on devnet
6. Bug bounty program

**See**: `anchor-programs/SECURITY_WARNINGS.md` for details

---

## 💡 Vault System (DAI-Style CDP)

### How It Works

1. **Deposit Collateral** - Lock SOL, USDC, or other assets
2. **Mint PKRC** - Borrow up to your collateralization ratio
3. **Maintain Health** - Keep ratio above liquidation threshold  
4. **Repay & Unlock** - Pay back PKRC + fees to withdraw collateral

### Collateral Parameters

| Asset | Min Ratio | Liquidation | Stability Fee | Debt Ceiling |
|-------|-----------|-------------|---------------|--------------|
| SOL   | 150%      | 125%        | 2% APY        | 10M PKRC     |
| USDC  | 120%      | 110%        | 1% APY        | 5M PKRC      |
| mSOL  | 140%      | 120%        | 1.5% APY      | 3M PKRC      |

### Example

```
Deposit: 10 SOL @ $100 = $1,000
Max Mint: $1,000 / 1.5 = 666 PKRC
Mint: 500 PKRC
Health Ratio: 200% ✅ Safe
```

---

## 🧪 Testing

### Frontend

```bash
# Run development server
npm run dev

# Test wallet connection
# 1. Install Phantom wallet
# 2. Switch to Devnet  
# 3. Get test SOL from faucet
# 4. Connect wallet in app
```

### Smart Contracts

```bash
cd anchor-programs

# Unit tests
cargo test-sbf

# Integration tests  
anchor test

# Deploy to devnet
anchor deploy --provider.cluster devnet
```

---

## 📖 Documentation

- **[USER_MANUAL.md](./USER_MANUAL.md)** - Complete user guide (800+ lines)
- **[VAULT_SYSTEM_GUIDE.md](./VAULT_SYSTEM_GUIDE.md)** - CDP system explained
- **[anchor-programs/DEPLOYMENT_GUIDE.md](./anchor-programs/DEPLOYMENT_GUIDE.md)** - Mainnet deployment
- **[anchor-programs/SECURITY_WARNINGS.md](./anchor-programs/SECURITY_WARNINGS.md)** - ⚠️ Critical warnings
- **[NETLIFY_DEPLOYMENT.md](./NETLIFY_DEPLOYMENT.md)** - Frontend deployment

---

## 🚀 Deployment

### Frontend (Netlify)

```bash
# Configured for automatic deployment
git push origin main

# Netlify builds with:
# - Build command: npm run build
# - Publish directory: dist
```

See [NETLIFY_DEPLOYMENT.md](./NETLIFY_DEPLOYMENT.md)

### Smart Contracts (Solana)

⚠️ **DO NOT deploy to mainnet yet** - see SECURITY_WARNINGS.md

```bash
cd anchor-programs

# Devnet deployment
./deploy-mainnet.sh  # (edit cluster to devnet)

# Mainnet (only after completion)
# 1. Complete all TODOs
# 2. Get security audit
# 3. Test on devnet for 1+ month
# 4. Then deploy to mainnet
```

See [DEPLOYMENT_GUIDE.md](./anchor-programs/DEPLOYMENT_GUIDE.md)

---

## 🛣️ Roadmap

### Phase 1: Foundation ✅
- [x] Frontend UI/UX
- [x] Wallet integration
- [x] Multi-language support
- [x] Smart contract framework
- [x] Deployment scripts

### Phase 2: Smart Contract Completion 🚧
- [ ] Real oracle integration (Pyth)
- [ ] CPI implementation (mint/burn)
- [ ] Liquidation bot
- [ ] Security audit
- [ ] Devnet testing

### Phase 3: Mainnet Launch 📋
- [ ] Bug bounty program
- [ ] Gradual rollout strategy
- [ ] Liquidity incentives
- [ ] Marketing campaign

### Phase 4: Expansion 🔮
- [ ] Additional collateral types
- [ ] Flash loans
- [ ] Cross-chain bridge
- [ ] Mobile app

---

## 🤝 Contributing

We welcome contributions! Whether bug fixes, features, or documentation:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file.

---

## ⚠️ Disclaimer

**IMPORTANT**: This software is provided "as is" for development and testing purposes.

- Smart contracts are NOT production-ready
- Contains placeholder implementations
- Requires completion before mainnet use
- No warranties or guarantees provided
- Use at your own risk

**Never use with real funds until:**
1. All TODOs completed
2. Professional security audit passed
3. Extensive testing completed
4. Community review and approval

---

## 🔗 Links

- **Website**: [Coming Soon]
- **Documentation**: [This README + docs/]
- **Discord**: [Coming Soon]
- **Twitter**: [Coming Soon]
- **Solana Explorer**: [Devnet Program]

---

## 💬 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/paydar/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/paydar/discussions)
- **Email**: dev@paydar.io

---

**Built with ❤️ for Pakistan's digital future**

*Powered by Solana | Inspired by MakerDAO | Secured by Pyth Oracles*
