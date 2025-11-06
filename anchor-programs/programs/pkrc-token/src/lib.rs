use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, MintTo, Burn};

declare_id!("PKRCTokm11111111111111111111111111111111111");

#[program]
pub mod pkrc_token {
    use super::*;

    /// Initialize the PKRC token mint with governance authority
    pub fn initialize(
        ctx: Context<Initialize>,
        decimals: u8,
    ) -> Result<()> {
        let global_state = &mut ctx.accounts.global_state;
        global_state.authority = ctx.accounts.authority.key();
        global_state.mint = ctx.accounts.mint.key();
        global_state.total_supply = 0;
        global_state.total_collateral_value = 0;
        global_state.reserve_ratio = 10000; // 100% in basis points
        global_state.bump = ctx.bumps.global_state;

        msg!("PKRC Token initialized with decimals: {}", decimals);
        Ok(())
    }

    /// Mint PKRC tokens via CPI from vault program
    /// Authority must be the vault program (verified by checking it's from expected program ID)
    pub fn mint_tokens(
        ctx: Context<MintTokens>,
        amount: u64,
    ) -> Result<()> {
        // TODO: Add program ID check to verify caller is the vault program
        // Example:
        // require!(
        //     *ctx.accounts.vault_authority.owner == VAULT_PROGRAM_ID,
        //     ErrorCode::Unauthorized
        // );
        
        // For now, check if authority is governance
        // NOTE: This must be updated to properly verify vault program CPI
        require!(
            ctx.accounts.authority.key() == ctx.accounts.global_state.authority,
            ErrorCode::Unauthorized
        );

        // Mint tokens using global_state PDA as mint authority
        let seeds = &[
            b"global-state",
            &[ctx.accounts.global_state.bump],
        ];
        let signer = &[&seeds[..]];

        token::mint_to(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                MintTo {
                    mint: ctx.accounts.mint.to_account_info(),
                    to: ctx.accounts.destination.to_account_info(),
                    authority: ctx.accounts.global_state.to_account_info(),
                },
                signer,
            ),
            amount,
        )?;

        // Update total supply
        ctx.accounts.global_state.total_supply = ctx.accounts.global_state
            .total_supply
            .checked_add(amount)
            .ok_or(ErrorCode::MathOverflow)?;

        msg!("Minted {} PKRC tokens", amount);
        Ok(())
    }

    /// Burn PKRC tokens (reduce circulating supply)
    pub fn burn_tokens(
        ctx: Context<BurnTokens>,
        amount: u64,
    ) -> Result<()> {
        // Burn tokens from user's account
        token::burn(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Burn {
                    mint: ctx.accounts.mint.to_account_info(),
                    from: ctx.accounts.from.to_account_info(),
                    authority: ctx.accounts.authority.to_account_info(),
                },
            ),
            amount,
        )?;

        // Update total supply
        ctx.accounts.global_state.total_supply = ctx.accounts.global_state
            .total_supply
            .checked_sub(amount)
            .ok_or(ErrorCode::MathUnderflow)?;

        msg!("Burned {} PKRC tokens", amount);
        Ok(())
    }

    /// Update collateral value (called by vault program)
    pub fn update_collateral_value(
        ctx: Context<UpdateCollateralValue>,
        new_value: u64,
    ) -> Result<()> {
        require!(
            ctx.accounts.authority.key() == ctx.accounts.global_state.authority,
            ErrorCode::Unauthorized
        );

        ctx.accounts.global_state.total_collateral_value = new_value;
        
        msg!("Updated total collateral value to: {}", new_value);
        Ok(())
    }

    /// Transfer governance authority
    pub fn transfer_authority(
        ctx: Context<TransferAuthority>,
        new_authority: Pubkey,
    ) -> Result<()> {
        require!(
            ctx.accounts.authority.key() == ctx.accounts.global_state.authority,
            ErrorCode::Unauthorized
        );

        ctx.accounts.global_state.authority = new_authority;
        
        msg!("Transferred authority to: {}", new_authority);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + GlobalState::INIT_SPACE,
        seeds = [b"global-state"],
        bump
    )]
    pub global_state: Account<'info, GlobalState>,

    #[account(
        init,
        payer = authority,
        mint::decimals = 9,
        mint::authority = global_state,
    )]
    pub mint: Account<'info, Mint>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct MintTokens<'info> {
    #[account(
        mut,
        seeds = [b"global-state"],
        bump = global_state.bump
    )]
    pub global_state: Account<'info, GlobalState>,

    #[account(
        mut,
        address = global_state.mint
    )]
    pub mint: Account<'info, Mint>,

    #[account(mut)]
    pub destination: Account<'info, TokenAccount>,

    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct BurnTokens<'info> {
    #[account(
        mut,
        seeds = [b"global-state"],
        bump = global_state.bump
    )]
    pub global_state: Account<'info, GlobalState>,

    #[account(
        mut,
        address = global_state.mint
    )]
    pub mint: Account<'info, Mint>,

    #[account(mut)]
    pub from: Account<'info, TokenAccount>,

    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct UpdateCollateralValue<'info> {
    #[account(
        mut,
        seeds = [b"global-state"],
        bump = global_state.bump
    )]
    pub global_state: Account<'info, GlobalState>,

    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct TransferAuthority<'info> {
    #[account(
        mut,
        seeds = [b"global-state"],
        bump = global_state.bump
    )]
    pub global_state: Account<'info, GlobalState>,

    pub authority: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct GlobalState {
    pub authority: Pubkey,          // Governance authority
    pub mint: Pubkey,                // PKRC token mint
    pub total_supply: u64,           // Total minted PKRC
    pub total_collateral_value: u64, // Total collateral in USD (8 decimals)
    pub reserve_ratio: u16,          // Reserve ratio in basis points
    pub bump: u8,                    // PDA bump
}

#[error_code]
pub enum ErrorCode {
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Math overflow")]
    MathOverflow,
    #[msg("Math underflow")]
    MathUnderflow,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Insufficient collateral")]
    InsufficientCollateral,
}
