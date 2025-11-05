# NFT Fractionalization Smart Contract

A Soroban smart contract for fractionalizing NFTs on the Stellar network. This contract allows NFT owners to split their non-fungible tokens into fungible shares that can be bought, sold, and traded by multiple investors.


<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/b2262401-c527-491f-8d41-bfa1cf8fe5a2" />
CBO5FOWHYOD6URUSFWTLLDJMB63IN7ZYTIGIGEKYCQKLNU3OZBTNFJHJ


## Overview

NFT fractionalization enables NFT owners to divide their digital assets into smaller, tradeable units (shares). This process democratizes access to high-value NFTs by allowing multiple investors to own fractional interests in a single NFT, increasing liquidity and making expensive NFTs more accessible.

### How It Works

1. **Fractionalization**: An NFT owner creates a vault and issues a specified number of shares
2. **Trading**: Shares can be bought, sold, or transferred between addresses
3. **Redemption**: If a user collects 100% of the shares, they can redeem the original NFT

## Features

- ✅ **Fractionalize NFTs**: Split any NFT into customizable number of shares
- ✅ **Share Trading**: Buy and sell shares at market prices
- ✅ **Transfer Shares**: Direct share transfers between addresses
- ✅ **Price Management**: Original owner can update share pricing
- ✅ **NFT Redemption**: Collect all shares to redeem the original NFT
- ✅ **Query Functions**: View vault info, balances, and statistics

## Contract Functions

### `init()`
Initializes the contract storage. Called automatically on first use.

### `fractionalize(owner, nft_token_id, nft_metadata_uri, total_shares, price_per_share)`
Fractionalizes an NFT by creating a vault and issuing shares to the owner.

**Parameters:**
- `owner: Address` - Address that owns the NFT being fractionalized (must authorize)
- `nft_token_id: String` - Unique identifier for the NFT
- `nft_metadata_uri: String` - URI pointing to NFT metadata (IPFS, HTTP, etc.)
- `total_shares: u128` - Number of shares to issue (must be > 0)
- `price_per_share: i128` - Initial price per share

**Returns:**
- `u32` - The vault ID created for this fractionalized NFT

**Example:**
```rust
let vault_id = contract.fractionalize(
    owner,
    "NFT-001".into(),
    "ipfs://Qm...".into(),
    1000,  // 1000 shares
    100    // 100 XLM per share
);
```

### `buy_shares(buyer, vault_id, share_amount, seller)`
Purchases shares from another address. The buyer must authorize the transaction.

**Parameters:**
- `buyer: Address` - Address buying the shares (must authorize)
- `vault_id: u32` - The vault ID to buy shares from
- `share_amount: u128` - Number of shares to buy
- `seller: Address` - Address selling the shares

**Note:** Payment transfer should be handled via Stellar token contracts or native XLM transfers. This function only updates share balances.

**Example:**
```rust
contract.buy_shares(
    buyer,
    1,      // vault_id
    50,     // share_amount
    seller
);
```

### `transfer_shares(from, vault_id, to, amount)`
Transfers shares directly between addresses without payment.

**Parameters:**
- `from: Address` - Address sending the shares (must authorize)
- `vault_id: u32` - The vault ID
- `to: Address` - Recipient address
- `amount: u128` - Number of shares to transfer

**Example:**
```rust
contract.transfer_shares(
    sender,
    1,      // vault_id
    recipient,
    25      // amount
);
```

### `update_price(owner, vault_id, new_price)`
Updates the price per share for a vault. Only the original owner can update pricing.

**Parameters:**
- `owner: Address` - Address that owns the vault (must be original owner and authorize)
- `vault_id: u32` - The vault ID
- `new_price: i128` - New price per share (must be > 0)

**Example:**
```rust
contract.update_price(
    original_owner,
    1,      // vault_id
    150     // new price per share
);
```

### `redeem_nft(redeemer, vault_id)`
Redeems the original NFT by collecting all shares. The redeemer must own 100% of the shares.

**Parameters:**
- `redeemer: Address` - Address redeeming the NFT (must own all shares and authorize)
- `vault_id: u32` - The vault ID to redeem

**Returns:**
- The NFT is considered redeemed. All shares are burned and the vault is marked as redeemed.

**Example:**
```rust
contract.redeem_nft(
    redeemer,
    1  // vault_id
);
```

### `get_vault_info(vault_id)`
Retrieves complete information about a vault.

**Parameters:**
- `vault_id: u32` - The vault ID

**Returns:**
- `VaultInfo` - Struct containing all vault details

**Example:**
```rust
let vault_info = contract.get_vault_info(1);
// vault_info contains: original_owner, nft_token_id, nft_metadata_uri,
//                      total_shares, price_per_share, is_redeemed
```

