"use client";

import { useState, useEffect } from "react";
import { Client } from "@/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface MyVaultsProps {
    client: Client;
    publicKey: string;
}

const MyVaults = ({
    client,
    publicKey
}: MyVaultsProps) => {
    const [ownerAddress, setOwnerAddress] = useState(publicKey);
    const [vaults, setVaults] = useState<number[]>([]);
    const [balances, setBalances] = useState<Map<number, bigint>>(new Map());
    const [isLoading, setIsLoading] = useState(false);

    const fetchVaults = async () => {
        if (!ownerAddress) {
            alert("Please enter an owner address!");
            return;
        }

        setIsLoading(true);
        try {
            const result = await client.get_owner_vaults({ _owner: ownerAddress });
            const vaultList = result.result || [];
            setVaults(vaultList);

            // Fetch balances for each vault
            const balanceMap = new Map<number, bigint>();
            for (const vaultId of vaultList) {
                try {
                    const balanceResult = await client.get_balance({
                        owner: ownerAddress,
                        vault_id: vaultId,
                    });
                    balanceMap.set(vaultId, balanceResult.result || 0n);
                } catch (error) {
                    console.error(`Error fetching balance for vault ${vaultId}:`, error);
                    balanceMap.set(vaultId, 0n);
                }
            }
            setBalances(balanceMap);
        } catch (error: any) {
            console.error("Error fetching vaults:", error);
            alert(error.message || "Failed to fetch vaults");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (publicKey) {
            setOwnerAddress(publicKey);
        }
    }, [publicKey]);

    useEffect(() => {
        if (ownerAddress && publicKey && ownerAddress === publicKey) {
            fetchVaults();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ownerAddress, publicKey]);

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">My Vaults</CardTitle>
                <CardDescription className="text-gray-400">
                    View all vaults where you have shares and your balance in each vault
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="ownerAddress" className="text-white">Owner Address</Label>
                    <div className="flex gap-2">
                        <Input
                            id="ownerAddress"
                            type="text"
                            value={ownerAddress}
                            onChange={(e) => setOwnerAddress(e.target.value)}
                            className="bg-gray-700 text-white border-gray-600"
                            placeholder="G..."
                        />
                        <Button
                            onClick={fetchVaults}
                            disabled={isLoading}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                            {isLoading ? "Loading..." : "Fetch"}
                        </Button>
                    </div>
                </div>

                {vaults.length > 0 ? (
                    <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-white">Your Vaults:</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {vaults.map((vaultId) => (
                                <div key={vaultId} className="bg-gray-700 rounded-lg p-4 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <p className="text-sm text-gray-400">Vault ID</p>
                                        <p className="text-white font-semibold">{vaultId}</p>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <p className="text-sm text-gray-400">Your Balance</p>
                                        <p className="text-white font-semibold">{balances.get(vaultId)?.toString() || "0"} shares</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    !isLoading && (
                        <p className="text-gray-400 text-center py-4">No vaults found for this address</p>
                    )
                )}
            </CardContent>
        </Card>
    );
};

export default MyVaults;

