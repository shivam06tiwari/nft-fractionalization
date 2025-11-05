import { Buffer } from "buffer";
import { Address } from '@stellar/stellar-sdk';
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from '@stellar/stellar-sdk/contract';
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Typepoint,
  Duration,
} from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk'
export * as contract from '@stellar/stellar-sdk/contract'
export * as rpc from '@stellar/stellar-sdk/rpc'

if (typeof window !== 'undefined') {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CBO5FOWHYOD6URUSFWTLLDJMB63IN7ZYTIGIGEKYCQKLNU3OZBTNFJHJ",
  }
} as const


export interface VaultInfo {
  /**
 * Whether the NFT has been redeemed
 */
is_redeemed: boolean;
  /**
 * NFT metadata URI
 */
nft_metadata_uri: string;
  /**
 * NFT token ID (can be a string identifier)
 */
nft_token_id: string;
  /**
 * The address that originally fractionalized the NFT
 */
original_owner: string;
  /**
 * Price per share (in XLM or other token units)
 */
price_per_share: i128;
  /**
 * Total number of shares issued for this NFT
 */
total_shares: u128;
}


export interface ShareBalance {
  /**
 * Number of shares owned
 */
balance: u128;
  /**
 * Vault ID this balance belongs to
 */
vault_id: u32;
}

