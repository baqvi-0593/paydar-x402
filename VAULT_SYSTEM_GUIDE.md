# PKRC Vault System - Complete Guide

## 🏦 Overview

The PKRC Vault System is a DAI-style collateralized debt position (CDP) mechanism that allows users to mint PKRC stablecoin by depositing collateral assets. This system replicates the proven stability model of MakerDAO's DAI on the Solana blockchain.

---

## 🎯 How It Works

### 1. **Deposit Collateral**
Users deposit crypto assets (SOL, USDC, mSOL) into a vault as collateral.

### 2. **Mint PKRC**
Based on the collateral value, users can mint PKRC stablecoin up to their collateralization ratio limit.

### 3. **Maintain Health Ratio**
The health ratio must stay above the liquidation threshold. If it drops below, the vault can be liquidated.

### 4. **Repay & Unlock**
Users repay PKRC + stability fees to reduce debt and unlock their collateral.

---

## 📊 Key Concepts

### Health Ratio
```
Health Ratio = (Collateral Value / Debt Value) × 100

Example:
- Collateral: 10 SOL @ $100 = $1,000
- Debt: 500 PKRC @ $1 = $500  
- Health Ratio = ($1,000 / $500) × 100 = 200%
```

### Collateralization Ratios

| Collateral | Min Ratio | Liquidation Ratio | Stability Fee |
|------------|-----------|-------------------|---------------|
| SOL        | 150%      | 125%              | 2% APY        |
| USDC       | 120%      | 110%              | 1% APY        |
| mSOL       | 140%      | 120%              | 1.5% APY      |

### Maximum Mintable PKRC
```
Max PKRC = (Collateral Value / Min Collateral Ratio) × 100

Example:
- Collateral: 10 SOL @ $100 = $1,000
- Min Ratio: 150%
- Max PKRC = ($1,000 / 150) × 100 = 666 PKRC
```

### Stability Fees
```
Accumulated Fee = Principal × (1 + rate)^time - Principal

Example:
- Debt: 1000 PKRC
- Rate: 2% APY
- Time: 1 year
- Fee = 1000 × (1.02)^1 - 1000 = 20 PKRC
```

---

## 🔐 Risk Management

### Vault Status Levels

#### ✅ **Safe (≥175%)**
- Vault is well-collateralized
- No immediate risk
- Can safely mint more PKRC

#### ⚠️ **Warning (150-174%)**
- Health ratio is getting lower
- Monitor price movements
- Consider adding collateral

#### 🚨 **Danger (125-149%)**
- Close to liquidation
- Add collateral immediately
- Or repay PKRC to increase ratio

#### ❌ **Liquidatable (<125%)**
- Vault can be liquidated
- Liquidators will seize collateral
- 13% liquidation penalty applies

### Liquidation Process

When health ratio drops below liquidation threshold:

1. **Liquidator Pays**: Covers the PKRC debt
2. **Liquidator Receives**: Collateral worth debt + 13% penalty
3. **Vault Owner**: Loses collateral and remaining equity

**Example:**
- Debt: 500 PKRC = $500
- Penalty: 13% = $65
- Liquidator gets collateral worth: $565
- Remaining collateral (if any) returned to owner

---

## 💡 Use Cases

### 1. **Leverage Long Position**
```
Deposit: 10 SOL ($1,000)
Mint: 500 PKRC
Buy: 5 more SOL with PKRC
Net Position: 15 SOL with 500 PKRC debt
```

### 2. **Liquidity Without Selling**
```
Hold: 100 SOL (long-term hold)
Need: Immediate liquidity
Mint: 5,000 PKRC against SOL
Use: PKRC for expenses
Repay: Later when you have funds
```

### 3. **Yield Farming**
```
Deposit: mSOL (earning staking rewards)
Mint: PKRC
Farm: Use PKRC in DeFi protocols
Earn: Staking rewards + farming yield
```

---

## 🛠️ Smart Contract Architecture

### Core Programs

#### 1. **PKRC Vault Program**
- Program ID: `VLT1111111111111111111111111111111111111111`
- Manages user vaults (CDPs)
- Handles minting/burning PKRC
- Calculates stability fees
- Executes liquidations

#### 2. **Collateral Adapter Program**
- Program ID: `CLTR111111111111111111111111111111111111111`
- Manages collateral deposits/withdrawals
- Per-asset risk parameters
- Collateral accounting

#### 3. **Oracle Registry Program**
- Program ID: `ORCL111111111111111111111111111111111111111`
- Aggregates Pyth/Switchboard price feeds
- Provides real-time asset prices
- Staleness checks (60 second max)

### Account Structure

#### GlobalConfig (PDA)
```rust
{
  authority: DAO_PUBKEY,
  oracle_registry: ORACLE_PUBKEY,
  pkrc_mint: PKRC_MINT_PUBKEY,
  total_collateral_value: u64,
  total_debt: u64,
  collateral_types: Vec<CollateralType>
}
```

#### UserVault (PDA)
```rust
{
  owner: USER_PUBKEY,
  collateral_mint: ASSET_MINT,
  collateral_amount: u64,
  debt_amount: u64,
  stability_fee_rate: u64,
  last_fee_update: i64,
  accumulated_fees: u64
}
```

---

## 🔗 Oracle Integration

### Supported Price Feeds

#### Pyth Network (Primary)
- SOL/USD: `H6ARHf6YXhGYeQfUzQNGk6rDNnLBQKrenN712K4AQJEG`
- USDC/USD: `Gnt27xtC473ZT2Mw5u8wZ68Z3gULkSTb5DuxJy7eJotD`
- Updates every 400ms
- Confidence intervals included

