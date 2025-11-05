# NFT Battle Game Contract Invoke Commands

Contract ID: `CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32`
Network: Testnet
Network Passphrase: `Test SDF Network ; September 2015`

## Setup

First, ensure you have a funded account:

```bash
# Generate and fund a test account
stellar keys generate alice --network testnet --fund
```

Or use an existing account:

```bash
# Set source account (replace with your account)
stellar keys use alice --network testnet
```

## Contract Functions

### 1. Initialize Contract

```bash
stellar contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source-account alice \
  --network testnet \
  -- \
  init
```

### 2. Claim NFTs (Mint both NFTs to winner)

```bash
stellar contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source-account alice \
  --network testnet \
  -- \
  claim_nft \
  --recipient GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJ \
  --nft1_image_uri "https://example.com/nft1.png" \
  --nft2_image_uri "https://example.com/nft2.png"
```

**Example with actual addresses:**
```bash
stellar contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source-account alice \
  --network testnet \
  -- \
  claim_nft \
  --recipient GAHK7EEG2WWHVKDNT4CEQFZGKF2LGDSW2IVM4S5DP42RBW3K6BTODB4A \
  --nft1_image_uri "https://ipfs.io/ipfs/QmXxxx..." \
  --nft2_image_uri "https://ipfs.io/ipfs/QmYyyy..."
```

### 3. Store Game Info

```bash
stellar contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source-account alice \
  --network testnet \
  -- \
  game_info \
  --player1 GAHK7EEG2WWHVKDNT4CEQFZGKF2LGDSW2IVM4S5DP42RBW3K6BTODB4A \
  --player2 GBHK7EEG2WWHVKDNT4CEQFZGKF2LGDSW2IVM4S5DP42RBW3K6BTODB4B \
  --nft1_image_uri "https://ipfs.io/ipfs/QmXxxx..." \
  --nft2_image_uri "https://ipfs.io/ipfs/QmYyyy..." \
  --winner GAHK7EEG2WWHVKDNT4CEQFZGKF2LGDSW2IVM4S5DP42RBW3K6BTODB4A
```

### 4. Get NFTs Owned by Address (Read-only)

```bash
stellar contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source-account alice \
  --network testnet \
  -- \
  get_nfts \
  --owner GAHK7EEG2WWHVKDNT4CEQFZGKF2LGDSW2IVM4S5DP42RBW3K6BTODB4A
```

### 5. Get Game Info by ID (Read-only)

```bash
stellar contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source-account alice \
  --network testnet \
  -- \
  get_game_info \
  --game_id 1
```

## Alternative: Using Soroban CLI

If you have `soroban` CLI installed, you can also use:

```bash
# Initialize
soroban contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source alice \
  --network testnet \
  -- init

# Claim NFTs
soroban contract invoke \
  --id CCH2G7C7NOOQK6WFE5XFL56TBCZTWAIIWMTVH7ADIXCUPH7OFEW46K32 \
  --source alice \
  --network testnet \
  -- claim_nft \
  --recipient GAHK7EEG2WWHVKDNT4CEQFZGKF2LGDSW2IVM4S5DP42RBW3K6BTODB4A \
  --nft1_image_uri "https://example.com/nft1.png" \
  --nft2_image_uri "https://example.com/nft2.png"
```

## Notes

- Replace `alice` with your actual key name or account address
- Replace placeholder addresses with actual Stellar addresses (they start with `G`)
- Replace image URIs with actual NFT image URLs or IPFS hashes
- For write operations (init, claim_nft, game_info), you need a funded account
- For read operations (get_nfts, get_game_info), any account can be used as source

