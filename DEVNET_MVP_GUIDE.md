# Paydar StablePKR - Devnet Demo Guide

## 🎨 Frontend Demo on Solana Devnet

This application provides a **frontend demo** configured to run on **Solana Devnet** with wallet integration.

**⚠️ Note**: Smart contracts are NOT deployed. This is a UI demonstration only.

## ✅ What's Included

### Real Blockchain Integration
- ✅ **Solana Web3.js** - Full blockchain connectivity
- ✅ **Phantom Wallet Support** - Connect with Phantom browser extension
- ✅ **Devnet RPC** - Connected to Solana devnet for testing
- ✅ **Real Transactions** - Send/receive SOL on devnet
- ✅ **Transaction History** - View real blockchain transactions
- ✅ **Live Balance Updates** - Real-time balance from blockchain

### Features
- ✅ **Wallet Connection** - Connect Phantom wallet to devnet
- ✅ **Balance Display** - Shows real SOL balance (converted to PKR for display)
- ✅ **Send Transactions** - Real blockchain transactions on devnet
- ✅ **Transaction History** - Fetches real tx from Solana
- ✅ **Multi-language** - English and Urdu support
- ✅ **Responsive Design** - Works on all devices

## 🚀 How to Use

### 1. Install Phantom Wallet
1. Install [Phantom wallet extension](https://phantom.app/)
2. Create a new wallet or import existing
3. Switch network to **Devnet** in Phantom settings

### 2. Get Devnet SOL (Free Test Tokens)
```bash
# Visit Solana Devnet Faucet
https://faucet.solana.com/

# Or use Phantom's built-in airdrop feature
# Settings > Developer Settings > Airdrop
```

### 3. Connect & Test
1. Open the Paydar app
2. Click "Connect Wallet"
3. Approve connection in Phantom
4. Your devnet SOL balance will display (converted to PKR)
5. Try sending transactions to test addresses

## 🔧 Configuration

### Environment Variables (Optional)
Create a `.env.local` file for custom configuration:

```env
# Solana Network (default: devnet)
VITE_SOLANA_NETWORK=devnet

# Custom RPC URL (optional)
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com

# App Settings
VITE_APP_NAME=Paydar StablePKR
```

### Network Settings
The app is pre-configured for devnet:
- **Network**: Solana Devnet
- **RPC**: https://api.devnet.solana.com
- **Cluster**: `devnet`

## 📊 Current Limitations (MVP)

### StablePKR Token
⚠️ The StablePKR token contract is **not yet deployed**. Current functionality:
- Uses **native SOL** for transactions
- Displays SOL balance **converted to PKR** (1 SOL ≈ 280,000 PKR)
- All transactions use native SOL

### To Deploy StablePKR Contract:
See `src/DEPLOYMENT.md` for full instructions. Summary:
```bash
# Requires Rust, Solana CLI, and Anchor framework
cd src/contracts/stablepkr
anchor build
anchor deploy --provider.cluster devnet

# Update program ID in config
# VITE_STABLEPKR_PROGRAM_ID=<your_deployed_program_id>
```

## 🎯 Production Roadmap

### Phase 1: MVP (Current) ✅
- [x] Devnet blockchain integration
- [x] Phantom wallet support
- [x] Real transactions on devnet
- [x] Beautiful UI/UX

### Phase 2: StablePKR Deployment
- [ ] Deploy StablePKR contract to devnet
- [ ] Integrate SPL token functionality
- [ ] Implement mint/burn with reserves
- [ ] Add oracle for PKR peg

### Phase 3: Production Features
- [ ] Deploy DAO governance contract
- [ ] Deploy merchant escrow contract
- [ ] Multi-wallet support (Solflare, etc.)
- [ ] Advanced analytics

### Phase 4: Mainnet Launch
- [ ] Security audit
- [ ] Deploy to mainnet-beta
- [ ] Real PKR reserves integration
- [ ] Go live! 🚀

## 💡 Testing Tips

### Test Scenarios
1. **Wallet Connection**
   - Connect/disconnect wallet
   - Switch accounts in Phantom
   - Check balance updates

2. **Transactions**
   - Send SOL to another devnet address
   - Check transaction in Solana Explorer
   - Verify balance deduction

3. **UI Navigation**
   - Test all pages (Dashboard, Merchant, etc.)
   - Try language toggle (EN/UR)
   - Test responsive design

### Solana Explorer
View your transactions:
```
https://explorer.solana.com/?cluster=devnet
```

## 🔐 Security Notes

### For Devnet Testing
- ✅ Use test wallets only
- ✅ Never use mainnet private keys
- ✅ Devnet SOL has no real value
- ✅ Safe to experiment

### For Mainnet (Future)
- 🔒 Smart contract security audit required
- 🔒 Multi-sig wallets for admin functions
- 🔒 Rate limiting and spam prevention
- 🔒 Oracle security for price feeds

## 📚 Resources

- [Solana Documentation](https://docs.solana.com/)
- [Phantom Wallet Guide](https://help.phantom.app/)
- [Web3.js Documentation](https://solana-labs.github.io/solana-web3.js/)
- [Anchor Framework](https://www.anchor-lang.com/)

## 🤝 Support

### Common Issues

**"Phantom wallet not found"**
- Install Phantom extension
- Refresh the page
- Check browser compatibility

**"Transaction failed"**
- Ensure sufficient SOL balance
- Check devnet connection
- Verify recipient address

**"Balance shows 0"**
- Airdrop devnet SOL
- Wait for RPC sync
- Refresh the page

## 🎊 You're Ready to Test!

Your Paydar StablePKR frontend demo is ready for testing on Solana Devnet. Connect your wallet and explore the UI!

**Remember**: This is a frontend demo only. Smart contracts are not deployed.

For questions or issues, refer to the documentation or check the browser console for debugging information.
