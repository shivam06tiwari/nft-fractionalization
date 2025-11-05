"use client";

import { useState } from "react";
import { Client } from "@/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface TransferSharesProps {
    client: Client;
    publicKey: string;
    onTransaction: (promise: Promise<any>, successMessage: string) => void;
}

const TransferShares = ({
    client,
    publicKey,
    onTransaction
}: TransferSharesProps) => {
    const [from, setFrom] = useState(publicKey);
    const [vaultId, setVaultId] = useState("");
    const [to, setTo] = useState("");
    const [amount, setAmount] = useState("");

    const handleTransferShares = async () => {
        if (!from || !vaultId || !to || !amount) {
            alert("All fields are required!");
            return;
        }

        const vaultIdNum = parseInt(vaultId);
        const amountNum = BigInt(amount);

        if (isNaN(vaultIdNum) || vaultIdNum <= 0) {
            alert("Vault ID must be a valid positive number!");
            return;
        }

        if (amountNum <= 0n) {
            alert("Amount must be greater than 0!");
            return;
        }

        const promise = client.transfer_shares({
            from,
            vault_id: vaultIdNum,
            to,
            amount: amountNum,
        }).then(tx => tx.signAndSend());

        onTransaction(promise, "Shares transferred successfully!");

        // Reset form
        setVaultId("");
        setTo("");
        setAmount("");
    };

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">Transfer Shares</CardTitle>
                <CardDescription className="text-gray-400">
                    Transfer shares between addresses. Move your NFT shares to another wallet.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="from" className="text-white">From Address</Label>
                    <Input
                        id="from"
                        type="text"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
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
                    <Label htmlFor="to" className="text-white">To Address</Label>
                    <Input
                        id="to"
                        type="text"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="G..."
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="amount" className="text-white">Amount</Label>
                    <Input
                        id="amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="100"
                        min="1"
                    />
                    <p className="text-xs text-gray-400">Number of shares to transfer</p>
                </div>
                <Button
                    onClick={handleTransferShares}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                    Transfer Shares
                </Button>
            </CardContent>
        </Card>
    );
};

export default TransferShares;

