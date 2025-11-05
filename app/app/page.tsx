"use client";

import { useState, useEffect } from "react";
import toast from 'react-hot-toast';

// --- 1. IMPORT YOUR GENERATED CLIENT AND WALLET KIT ---
import { Client, networks } from "@/index";
import { kit } from "./components/wallet-connect";
import InitContract from "./components/InitContract";
import FractionalizeNft from "./components/FractionalizeNft";
import BuyShares from "./components/BuyShares";
import TransferShares from "./components/TransferShares";
import UpdatePrice from "./components/UpdatePrice";
import RedeemNft from "./components/RedeemNft";
import VaultInfo from "./components/VaultInfo";
import MyVaults from "./components/MyVaults";
import VaultList from "./components/VaultList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// --- 2. CONFIGURE YOUR CONTRACT AND NETWORK ---
const CONTRACT_ID = networks.testnet.contractId;
const RPC_URL = "https://soroban-testnet.stellar.org";
const NETWORK_PASSPHRASE = networks.testnet.networkPassphrase;

export default function Home() {
  // Wallet & Client State
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- 3. INITIALIZE CLIENT ON WALLET CONNECT ---
  useEffect(() => {
    if (publicKey) {
      const newClient = new Client({
        rpcUrl: RPC_URL,
        networkPassphrase: NETWORK_PASSPHRASE,
        contractId: CONTRACT_ID,
        publicKey: publicKey, // The 'source' account for transactions
        signTransaction: (tx) => kit.signTransaction(tx),
      });
      setClient(newClient);
    }
  }, [publicKey]);

  const handleTransaction = async (promise: Promise<any>, successMessage: string) => {
    setIsLoading(true);
    await toast.promise(promise, {
      loading: 'Processing transaction...',
      success: () => {
        setIsLoading(false);
        return successMessage;
      },
      error: (err) => {
        setIsLoading(false);
        return err.message || 'An error occurred.';
      },
    });
  };

  // --- 5. RENDER THE UI (JSX) ---
  return (
    <div className="flex justify-center min-h-screen bg-gray-900 text-white p-8 font-sans">
      <div className="w-full max-w-6xl">
        <h1 className="text-4xl font-bold mb-2 text-center text-blue-400">NFT Fractionalization Platform</h1>
        <p className="text-center text-gray-400 mb-6">Fractionalize NFTs and trade shares on Soroban.</p>

        {/* --- Connect & Status Panel --- */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-8">
          <button
            onClick={async () => {
              await kit.openModal({
                onWalletSelected: async (option) => {
                  kit.setWallet(option.id);
                  const { address } = await kit.getAddress();
                  setPublicKey(address);
                  toast.success('Wallet connected!');
                },
              });
            }}
            disabled={isLoading || !!publicKey}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
          >
            {publicKey ? "Wallet Connected!" : "Connect Freighter Wallet"}
          </button>

          {publicKey && (
            <p className="text-sm text-center mt-4 text-green-400 break-all">
              {publicKey}
            </p>
          )}
        </div>

        {/* --- Main Content Area --- */}
        {client && publicKey && (
          <Tabs defaultValue="fractionalize" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-gray-800">
              <TabsTrigger value="fractionalize">Fractionalize</TabsTrigger>
              <TabsTrigger value="manage">Manage</TabsTrigger>
              <TabsTrigger value="view">View</TabsTrigger>
              <TabsTrigger value="setup">Setup</TabsTrigger>
            </TabsList>

            <TabsContent value="fractionalize" className="mt-4">
              <div className="grid grid-cols-1 gap-4">
                <FractionalizeNft
                  client={client}
                  publicKey={publicKey}
                  onTransaction={handleTransaction}
                />
              </div>
            </TabsContent>

            <TabsContent value="trade" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <BuyShares
                  client={client}
                  publicKey={publicKey}
                  onTransaction={handleTransaction}
                />
                <TransferShares
                  client={client}
                  publicKey={publicKey}
                  onTransaction={handleTransaction}
                />
              </div>
            </TabsContent>

            <TabsContent value="manage" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <UpdatePrice
                  client={client}
                  publicKey={publicKey}
                  onTransaction={handleTransaction}
                />
                <RedeemNft
                  client={client}
                  publicKey={publicKey}
                  onTransaction={handleTransaction}
                />
              </div>
            </TabsContent>

            <TabsContent value="view" className="mt-4">
              <div className="grid grid-cols-1 gap-4">
                <VaultList client={client} />
                <MyVaults client={client} publicKey={publicKey} />
                <VaultInfo client={client} />
              </div>
            </TabsContent>

            <TabsContent value="setup" className="mt-4">
              <InitContract
                client={client}
                onTransaction={handleTransaction}
              />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
