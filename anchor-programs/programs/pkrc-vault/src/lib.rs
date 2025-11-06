use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("PKRCVlt111111111111111111111111111111111111");

const PRECISION: u128 = 1_000_000_000; // 9 decimals
const BASIS_POINTS: u128 = 10_000;
const SECONDS_PER_YEAR: i64 = 31_536_000;

#[program]
pub mod pkrc_vault {
    use super::*;

    /// Initialize the vault system configuration
    pub fn initialize_config(
        ctx: Context<InitializeConfig>,
        min_collateral_ratio: u16,
        liquidation_ratio: u16,
        liquidation_penalty: u16,
    ) -> Result<()> {
        let config = &mut ctx.accounts.config;
        config.authority = ctx.accounts.authority.key();
        config.pkrc_mint = ctx.accounts.pkrc_mint.key();
        config.treasury = ctx.accounts.treasury.key();
        config.oracle_registry = ctx.accounts.oracle_registry.key();
        config.min_collateral_ratio = min_collateral_ratio;
        config.liquidation_ratio = liquidation_ratio;
        config.liquidation_penalty = liquidation_penalty;
        config.total_collateral_value = 0;
        config.total_debt = 0;
        config.vault_count = 0;
        config.bump = ctx.bumps.config;

        msg!("Vault config initialized");
        msg!("Min collateral ratio: {}%", min_collateral_ratio);
        msg!("Liquidation ratio: {}%", liquidation_ratio);
        msg!("Liquidation penalty: {}%", liquidation_penalty);
        
        Ok(())
    }

    /// Register a new collateral type
    pub fn register_collateral(
        ctx: Context<RegisterCollateral>,
        min_ratio: u16,
        liquidation_ratio: u16,
        stability_fee_rate: u16, // Annual rate in basis points
        debt_ceiling: u64,
    ) -> Result<()> {
        require!(
            ctx.accounts.authority.key() == ctx.accounts.config.authority,
            VaultError::Unauthorized
        );

        let collateral_info = &mut ctx.accounts.collateral_info;
        collateral_info.mint = ctx.accounts.collateral_mint.key();
        collateral_info.min_collateral_ratio = min_ratio;
        collateral_info.liquidation_ratio = liquidation_ratio;
        collateral_info.stability_fee_rate = stability_fee_rate;
        collateral_info.debt_ceiling = debt_ceiling;
        collateral_info.total_deposited = 0;
        collateral_info.total_debt = 0;
        collateral_info.enabled = true;
        collateral_info.bump = ctx.bumps.collateral_info;

        msg!("Registered collateral: {}", ctx.accounts.collateral_mint.key());
        msg!("Min ratio: {}%, Stability fee: {} bps", min_ratio, stability_fee_rate);
        
        Ok(())
    }

    /// Create a new vault for a user
    pub fn create_vault(
        ctx: Context<CreateVault>,
    ) -> Result<()> {
        let vault = &mut ctx.accounts.vault;
        vault.owner = ctx.accounts.owner.key();
        vault.collateral_mint = ctx.accounts.collateral_mint.key();
        vault.collateral_amount = 0;
        vault.debt_amount = 0;
        vault.last_fee_update = Clock::get()?.unix_timestamp;
        vault.accumulated_fees = 0;
        vault.bump = ctx.bumps.vault;

        // Increment vault count
        ctx.accounts.config.vault_count += 1;

        msg!("Created vault for owner: {}", ctx.accounts.owner.key());
        
        Ok(())
    }

