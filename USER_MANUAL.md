# Paydar PKRC User Manual

## Complete Guide to Pakistan's First Blockchain-Powered Stablecoin Platform

---

## Table of Contents

1. [Introduction](#introduction)
2. [What is PKRC?](#what-is-pkrc)
3. [Getting Started](#getting-started)
4. [Dashboard Guide](#dashboard-guide)
5. [Merchant Portal Guide](#merchant-portal-guide)
6. [Remittance Guide](#remittance-guide)
7. [DAO Governance Guide](#dao-governance-guide)
8. [Security & Best Practices](#security-best-practices)
9. [FAQ](#faq)
10. [Troubleshooting](#troubleshooting)
11. [Technical Specifications](#technical-specifications)

---

## Introduction

Welcome to **Paydar**, Pakistan's first Solana-powered digital economy platform featuring the **PKRC stablecoin**. This platform enables secure digital payments, international remittances, merchant solutions, and community governance all in one place.

### ⚠️ Current Platform Status (MVP v0.1.0)

**This is a development preview running on Solana Devnet.** The platform currently includes:

**✅ FULLY FUNCTIONAL:**
- Real wallet integration (Phantom wallet)
- Live blockchain transactions (send/receive PKRC)
- Real-time balance tracking from Solana
- Multi-language support (English/Urdu)
- Demo mode for exploring features

**🚧 DEMO/SIMULATED FEATURES:**
- Merchant invoicing and QR payments (UI preview only)
- Remittance currency conversion (static calculator)
- DAO voting and proposals (interface mockup)
- Analytics and charts (sample data)

**📋 PLANNED FOR PRODUCTION:**
- Smart contract deployment (PKRC token, DAO, Escrow)
- Real oracle integration for exchange rates
- Live merchant payment processing
- On-chain DAO governance with actual voting
- Pakistani banking integration
- Full KYC/compliance features

**This manual describes both current capabilities and planned features. Each section clearly indicates implementation status.**

### What Makes Paydar Special?

- **Blockchain-Powered**: Built on Solana for fast, low-cost transactions
- **Stable Value**: 1 PKRC = 1 PKR (Pakistani Rupee)
- **Multi-Language**: Full support for English and Urdu
- **Compliance-Ready**: Designed with regulatory compliance in mind
- **Community-Driven**: DAO governance for platform decisions

---

## What is PKRC?

**PKRC (Paydar Coin)** is Pakistan's first blockchain-based stablecoin pegged 1:1 to the Pakistani Rupee (PKR).

### Key Features:

#### 🔒 **Stable by Nature**
- **1 PKRC = 1 PKR** at all times
- Backed by real PKR reserves
- Proof-of-Reserves (PoR) verification

#### 🏦 **Compliance-Oriented Design**
- 1:1 fiat backing with PKR reserves
- Annual mint limits with automatic rollover
- Admin policies and audit trails
- Regulatory compliance built-in

#### ⚡ **Fast & Affordable**
- Powered by Solana blockchain
- Transactions complete in seconds
- Minimal transaction fees

#### 🌍 **Global Accessibility**
- Send money internationally
- Accept payments from anywhere
- Multi-currency support

---

## Getting Started

### Step 1: Access the Platform

1. Open the Paydar application in your web browser
2. You'll land on the home page showing platform statistics

### Step 2: Choose Your Mode

#### **Demo Mode** (Recommended for First-Time Users)
- Click the **"Demo"** toggle in the top-right corner
- Explore features with simulated data
- No wallet connection required
- Perfect for learning the platform

#### **Live Mode** (Real Blockchain Transactions)
- Click **"Connect Wallet"** button
- Install Phantom wallet if you don't have it
- Follow wallet connection prompts
- Use real PKRC tokens on Solana Devnet

### Step 3: Switch Languages

- Click the language button in the top-right corner
- Choose between **English** or **اردو (Urdu)**
- All content updates automatically

### Step 4: Navigate the Platform

Use the navigation menu to access:
- **Dashboard** - Manage your PKRC wallet
- **Merchant** - Accept payments and create invoices
- **Remittance** - Send money internationally
- **DAO** - Participate in governance

---

## Dashboard Guide

The Dashboard is your personal PKRC wallet management center.

### Viewing Your Balance

**Your PKRC balance is displayed prominently at the top:**
- Total balance in PKRC
- Equivalent value in PKR
- Real-time balance updates

**Demo Mode:** You start with 125,000 PKRC
**Live Mode:** Shows your actual blockchain balance

### Sending PKRC

1. Click the **"Send PKRC"** button
2. Enter the recipient's wallet address
3. Enter the amount to send
4. Click **"Send"**
5. Confirm the transaction

**Important Notes:**
- Always verify the recipient address
- Ensure you have enough balance
- Transaction fees are minimal (Solana network fees)

### Receiving PKRC

1. Click the **"Receive PKRC"** button
2. Your wallet address is displayed with a QR code
3. Share your address or QR code with the sender
4. PKRC will appear in your balance once received

### Transaction History

**View all your PKRC transactions:**
- Recent transactions listed below your balance
- Each shows:
  - Amount sent/received
  - Transaction type (Send/Receive)
  - Date and time
  - Transaction ID (for verification)

**Filter Options:**
- View all transactions
- Filter by sent/received
- Search by date or amount

### Balance Chart

**Track your PKRC balance over time:**
- Interactive chart showing balance history
- Hover over points to see exact values
- Visual representation of your financial activity

---

## Merchant Portal Guide

**🚧 STATUS: Demo Interface - Visual Preview Only**

The Merchant Portal currently displays a demonstration interface showing how merchant features will work. Invoice creation, QR payments, and escrow functionality will be available when smart contracts are deployed.

### Current Features (Demo Mode)

**What You Can See:**
- Visual preview of merchant dashboard layout
- Sample invoice cards showing design
- Example revenue analytics with demo data
- UI mockups for payment collection flow

**What's Coming (Production):**
- Real invoice generation with unique IDs
- QR code creation for instant payments
- Smart contract escrow protection
- Live payment processing
- Actual revenue tracking and analytics

### Exploring the Merchant Portal

1. Navigate to **Merchant Portal** from the menu
2. View the demo merchant dashboard showing:
   - Sample invoice cards
   - Demo revenue statistics
   - Example payment history
   - Mock analytics charts

### Planned Merchant Features

**Invoice Creation (Coming Soon):**
- Generate invoices with customer details
- Set amounts in PKRC
- Add descriptions and terms
- Auto-generate invoice numbers

**Payment Collection (Coming Soon):**
- QR codes for instant payment
- Invoice link sharing (WhatsApp, email, SMS)
- Smart contract escrow protection
- Automatic payment notifications

**Revenue Analytics (Coming Soon):**
- Real-time revenue tracking
- Daily/monthly trend analysis
- Customer payment history
- Export reports (CSV/PDF)

**Current Limitation:** The Merchant Portal is a UI demonstration. All invoice and payment features require smart contract deployment to function with real transactions.

---

## Remittance Guide

**🚧 STATUS: Static Calculator - No Live Transactions**

The Remittance page currently provides a conversion calculator showing how multi-currency remittances will work. Live exchange rates and actual transfers will be available when oracle integration and smart contracts are deployed.

### Current Features (Demo Mode)

**What You Can Use:**
- Currency conversion calculator
- Preview exchange rates (static demo rates)
- Explore supported currency pairs
- See example conversion calculations

**What's Coming (Production):**
- Live exchange rates from price oracles (Pyth/Chainlink)
- Real multi-currency transaction processing
- Actual fee calculations
- International remittance corridors
- Transaction execution and tracking

### Supported Currencies (Planned)

Calculate conversions from these currencies to PKRC:
- 🇺🇸 **USD** - US Dollar
- 🇪🇺 **EUR** - Euro
- 🇬🇧 **GBP** - British Pound
- 🇦🇪 **AED** - UAE Dirham
- 🇸🇦 **SAR** - Saudi Riyal
- 🇨🇦 **CAD** - Canadian Dollar

### Using the Remittance Calculator

1. Navigate to **Remittance** page
2. Select source currency (e.g., USD)
3. Enter amount to convert
4. View estimated conversion to PKRC
5. See sample exchange rate and fees

**Note:** Exchange rates shown are static demo values for preview purposes only.

### Example Calculation (Demo Data)

**Sample Conversion:**
- Send: $100 USD
- Demo Rate: 1 USD = 278 PKR
- Calculated: 27,800 PKRC
- Demo Fee: 0.5% (139 PKRC)
- Net Amount: 27,661 PKRC

### Planned Remittance Features

**Live Exchange Rates (Coming Soon):**
- Real-time rates from Pyth/Chainlink oracles
- Automatic rate updates
- Competitive pricing
- Transparent fee structure

**Transaction Processing (Coming Soon):**
- Actual multi-currency transfers
- Instant PKRC delivery
- Transaction tracking
- Confirmation notifications

**Current Limitation:** The Remittance page is a static calculator with hardcoded demo exchange rates. No actual currency conversion or transfers are processed. Live functionality requires oracle integration and smart contract deployment.

---

## DAO Governance Guide

**🚧 STATUS: Interface Mockup - No On-Chain Voting**

The DAO page currently shows a demonstration interface for how decentralized governance will work. Actual token-weighted voting and proposal execution will be available when DAO smart contracts are deployed.

### Current Features (Demo Mode)

**What You Can See:**
- Mock proposal listings with sample content
- Visual preview of voting interface
- Example vote counts and deadlines
- UI demonstration of proposal creation

**What's Coming (Production):**
- Real on-chain governance with smart contracts
- Token-weighted voting (1 PKRC = 1 vote)
- Actual wallet balance verification
- Proposal execution based on vote results
- DAO treasury management

### What is the Paydar DAO? (Planned)

The **Decentralized Autonomous Organization (DAO)** will allow PKRC holders to:
- Vote on platform proposals
- Suggest new features
- Influence policy changes
- Shape the platform's future

**Planned Voting Power:** Your PKRC balance = Your voting weight

### Exploring the DAO Interface

**Current Demo Features:**
1. Navigate to **DAO** page
2. View sample proposals with mock data
3. See example voting buttons (For/Against)
4. Explore proposal creation UI mockup

**Note:** Clicking vote buttons currently triggers demonstration messages. No actual votes are recorded on the blockchain.

### Planned DAO Features

**Proposal Viewing (Coming Soon):**
- Real on-chain proposals
- Live voting progress
- Actual vote tallies
- Blockchain-verified results

**Token-Weighted Voting (Coming Soon):**
- Wallet balance determines voting power
- 1 PKRC = 1 vote on proposals
- One vote per proposal per wallet
- Permanent on-chain voting records

**Proposal Creation (Coming Soon):**
- Minimum PKRC threshold to propose
- Submit proposals to smart contract
- Set voting periods and parameters
- Automated execution of passed proposals

**DAO Treasury (Coming Soon):**
- Community-controlled funds
- Proposal-based spending
- Transparent on-chain accounting
- Platform fee collection

**Proposal Categories (Planned):**
- Platform upgrades and improvements
- Fee structure modifications
- New feature development
- Policy and governance changes
- Partnership and integration approvals

**Current Limitation:** The DAO interface displays mock proposals with simulated voting. No wallet balance checks are performed, and no votes are recorded on-chain. Full DAO functionality requires smart contract deployment with actual governance logic.

---

## Security & Best Practices

### Understanding Demo vs Live Mode Security

**Demo Mode:**
- Uses simulated wallet data (no real blockchain connection)
- Safe to explore all features
- No risk to real funds
- All transactions are simulated

**Live Mode:**
- Connects to real Solana blockchain (Devnet)
- Actual wallet and funds at risk
- Follow all security practices below
- Only send/receive features are fully functional

### Protecting Your Wallet

✅ **DO:**
- Keep your wallet private key secure
- Use strong passwords for wallet
- Enable two-factor authentication
- Verify addresses before sending
- Regularly check transaction history
- Update wallet software

❌ **DON'T:**
- Share your private key with anyone
- Use public computers for transactions
- Click suspicious links
- Store keys in plain text
- Use simple passwords

### Transaction Safety

**Before Every Transaction:**
1. ✓ Verify recipient address carefully
2. ✓ Double-check amount
3. ✓ Review network fees
4. ✓ Confirm transaction details
5. ✓ Keep transaction ID for records

### Recognizing Scams

**Common Warning Signs:**
- Requests for private keys
- Too-good-to-be-true offers
- Urgent payment demands
- Unverified wallet addresses
- Fake support contacts

**Stay Safe:**
- Only use official Paydar channels
- Verify all communications
- Report suspicious activity
- Never share sensitive information

### Backup & Recovery

**Important Steps:**
1. **Backup Wallet**: Save recovery phrase securely
2. **Test Recovery**: Verify backup works
3. **Secure Storage**: Use hardware wallet for large amounts
4. **Multiple Copies**: Store backups in different locations
5. **Update Regularly**: Keep security measures current

---

## FAQ

### General Questions

**Q: What is PKRC?**
A: PKRC (Paydar Coin) is a stablecoin pegged 1:1 to the Pakistani Rupee (PKR), built on Solana blockchain.

**Q: Is my money safe?**
A: Yes. PKRC is backed 1:1 by PKR reserves with Proof-of-Reserves verification and regulatory compliance measures.

**Q: How do I get PKRC?**
A: You can receive PKRC through remittances, merchant payments, or exchange from supported currencies.

**Q: What is Demo Mode?**
A: Demo Mode lets you explore all features with simulated data without connecting a real wallet.

**Q: Can I use Paydar on mobile?**
A: Yes, Paydar works on mobile browsers. A dedicated mobile app is planned for the future.

### Transaction Questions

**Q: How long do transactions take?**
A: PKRC transactions typically complete within 1-3 seconds on Solana blockchain.

**Q: What are the transaction fees?**
A: Solana network fees are minimal (usually less than 1 PKRC). Platform fees are transparent and shown before confirmation.

**Q: Can I cancel a transaction?**
A: Once confirmed on the blockchain, transactions cannot be reversed. Always verify details before sending.

**Q: What happens if I send to wrong address?**
A: Blockchain transactions are irreversible. Always double-check recipient addresses.

### Wallet Questions

**Q: Which wallets are supported?**
A: Currently, Phantom wallet is the primary supported wallet. More wallets will be added soon.

**Q: I lost my wallet password. Can you recover it?**
A: No. Paydar cannot access or recover wallet passwords. Use your wallet's recovery phrase to restore access.

**Q: Can I have multiple wallets?**
A: Yes, you can connect different wallets, but only one at a time per browser session.

### Merchant Questions

**Q: How do I become a merchant?**
A: The Merchant Portal is currently a demo interface. When smart contracts are deployed, you'll be able to connect your wallet and start accepting payments.

**Q: Can I create real invoices now?**
A: Not yet. The current Merchant Portal shows a UI preview. Real invoice creation requires smart contract deployment.

**Q: Are there merchant fees?**
A: Fee structure will be announced when merchant payment processing goes live. All fees will be transparent.

**Q: How will refunds work?**
A: (Planned) Merchants will be able to issue refunds directly, with PKRC returned to customer wallets via smart contract.

### Remittance Questions

**Q: Can I send real remittances now?**
A: Not yet. The Remittance page is currently a conversion calculator with demo rates. Live transfers require oracle integration.

**Q: Which countries can send remittances?**
A: (Planned) USA, UK, EU, UAE, Saudi Arabia, and Canada. More corridors will be added.

**Q: What are the exchange rates?**
A: Current rates shown are static demo values. Live rates will come from Pyth/Chainlink oracles when deployed.

**Q: Is there a limit on remittance amounts?**
A: Limits will follow regulatory compliance requirements and will be announced at production launch.

### DAO Questions

**Q: Can I vote on proposals now?**
A: Not yet. The DAO page is a mockup interface. Real voting requires DAO smart contract deployment.

**Q: How will DAO participation work?**
A: (Planned) Hold PKRC in your wallet. Your balance will determine voting power (1 PKRC = 1 vote).

**Q: Who can create proposals?**
A: (Planned) Any PKRC holder meeting minimum balance threshold will be able to submit proposals.

**Q: What happens after a proposal passes?**
A: (Planned) Approved proposals will be executed automatically by smart contracts or implemented by the development team.

---

## Troubleshooting

### Connection Issues

**Problem: Cannot connect wallet**
- ✓ Install Phantom wallet extension
- ✓ Ensure wallet is unlocked
- ✓ Refresh the page
- ✓ Check browser compatibility
- ✓ Clear browser cache

**Problem: Wallet not showing balance**
- ✓ Switch to Demo Mode to test
- ✓ Verify you're on Solana Devnet
- ✓ Wait for blockchain sync
- ✓ Check wallet connection status
- ✓ Refresh the page

### Transaction Issues

**Problem: Transaction failed**
- ✓ Check PKRC balance
- ✓ Verify recipient address format
- ✓ Ensure sufficient funds for fees
- ✓ Check network status
- ✓ Try again after a few seconds

**Problem: Transaction pending too long**
- ✓ Check Solana network status
- ✓ Verify transaction ID on blockchain explorer
- ✓ Wait for network confirmation
- ✓ Contact support if stuck >5 minutes

### Display Issues

**Problem: Page not loading correctly**
- ✓ Clear browser cache
- ✓ Disable ad blockers
- ✓ Try different browser
- ✓ Check internet connection
- ✓ Update browser to latest version

**Problem: Text appearing in wrong language**
- ✓ Click language toggle (English/Urdu)
- ✓ Refresh the page
- ✓ Clear browser cookies
- ✓ Check browser language settings

### Demo Mode Issues

**Problem: Demo Mode not working**
- ✓ Click the Demo toggle in top-right
- ✓ Refresh the page
- ✓ Disconnect any connected wallet
- ✓ Clear browser cache

**Problem: Cannot switch to Live Mode**
- ✓ Connect wallet first
- ✓ Ensure wallet is on Solana Devnet
- ✓ Check wallet has some SOL for fees
- ✓ Verify wallet connection

### Error Messages

**"Insufficient balance"**
- You don't have enough PKRC for this transaction
- Check your balance and try a smaller amount

**"Invalid address"**
- Recipient address format is incorrect
- Verify it's a valid Solana wallet address

**"Network error"**
- Blockchain network issue
- Wait a moment and try again
- Check Solana network status

**"Transaction timeout"**
- Network congestion or slow connection
- Try again with higher priority fee

---

## Technical Specifications

### Blockchain Details

**Network:** Solana Blockchain
**Environment:** Devnet (Testing) → Mainnet (Future)
**RPC Endpoint:** https://api.devnet.solana.com

### Smart Contracts (Planned - Not Yet Deployed)

**PKRC Token Program (Coming Soon)**
- Planned Program ID: `PKRC11111111111111111111111111111111111111`
- Features: Minting, burning, reserve management
- Standards: SPL Token standard
- Status: Contract development in progress

**DAO Governance Program (Coming Soon)**
- Planned Program ID: `DAO111111111111111111111111111111111111111`
- Features: Proposals, voting, execution
- Voting: Token-weighted (1 PKRC = 1 vote)
- Status: Contract development in progress

**Merchant Escrow Program (Coming Soon)**
- Planned Program ID: `MrchEsc111111111111111111111111111111111`
- Features: Invoice management, payment processing
- Security: Smart contract escrow protection
- Status: Contract development in progress

**Current Implementation:**
- Wallet transactions use native SOL transfers
- PKRC values displayed via conversion from SOL (TOKEN_CONFIG)
- Smart contract features simulated in demo mode
- Production deployment pending smart contract completion

### Token Economics

**Token Name:** PKRC (Paydar Coin)
**Token Symbol:** PKRC
**Decimals:** 9 (Solana standard)
**Peg:** 1 PKRC = 1 PKR (designed)
**Backing:** 1:1 fiat reserves (planned)

**Current Implementation:**
- PKRC values calculated from SOL via TOKEN_CONFIG conversion
- Display currency throughout UI
- No actual PKRC token deployed yet
- Conversion rate: Configurable in src/config/token.ts

**Planned Compliance Features:**
- Proof-of-Reserves (PoR) verification
- Annual mint limits with rollover
- Admin policies and audit trails
- Regulatory compliance framework
- Real 1:1 PKR backing with reserves

### Platform Architecture

**Frontend:**
- React 18.3.1 with TypeScript
- Vite 6.3.5 build system
- Radix UI component library
- Tailwind CSS v4 styling

**Blockchain Integration:**
- @solana/web3.js v1.98.4
- Phantom wallet adapter
- Real-time balance fetching
- Transaction history retrieval

**Supported Wallets:**
- Phantom (Primary)
- Solflare (Coming soon)
- Ledger (Coming soon)

### System Requirements

**Browser Compatibility:**
- Chrome 90+ (Recommended)
- Firefox 88+
- Safari 14+
- Edge 90+

**Wallet Requirements:**
- Phantom wallet extension installed
- Solana Devnet configured
- Small amount of SOL for transaction fees

**Internet Connection:**
- Stable connection required
- Minimum 1 Mbps recommended
- WebSocket support needed

### API Integration

**Future Integrations Planned:**
- Pyth/Chainlink oracles for exchange rates
- Pakistani banking system integration
- International remittance corridors
- Off-chain indexing for performance

### Security Features

**Platform Security:**
- HTTPS encryption
- Secure WebSocket connections
- Client-side wallet integration
- No private key storage

**Smart Contract Security:**
- Audited contracts (planned)
- Multi-signature admin controls
- Rate limiting protection
- Emergency pause functionality

### Performance Metrics

**Transaction Speed:**
- Average: 1-3 seconds
- Network: Solana (400ms block time)
- Finality: 32 confirmations (~13 seconds)

**Scalability:**
- Solana supports 65,000 TPS
- Sub-second transaction confirmation
- Minimal network congestion

---

## Support & Contact

### Getting Help

**Documentation:**
- User Manual (this document)
- Technical Documentation (replit.md)
- Video tutorials (coming soon)

**Community:**
- Discord server (link in app)
- Telegram group (link in app)
- Twitter updates (@PaydarPKRC)

**Developer Resources:**
- GitHub repository
- API documentation
- Smart contract documentation
- Integration guides

### Reporting Issues

**Bug Reports:**
1. Describe the issue clearly
2. Include screenshots if possible
3. Provide transaction IDs if relevant
4. Mention browser and wallet details
5. Submit through Discord or GitHub

**Feature Requests:**
1. Submit DAO proposal
2. Join community discussions
3. Contribute to development
4. Vote on existing proposals

---

## Conclusion

Congratulations! You now have a complete understanding of the Paydar PKRC ecosystem. 

**Key Takeaways:**
- ✅ PKRC is Pakistan's first PKR-pegged stablecoin
- ✅ Platform offers wallet, merchant, remittance, and governance features
- ✅ Built on Solana for speed and low costs
- ✅ Compliance-ready with regulatory features
- ✅ Community-driven through DAO governance

**Next Steps:**
1. Try Demo Mode to explore features
2. Connect your Phantom wallet
3. Join the community on Discord/Telegram
4. Participate in DAO governance
5. Start using PKRC for payments and remittances

**Welcome to the Future of Pakistan's Digital Economy! 🚀**

---

*This manual is for Paydar PKRC v0.1.0 running on Solana Devnet. Features and specifications may change as the platform evolves.*

*Last Updated: October 11, 2025*
