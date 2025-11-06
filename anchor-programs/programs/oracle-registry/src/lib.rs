use anchor_lang::prelude::*;
use pyth_sdk_solana::load_price_feed_from_account_info;
use std::str::FromStr;

declare_id!("ORCLreg111111111111111111111111111111111111");

const STALENESS_THRESHOLD: i64 = 60; // 60 seconds max staleness

#[program]
pub mod oracle_registry {
    use super::*;

    /// Initialize oracle registry
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let registry = &mut ctx.accounts.registry;
        registry.authority = ctx.accounts.authority.key();
        registry.oracle_count = 0;
        registry.bump = ctx.bumps.registry;

        msg!("Oracle registry initialized");
        Ok(())
    }

    /// Register a Pyth price feed
    pub fn register_pyth_feed(
        ctx: Context<RegisterFeed>,
        asset_symbol: String,
    ) -> Result<()> {
        require!(
            ctx.accounts.authority.key() == ctx.accounts.registry.authority,
            OracleError::Unauthorized
        );

        let feed_info = &mut ctx.accounts.feed_info;
        feed_info.asset_symbol = asset_symbol;
        feed_info.oracle_type = OracleType::Pyth;
        feed_info.price_account = ctx.accounts.price_feed.key();
        feed_info.enabled = true;
        feed_info.priority = 0; // Highest priority
        feed_info.bump = ctx.bumps.feed_info;

        ctx.accounts.registry.oracle_count += 1;

        msg!("Registered Pyth feed for {}", feed_info.asset_symbol);
        Ok(())
    }

    /// Get current price from oracle
    pub fn get_price(ctx: Context<GetPrice>) -> Result<PriceData> {
        require!(ctx.accounts.feed_info.enabled, OracleError::FeedDisabled);

        match ctx.accounts.feed_info.oracle_type {
            OracleType::Pyth => {
                let price_feed = load_price_feed_from_account_info(&ctx.accounts.price_account)?;
                let current_time = Clock::get()?.unix_timestamp;

                // Check staleness
                require!(
                    current_time - price_feed.get_current_price_unchecked().publish_time <= STALENESS_THRESHOLD,
                    OracleError::PriceStale
                );

                let price_data = price_feed.get_current_price_unchecked();

                Ok(PriceData {
                    price: price_data.price as u64,
                    confidence: price_data.conf as u64,
                    exponent: price_data.expo,
                    timestamp: price_data.publish_time,
                })
            }
            OracleType::Switchboard => {
                // Switchboard integration (simplified)
                msg!("Switchboard feed not yet implemented");
                Err(OracleError::UnsupportedOracle.into())
            }
        }
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + OracleRegistry::INIT_SPACE,
        seeds = [b"oracle-registry"],
        bump
    )]
    pub registry: Account<'info, OracleRegistry>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(asset_symbol: String)]
pub struct RegisterFeed<'info> {
    #[account(
        mut,
        seeds = [b"oracle-registry"],
        bump = registry.bump
    )]
    pub registry: Account<'info, OracleRegistry>,

    #[account(
        init,
        payer = authority,
        space = 8 + FeedInfo::INIT_SPACE,
        seeds = [b"feed", asset_symbol.as_bytes()],
        bump
    )]
    pub feed_info: Account<'info, FeedInfo>,

    /// CHECK: Pyth price account
    pub price_feed: AccountInfo<'info>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct GetPrice<'info> {
    #[account(
        seeds = [b"feed", feed_info.asset_symbol.as_bytes()],
        bump = feed_info.bump
    )]
    pub feed_info: Account<'info, FeedInfo>,

    /// CHECK: Price feed account (Pyth or Switchboard)
    pub price_account: AccountInfo<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct OracleRegistry {
    pub authority: Pubkey,
    pub oracle_count: u32,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct FeedInfo {
    #[max_len(10)]
    pub asset_symbol: String,
    pub oracle_type: OracleType,
    pub price_account: Pubkey,
    pub enabled: bool,
    pub priority: u8,
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum OracleType {
    Pyth,
    Switchboard,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct PriceData {
    pub price: u64,
    pub confidence: u64,
    pub exponent: i32,
    pub timestamp: i64,
}

#[error_code]
pub enum OracleError {
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Price feed disabled")]
    FeedDisabled,
    #[msg("Price data is stale")]
    PriceStale,
    #[msg("Unsupported oracle type")]
    UnsupportedOracle,
}