    /// Deposit collateral into vault
    pub fn deposit_collateral(
        ctx: Context<DepositCollateral>,
        amount: u64,
    ) -> Result<()> {
        require!(amount > 0, VaultError::InvalidAmount);

        // Transfer collateral from user to vault
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.user_collateral.to_account_info(),
                    to: ctx.accounts.vault_collateral.to_account_info(),
                    authority: ctx.accounts.owner.to_account_info(),
                },
            ),
            amount,
        )?;

        // Update vault state
        ctx.accounts.vault.collateral_amount = ctx.accounts.vault
            .collateral_amount
            .checked_add(amount)
            .ok_or(VaultError::MathOverflow)?;

        // Update collateral info
        ctx.accounts.collateral_info.total_deposited = ctx.accounts.collateral_info
            .total_deposited
            .checked_add(amount)
            .ok_or(VaultError::MathOverflow)?;

        msg!("Deposited {} collateral", amount);
        
        Ok(())
    }

    /// Mint PKRC against collateral
    pub fn mint_pkrc(
        ctx: Context<MintPKRC>,
        amount: u64,
    ) -> Result<()> {
        require!(amount > 0, VaultError::InvalidAmount);
        require!(ctx.accounts.collateral_info.enabled, VaultError::CollateralDisabled);

        // Update accumulated fees before minting
        update_vault_fees(
            &mut ctx.accounts.vault,
            ctx.accounts.collateral_info.stability_fee_rate,
        )?;

        // Calculate new debt (including amount to mint)
        let new_debt = ctx.accounts.vault
            .debt_amount
            .checked_add(amount)
            .ok_or(VaultError::MathOverflow)?;

        // Check debt ceiling
        let new_total_debt = ctx.accounts.collateral_info
            .total_debt
            .checked_add(amount)
            .ok_or(VaultError::MathOverflow)?;
        require!(
            new_total_debt <= ctx.accounts.collateral_info.debt_ceiling,
            VaultError::DebtCeilingReached
        );

        // Get collateral price from oracle
        // NOTE: In production, this MUST use real Pyth/Switchboard oracle
        // Example CPI call to oracle registry:
        // let price_data = oracle_registry::cpi::get_price(
        //     CpiContext::new(oracle_program, GetPrice { ... })
        // )?;
        // For now, using placeholder - MUST BE REPLACED before mainnet
        let collateral_price = 100_000_000; // PLACEHOLDER: $100 with 8 decimals - REPLACE WITH REAL ORACLE

        // Calculate collateral value
        let collateral_value = (ctx.accounts.vault.collateral_amount as u128)
            .checked_mul(collateral_price as u128)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(PRECISION)
            .ok_or(VaultError::MathOverflow)? as u64;

        // Calculate required collateral for new debt
        let min_collateral_value = calculate_min_collateral(
            new_debt,
            ctx.accounts.collateral_info.min_collateral_ratio,
        )?;

        require!(
            collateral_value >= min_collateral_value,
            VaultError::InsufficientCollateral
        );

        // Update vault debt
        ctx.accounts.vault.debt_amount = new_debt;

        // Update collateral info
        ctx.accounts.collateral_info.total_debt = new_total_debt;

        msg!("Minted {} PKRC", amount);
        msg!("New debt: {}, Collateral value: {}", new_debt, collateral_value);
        
        // TODO: Add CPI to pkrc-token program to actually mint tokens
        // Example:
        // pkrc_token::cpi::mint_tokens(
        //     CpiContext::new_with_signer(
        //         token_program,
        //         MintTokens { ... },
        //         signer_seeds
        //     ),
        //     amount
        // )?;
        
        Ok(())
    }

    /// Repay PKRC debt
    pub fn repay_pkrc(
        ctx: Context<RepayPKRC>,
        amount: u64,
    ) -> Result<()> {
        require!(amount > 0, VaultError::InvalidAmount);

        // Update accumulated fees
        update_vault_fees(
            &mut ctx.accounts.vault,
            ctx.accounts.collateral_info.stability_fee_rate,
        )?;

        // Calculate total debt including fees
        let total_debt = ctx.accounts.vault
            .debt_amount
            .checked_add(ctx.accounts.vault.accumulated_fees)
            .ok_or(VaultError::MathOverflow)?;

        require!(amount <= total_debt, VaultError::RepaymentTooLarge);

        // Determine how much goes to fees vs principal
        let fee_payment = amount.min(ctx.accounts.vault.accumulated_fees);
        let principal_payment = amount - fee_payment;

        // Update vault state
        ctx.accounts.vault.accumulated_fees = ctx.accounts.vault
            .accumulated_fees
            .checked_sub(fee_payment)
            .ok_or(VaultError::MathUnderflow)?;

        ctx.accounts.vault.debt_amount = ctx.accounts.vault
            .debt_amount
            .checked_sub(principal_payment)
            .ok_or(VaultError::MathUnderflow)?;

        // Update collateral info
        ctx.accounts.collateral_info.total_debt = ctx.accounts.collateral_info
            .total_debt
            .checked_sub(principal_payment)
            .ok_or(VaultError::MathUnderflow)?;

        msg!("Repaid {} PKRC (fee: {}, principal: {})", amount, fee_payment, principal_payment);
        
        // Note: Actual PKRC burning would happen via CPI to pkrc-token program
        
        Ok(())
    }

    /// Withdraw collateral from vault
    pub fn withdraw_collateral(
        ctx: Context<WithdrawCollateral>,
        amount: u64,
    ) -> Result<()> {
        require!(amount > 0, VaultError::InvalidAmount);
        require!(
            amount <= ctx.accounts.vault.collateral_amount,
            VaultError::InsufficientCollateral
        );

        // Update fees
        update_vault_fees(
            &mut ctx.accounts.vault,
            ctx.accounts.collateral_info.stability_fee_rate,
        )?;

        // Calculate remaining collateral after withdrawal
        let remaining_collateral = ctx.accounts.vault
            .collateral_amount
            .checked_sub(amount)
            .ok_or(VaultError::MathUnderflow)?;

        // If there's debt, check collateralization ratio
        if ctx.accounts.vault.debt_amount > 0 {
            let collateral_price = 100_000_000; // Mock price
            let remaining_value = (remaining_collateral as u128)
                .checked_mul(collateral_price as u128)
                .ok_or(VaultError::MathOverflow)?
                .checked_div(PRECISION)
                .ok_or(VaultError::MathOverflow)? as u64;

            let min_collateral_value = calculate_min_collateral(
                ctx.accounts.vault.debt_amount,
                ctx.accounts.collateral_info.min_collateral_ratio,
            )?;

            require!(
                remaining_value >= min_collateral_value,
                VaultError::InsufficientCollateralRatio
            );
        }

        // Transfer collateral back to user
        let seeds = &[
            b"vault",
            ctx.accounts.owner.key().as_ref(),
            ctx.accounts.vault.collateral_mint.as_ref(),
            &[ctx.accounts.vault.bump],
        ];
        let signer = &[&seeds[..]];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.vault_collateral.to_account_info(),
                    to: ctx.accounts.user_collateral.to_account_info(),
                    authority: ctx.accounts.vault.to_account_info(),
                },
                signer,
            ),
            amount,
        )?;

        // Update vault state
        ctx.accounts.vault.collateral_amount = remaining_collateral;

        // Update collateral info
        ctx.accounts.collateral_info.total_deposited = ctx.accounts.collateral_info
            .total_deposited
            .checked_sub(amount)
            .ok_or(VaultError::MathUnderflow)?;

        msg!("Withdrew {} collateral", amount);
        
        Ok(())
    }

    /// Liquidate an undercollateralized vault
    pub fn liquidate(
        ctx: Context<Liquidate>,
    ) -> Result<()> {
        // Update fees
        update_vault_fees(
            &mut ctx.accounts.vault,
            ctx.accounts.collateral_info.stability_fee_rate,
        )?;

        // Get collateral price
        let collateral_price = 100_000_000; // Mock price

        // Calculate collateral value
        let collateral_value = (ctx.accounts.vault.collateral_amount as u128)
            .checked_mul(collateral_price as u128)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(PRECISION)
            .ok_or(VaultError::MathOverflow)? as u64;

        // Calculate total debt
        let total_debt = ctx.accounts.vault
            .debt_amount
            .checked_add(ctx.accounts.vault.accumulated_fees)
            .ok_or(VaultError::MathOverflow)?;

        // Check if vault is liquidatable
        let min_collateral_value = calculate_min_collateral(
            total_debt,
            ctx.accounts.collateral_info.liquidation_ratio,
        )?;

        require!(
            collateral_value < min_collateral_value,
            VaultError::VaultNotLiquidatable
        );

        // Calculate liquidation penalty
        let penalty_amount = (total_debt as u128)
            .checked_mul(ctx.accounts.config.liquidation_penalty as u128)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(BASIS_POINTS)
            .ok_or(VaultError::MathOverflow)? as u64;

        msg!("Liquidating vault");
        msg!("Debt: {}, Penalty: {}", total_debt, penalty_amount);

        // Transfer all collateral to liquidator
        let seeds = &[
            b"vault",
            ctx.accounts.vault.owner.as_ref(),
            ctx.accounts.vault.collateral_mint.as_ref(),
            &[ctx.accounts.vault.bump],
        ];
        let signer = &[&seeds[..]];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.vault_collateral.to_account_info(),
                    to: ctx.accounts.liquidator_collateral.to_account_info(),
                    authority: ctx.accounts.vault.to_account_info(),
                },
                signer,
            ),
            ctx.accounts.vault.collateral_amount,
        )?;

        // Reset vault state
        ctx.accounts.vault.collateral_amount = 0;
        ctx.accounts.vault.debt_amount = 0;
        ctx.accounts.vault.accumulated_fees = 0;

        // Note: Liquidator should burn PKRC equal to debt via CPI

        Ok(())
    }
}