#### Switchboard (Fallback)
- SOL/USD aggregator
- USDC/USD aggregator
- Updates every 1-5 seconds
- Used when Pyth unavailable

### Price Staleness
- Maximum age: 60 seconds
- Older prices rejected
- Prevents stale data exploits

---

## 🎮 User Interface Features

### Dashboard View
- Total collateral value across all vaults
- Total PKRC debt
- Global collateralization ratio
- Number of active vaults

### Vault Management
- Create new vaults
- Deposit/withdraw collateral
- Mint/repay PKRC
- Real-time health ratio monitoring
- Liquidation warnings

### Collateral Selection
- Visual comparison of collateral types
- Min ratio, stability fee display
- Available mint amount calculator

### Health Monitoring
- Color-coded status (green/yellow/orange/red)
- Progress bar visualization
- Alert notifications for approaching liquidation

---

## 🔒 Security Features

### Oracle Security
- Multiple oracle sources
- Price confidence intervals
- Staleness checks
- Governance-controlled oracle list

### Liquidation Protection
- Real-time health ratio monitoring
- Email/push notifications (planned)
- Self-liquidation option
- Grace period before liquidation

### Governance Controls
- DAO votes on:
  - Adding new collateral types
  - Adjusting risk parameters
  - Changing stability fees
  - Setting debt ceilings

---

## 📈 Statistics & Analytics

### Global Metrics
- Total Value Locked (TVL)
- Total PKRC minted
- Average collateralization ratio
- Number of liquidations
- Treasury balance (from stability fees)

### Per-Vault Analytics
- Historical health ratio
- Accumulated stability fees
- Position profit/loss
- Liquidation risk score

---

## 🚀 Development Roadmap

### Phase 1: Foundation (Current)
- [x] Vault configuration and math
- [x] Frontend UI components
- [x] Navigation integration
- [ ] Smart contract development

### Phase 2: Oracle Integration
- [ ] Pyth price feed integration
- [ ] Switchboard fallback
- [ ] Price staleness monitoring
- [ ] Frontend price display

### Phase 3: Smart Contracts
- [ ] Core Vault program (Rust/Anchor)
- [ ] Collateral Adapter program
- [ ] Oracle Registry program
- [ ] Unit & integration tests

### Phase 4: Liquidation System
- [ ] Liquidation bot/keeper
- [ ] Dutch auction mechanism
- [ ] Liquidator dashboard
- [ ] Emergency shutdown system

### Phase 5: Governance
- [ ] DAO parameter control
- [ ] Risk parameter proposals
- [ ] Collateral type voting
- [ ] Emergency actions

### Phase 6: Production
- [ ] Security audits
- [ ] Devnet deployment
- [ ] Bug bounty program
- [ ] Mainnet launch

---

## 💻 Technical Integration

### Frontend Usage

```typescript
import { VAULT_CONFIG, calculateHealthRatio } from '@/config/vault';

// Get collateral info
const solCollateral = VAULT_CONFIG.collateralTypes.find(c => c.symbol === 'SOL');

// Calculate health ratio
const healthRatio = calculateHealthRatio(
  collateralValue, // in USD
  debtValue        // in USD (PKRC)
);

// Check if vault is safe
const isSafe = healthRatio >= solCollateral.liquidationRatio;
```

### Smart Contract Interaction

```typescript
// Create vault
await program.methods
  .createVault(collateralMint)
  .accounts({ /* ... */ })
  .rpc();

// Deposit collateral
await program.methods
  .depositCollateral(amount)
  .accounts({ /* ... */ })
  .rpc();

// Mint PKRC
await program.methods
  .mintPKRC(amount)
  .accounts({ /* ... */ })
  .rpc();

// Repay PKRC
await program.methods
  .repayPKRC(amount)
  .accounts({ /* ... */ })
  .rpc();
```

---

## 🌍 Multi-Language Support

### English & Urdu
All vault UI elements fully translated:
- Vault creation flow
- Health status messages
- Error notifications
- Help documentation

### RTL Support
Urdu interface with proper right-to-left layout.

---

## ❓ FAQ

**Q: What happens if SOL price drops?**
A: Your health ratio decreases. If it drops below liquidation threshold, your vault can be liquidated. Add more collateral or repay PKRC to avoid this.

**Q: Can I withdraw collateral anytime?**
A: Yes, as long as your remaining collateral maintains the minimum health ratio.

**Q: How are stability fees calculated?**
A: Fees accrue continuously based on your debt amount and the annual percentage rate (APY) for your collateral type.

**Q: What is the liquidation penalty?**
A: 13% for SOL, 10% for USDC, 12% for mSOL. This incentivizes liquidators to maintain system health.

**Q: Can I use multiple collateral types?**
A: Yes, you can create separate vaults for each collateral type you want to use.

**Q: How do I become a liquidator?**
A: Hold PKRC to repay liquidatable vaults and receive collateral at a discount. Liquidator dashboard coming soon.

---

## 🔗 Resources

- **Smart Contract Docs**: `/programs/pkrc-vault/README.md`
- **Oracle Docs**: `/programs/oracle-registry/README.md`
- **User Manual**: `/USER_MANUAL.md`
- **Technical Architecture**: `/replit.md`

---

## 🎉 Get Started

1. **Navigate to Vaults** in the app menu
2. **Select collateral type** (SOL, USDC, or mSOL)
3. **Deposit collateral** - Enter amount to deposit
4. **Mint PKRC** - Choose how much to borrow
5. **Monitor health ratio** - Keep it above liquidation threshold
6. **Repay when ready** - Pay back PKRC + fees to unlock collateral

---

*Built on Solana | Inspired by MakerDAO | Secured by Pyth Oracles*
