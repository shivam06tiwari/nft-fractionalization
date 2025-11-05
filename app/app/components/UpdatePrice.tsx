"use client";

import { useState } from "react";
import { Client } from "@/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface UpdatePriceProps {
    client: Client;
    publicKey: string;
    onTransaction: (promise: Promise<any>, successMessage: string) => void;
}

const UpdatePrice = ({
    client,
    publicKey,
    onTransaction
}: UpdatePriceProps) => {
    const [owner, setOwner] = useState(publicKey);
    const [vaultId, setVaultId] = useState("");
    const [newPrice, setNewPrice] = useState("");

    const handleUpdatePrice = async () => {
        if (!owner || !vaultId || !newPrice) {
            alert("All fields are required!");
            return;
        }

        const vaultIdNum = parseInt(vaultId);
        const newPriceNum = BigInt(newPrice);

        if (isNaN(vaultIdNum) || vaultIdNum <= 0) {
            alert("Vault ID must be a valid positive number!");
            return;
        }

        if (newPriceNum < 0n) {
            alert("Price cannot be negative!");
            return;
        }

        const promise = client.update_price({
            owner,
            vault_id: vaultIdNum,
            new_price: newPriceNum,
        }).then(tx => tx.signAndSend());

        onTransaction(promise, "Price updated successfully!");

        // Reset form
        setVaultId("");
        setNewPrice("");
    };

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">Update Price</CardTitle>
                <CardDescription className="text-gray-400">
                    Update the price per share for a vault. Only the original owner can update the price.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="owner" className="text-white">Owner Address</Label>
                    <Input
                        id="owner"
                        type="text"
                        value={owner}
                        onChange={(e) => setOwner(e.target.value)}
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
                    <Label htmlFor="newPrice" className="text-white">New Price Per Share</Label>
                    <Input
                        id="newPrice"
                        type="number"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="1000000000"
                        min="0"
                    />
                    <p className="text-xs text-gray-400">New price per share in stroops (1 XLM = 10,000,000 stroops)</p>
                </div>
                <Button
                    onClick={handleUpdatePrice}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                    Update Price
                </Button>
            </CardContent>
        </Card>
    );
};

export default UpdatePrice;