### `get_balance(owner, vault_id)`
Gets the share balance for a specific address in a vault.

**Parameters:**
- `owner: Address` - Address to query
- `vault_id: u32` - The vault ID

**Returns:**
- `u128` - Number of shares owned

**Example:**
```rust
let balance = contract.get_balance(owner, 1);
```

### `get_total_vaults()`
Returns the total number of vaults created.

**Returns:**
- `u32` - Total number of vaults

**Example:**
```rust
let total = contract.get_total_vaults();
```

## Data Structures

### `VaultInfo`
Represents a fractionalized NFT vault.

```rust
pub struct VaultInfo {
    pub original_owner: Address,      // Address that created the vault
    pub nft_token_id: String,          // Unique NFT identifier
    pub nft_metadata_uri: String,      // URI to NFT metadata
    pub total_shares: u128,            // Total shares issued
    pub price_per_share: i128,         // Current price per share
    pub is_redeemed: bool,             // Whether NFT has been redeemed
}
```

## Storage Layout

The contract uses persistent instance storage:

- `VAULTS`: `Map<u32, VaultInfo>` - Maps vault IDs to vault information
- `BALANCES`: `Map<Address, Map<u32, u128>>` - Maps owner addresses to their vault share balances
- `NEXT_VAULT_ID`: `u32` - Counter for generating unique vault IDs

## Usage Workflow

### 1. Fractionalize an NFT

```rust
// Owner wants to fractionalize their NFT
let vault_id = contract.fractionalize(
    owner,
    "CryptoPunk-1234",
    "ipfs://QmHash...",
    10000,    // 10,000 shares
    50        // 50 XLM per share
);
```

### 2. Buy Shares

```rust
// Alice wants to buy 100 shares from the original owner
// First, Alice transfers payment to owner (via token contract)
// Then update share balances
contract.buy_shares(
    alice,
    vault_id,
    100,
    owner
);
```

### 3. Transfer Shares

```rust
// Alice wants to gift 25 shares to Bob
contract.transfer_shares(
    alice,
    vault_id,
    bob,
    25
);
```

### 4. Update Price

```rust
// Original owner updates price to 75 XLM per share
contract.update_price(
    owner,
    vault_id,
    75
);
```

### 5. Redeem NFT

```rust
// Charlie collects all 10,000 shares and redeems the NFT
contract.redeem_nft(
    charlie,
    vault_id
);
```

## Building

Build the contract for deployment:

```bash
# Build optimized WASM binary
cargo build --target wasm32-unknown-unknown --release
```

The compiled contract will be at:
```
target/wasm32-unknown-unknown/release/nft_battle_game.wasm
```

## Deployment

Deploy to Soroban testnet or mainnet using the Soroban CLI:

```bash
# Install Soroban CLI if not already installed
# curl -sSL https://install.soroban.stellar.org | sh

# Deploy contract
soroban contract deploy \
    --wasm target/wasm32-unknown-unknown/release/nft_battle_game.wasm \
    --source <YOUR_SECRET_KEY> \
    --network testnet
```

## Security Considerations

1. **Authorization**: All state-changing functions require authentication via `require_auth()`
2. **Input Validation**: Functions validate inputs (non-zero amounts, positive prices)
3. **Balance Checks**: Transfer functions verify sufficient balances before operations
4. **Overflow Protection**: Uses `checked_add/sub/mul` to prevent integer overflows
5. **Ownership Verification**: Price updates and redemption verify ownership

## Limitations & Notes

1. **Payment Integration**: The `buy_shares` function calculates payment but doesn't execute token transfers. You'll need to integrate with Stellar token contracts (e.g., Stellar Asset Contract) for actual payment handling.

2. **Map Iteration**: `get_owner_vaults()` returns an empty vector because Soroban SDK 21.7 doesn't support Map iteration. For production, maintain a separate index of vault IDs per owner.

3. **NFT Custody**: This contract tracks NFT metadata but doesn't physically lock the NFT. The original NFT should be held in custody or locked in a separate contract.

4. **Gas Costs**: Consider gas costs when designing share amounts and pricing structures.

## Future Enhancements

- [ ] Integration with Stellar Asset Contract for payment handling
- [ ] Voting mechanism for fractional owners
- [ ] Revenue sharing for fractionalized NFTs
- [ ] Auction mechanism for initial share distribution
- [ ] Secondary market integration
- [ ] Vault indexing for efficient queries

## License

[Specify your license here]

## Contributing

Contributions are welcome! Please ensure all code follows Rust best practices and includes appropriate tests.

## Support

For issues, questions, or contributions, please open an issue on the repository.
