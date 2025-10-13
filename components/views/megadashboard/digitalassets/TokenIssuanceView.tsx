```typescript
// components/views/megadashboard/digitalassets/TokenIssuanceView.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';

// Core UI Components
import Card from '../../../Card';
import AppCard from '../../../AppCard';
import DashboardTile from '../../../DashboardTile';
import ModalView from '../../../ModalView';
import FeatureGuard from '../../../FeatureGuard';

// AI-specific Components
import AIInsights from '../../../AIInsights';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import GlobalChatbot from '../../../GlobalChatbot';

// Related Views/Components from the Project Structure
import BalanceSummary from '../../../BalanceSummary'; // Could be adapted for digital asset balances
import RecentTransactions from '../../../RecentTransactions'; // Could be adapted for token transfers
import InvestmentPortfolio from '../../../InvestmentPortfolio'; // Could be adapted for a digital asset portfolio
import DaoGovernanceView from './DaoGovernanceView';
import NftVaultView from './NftVaultView';
import OnChainAnalyticsView from './OnChainAnalyticsView';
import SmartContractsView from './SmartContractsView';

// Google Generative AI Imports
import { GoogleGenerativeAI, GenerativeModel, Part } from "@google/generative-ai";
import { Type } from "@google/generative-ai";

// Contexts
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';

// Types
import { TokenIssuance, CryptoAsset, NFTAsset, CryptoWallet } from '../../../../types/models/crypto';
import { AIInsight, MLModel, QuantumWeaverState } from '../../../../types/models/ai';
import { DynamicKpi, NexusGraphData } from '../../../../types/models/dashboard';
import { CurrencyCode, UUID, Timestamp } from '../../../../types/models/common';
import { UserProfile } from '../../../../types/models/user';
import { FeatureDetails } from '../../../../types/models/paywall';
import { Report } from '../../../../types/models/reporting';

// Data (for mock purposes or initial state)
import { allCryptoAssets } from '../../../../data/cryptoAssets';
import { mlModels } from '../../../../data/platform/mlModels'; // Assuming platform/mlModels.ts for ML model definitions
import { tokenIssuances as mockTokenIssuancesData } from '../../../../data/megadashboard/digitalassets/index'; // Mock token issuances data
import { generateMockAIInsight } from '../../../../data/anomalies'; // A generic mock AI insight generator
import { getDynamicKpis } from '../../../../data/megadashboard'; // For fetching dynamic KPIs (if available)


// Define a more comprehensive Tokenomics type for AI generation
export interface ExtendedTokenomics {
    name: string;
    symbol: string;
    decimals: number;
    totalSupply: number;
    tokenStandard: 'ERC-20' | 'BEP-20' | 'Solana' | 'Other' | string; // Allow 'string' for flexibility from AI
    allocation: {
        team: number; // percentage
        ecosystem: number; // percentage
        publicSale: number; // percentage
        advisors?: number;
        marketing?: number;
        [key: string]: number | undefined; // Allow additional allocation categories
    };
    vestingSchedule?: string; // e.g., "1-year cliff, 3-year linear unlock"
    governanceModel?: 'DAO' | 'Multi-Sig' | 'Centralized' | string; // Allow 'string' for flexibility
    utility?: string[]; // e.g., ["staking", "governance", "payment"]
    roadmapMilestones?: string[]; // Future development points
    securityAuditScore?: number; // Simulated score
}

// Interface for summarizing issued tokens for display
export interface IssuedTokenSummary {
    id: UUID;
    name: string;
    symbol: string;
    totalSupply: number;
    holders: number;
    marketCapUSD: number;
    dailyVolumeUSD: number;
    status: 'active' | 'pending' | 'draft' | 'archived';
    createdAt: Timestamp;
}

// Mock data for issued tokens
const mockIssuedTokens: IssuedTokenSummary[] = [
    {
        id: 'token-1',
        name: 'Cloud Storage Token',
        symbol: 'CST',
        totalSupply: 1_000_000_000,
        holders: 12500,
        marketCapUSD: 12_500_000,
        dailyVolumeUSD: 500_000,
        status: 'active',
        createdAt: '2023-01-15T10:00:00Z',
    },
    {
        id: 'token-2',
        name: 'DeFi Lending Coin',
        symbol: 'DLC',
        totalSupply: 100_000_000,
        holders: 3200,
        marketCapUSD: 8_000_000,
        dailyVolumeUSD: 250_000,
        status: 'active',
        createdAt: '2023-03-01T11:30:00Z',
    },
    {
        id: 'token-3',
        name: 'Gaming Guild Token',
        symbol: 'GGT',
        totalSupply: 500_000_000,
        holders: 7800,
        marketCapUSD: 5_000_000,
        dailyVolumeUSD: 150_000,
        status: 'draft',
        createdAt: '2023-05-20T14:45:00Z',
    },
    {
        id: 'token-4',
        name: 'AI Research Grant Token',
        symbol: 'AIG',
        totalSupply: 50_000_000,
        holders: 500,
        marketCapUSD: 1_000_000,
        dailyVolumeUSD: 50_000,
        status: 'pending',
        createdAt: '2024-01-10T09:00:00Z',
    },
];

export const TokenIssuanceView: React.FC = () => {
    // Accessing DataContext for potential future data fetching
    const { data, loading, error, fetchData } = useContext(DataContext);
    // Accessing AIContext for more generic AI interactions, though specific model used directly below
    const { getAIResponse, aiLoading } = useContext(AIContext);

    const [isGeneratorOpen, setGeneratorOpen] = useState(false);
    const [prompt, setPrompt] = useState("a utility token for a decentralized cloud storage network focusing on privacy, data integrity, and rewarding data providers.");
    const [tokenomics, setTokenomics] = useState<ExtendedTokenomics | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'issuance' | 'nft' | 'dao' | 'analytics'>('issuance');
    const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
    const [kpis, setKpis] = useState<DynamicKpi[]>([]);

    // Memoized AI tokenomics generation function
    const handleGenerateTokenomics = useCallback(async () => {
        setIsLoading(true);
        setTokenomics(null);
        try {
            // Using GoogleGenerativeAI from the updated import. Ensure API_KEY is loaded correctly for client-side (e.g., VITE_GOOGLE_API_KEY)
            const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GOOGLE_API_KEY as string);
            const model: GenerativeModel = genAI.getGenerativeModel({ model: "gemini-pro" });

            // Define the schema for the desired JSON output
            const tokenomicsSchema = Type.OBJECT({
                name: Type.STRING({ description: "Name of the token" }),
                symbol: Type.STRING({ description: "Symbol of the token (e.g., ETH, BTC)" }),
                decimals: Type.NUMBER({ description: "Number of decimal places for the token" }),
                totalSupply: Type.NUMBER({ description: "Total supply of the token" }),
                tokenStandard: Type.UNION(
                    Type.LITERAL('ERC-20'),
                    Type.LITERAL('BEP-20'),
                    Type.LITERAL('Solana'),
                    Type.LITERAL('Other')
                )({ description: "Blockchain token standard" }),
                allocation: Type.OBJECT({
                    team: Type.NUMBER({ description: "Percentage allocated to the team" }),
                    ecosystem: Type.NUMBER({ description: "Percentage allocated for ecosystem development" }),
                    publicSale: Type.NUMBER({ description: "Percentage allocated for public sale" }),
                    advisors: Type.OPTIONAL(Type.NUMBER({ description: "Percentage allocated to advisors" })),
                    marketing: Type.OPTIONAL(Type.NUMBER({ description: "Percentage allocated for marketing" })),
                }, { description: "Percentage-based token allocation" }),
                vestingSchedule: Type.OPTIONAL(Type.STRING({ description: "Description of the token vesting schedule" })),
                governanceModel: Type.OPTIONAL(Type.UNION(
                    Type.LITERAL('DAO'),
                    Type.LITERAL('Multi-Sig'),
                    Type.LITERAL('Centralized')
                )({ description: "Token governance model" })),
                utility: Type.OPTIONAL(Type.ARRAY(Type.STRING({ description: "Key utilities of the token" })), { description: "List of token utilities" }),
                roadmapMilestones: Type.OPTIONAL(Type.ARRAY(Type.STRING({ description: "Key milestones in the project roadmap" })), { description: "Project roadmap milestones" }),
                securityAuditScore: Type.OPTIONAL(Type.NUMBER({ description: "Simulated security audit score out of 100" })),
            });

            const fullPrompt = `Generate a comprehensive tokenomics model in JSON format for this token concept: "${prompt}". 
            Ensure total allocation percentages sum to 100.
            Include:
            - name (string)
            - symbol (string, short)
            - decimals (number, e.g., 18)
            - totalSupply (number, e.g., 1000000000)
            - tokenStandard (string, e.g., 'ERC-20', 'BEP-20', 'Solana', 'Other')
            - allocation (object with percentages for team, ecosystem, publicSale, optional advisors, optional marketing; ensure they sum to 100)
            - vestingSchedule (string, descriptive, e.g., "1-year cliff, 3-year linear unlock for team and advisors")
            - governanceModel (string, e.g., 'DAO', 'Multi-Sig', 'Centralized')
            - utility (array of strings, key uses like 'staking', 'governance', 'payment')
            - roadmapMilestones (array of strings, 3-5 key development milestones)
            - securityAuditScore (number, simulated, 1-100)
            
            Strictly adhere to the JSON schema provided for the output.`;
            
            const chat = model.startChat({ tools: [tokenomicsSchema.toFunctionDeclaration("generateTokenomics")] });
            const result = await chat.sendMessage(fullPrompt);
            const response = result.response;

            const functionCall = response.functionCall();
            if (functionCall && functionCall.name === "generateTokenomics") {
                // Ensure all properties of ExtendedTokenomics are handled, including optional ones
                const generatedArgs = functionCall.args as Partial<ExtendedTokenomics>;
                setTokenomics({
                    name: generatedArgs.name || '',
                    symbol: generatedArgs.symbol || '',
                    decimals: generatedArgs.decimals || 0,
                    totalSupply: generatedArgs.totalSupply || 0,
                    tokenStandard: generatedArgs.tokenStandard || 'Other',
                    allocation: {
                        team: generatedArgs.allocation?.team || 0,
                        ecosystem: generatedArgs.allocation?.ecosystem || 0,
                        publicSale: generatedArgs.allocation?.publicSale || 0,
                        advisors: generatedArgs.allocation?.advisors,
                        marketing: generatedArgs.allocation?.marketing,
                    },
                    vestingSchedule: generatedArgs.vestingSchedule,
                    governanceModel: generatedArgs.governanceModel,
                    utility: generatedArgs.utility,
                    roadmapMilestones: generatedArgs.roadmapMilestones,
                    securityAuditScore: generatedArgs.securityAuditScore,
                });
            } else {
                 const textResponse = response.text();
                 // Attempt to parse if it's a JSON string, or just show the text
                 try {
                     const parsedResponse = JSON.parse(textResponse) as ExtendedTokenomics;
                     setTokenomics(parsedResponse);
                 } catch (jsonError) {
                     console.warn("AI did not return a direct function call or valid JSON, showing raw text:", textResponse);
                     alert("AI generated text, but not in expected JSON format. Check console for details.");
                 }
            }
        } catch (error) {
            console.error("Error generating tokenomics:", error);
            alert("Failed to generate tokenomics. Please ensure your API key is correct and try again.");
        } finally {
            setIsLoading(false);
        }
    }, [prompt]);

    // Effect hook to fetch initial data or KPIs
    useEffect(() => {
        // Mock fetching AI insights related to digital assets or token issuance trends
        const fetchedInsights: AIInsight[] = [
            { id: 'ai-da-1', title: 'Top 3 Token Standards', description: 'ERC-20, BEP-20, and Solana\'s SPL tokens dominate new issuances, accounting for over 85% of all new tokens in the last quarter.', type: 'trend', source: 'Internal Analytics' },
            { id: 'ai-da-2', title: 'DAO Governance Adoption', description: 'Projects implementing DAO governance from inception show 20% higher community engagement rates in the first six months.', type: 'recommendation', source: 'Blockchain Research' },
            { id: 'ai-da-3', title: 'Vesting Schedule Impact', description: 'Longer vesting periods (3+ years) correlate with reduced token price volatility post-launch, enhancing investor confidence.', type: 'best_practice', source: 'Market Analysis' },
            { id: 'ai-da-4', title: 'Security Audit Importance', description: 'Tokens with comprehensive security audits before launch experience significantly fewer exploits and higher investor trust.', type: 'alert', source: 'Security Team' },
        ];
        setAiInsights(fetchedInsights);

        // Mock fetching dynamic KPIs
        const fetchedKpis: DynamicKpi[] = [
            { id: 'kpi-1', name: 'Total Tokens Issued', value: mockIssuedTokens.length, unit: '', trend: 'up' },
            { id: 'kpi-2', name: 'Avg. Market Cap (Issued)', value: (mockIssuedTokens.reduce((sum, token) => sum + token.marketCapUSD, 0) / mockIssuedTokens.length / 1_000_000).toFixed(2), unit: 'M USD', trend: 'flat' },
            { id: 'kpi-3', name: 'Active DAO Proposals', value: 15, unit: '', trend: 'up' }, // Mock data, ideally from DaoGovernanceView
            { id: 'kpi-4', name: 'Avg. Audit Score', value: 92, unit: '/100', trend: 'up' }, // Mock data
            { id: 'kpi-5', name: 'New Holders (Last 30D)', value: 1200, unit: '', trend: 'up' },
        ];
        setKpis(fetchedKpis);
    }, []);

    // Helper function to render the table of issued tokens
    const renderIssuedTokensTable = () => (
        <Card title="Recently Issued Tokens" className="col-span-2">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Symbol</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Total Supply</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Holders</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Market Cap</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {mockIssuedTokens.map((token) => (
                            <tr key={token.id} className="hover:bg-gray-700 transition-colors duration-200">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{token.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{token.symbol}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{token.totalSupply.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{token.holders.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">${token.marketCapUSD.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        token.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100' :
                                        token.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100' :
                                        token.status === 'draft' ? 'bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100' :
                                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100'
                                    }`}>
                                        {token.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );

    return (
        // FeatureGuard ensures this view is only accessible if 'tokenIssuance' feature is enabled
        <FeatureGuard featureKey="tokenIssuance">
            <div className="space-y-6 p-6 bg-gray-900 min-h-screen text-white">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white tracking-wider mb-4 sm:mb-0">Digital Asset Issuance & Management</h2>
                    <div className="flex space-x-2">
                        <AIDynamicKpiButton kpiId="token_issuance_efficiency" /> {/* Example integration */}
                        <button onClick={() => setGeneratorOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors duration-200">AI Tokenomics Modeler</button>
                        <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors duration-200">Issue NFT Collection</button>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="border-b border-gray-700 pb-2 mb-4">
                    <nav className="-mb-px flex flex-wrap sm:flex-nowrap space-x-4 sm:space-x-8" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('issuance')}
                            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                                activeTab === 'issuance' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-300'
                            }`}
                        >
                            Token Issuance
                        </button>
                        <button
                            onClick={() => setActiveTab('nft')}
                            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                                activeTab === 'nft' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-300'
                            }`}
                        >
                            NFT Collections
                        </button>
                        <button
                            onClick={() => setActiveTab('dao')}
                            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                                activeTab === 'dao' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-300'
                            }`}
                        >
                            DAO Governance
                        </button>
                        <button
                            onClick={() => setActiveTab('analytics')}
                            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                                activeTab === 'analytics' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-300'
                            }`}
                        >
                            On-Chain Analytics
                        </button>
                    </nav>
                </div>

                {/* Content based on active tab */}
                {activeTab === 'issuance' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Token Issuance Overview Card */}
                        <Card title="Issuance Overview" className="md:col-span-1">
                            <p className="text-gray-300 mb-4 text-sm">
                                Our sophisticated platform streamlines the creation and lifecycle management of digital tokens.
                                Harness the power of AI to craft robust tokenomics, then proceed to simulated smart contract deployment and audit.
                            </p>
                            <div className="space-y-4">
                                <button onClick={() => setGeneratorOpen(true)} className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium transition-colors duration-200">Design New Token</button>
                                <button className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors duration-200">View Token Templates</button>
                            </div>
                        </Card>

                        {/* KPIs and Recently Issued Tokens Table */}
                        <div className="md:col-span-2 space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {kpis.map(kpi => (
                                    <DashboardTile key={kpi.id} title={kpi.name} value={`${kpi.value}${kpi.unit}`} change={kpi.trend === 'up' ? '+5%' : kpi.trend === 'down' ? '-2%' : '0%'} />
                                ))}
                            </div>
                            {renderIssuedTokensTable()}
                        </div>

                        {/* AI Insights for Digital Assets */}
                        <AIInsights insights={aiInsights} className="md:col-span-3" />
                    </div>
                )}

                {/* NFT Collections Tab */}
                {activeTab === 'nft' && (
                    <NftVaultView />
                )}

                {/* DAO Governance Tab */}
                {activeTab === 'dao' && (
                    <DaoGovernanceView />
                )}

                {/* On-Chain Analytics Tab */}
                {activeTab === 'analytics' && (
                    <OnChainAnalyticsView />
                )}

                {/* AI Tokenomics Modeler Modal */}
                {isGeneratorOpen && (
                    <ModalView title="AI Tokenomics Modeler" isOpen={isGeneratorOpen} onClose={() => setGeneratorOpen(false)}>
                        <div className="p-6 space-y-4">
                            <p className="text-gray-400 text-sm">
                                Describe your token concept to let our advanced AI generate a detailed tokenomics model.
                                Be specific about its purpose, target audience, and key functionalities within its ecosystem.
                            </p>
                            <textarea
                                value={prompt}
                                onChange={e => setPrompt(e.target.value)}
                                placeholder="e.g., A governance token for a Web3 social media platform with staking rewards, content monetization features, and a decentralized moderation system."
                                className="w-full h-32 bg-gray-700/50 p-3 rounded-lg text-white placeholder-gray-500 focus:ring-cyan-500 focus:border-cyan-500 border border-gray-600 resize-y"
                            />
                            <button
                                onClick={handleGenerateTokenomics}
                                disabled={isLoading || !prompt.trim()}
                                className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center space-x-2">
                                        <DynamicKpiLoader /> <span>AI is crafting your tokenomics...</span>
                                    </span>
                                ) : (
                                    'Generate Advanced Tokenomics'
                                )}
                            </button>
                            
                            {tokenomics && (
                                <Card title="Generated Tokenomics Model" className="mt-4 border-cyan-500 border">
                                    <h4 className="text-lg font-semibold text-white mb-2">{tokenomics.name} ({tokenomics.symbol})</h4>
                                    <p className="text-sm text-gray-400 mb-4">
                                        Standard: <span className="font-medium text-cyan-300">{tokenomics.tokenStandard}</span>, Total Supply: <span className="font-medium text-cyan-300">{tokenomics.totalSupply.toLocaleString()}</span> (Decimals: <span className="font-medium text-cyan-300">{tokenomics.decimals}</span>)
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4">
                                        <div>
                                            <p className="font-medium text-gray-300 mb-1">Allocation:</p>
                                            <ul className="list-disc list-inside text-gray-400 pl-2">
                                                {Object.entries(tokenomics.allocation).map(([key, value]) => (
                                                    value !== undefined && <li key={key}><span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span> <span className="font-medium text-cyan-300">{value}%</span></li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className="space-y-2">
                                            {tokenomics.vestingSchedule && <p className="font-medium text-gray-300">Vesting: <span className="text-gray-400">{tokenomics.vestingSchedule}</span></p>}
                                            {tokenomics.governanceModel && <p className="font-medium text-gray-300">Governance: <span className="text-gray-400">{tokenomics.governanceModel}</span></p>}
                                            {tokenomics.utility && tokenomics.utility.length > 0 && (
                                                <p className="font-medium text-gray-300">Utility: <span className="text-gray-400">{tokenomics.utility.join(', ')}</span></p>
                                            )}
                                            {tokenomics.securityAuditScore && <p className="font-medium text-gray-300">Simulated Audit Score: <span className="text-gray-400">{tokenomics.securityAuditScore}/100</span></p>}
                                        </div>
                                    </div>
                                    {tokenomics.roadmapMilestones && tokenomics.roadmapMilestones.length > 0 && (
                                        <div className="mb-4">
                                            <p className="font-medium text-gray-300 mb-1">Roadmap Milestones:</p>
                                            <ul className="list-disc list-inside text-gray-400 pl-2">
                                                {tokenomics.roadmapMilestones.map((milestone, index) => (
                                                    <li key={index}>{milestone}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    <details className="mt-4 p-2 bg-gray-700/30 rounded-lg">
                                        <summary className="cursor-pointer text-cyan-400 hover:text-cyan-300 font-medium text-sm">View Raw JSON</summary>
                                        <pre className="text-xs text-gray-300 bg-gray-800 p-3 rounded mt-2 overflow-x-auto border border-gray-700">{JSON.stringify(tokenomics, null, 2)}</pre>
                                    </details>
                                </Card>
                            )}
                        </div>
                    </ModalView>
                )}
                <GlobalChatbot /> {/* Integrating GlobalChatbot for general assistance */}
            </div>
        </FeatureGuard>
    );
};

export default TokenIssuanceView;
```