// Helper function to update accumulated fees
fn update_vault_fees(vault: &mut Vault, annual_rate_bps: u16) -> Result<()> {
    let current_time = Clock::get()?.unix_timestamp;
    let time_elapsed = current_time - vault.last_fee_update;

    if time_elapsed > 0 && vault.debt_amount > 0 {
        // Calculate compounded interest: debt * (1 + rate)^time - debt
        let rate_per_second = (annual_rate_bps as u128)
            .checked_mul(PRECISION)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(BASIS_POINTS)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(SECONDS_PER_YEAR as u128)
            .ok_or(VaultError::MathOverflow)?;

        // Simplified linear accumulation for safety (production should use compound)
        let fee_accrued = (vault.debt_amount as u128)
            .checked_mul(rate_per_second)
            .ok_or(VaultError::MathOverflow)?
            .checked_mul(time_elapsed as u128)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(PRECISION)
            .ok_or(VaultError::MathOverflow)? as u64;

        vault.accumulated_fees = vault
            .accumulated_fees
            .checked_add(fee_accrued)
            .ok_or(VaultError::MathOverflow)?;

        vault.last_fee_update = current_time;

        msg!("Updated fees: {} PKRC", fee_accrued);
    }

    Ok(())
}

// Helper function to calculate minimum collateral value
fn calculate_min_collateral(debt: u64, ratio_bps: u16) -> Result<u64> {
    let min_value = (debt as u128)
        .checked_mul(ratio_bps as u128)
        .ok_or(VaultError::MathOverflow)?
        .checked_div(100)
        .ok_or(VaultError::MathOverflow)? as u64;

    Ok(min_value)
}

