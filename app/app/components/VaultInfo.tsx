"use client";

import { useState, useEffect } from "react";
import { Client, VaultInfo } from "@/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface VaultInfoProps {
    client: Client;
}

const VaultInfoComponent = ({
    client
}: VaultInfoProps) => {
    const [vaultId, setVaultId] = useState("");
    const [vaultInfo, setVaultInfo] = useState<VaultInfo | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const fetchVaultInfo = async () => {
        if (!vaultId) {
            alert("Please enter a vault ID!");
            return;
        }

        const vaultIdNum = parseInt(vaultId);

        if (isNaN(vaultIdNum) || vaultIdNum <= 0) {
            alert("Vault ID must be a valid positive number!");
            return;
        }

        setIsLoading(true);
        try {
            const result = await client.get_vault_info({ vault_id: vaultIdNum });
            setVaultInfo(result.result || null);
        } catch (error: any) {
            console.error("Error fetching vault info:", error);
            alert(error.message || "Failed to fetch vault info");
            setVaultInfo(null);
        } finally {
            setIsLoading(false);
        }
    };

    const formatPrice = (price: bigint) => {
        const xlm = Number(price) / 10_000_000;
        return xlm.toFixed(7);
    };

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">Vault Information</CardTitle>
                <CardDescription className="text-gray-400">
                    View detailed information about a specific vault
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="vaultId" className="text-white">Vault ID</Label>
                    <div className="flex gap-2">
                        <Input
                            id="vaultId"
                            type="number"
                            value={vaultId}
                            onChange={(e) => setVaultId(e.target.value)}
                            className="bg-gray-700 text-white border-gray-600"
                            placeholder="1"
                            min="1"
                        />
                        <Button
                            onClick={fetchVaultInfo}
                            disabled={isLoading}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                            {isLoading ? "Loading..." : "Fetch"}
                        </Button>
                    </div>
                </div>

                {vaultInfo && (
                    <div className="bg-gray-700 rounded-lg p-4 space-y-3">
                        <div>
                            <p className="text-sm text-gray-400">Is Redeemed</p>
                            <p className="text-white font-semibold">{vaultInfo.is_redeemed ? "Yes" : "No"}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">NFT Token ID</p>
                            <p className="text-white font-semibold break-all">{vaultInfo.nft_token_id}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">NFT Metadata URI</p>
                            <p className="text-white font-semibold break-all">{vaultInfo.nft_metadata_uri}</p>
                            {vaultInfo.nft_metadata_uri.startsWith("http") && (
                                <img
                                    src={vaultInfo.nft_metadata_uri}
                                    alt="NFT"
                                    className="w-full h-auto rounded-lg mt-2"
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                    }}
                                />
                            )}
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Original Owner</p>
                            <p className="text-white font-semibold break-all">{vaultInfo.original_owner}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Price Per Share</p>
                            <p className="text-white font-semibold">{formatPrice(vaultInfo.price_per_share)} XLM</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Total Shares</p>
                            <p className="text-white font-semibold">{vaultInfo.total_shares.toString()}</p>
                        </div>
                    </div>
                )}

                {!vaultInfo && !isLoading && vaultId && (
                    <p className="text-gray-400 text-center py-4">No vault found with this ID</p>
                )}
            </CardContent>
        </Card>
    );
};

export default VaultInfoComponent;