export interface Client {
  /**
   * Construct and simulate a init transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  init: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a fractionalize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Fractionalize an NFT by creating a vault and issuing shares
   * 
   * # Arguments
   * * `owner` - Address that owns the NFT being fractionalized
   * * `nft_token_id` - Unique identifier for the NFT
   * * `nft_metadata_uri` - URI pointing to NFT metadata
   * * `total_shares` - Number of shares to issue (must be > 0)
   * * `price_per_share` - Initial price per share
   * 
   * # Returns
   * The vault ID created for this fractionalized NFT
   */
  fractionalize: ({owner, nft_token_id, nft_metadata_uri, total_shares, price_per_share}: {owner: string, nft_token_id: string, nft_metadata_uri: string, total_shares: u128, price_per_share: i128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a buy_shares transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Buy shares of a fractionalized NFT
   * 
   * # Arguments
   * * `buyer` - Address buying the shares
   * * `vault_id` - The vault ID to buy shares from
   * * `share_amount` - Number of shares to buy
   * * `seller` - Address selling the shares
   */
  buy_shares: ({buyer, vault_id, share_amount, seller}: {buyer: string, vault_id: u32, share_amount: u128, seller: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a transfer_shares transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Transfer shares between addresses
   * 
   * # Arguments
   * * `from` - Address sending the shares
   * * `vault_id` - The vault ID
   * * `to` - Recipient address
   * * `amount` - Number of shares to transfer
   */
  transfer_shares: ({from, vault_id, to, amount}: {from: string, vault_id: u32, to: string, amount: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a update_price transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Update the price per share for a vault
   * 
   * # Arguments
   * * `owner` - Address that owns the vault (must be original owner)
   * * `vault_id` - The vault ID
   * * `new_price` - New price per share
   */
  update_price: ({owner, vault_id, new_price}: {owner: string, vault_id: u32, new_price: i128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a redeem_nft transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Redeem NFT by collecting all shares
   * The caller must own all shares of the vault
   * 
   * # Arguments
   * * `redeemer` - Address redeeming the NFT (must own all shares)
   * * `vault_id` - The vault ID to redeem
   */
  redeem_nft: ({redeemer, vault_id}: {redeemer: string, vault_id: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_vault_info transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get vault information
   * 
   * # Arguments
   * * `vault_id` - The vault ID
   * 
   * # Returns
   * VaultInfo struct with all vault details
   */
  get_vault_info: ({vault_id}: {vault_id: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<VaultInfo>>

  /**
   * Construct and simulate a get_balance transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get balance of shares for an address in a specific vault
   * 
   * # Arguments
   * * `owner` - Address to query
   * * `vault_id` - The vault ID
   * 
   * # Returns
   * Number of shares owned
   */
  get_balance: ({owner, vault_id}: {owner: string, vault_id: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a get_owner_vaults transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get all vault IDs that an address has shares in
   * 
   * # Arguments
   * * `owner` - Address to query
   * 
   * # Returns
   * Vector of vault IDs where owner has shares
   * 
   * Note: Map doesn't have a keys() method in Soroban SDK 21.7
   * This is a limitation - in production, you'd maintain a separate index
   * For now, return empty Vec as placeholder
   */
  get_owner_vaults: ({_owner}: {_owner: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Array<u32>>>

  /**
   * Construct and simulate a get_total_vaults transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get total number of vaults created
   * 
   * # Returns
   * Next vault ID (which equals total vaults since IDs start at 1)
   */
  get_total_vaults: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u32>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAQAAAAAAAAAAAAAACVZhdWx0SW5mbwAAAAAAAAYAAAAhV2hldGhlciB0aGUgTkZUIGhhcyBiZWVuIHJlZGVlbWVkAAAAAAAAC2lzX3JlZGVlbWVkAAAAAAEAAAAQTkZUIG1ldGFkYXRhIFVSSQAAABBuZnRfbWV0YWRhdGFfdXJpAAAAEAAAAClORlQgdG9rZW4gSUQgKGNhbiBiZSBhIHN0cmluZyBpZGVudGlmaWVyKQAAAAAAAAxuZnRfdG9rZW5faWQAAAAQAAAAMlRoZSBhZGRyZXNzIHRoYXQgb3JpZ2luYWxseSBmcmFjdGlvbmFsaXplZCB0aGUgTkZUAAAAAAAOb3JpZ2luYWxfb3duZXIAAAAAABMAAAAtUHJpY2UgcGVyIHNoYXJlIChpbiBYTE0gb3Igb3RoZXIgdG9rZW4gdW5pdHMpAAAAAAAAD3ByaWNlX3Blcl9zaGFyZQAAAAALAAAAKlRvdGFsIG51bWJlciBvZiBzaGFyZXMgaXNzdWVkIGZvciB0aGlzIE5GVAAAAAAADHRvdGFsX3NoYXJlcwAAAAo=",
        "AAAAAQAAAAAAAAAAAAAADFNoYXJlQmFsYW5jZQAAAAIAAAAWTnVtYmVyIG9mIHNoYXJlcyBvd25lZAAAAAAAB2JhbGFuY2UAAAAACgAAACBWYXVsdCBJRCB0aGlzIGJhbGFuY2UgYmVsb25ncyB0bwAAAAh2YXVsdF9pZAAAAAQ=",
        "AAAAAAAAAAAAAAAEaW5pdAAAAAAAAAAA",
        "AAAAAAAAAY1GcmFjdGlvbmFsaXplIGFuIE5GVCBieSBjcmVhdGluZyBhIHZhdWx0IGFuZCBpc3N1aW5nIHNoYXJlcwoKIyBBcmd1bWVudHMKKiBgb3duZXJgIC0gQWRkcmVzcyB0aGF0IG93bnMgdGhlIE5GVCBiZWluZyBmcmFjdGlvbmFsaXplZAoqIGBuZnRfdG9rZW5faWRgIC0gVW5pcXVlIGlkZW50aWZpZXIgZm9yIHRoZSBORlQKKiBgbmZ0X21ldGFkYXRhX3VyaWAgLSBVUkkgcG9pbnRpbmcgdG8gTkZUIG1ldGFkYXRhCiogYHRvdGFsX3NoYXJlc2AgLSBOdW1iZXIgb2Ygc2hhcmVzIHRvIGlzc3VlIChtdXN0IGJlID4gMCkKKiBgcHJpY2VfcGVyX3NoYXJlYCAtIEluaXRpYWwgcHJpY2UgcGVyIHNoYXJlCgojIFJldHVybnMKVGhlIHZhdWx0IElEIGNyZWF0ZWQgZm9yIHRoaXMgZnJhY3Rpb25hbGl6ZWQgTkZUAAAAAAAADWZyYWN0aW9uYWxpemUAAAAAAAAFAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAADG5mdF90b2tlbl9pZAAAABAAAAAAAAAAEG5mdF9tZXRhZGF0YV91cmkAAAAQAAAAAAAAAAx0b3RhbF9zaGFyZXMAAAAKAAAAAAAAAA9wcmljZV9wZXJfc2hhcmUAAAAACwAAAAEAAAAE",
        "AAAAAAAAANdCdXkgc2hhcmVzIG9mIGEgZnJhY3Rpb25hbGl6ZWQgTkZUCgojIEFyZ3VtZW50cwoqIGBidXllcmAgLSBBZGRyZXNzIGJ1eWluZyB0aGUgc2hhcmVzCiogYHZhdWx0X2lkYCAtIFRoZSB2YXVsdCBJRCB0byBidXkgc2hhcmVzIGZyb20KKiBgc2hhcmVfYW1vdW50YCAtIE51bWJlciBvZiBzaGFyZXMgdG8gYnV5CiogYHNlbGxlcmAgLSBBZGRyZXNzIHNlbGxpbmcgdGhlIHNoYXJlcwAAAAAKYnV5X3NoYXJlcwAAAAAABAAAAAAAAAAFYnV5ZXIAAAAAAAATAAAAAAAAAAh2YXVsdF9pZAAAAAQAAAAAAAAADHNoYXJlX2Ftb3VudAAAAAoAAAAAAAAABnNlbGxlcgAAAAAAEwAAAAA=",
        "AAAAAAAAALVUcmFuc2ZlciBzaGFyZXMgYmV0d2VlbiBhZGRyZXNzZXMKCiMgQXJndW1lbnRzCiogYGZyb21gIC0gQWRkcmVzcyBzZW5kaW5nIHRoZSBzaGFyZXMKKiBgdmF1bHRfaWRgIC0gVGhlIHZhdWx0IElECiogYHRvYCAtIFJlY2lwaWVudCBhZGRyZXNzCiogYGFtb3VudGAgLSBOdW1iZXIgb2Ygc2hhcmVzIHRvIHRyYW5zZmVyAAAAAAAAD3RyYW5zZmVyX3NoYXJlcwAAAAAEAAAAAAAAAARmcm9tAAAAEwAAAAAAAAAIdmF1bHRfaWQAAAAEAAAAAAAAAAJ0bwAAAAAAEwAAAAAAAAAGYW1vdW50AAAAAAAKAAAAAA==",
        "AAAAAAAAALRVcGRhdGUgdGhlIHByaWNlIHBlciBzaGFyZSBmb3IgYSB2YXVsdAoKIyBBcmd1bWVudHMKKiBgb3duZXJgIC0gQWRkcmVzcyB0aGF0IG93bnMgdGhlIHZhdWx0IChtdXN0IGJlIG9yaWdpbmFsIG93bmVyKQoqIGB2YXVsdF9pZGAgLSBUaGUgdmF1bHQgSUQKKiBgbmV3X3ByaWNlYCAtIE5ldyBwcmljZSBwZXIgc2hhcmUAAAAMdXBkYXRlX3ByaWNlAAAAAwAAAAAAAAAFb3duZXIAAAAAAAATAAAAAAAAAAh2YXVsdF9pZAAAAAQAAAAAAAAACW5ld19wcmljZQAAAAAAAAsAAAAA",
        "AAAAAAAAAMFSZWRlZW0gTkZUIGJ5IGNvbGxlY3RpbmcgYWxsIHNoYXJlcwpUaGUgY2FsbGVyIG11c3Qgb3duIGFsbCBzaGFyZXMgb2YgdGhlIHZhdWx0CgojIEFyZ3VtZW50cwoqIGByZWRlZW1lcmAgLSBBZGRyZXNzIHJlZGVlbWluZyB0aGUgTkZUIChtdXN0IG93biBhbGwgc2hhcmVzKQoqIGB2YXVsdF9pZGAgLSBUaGUgdmF1bHQgSUQgdG8gcmVkZWVtAAAAAAAACnJlZGVlbV9uZnQAAAAAAAIAAAAAAAAACHJlZGVlbWVyAAAAEwAAAAAAAAAIdmF1bHRfaWQAAAAEAAAAAA==",
        "AAAAAAAAAHFHZXQgdmF1bHQgaW5mb3JtYXRpb24KCiMgQXJndW1lbnRzCiogYHZhdWx0X2lkYCAtIFRoZSB2YXVsdCBJRAoKIyBSZXR1cm5zClZhdWx0SW5mbyBzdHJ1Y3Qgd2l0aCBhbGwgdmF1bHQgZGV0YWlscwAAAAAAAA5nZXRfdmF1bHRfaW5mbwAAAAAAAQAAAAAAAAAIdmF1bHRfaWQAAAAEAAAAAQAAB9AAAAAJVmF1bHRJbmZvAAAA",
        "AAAAAAAAAKBHZXQgYmFsYW5jZSBvZiBzaGFyZXMgZm9yIGFuIGFkZHJlc3MgaW4gYSBzcGVjaWZpYyB2YXVsdAoKIyBBcmd1bWVudHMKKiBgb3duZXJgIC0gQWRkcmVzcyB0byBxdWVyeQoqIGB2YXVsdF9pZGAgLSBUaGUgdmF1bHQgSUQKCiMgUmV0dXJucwpOdW1iZXIgb2Ygc2hhcmVzIG93bmVkAAAAC2dldF9iYWxhbmNlAAAAAAIAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAIdmF1bHRfaWQAAAAEAAAAAQAAAAo=",
        "AAAAAAAAATpHZXQgYWxsIHZhdWx0IElEcyB0aGF0IGFuIGFkZHJlc3MgaGFzIHNoYXJlcyBpbgoKIyBBcmd1bWVudHMKKiBgb3duZXJgIC0gQWRkcmVzcyB0byBxdWVyeQoKIyBSZXR1cm5zClZlY3RvciBvZiB2YXVsdCBJRHMgd2hlcmUgb3duZXIgaGFzIHNoYXJlcwoKTm90ZTogTWFwIGRvZXNuJ3QgaGF2ZSBhIGtleXMoKSBtZXRob2QgaW4gU29yb2JhbiBTREsgMjEuNwpUaGlzIGlzIGEgbGltaXRhdGlvbiAtIGluIHByb2R1Y3Rpb24sIHlvdSdkIG1haW50YWluIGEgc2VwYXJhdGUgaW5kZXgKRm9yIG5vdywgcmV0dXJuIGVtcHR5IFZlYyBhcyBwbGFjZWhvbGRlcgAAAAAAEGdldF9vd25lcl92YXVsdHMAAAABAAAAAAAAAAZfb3duZXIAAAAAABMAAAABAAAD6gAAAAQ=",
        "AAAAAAAAAGxHZXQgdG90YWwgbnVtYmVyIG9mIHZhdWx0cyBjcmVhdGVkCgojIFJldHVybnMKTmV4dCB2YXVsdCBJRCAod2hpY2ggZXF1YWxzIHRvdGFsIHZhdWx0cyBzaW5jZSBJRHMgc3RhcnQgYXQgMSkAAAAQZ2V0X3RvdGFsX3ZhdWx0cwAAAAAAAAABAAAABA==" ]),
      options
    )
  }
  public readonly fromJSON = {
    init: this.txFromJSON<null>,
        fractionalize: this.txFromJSON<u32>,
        buy_shares: this.txFromJSON<null>,
        transfer_shares: this.txFromJSON<null>,
        update_price: this.txFromJSON<null>,
        redeem_nft: this.txFromJSON<null>,
        get_vault_info: this.txFromJSON<VaultInfo>,
        get_balance: this.txFromJSON<u128>,
        get_owner_vaults: this.txFromJSON<Array<u32>>,
        get_total_vaults: this.txFromJSON<u32>
  }
}