// Account contexts
#[derive(Accounts)]
pub struct InitializeConfig<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + VaultConfig::INIT_SPACE,
        seeds = [b"config"],
        bump
    )]
    pub config: Account<'info, VaultConfig>,

    /// CHECK: PKRC mint address
    pub pkrc_mint: AccountInfo<'info>,

    /// CHECK: Treasury account
    pub treasury: AccountInfo<'info>,

    /// CHECK: Oracle registry
    pub oracle_registry: AccountInfo<'info>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RegisterCollateral<'info> {
    #[account(
        mut,
        seeds = [b"config"],
        bump = config.bump
    )]
    pub config: Account<'info, VaultConfig>,

    #[account(
        init,
        payer = authority,
        space = 8 + CollateralInfo::INIT_SPACE,
        seeds = [b"collateral", collateral_mint.key().as_ref()],
        bump
    )]
    pub collateral_info: Account<'info, CollateralInfo>,

    /// CHECK: Collateral mint
    pub collateral_mint: AccountInfo<'info>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CreateVault<'info> {
    #[account(
        mut,
        seeds = [b"config"],
        bump = config.bump
    )]
    pub config: Account<'info, VaultConfig>,

    #[account(
        init,
        payer = owner,
        space = 8 + Vault::INIT_SPACE,
        seeds = [b"vault", owner.key().as_ref(), collateral_mint.key().as_ref()],
        bump
    )]
    pub vault: Account<'info, Vault>,

    /// CHECK: Collateral mint
    pub collateral_mint: AccountInfo<'info>,

    #[account(mut)]
    pub owner: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct DepositCollateral<'info> {
    #[account(
        mut,
        seeds = [b"vault", owner.key().as_ref(), vault.collateral_mint.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,

    #[account(
        mut,
        seeds = [b"collateral", vault.collateral_mint.as_ref()],
        bump = collateral_info.bump
    )]
    pub collateral_info: Account<'info, CollateralInfo>,

    #[account(mut)]
    pub user_collateral: Account<'info, TokenAccount>,

    #[account(mut)]
    pub vault_collateral: Account<'info, TokenAccount>,

    pub owner: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct MintPKRC<'info> {
    #[account(
        mut,
        seeds = [b"vault", owner.key().as_ref(), vault.collateral_mint.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,

    #[account(
        mut,
        seeds = [b"collateral", vault.collateral_mint.as_ref()],
        bump = collateral_info.bump
    )]
    pub collateral_info: Account<'info, CollateralInfo>,

    pub owner: Signer<'info>,
}

