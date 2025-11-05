"use client";

import { useState } from "react";
import { Client } from "@/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface RedeemNftProps {
    client: Client;
    publicKey: string;
    onTransaction: (promise: Promise<any>, successMessage: string) => void;
}

const RedeemNft = ({
    client,
    publicKey,
    onTransaction
}: RedeemNftProps) => {
    const [redeemer, setRedeemer] = useState(publicKey);
    const [vaultId, setVaultId] = useState("");

    const handleRedeemNft = async () => {
        if (!redeemer || !vaultId) {
            alert("All fields are required!");
            return;
        }

        const vaultIdNum = parseInt(vaultId);

        if (isNaN(vaultIdNum) || vaultIdNum <= 0) {
            alert("Vault ID must be a valid positive number!");
            return;
        }

        const promise = client.redeem_nft({
            redeemer,
            vault_id: vaultIdNum,
        }).then(tx => tx.signAndSend());

        onTransaction(promise, "NFT redeemed successfully!");

        // Reset form
        setVaultId("");
    };

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">Redeem NFT</CardTitle>
                <CardDescription className="text-gray-400">
                    Redeem the NFT by collecting all shares. You must own all shares of the vault to redeem the NFT.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="redeemer" className="text-white">Redeemer Address</Label>
                    <Input
                        id="redeemer"
                        type="text"
                        value={redeemer}
                        onChange={(e) => setRedeemer(e.target.value)}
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
                <Button
                    onClick={handleRedeemNft}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                    Redeem NFT
                </Button>
            </CardContent>
        </Card>
    );
};

export default RedeemNft;

