"use client";

import { useState, useEffect } from "react";
import { Client, VaultInfo } from "@/index";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface VaultListProps {
    client: Client;
}

const VaultList = ({
    client
}: VaultListProps) => {
    const [totalVaults, setTotalVaults] = useState<number>(0);
    const [vaultsInfo, setVaultsInfo] = useState<(VaultInfo & { vault_id: number })[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchVaults = async () => {
        setIsLoading(true);
        try {
            const totalResult = await client.get_total_vaults();
            const total = totalResult.result || 0;
            setTotalVaults(total);

            // Fetch info for all vaults
            const vaults: (VaultInfo & { vault_id: number })[] = [];
            for (let i = 1; i <= total; i++) {
                try {
                    const vaultResult = await client.get_vault_info({ vault_id: i });
                    if (vaultResult.result) {
                        vaults.push({ ...vaultResult.result, vault_id: i });
                    }
                } catch (error) {
                    console.error(`Error fetching vault ${i}:`, error);
                }
            }
            setVaultsInfo(vaults);
        } catch (error: any) {
            console.error("Error fetching vaults:", error);
            alert(error.message || "Failed to fetch vaults");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchVaults();
    }, []);

    const formatPrice = (price: bigint) => {
        const xlm = Number(price) / 10_000_000;
        return xlm.toFixed(7);
    };

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">All Vaults</CardTitle>
                <CardDescription className="text-gray-400">
                    View all fractionalized NFT vaults in the system
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                    <p className="text-white">Total Vaults: <span className="font-semibold">{totalVaults}</span></p>
                    <Button
                        onClick={fetchVaults}
                        disabled={isLoading}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                        {isLoading ? "Loading..." : "Refresh"}
                    </Button>
                </div>

                {vaultsInfo.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {vaultsInfo.map((vault) => (
                            <div key={vault.vault_id} className="bg-gray-700 rounded-lg p-4 space-y-3">
                                <div className="flex justify-between items-center">
                                    <p className="text-sm text-gray-400">Vault ID</p>
                                    <p className="text-white font-semibold">{vault.vault_id}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">NFT Token ID</p>
                                    <p className="text-white font-semibold break-all">{vault.nft_token_id}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Status</p>
                                    <p className={`font-semibold ${vault.is_redeemed ? "text-red-400" : "text-green-400"}`}>
                                        {vault.is_redeemed ? "Redeemed" : "Active"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Price Per Share</p>
                                    <p className="text-white font-semibold">{formatPrice(vault.price_per_share)} XLM</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Total Shares</p>
                                    <p className="text-white font-semibold">{vault.total_shares.toString()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Original Owner</p>
                                    <p className="text-white font-semibold break-all text-xs">{vault.original_owner}</p>
                                </div>
                                {vault.nft_metadata_uri.startsWith("http") && (
                                    <img
                                        src={vault.nft_metadata_uri}
                                        alt={`NFT ${vault.vault_id}`}
                                        className="w-full h-auto rounded-lg mt-2"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    !isLoading && (
                        <p className="text-gray-400 text-center py-4">No vaults found</p>
                    )
                )}
            </CardContent>
        </Card>
    );
};

export default VaultList;

