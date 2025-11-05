#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, Map, String, Symbol, Vec,
};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct VaultInfo {
    /// The address that originally fractionalized the NFT
    pub original_owner: Address,
    /// NFT token ID (can be a string identifier)
    pub nft_token_id: String,
    /// NFT metadata URI
    pub nft_metadata_uri: String,
    /// Total number of shares issued for this NFT
    pub total_shares: u128,
    /// Price per share (in XLM or other token units)
    pub price_per_share: i128,
    /// Whether the NFT has been redeemed
    pub is_redeemed: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ShareBalance {
    /// Number of shares owned
    pub balance: u128,
    /// Vault ID this balance belongs to
    pub vault_id: u32,
}

#[contract]
pub struct NFTFractionalization;

#[contractimpl]
impl NFTFractionalization {
    const INITIALIZED: Symbol = symbol_short!("INIT");
    const VAULTS: Symbol = symbol_short!("VAULTS");
    const NEXT_VAULT_ID: Symbol = symbol_short!("NVID");
    const BALANCES: Symbol = symbol_short!("BAL");

    pub fn init(env: Env) {
        if env.storage().instance().has(&Self::INITIALIZED) {
            return;
        }
        env.storage().instance().set(&Self::INITIALIZED, &true);
        env.storage()
            .instance()
            .set(&Self::VAULTS, &Map::<u32, VaultInfo>::new(&env));
        env.storage().instance().set(&Self::NEXT_VAULT_ID, &1u32);
        env.storage()
            .instance()
            .set(&Self::BALANCES, &Map::<Address, Map<u32, u128>>::new(&env));
    }

    /// Fractionalize an NFT by creating a vault and issuing shares
    ///
    /// # Arguments
    /// * `owner` - Address that owns the NFT being fractionalized
    /// * `nft_token_id` - Unique identifier for the NFT
    /// * `nft_metadata_uri` - URI pointing to NFT metadata
    /// * `total_shares` - Number of shares to issue (must be > 0)
    /// * `price_per_share` - Initial price per share
    ///
    /// # Returns
    /// The vault ID created for this fractionalized NFT
    pub fn fractionalize(
        env: Env,
        owner: Address,
        nft_token_id: String,
        nft_metadata_uri: String,
        total_shares: u128,
        price_per_share: i128,
    ) -> u32 {
        owner.require_auth();

        // Initialize if not already done
        if !env.storage().instance().has(&Self::INITIALIZED) {
            Self::init(env.clone());
        }

        // Validate inputs
        if total_shares == 0 {
            panic!("total_shares must be greater than 0");
        }
        if price_per_share <= 0 {
            panic!("price_per_share must be greater than 0");
        }

        // Get next vault ID
        let mut next_vault_id: u32 = env
            .storage()
            .instance()
            .get(&Self::NEXT_VAULT_ID)
            .unwrap_or(1u32);

        let vault_id = next_vault_id;

        // Get caller address
        let caller = owner;

        // Create vault info
        let vault_info = VaultInfo {
            original_owner: caller.clone(),
            nft_token_id: nft_token_id.clone(),
            nft_metadata_uri: nft_metadata_uri.clone(),
            total_shares,
            price_per_share,
            is_redeemed: false,
        };

        // Store vault
        let mut vaults: Map<u32, VaultInfo> = env
            .storage()
            .instance()
            .get(&Self::VAULTS)
            .unwrap_or(Map::new(&env));
        vaults.set(vault_id, vault_info.clone());
        env.storage().instance().set(&Self::VAULTS, &vaults);

        // Initialize balance for original owner with all shares
        let mut balances: Map<Address, Map<u32, u128>> = env
            .storage()
            .instance()
            .get(&Self::BALANCES)
            .unwrap_or(Map::new(&env));

        let mut caller_balances = balances.get(caller.clone()).unwrap_or(Map::new(&env));
        caller_balances.set(vault_id, total_shares);
        balances.set(caller.clone(), caller_balances);
        env.storage().instance().set(&Self::BALANCES, &balances);

        // Increment next vault ID
        next_vault_id = next_vault_id.checked_add(1).expect("vault id overflow");
        env.storage()
            .instance()
            .set(&Self::NEXT_VAULT_ID, &next_vault_id);

        vault_id
    }

    /// Buy shares of a fractionalized NFT
    ///
    /// # Arguments
    /// * `buyer` - Address buying the shares
    /// * `vault_id` - The vault ID to buy shares from
    /// * `share_amount` - Number of shares to buy
    /// * `seller` - Address selling the shares
    pub fn buy_shares(
        env: Env,
        buyer: Address,
        vault_id: u32,
        share_amount: u128,
        seller: Address,
    ) {
        buyer.require_auth();

        // Validate inputs
        if share_amount == 0 {
            panic!("share_amount must be greater than 0");
        }

        // Get vault info
        let vaults: Map<u32, VaultInfo> = env
            .storage()
            .instance()
            .get(&Self::VAULTS)
            .unwrap_or(Map::new(&env));

        let vault_info = vaults.get(vault_id).expect("vault not found");

        if vault_info.is_redeemed {
            panic!("vault already redeemed");
        }

        // Get balances
        let mut balances: Map<Address, Map<u32, u128>> = env
            .storage()
            .instance()
            .get(&Self::BALANCES)
            .unwrap_or(Map::new(&env));

        // Check seller has enough shares
        let seller_balances = balances.get(seller.clone()).unwrap_or(Map::new(&env));
        let seller_balance = seller_balances.get(vault_id).unwrap_or(0u128);

        if seller_balance < share_amount {
            panic!("insufficient shares");
        }

        // Calculate payment
        // Note: In production, integrate with Stellar token contracts for payment
        // The payment calculation would be: price_per_share * share_amount
        // For now, we just update balances - payment transfer would happen via token contract
        let _payment = vault_info
            .price_per_share
            .checked_mul(share_amount as i128)
            .expect("payment overflow");

        // Update seller balance
        let new_seller_balance = seller_balance.checked_sub(share_amount).expect("underflow");
        let mut updated_seller_balances = seller_balances.clone();
        if new_seller_balance > 0 {
            updated_seller_balances.set(vault_id, new_seller_balance);
        } else {
            updated_seller_balances.remove(vault_id);
        }
        balances.set(seller.clone(), updated_seller_balances);

        // Update buyer balance
        let buyer_balances = balances.get(buyer.clone()).unwrap_or(Map::new(&env));
        let buyer_balance = buyer_balances.get(vault_id).unwrap_or(0u128);
        let new_buyer_balance = buyer_balance
            .checked_add(share_amount)
            .expect("balance overflow");

        let mut updated_buyer_balances = buyer_balances.clone();
        updated_buyer_balances.set(vault_id, new_buyer_balance);
        balances.set(buyer.clone(), updated_buyer_balances);
        env.storage().instance().set(&Self::BALANCES, &balances);
    }

    /// Transfer shares between addresses
    ///
    /// # Arguments
    /// * `from` - Address sending the shares
    /// * `vault_id` - The vault ID
    /// * `to` - Recipient address
    /// * `amount` - Number of shares to transfer
    pub fn transfer_shares(env: Env, from: Address, vault_id: u32, to: Address, amount: u128) {
        from.require_auth();

        if amount == 0 {
            panic!("amount must be greater than 0");
        }

        // Get balances
        let mut balances: Map<Address, Map<u32, u128>> = env
            .storage()
            .instance()
            .get(&Self::BALANCES)
            .unwrap_or(Map::new(&env));

        // Check from balance
        let from_balances = balances.get(from.clone()).unwrap_or(Map::new(&env));
        let from_balance = from_balances.get(vault_id).unwrap_or(0u128);

        if from_balance < amount {
            panic!("insufficient balance");
        }

        // Update from balance
        let new_from_balance = from_balance.checked_sub(amount).expect("underflow");
        let mut updated_from_balances = from_balances.clone();
        if new_from_balance > 0 {
            updated_from_balances.set(vault_id, new_from_balance);
        } else {
            updated_from_balances.remove(vault_id);
        }
        balances.set(from.clone(), updated_from_balances);

        // Update to balance
        let to_balances = balances.get(to.clone()).unwrap_or(Map::new(&env));
        let to_balance = to_balances.get(vault_id).unwrap_or(0u128);
        let new_to_balance = to_balance.checked_add(amount).expect("balance overflow");

        let mut updated_to_balances = to_balances.clone();
        updated_to_balances.set(vault_id, new_to_balance);
        balances.set(to.clone(), updated_to_balances);
        env.storage().instance().set(&Self::BALANCES, &balances);
    }

    /// Update the price per share for a vault
    ///
    /// # Arguments
    /// * `owner` - Address that owns the vault (must be original owner)
    /// * `vault_id` - The vault ID
    /// * `new_price` - New price per share
    pub fn update_price(env: Env, owner: Address, vault_id: u32, new_price: i128) {
        owner.require_auth();

        if new_price <= 0 {
            panic!("price must be greater than 0");
        }

        // Get vault info
        let mut vaults: Map<u32, VaultInfo> = env
            .storage()
            .instance()
            .get(&Self::VAULTS)
            .unwrap_or(Map::new(&env));

        let mut vault_info = vaults.get(vault_id).expect("vault not found");

        // Only original owner can update price
        if vault_info.original_owner != owner {
            panic!("only original owner can update price");
        }

        vault_info.price_per_share = new_price;
        vaults.set(vault_id, vault_info);
        env.storage().instance().set(&Self::VAULTS, &vaults);
    }

    /// Redeem NFT by collecting all shares
    /// The caller must own all shares of the vault
    ///
    /// # Arguments
    /// * `redeemer` - Address redeeming the NFT (must own all shares)
    /// * `vault_id` - The vault ID to redeem
    pub fn redeem_nft(env: Env, redeemer: Address, vault_id: u32) {
        redeemer.require_auth();

        // Get vault info
        let mut vaults: Map<u32, VaultInfo> = env
            .storage()
            .instance()
            .get(&Self::VAULTS)
            .unwrap_or(Map::new(&env));

        let mut vault_info = vaults.get(vault_id).expect("vault not found");

        if vault_info.is_redeemed {
            panic!("vault already redeemed");
        }

        // Get redeemer balance
        let balances: Map<Address, Map<u32, u128>> = env
            .storage()
            .instance()
            .get(&Self::BALANCES)
            .unwrap_or(Map::new(&env));

        let redeemer_balances = balances.get(redeemer.clone()).unwrap_or(Map::new(&env));
        let redeemer_balance = redeemer_balances.get(vault_id).unwrap_or(0u128);

        // Check if redeemer owns all shares
        if redeemer_balance != vault_info.total_shares {
            panic!("must own all shares to redeem NFT");
        }

        // Mark as redeemed
        vault_info.is_redeemed = true;
        vaults.set(vault_id, vault_info);
        env.storage().instance().set(&Self::VAULTS, &vaults);

        // Clear redeemer's balance (all shares are consumed)
        let mut updated_balances = balances.clone();
        let mut updated_redeemer_balances = redeemer_balances.clone();
        updated_redeemer_balances.remove(vault_id);
        updated_balances.set(redeemer.clone(), updated_redeemer_balances);
        env.storage()
            .instance()
            .set(&Self::BALANCES, &updated_balances);
    }

    /// Get vault information
    ///
    /// # Arguments
    /// * `vault_id` - The vault ID
    ///
    /// # Returns
    /// VaultInfo struct with all vault details
    pub fn get_vault_info(env: Env, vault_id: u32) -> VaultInfo {
        let vaults: Map<u32, VaultInfo> = env
            .storage()
            .instance()
            .get(&Self::VAULTS)
            .unwrap_or(Map::new(&env));

        vaults.get(vault_id).expect("vault not found")
    }

    /// Get balance of shares for an address in a specific vault
    ///
    /// # Arguments
    /// * `owner` - Address to query
    /// * `vault_id` - The vault ID
    ///
    /// # Returns
    /// Number of shares owned
    pub fn get_balance(env: Env, owner: Address, vault_id: u32) -> u128 {
        let balances: Map<Address, Map<u32, u128>> = env
            .storage()
            .instance()
            .get(&Self::BALANCES)
            .unwrap_or(Map::new(&env));

        let owner_balances = balances.get(owner).unwrap_or(Map::new(&env));
        owner_balances.get(vault_id).unwrap_or(0u128)
    }

    /// Get all vault IDs that an address has shares in
    ///
    /// # Arguments
    /// * `owner` - Address to query
    ///
    /// # Returns
    /// Vector of vault IDs where owner has shares
    ///
    /// Note: Map doesn't have a keys() method in Soroban SDK 21.7
    /// This is a limitation - in production, you'd maintain a separate index
    /// For now, return empty Vec as placeholder
    pub fn get_owner_vaults(env: Env, _owner: Address) -> Vec<u32> {
        // Note: Map doesn't have a keys() method in Soroban SDK 21.7
        // This is a limitation - in production, you'd maintain a separate index
        // For now, return empty Vec as placeholder
        Vec::new(&env)
    }

    /// Get total number of vaults created
    ///
    /// # Returns
    /// Next vault ID (which equals total vaults since IDs start at 1)
    pub fn get_total_vaults(env: Env) -> u32 {
        let next_vault_id: u32 = env
            .storage()
            .instance()
            .get(&Self::NEXT_VAULT_ID)
            .unwrap_or(1u32);

        if next_vault_id == 0 {
            0
        } else {
            next_vault_id - 1
        }
    }
}
