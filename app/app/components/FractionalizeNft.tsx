"use client";

import { useState } from "react";
import { Client } from "@/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FractionalizeNftProps {
    client: Client;
    publicKey: string;
    onTransaction: (promise: Promise<any>, successMessage: string) => void;
}

const FractionalizeNft = ({
    client,
    publicKey,
    onTransaction
}: FractionalizeNftProps) => {
    const [owner, setOwner] = useState(publicKey);
    const [nftTokenId, setNftTokenId] = useState("");
    const [nftMetadataUri, setNftMetadataUri] = useState("");
    const [totalShares, setTotalShares] = useState("");
    const [pricePerShare, setPricePerShare] = useState("");

    const handleFractionalize = async () => {
        if (!owner || !nftTokenId || !nftMetadataUri || !totalShares || !pricePerShare) {
            alert("All fields are required!");
            return;
        }

        const totalSharesNum = BigInt(totalShares);
        const pricePerShareNum = BigInt(pricePerShare);

        if (totalSharesNum <= 0n) {
            alert("Total shares must be greater than 0!");
            return;
        }

        const promise = client.fractionalize({
            owner,
            nft_token_id: nftTokenId,
            nft_metadata_uri: nftMetadataUri,
            total_shares: totalSharesNum,
            price_per_share: pricePerShareNum,
        }).then(tx => tx.signAndSend());

        onTransaction(promise, "NFT fractionalized successfully!");

        // Reset form
        setNftTokenId("");
        setNftMetadataUri("");
        setTotalShares("");
        setPricePerShare("");
    };

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">Fractionalize NFT</CardTitle>
                <CardDescription className="text-gray-400">
                    Create a vault and fractionalize an NFT by issuing shares. This allows multiple people to own portions of an NFT.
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
                    <Label htmlFor="nftTokenId" className="text-white">NFT Token ID</Label>
                    <Input
                        id="nftTokenId"
                        type="text"
                        value={nftTokenId}
                        onChange={(e) => setNftTokenId(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="NFT-001"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="nftMetadataUri" className="text-white">NFT Metadata URI</Label>
                    <Input
                        id="nftMetadataUri"
                        type="text"
                        value={nftMetadataUri}
                        onChange={(e) => setNftMetadataUri(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="https://example.com/metadata.json"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="totalShares" className="text-white">Total Shares</Label>
                    <Input
                        id="totalShares"
                        type="number"
                        value={totalShares}
                        onChange={(e) => setTotalShares(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="1000"
                        min="1"
                    />
                    <p className="text-xs text-gray-400">Number of shares to issue (must be greater than 0)</p>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="pricePerShare" className="text-white">Price Per Share</Label>
                    <Input
                        id="pricePerShare"
                        type="number"
                        value={pricePerShare}
                        onChange={(e) => setPricePerShare(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="1000000000"
                        min="0"
                    />
                    <p className="text-xs text-gray-400">Initial price per share in stroops (1 XLM = 10,000,000 stroops)</p>
                </div>
                <Button
                    onClick={handleFractionalize}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                    Fractionalize NFT
                </Button>
            </CardContent>
        </Card>
    );
};

export default FractionalizeNft;

