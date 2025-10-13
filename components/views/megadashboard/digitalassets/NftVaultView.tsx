```tsx
// components/views/megadashboard/digitalassets/NftVaultView.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";

// New imports based on the provided tree structure and feature plan
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import FeatureGuard from '../../../FeatureGuard';
import Paywall from '../../../Paywall';
import DashboardTile from '../../../DashboardTile';

// Contexts
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';

// Types (relative to project root 'types' folder)
import { NftAsset, CryptoWallet } from '../../../../types/models/crypto';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { AiInsight } from '../../../../types/models/ai/ai-insight';
import { FeatureDetails } from '../../../../types/models/paywall/feature-details';
import { UserProfile } from '../../../../types/models/user/profile';
import { Timestamp } from '../../../../types/models/common'; // Assuming common types might be useful

// Placeholder interfaces for data not explicitly in the provided types/models,
// but logically needed for NFT details. In a real project, these would be
// defined in the appropriate `types/models/crypto` or `types/models/digitalassets` files.
interface SmartContractDetails {
    address: string;
    standard: string; // e.g., ERC-721, ERC-1155
    owner: string;
    deployedBlock: number;
    abi: any; // ABI JSON or link
    functions: string[];
    verified: boolean;
    creationDate: Timestamp;
}

interface OnChainAnalytics {
    floorPrice: number;
    marketCap: number;
    volume24h: number;
    totalOwners: number;
    averageSalePrice: number;
    rarityScore: number;
    liquidityScore: number;
}

// Placeholder for constants if not found in constants.tsx.
// In a real project, these would be imported from `../../../../constants`.
const API_KEY_GOOGLE_GEMINI = process.env.VITE_GOOGLE_GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY';
export const NFT_VALUATION_PRO_FEATURE_ID = 'nft-valuation-pro';
export const AI_INSIGHTS_NFT_FEATURE_ID = 'ai-nft-insights';
export const NFT_MINTING_FEATURE_ID = 'nft-minting-feature';

// --- NftCard Component ---
interface NftCardProps {
    nft: NftAsset;
    onSelectForValuation: (nftName: string) => void;
    onViewDetails: (nftId: string) => void;
}

export const NftCard: React.FC<NftCardProps> = ({ nft, onSelectForValuation, onViewDetails }) => {
    return (
        <Card className="p-4 bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-700">
            <img src={nft.imageUrl} alt={nft.name} className="w-full h-48 object-cover rounded-md mb-4" />
            <h4 className="text-lg font-semibold text-white truncate mb-1">{nft.name}</h4>
            <p className="text-sm text-gray-400">Collection: {nft.collection}</p>
            <p className="text-sm text-gray-400">Value: ${nft.currentValue?.toFixed(2) || 'N/A'}</p>
            <div className="mt-4 flex flex-col space-y-2">
                <button
                    onClick={() => onViewDetails(nft.id)}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-md font-medium"
                >
                    View Details
                </button>
                <button
                    onClick={() => onSelectForValuation(nft.name)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs rounded-md font-medium"
                >
                    AI Valuate
                </button>
            </div>
        </Card>
    );
};

// --- NftDetailModal Component ---
interface NftDetailModalProps {
    nft: NftAsset;
    smartContractDetails?: SmartContractDetails;
    onChainAnalytics?: OnChainAnalytics;
    onClose: () => void;
}

export const NftDetailModal: React.FC<NftDetailModalProps> = ({ nft, smartContractDetails, onChainAnalytics, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full border border-gray-700" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-white">{nft.name} Details</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl font-semibold">&times;</button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <img src={nft.imageUrl} alt={nft.name} className="w-full h-auto object-cover rounded-md mb-4 shadow-lg" />
                        <h4 className="text-2xl font-bold text-white mb-2">{nft.name}</h4>
                        <p className="text-sm text-gray-300 mb-1"><strong>Collection:</strong> {nft.collection}</p>
                        <p className="text-sm text-gray-300 mb-1"><strong>Owner:</strong> {nft.owner}</p>
                        <p className="text-sm text-gray-300 mb-1"><strong>Token ID:</strong> {nft.tokenId}</p>
                        <p className="text-sm text-gray-300 mb-1"><strong>Blockchain:</strong> {nft.blockchain}</p>
                        <p className="text-sm text-gray-300 mb-1"><strong>Current Value:</strong> <span className="text-green-400 font-medium">${nft.currentValue?.toFixed(2) || 'N/A'}</span></p>
                        {nft.lastSalePrice && <p className="text-sm text-gray-300 mb-1"><strong>Last Sale:</strong> ${nft.lastSalePrice.toFixed(2)} on {new Date(nft.lastSaleDate || '').toLocaleDateString()}</p>}
                        {nft.description && <p className="text-sm text-gray-400 mt-3">{nft.description}</p>}
                    </div>
                    <div className="space-y-4">
                        <Card title="Smart Contract Details">
                            {smartContractDetails ? (
                                <div className="text-sm text-gray-300 space-y-1">
                                    <p><strong>Address:</strong> <span className="break-all text-cyan-400">{smartContractDetails.address}</span></p>
                                    <p><strong>Standard:</strong> {smartContractDetails.standard}</p>
                                    <p><strong>Owner:</strong> {smartContractDetails.owner}</p>
                                    <p><strong>Deployed Block:</strong> {smartContractDetails.deployedBlock}</p>
                                    <p><strong>Verified:</strong> {smartContractDetails.verified ? 'Yes' : 'No'}</p>
                                    <p><strong>Creation Date:</strong> {new Date(smartContractDetails.creationDate).toLocaleDateString()}</p>
                                    <p><strong>Key Functions:</strong> {smartContractDetails.functions.join(', ')}</p>
                                    <a href={`https://etherscan.io/address/${smartContractDetails.address}`} target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:underline text-xs mt-2 block">View on Blockchain Explorer</a>
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm">Loading smart contract details...</p>
                            )}
                        </Card>
                        <Card title="On-Chain Analytics">
                            {onChainAnalytics ? (
                                <div className="text-sm text-gray-300 space-y-1">
                                    <p><strong>Floor Price:</strong> <span className="text-yellow-400 font-medium">${onChainAnalytics.floorPrice?.toFixed(2)}</span></p>
                                    <p><strong>Market Cap:</strong> <span className="text-green-400 font-medium">${onChainAnalytics.marketCap?.toLocaleString()}</span></p>
                                    <p><strong>24h Volume:</strong> <span className="text-blue-400 font-medium">${onChainAnalytics.volume24h?.toLocaleString()}</span></p>
                                    <p><strong>Total Owners:</strong> {onChainAnalytics.totalOwners?.toLocaleString()}</p>
                                    <p><strong>Average Sale Price:</strong> ${onChainAnalytics.averageSalePrice?.toFixed(2)}</p>
                                    <p><strong>Rarity Score:</strong> {onChainAnalytics.rarityScore?.toFixed(2)} / 10</p>
                                    <p><strong>Liquidity Score:</strong> {onChainAnalytics.liquidityScore?.toFixed(2)} / 10</p>
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm">Loading on-chain analytics...</p>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};


const NftVaultView: React.FC = () => {
    const { state, fetchNfts, fetchSmartContractDetails, fetchOnChainAnalytics, getUserProfileById } = useContext(DataContext);
    const { user, nfts, smartContractDetails: fetchedSmartContractDetails, onChainAnalyticsData: fetchedOnChainAnalyticsData } = state;
    const { generateAIInsight } = useContext(AIContext);

    const [isValuationModalOpen, setValuationModalOpen] = useState(false);
    const [selectedNftNameForValuation, setSelectedNftNameForValuation] = useState("");
    const [valuationResult, setValuationResult] = useState('');
    const [isValuationLoading, setIsValuationLoading] = useState(false);
    const [dynamicKpis, setDynamicKpis] = useState<DynamicKpi[]>([]);
    const [aiInsights, setAiInsights] = useState<AiInsight[]>([]);
    const [isDetailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedNftForDetails, setSelectedNftForDetails] = useState<NftAsset | null>(null);

    const currentUser = getUserProfileById(user?.id || 'defaultUserId'); // Assuming 'defaultUserId' for mock or fallback

    // Fetch NFTs on component mount
    useEffect(() => {
        fetchNfts(); // Assuming this fetches all NFTs for the logged-in user
    }, [fetchNfts]);

    // Handle NFT selection for AI Valuation
    const handleSelectNftForValuation = useCallback((nftName: string) => {
        setSelectedNftNameForValuation(nftName);
        setValuationResult('');
        setValuationModalOpen(true);
    }, []);

    // Handle AI Valuation Generation
    const handleGenerateValuation = async () => {
        setIsValuationLoading(true);
        setValuationResult('');
        try {
            const ai = new GoogleGenAI({ apiKey: API_KEY_GOOGLE_GEMINI as string });
            // Conditional AI model usage based on feature access
            const model = currentUser?.features?.includes(NFT_VALUATION_PRO_FEATURE_ID) ? 'gemini-1.5-pro' : 'gemini-2.5-flash';
            const prompt = `Provide a brief, high-level valuation analysis for the NFT named "${selectedNftNameForValuation}", considering its collection, rarity, and recent market trends. If this is a "pro" request (indicated by model choice), provide more detailed analysis, potential price ranges, and comparison to similar assets sold recently. Aim for 150-250 words.`;
            const response = await ai.models.generateContent({ model, contents: [{text: prompt}] }); // Use text field in content array
            const textResponse = response.response.text(); // Access text from GenerativeContentResponse
            setValuationResult(textResponse);
        } catch (err) {
            console.error("AI Valuation Error:", err);
            setValuationResult("Error generating valuation. Please try again later.");
        } finally {
            setIsValuationLoading(false);
        }
    };

    // Handle view details for an NFT
    const handleViewNftDetails = useCallback(async (nftId: string) => {
        const nft = nfts.find(n => n.id === nftId);
        if (nft) {
            setSelectedNftForDetails(nft);
            setDetailModalOpen(true);
            // Fetch smart contract and on-chain analytics details when modal opens
            if (nft.contractAddress) {
                await fetchSmartContractDetails(nft.contractAddress);
            }
            await fetchOnChainAnalytics(nft.id);
        }
    }, [nfts, fetchSmartContractDetails, fetchOnChainAnalytics]);

    // Generate Dynamic KPIs for NFT Vault
    const generateNftKpis = useCallback(async () => {
        const totalValue = nfts.reduce((sum, nft) => sum + (nft.currentValue || 0), 0);
        const numNfts = nfts.length;
        const highestValueNft = nfts.length > 0 ? nfts.reduce((prev, current) => ((prev.currentValue || 0) > (current.currentValue || 0)) ? prev : current) : null;

        const kpis: DynamicKpi[] = [
            { id: 'total-vault-value', name: 'Total Vault Value', value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, trend: totalValue > 50000 ? 'up' : 'stable' },
            { id: 'num-nfts', name: 'Number of NFTs', value: numNfts.toString(), trend: 'stable' },
        ];
        if (highestValueNft) {
            kpis.push({ id: 'highest-value-nft', name: 'Highest Value NFT', value: `${highestValueNft.name} ($${highestValueNft.currentValue?.toFixed(2)})`, trend: 'up' });
        }

        // Simulate fetching AI-enhanced KPIs if the AIContext provides structured KPI generation
        // For now, these are examples. The AIInsight component could parse these.
        const aiKpiPrompt = 'Suggest 2-3 additional relevant KPIs for an NFT vault, including predicted short-term trends (e.g., "Floor Price Average: $X, Trend: Y", "Rarity Score Index: Z/10, Trend: W"). Respond in a JSON array format.';
        const aiKpiResponse = await generateAIInsight(aiKpiPrompt, 'short-kpi-suggestions');
        if (aiKpiResponse && aiKpiResponse.content) {
            try {
                // Assuming AI returns a string that can be parsed into DynamicKpi[]
                const parsedAiKpis = JSON.parse(aiKpiResponse.content) as DynamicKpi[];
                kpis.push(...parsedAiKpis);
            } catch (e) {
                console.error("Failed to parse AI KPIs:", e);
                // Fallback or add some hardcoded AI-like KPIs
                kpis.push(
                    { id: 'floor-price-avg', name: 'Avg. Floor Price Change (24h)', value: '+1.2%', trend: 'up' },
                    { id: 'portfolio-rarity-index', name: 'Portfolio Rarity Index', value: '7.8/10', trend: 'stable' }
                );
            }
        } else {
            // Fallback if AI doesn't provide structured KPIs
            kpis.push(
                { id: 'floor-price-avg', name: 'Avg. Floor Price Change (24h)', value: '+1.2%', trend: 'up' },
                { id: 'portfolio-rarity-index', name: 'Portfolio Rarity Index', value: '7.8/10', trend: 'stable' }
            );
        }

        setDynamicKpis(kpis);
    }, [nfts, generateAIInsight]);


    // Generate AI Insights for NFT Vault
    const generateNftInsights = useCallback(async () => {
        const prompt = `Provide 3-5 concise AI-driven insights for a user's NFT vault. Focus on market trends, potential risks, and diversification opportunities. Structure each insight with a title and a brief description.`;
        const insights = await generateAIInsight(prompt, 'nft-vault-insights');
        if (insights && insights.type === 'nft-vault-insights' && insights.data) {
            setAiInsights(insights.data as AiInsight[]); // Assuming insights.data is AiInsight[]
        }
    }, [generateAIInsight]);

    useEffect(() => {
        generateNftKpis();
        // Only generate insights if the feature is enabled
        if (currentUser?.features?.includes(AI_INSIGHTS_NFT_FEATURE_ID)) {
            generateNftInsights();
        }
    }, [generateNftKpis, generateNftInsights, currentUser]);


    return (
        <>
            <div className="space-y-8 p-6 bg-gray-900 min-h-screen">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-white tracking-tight">NFT Vault</h2>
                    <div className="flex space-x-4">
                        <AIDynamicKpiButton
                            onClick={generateNftKpis}
                            tooltip="Refresh NFT KPIs with AI insights"
                            isLoading={!dynamicKpis.length && !isValuationLoading} // Tie to KPI loading
                        />
                        <button onClick={() => setValuationModalOpen(true)} className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-lg font-medium shadow-md transition-colors duration-200">
                            AI Valuation
                        </button>
                    </div>
                </div>

                {/* Dynamic KPIs Section */}
                <section>
                    <h3 className="text-2xl font-semibold text-white mb-4">Vault Overview KPIs</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {dynamicKpis.map(kpi => (
                            <DashboardTile key={kpi.id} title={kpi.name} value={kpi.value} trend={kpi.trend} />
                        ))}
                        {dynamicKpis.length === 0 && <DynamicKpiLoader isLoading={true} />}
                    </div>
                </section>

                {/* AI Insights Section */}
                <FeatureGuard featureId={AI_INSIGHTS_NFT_FEATURE_ID} fallback={<Paywall featureId={AI_INSIGHTS_NFT_FEATURE_ID} />}>
                    <section>
                        <h3 className="text-2xl font-semibold text-white mb-4">AI-Driven NFT Insights</h3>
                        <AIInsights insights={aiInsights} />
                    </section>
                </FeatureGuard>

                {/* Your NFT Collection */}
                <section>
                    <Card title="Your NFT Collection">
                        {nfts.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {nfts.map((nft) => (
                                    <NftCard
                                        key={nft.id}
                                        nft={nft}
                                        onSelectForValuation={handleSelectNftForValuation}
                                        onViewDetails={handleViewNftDetails}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400 p-4 text-center">You don't have any NFTs in your vault yet. Start collecting!</p>
                        )}
                    </Card>
                </section>

                {/* Additional Digital Asset Features */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card title="On-Chain Analytics Hub" className="hover:shadow-xl transition-shadow duration-200">
                        <p className="text-gray-400">Dive deeper into aggregated on-chain data for your collections and market trends.</p>
                        <button className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow">
                            Go to On-Chain Analytics
                        </button>
                    </Card>
                    <Card title="Smart Contract Registry" className="hover:shadow-xl transition-shadow duration-200">
                        <p className="text-gray-400">Manage, audit, and interact with smart contracts associated with your digital assets.</p>
                        <button className="mt-4 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium shadow">
                            Explore Smart Contracts
                        </button>
                    </Card>
                    <FeatureGuard featureId={NFT_MINTING_FEATURE_ID} fallback={<Paywall featureId={NFT_MINTING_FEATURE_ID} />}>
                        <Card title="Mint New NFT" className="hover:shadow-xl transition-shadow duration-200">
                            <p className="text-gray-400">Launch your own unique digital creations on the blockchain with ease.</p>
                            <button className="mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium shadow">
                                Start Minting
                            </button>
                        </Card>
                    </FeatureGuard>
                </section>
            </div>

            {/* AI Valuation Modal */}
            {isValuationModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setValuationModalOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full border border-gray-700" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-white">AI NFT Valuation Estimator</h3>
                            <button onClick={() => setValuationModalOpen(false)} className="text-gray-400 hover:text-white text-2xl font-semibold">&times;</button>
                        </div>
                        <div className="p-6 space-y-5">
                            <div className="relative">
                                <label htmlFor="nftNameInput" className="block text-gray-300 text-sm font-medium mb-1">NFT Name or Identifier</label>
                                <input
                                    id="nftNameInput"
                                    type="text"
                                    value={selectedNftNameForValuation}
                                    onChange={e => setSelectedNftNameForValuation(e.target.value)}
                                    className="w-full bg-gray-700/50 p-3 rounded-md text-white border border-gray-600 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all placeholder-gray-500"
                                    placeholder="e.g., Bored Ape #1234, CryptoPunk #7804"
                                />
                            </div>

                            <FeatureGuard featureId={NFT_VALUATION_PRO_FEATURE_ID} fallback={<Paywall featureId={NFT_VALUATION_PRO_FEATURE_ID} />}>
                                <div className="text-green-400 text-sm italic p-2 border border-green-700 rounded-md bg-green-900/20">
                                    Pro feature active: Advanced AI models enabled for deeper analysis.
                                </div>
                            </FeatureGuard>

                            <button
                                onClick={handleGenerateValuation}
                                disabled={isValuationLoading || !selectedNftNameForValuation}
                                className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                            >
                                {isValuationLoading ? 'Estimating Value...' : 'Estimate Value'}
                            </button>

                            {valuationResult && (
                                <Card title={`Valuation for "${selectedNftNameForValuation}"`}>
                                    <div className="min-h-[10rem] text-sm text-gray-300 whitespace-pre-line leading-relaxed">
                                        {isValuationLoading ? (
                                            <div className="flex justify-center items-center h-full">
                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                                            </div>
                                        ) : valuationResult}
                                    </div>
                                </Card>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* NFT Details Modal */}
            {isDetailModalOpen && selectedNftForDetails && (
                <NftDetailModal
                    nft={selectedNftForDetails}
                    smartContractDetails={fetchedSmartContractDetails[selectedNftForDetails.contractAddress || '']} // Safely access
                    onChainAnalytics={fetchedOnChainAnalyticsData[selectedNftForDetails.id]} // Safely access
                    onClose={() => setDetailModalOpen(false)}
                />
            )}
        </>
    );
};

export default NftVaultView;
```