#[derive(Accounts)]
pub struct RepayPKRC<'info> {
    #[account(
        mut,
        seeds = [b"vault", owner.key().as_ref(), vault.collateral_mint.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,

    #[account(
        mut,
        seeds = [b"collateral", vault.collateral_mint.as_ref()],
        bump = collateral_info.bump
    )]
    pub collateral_info: Account<'info, CollateralInfo>,

    pub owner: Signer<'info>,
}

#[derive(Accounts)]
pub struct WithdrawCollateral<'info> {
    #[account(
        mut,
        seeds = [b"vault", owner.key().as_ref(), vault.collateral_mint.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,

    #[account(
        mut,
        seeds = [b"collateral", vault.collateral_mint.as_ref()],
        bump = collateral_info.bump
    )]
    pub collateral_info: Account<'info, CollateralInfo>,

    #[account(mut)]
    pub vault_collateral: Account<'info, TokenAccount>,

    #[account(mut)]
    pub user_collateral: Account<'info, TokenAccount>,

    pub owner: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct Liquidate<'info> {
    #[account(
        seeds = [b"config"],
        bump = config.bump
    )]
    pub config: Account<'info, VaultConfig>,

    #[account(
        mut,
        seeds = [b"vault", vault.owner.as_ref(), vault.collateral_mint.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,

    #[account(
        mut,
        seeds = [b"collateral", vault.collateral_mint.as_ref()],
        bump = collateral_info.bump
    )]
    pub collateral_info: Account<'info, CollateralInfo>,

    #[account(mut)]
    pub vault_collateral: Account<'info, TokenAccount>,

    #[account(mut)]
    pub liquidator_collateral: Account<'info, TokenAccount>,

    pub liquidator: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

// State accounts
#[account]
#[derive(InitSpace)]
pub struct VaultConfig {
    pub authority: Pubkey,           // Governance authority
    pub pkrc_mint: Pubkey,           // PKRC token mint
    pub treasury: Pubkey,            // Fee collection account
    pub oracle_registry: Pubkey,     // Oracle for price feeds
    pub min_collateral_ratio: u16,   // Minimum collateral ratio (basis points)
    pub liquidation_ratio: u16,      // Liquidation threshold (basis points)
    pub liquidation_penalty: u16,    // Liquidation penalty (basis points)
    pub total_collateral_value: u64, // Total collateral in USD
    pub total_debt: u64,             // Total PKRC minted
    pub vault_count: u64,            // Number of vaults created
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct CollateralInfo {
    pub mint: Pubkey,                // Collateral token mint
    pub min_collateral_ratio: u16,   // Min ratio for this collateral
    pub liquidation_ratio: u16,      // Liquidation threshold
    pub stability_fee_rate: u16,     // Annual rate in basis points
    pub debt_ceiling: u64,           // Max PKRC mintable against this collateral
    pub total_deposited: u64,        // Total collateral deposited
    pub total_debt: u64,             // Total PKRC minted against this collateral
    pub enabled: bool,               // Whether this collateral is active
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Vault {
    pub owner: Pubkey,               // Vault owner
    pub collateral_mint: Pubkey,     // Collateral type
    pub collateral_amount: u64,      // Amount deposited
    pub debt_amount: u64,            // PKRC borrowed
    pub last_fee_update: i64,        // Last fee calculation timestamp
    pub accumulated_fees: u64,       // Unpaid stability fees
    pub bump: u8,
}

// Errors
#[error_code]
pub enum VaultError {
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Math overflow")]
    MathOverflow,
    #[msg("Math underflow")]
    MathUnderflow,
    #[msg("Insufficient collateral")]
    InsufficientCollateral,
    #[msg("Insufficient collateral ratio")]
    InsufficientCollateralRatio,
    #[msg("Debt ceiling reached")]
    DebtCeilingReached,
    #[msg("Collateral type disabled")]
    CollateralDisabled,
    #[msg("Vault not liquidatable")]
    VaultNotLiquidatable,
    #[msg("Repayment amount too large")]
    RepaymentTooLarge,
}
