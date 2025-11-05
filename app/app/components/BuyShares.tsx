"use client";

import { useState } from "react";
import { Client } from "@/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface BuySharesProps {
    client: Client;
    publicKey: string;
    onTransaction: (promise: Promise<any>, successMessage: string) => void;
}

const BuyShares = ({
    client,
    publicKey,
    onTransaction
}: BuySharesProps) => {
    const [buyer, setBuyer] = useState(publicKey);
    const [vaultId, setVaultId] = useState("");
    const [shareAmount, setShareAmount] = useState("");
    const [seller, setSeller] = useState("");

    const handleBuyShares = async () => {
        if (!buyer || !vaultId || !shareAmount || !seller) {
            alert("All fields are required!");
            return;
        }

        const vaultIdNum = parseInt(vaultId);
        const shareAmountNum = BigInt(shareAmount);

        if (isNaN(vaultIdNum) || vaultIdNum <= 0) {
            alert("Vault ID must be a valid positive number!");
            return;
        }

        if (shareAmountNum <= 0n) {
            alert("Share amount must be greater than 0!");
            return;
        }

        const promise = client.buy_shares({
            buyer,
            vault_id: vaultIdNum,
            share_amount: shareAmountNum,
            seller,
        }).then(tx => tx.signAndSend());

        onTransaction(promise, "Shares purchased successfully!");

        // Reset form
        setVaultId("");
        setShareAmount("");
        setSeller("");
    };

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">Buy Shares</CardTitle>
                <CardDescription className="text-gray-400">
                    Buy shares of a fractionalized NFT from a seller. You can purchase portions of an NFT from other owners.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="buyer" className="text-white">Buyer Address</Label>
                    <Input
                        id="buyer"
                        type="text"
                        value={buyer}
                        onChange={(e) => setBuyer(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="G..."
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="vaultId" className="text-white">Vault ID</Label>
                    <Input
                        id="vaultId"
                        type="number"
                        value={vaultId}
                        onChange={(e) => setVaultId(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="1"
                        min="1"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="shareAmount" className="text-white">Share Amount</Label>
                    <Input
                        id="shareAmount"
                        type="number"
                        value={shareAmount}
                        onChange={(e) => setShareAmount(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="100"
                        min="1"
                    />
                    <p className="text-xs text-gray-400">Number of shares to buy</p>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="seller" className="text-white">Seller Address</Label>
                    <Input
                        id="seller"
                        type="text"
                        value={seller}
                        onChange={(e) => setSeller(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="G..."
                    />
                </div>
                <Button
                    onClick={handleBuyShares}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                    Buy Shares
                </Button>
            </CardContent>
        </Card>
    );
};

export default BuyShares;

