import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

// Global components
import App from '../../../App';
import AIAdvisorView from '../../AIAdvisorView';
import AIDynamicKpiButton from '../../AIDynamicKpiButton';
import AIInsights from '../../AIInsights';
import AIWrapper from '../../AIWrapper';
import ViewAnalyticsPreview from '../../analytics/ViewAnalyticsPreview';
import AppCard from '../../AppCard';
import BalanceSummary from '../../BalanceSummary';
import BudgetsView from '../../BudgetsView';
import CorporateCommandView from '../../CorporateCommandView';
import DashboardTile from '../../DashboardTile';
import Dashboard from '../../Dashboard';
import DynamicKpiLoader from '../../DynamicKpiLoader';
import FeatureGuard from '../../FeatureGuard';
import GlobalChatbot from '../../GlobalChatbot';
import Header from '../../Header';
import ImpactTracker from '../../ImpactTracker';
import IntegrationCodex from '../../IntegrationCodex';
import InvestmentPortfolio from '../../InvestmentPortfolio';
import InvestmentsView from '../../InvestmentsView';
import MarketplaceView from '../../MarketplaceView';
import ModalView from '../../ModalView';
import Paywall from '../../Paywall';
import PlaidLinkButton from '../../PlaidLinkButton';
import QuantumWeaverView from '../../QuantumWeaverView';
import RecentTransactions from '../../RecentTransactions';
import SecurityView from '../../SecurityView';
import SendMoneyView from '../../SendMoneyView';
import Sidebar from '../../Sidebar';
import SwipeView from '../../SwipeView';
import TransactionsView from '../../TransactionsView';
import VoiceControl from '../../VoiceControl';
import WealthTimeline from '../../WealthTimeline';

// Blueprint views
import ChaosTheoristView from '../blueprints/ChaosTheoristView';
import EmergentStrategyWargamerView from '../blueprints/EmergentStrategyWargamerView';

// Megadashboard views (analytics, developer, digitalassets, infra, regulation, security, userclient)
import DataCatalogView from '../analytics/DataCatalogView';
import DataLakesView from '../analytics/DataLakesView';
import PredictiveModelsView from '../analytics/PredictiveModelsView';
import RiskScoringView from '../analytics/RiskScoringView';
import SentimentAnalysisView from '../analytics/SentimentAnalysisView';
import ApiKeysView from '../developer/ApiKeysView';
import DaoGovernanceView from './DaoGovernanceView';
import NftVaultView from './NftVaultView';
import SmartContractsView from './SmartContractsView';
import TokenIssuanceView from './TokenIssuanceView';
import ObservabilityView from '../infra/ObservabilityView';
import ComplianceView from '../regulation/ComplianceView';
import RegulatorySandboxView from '../regulation/RegulatorySandboxView';
import AccessControlsView from '../security/AccessControlsView';
import AuditLogsView from '../security/AuditLogsView';
import FraudDetectionView from '../security/FraudDetectionView';
import RoleManagementView from '../security/RoleManagementView';
import ThreatIntelligenceView from '../security/ThreatIntelligenceView';
import ClientOnboardingView from '../userclient/ClientOnboardingView';
import FeedbackHubView from '../userclient/FeedbackHubView';
import KycAmlView from '../userclient/KycAmlView';
import SupportDeskView from '../userclient/SupportDeskView';
import UserInsightsView from '../userclient/UserInsightsView';

// Personal views
import CryptoView from '../../personal/CryptoView';

// Platform views
import DemoBankBlockchainView from '../../platform/DemoBankBlockchainView';
import DemoBankMachineLearningView from '../../platform/DemoBankMachineLearningView';
import QuantumOracleView from '../../platform/QuantumOracleView';

// Contexts
import { AIContext } from '../../../context/AIContext';
import { DataContext } from '../../../context/DataContext';

// Data
import { fetchAnomalies, mockOnChainData, mockNftData, mockSmartContractData, mockDaoData } from '../../../data/megadashboard/digitalassets';
import { getCryptoAssets } from '../../../data/cryptoAssets';
import { getMarketMovers } from '../../../data/marketMovers';
import { getPredictiveModels } from '../../../data/megadashboard/analytics/predictiveModels';
import { getRiskScores } from '../../../data/megadashboard/analytics/riskScores';
import { getMlModels } from '../../../data/mlModels';
import { getNotifications } from '../../../data/notifications';
import { getTransactions } from '../../../data/transactions';
import { getWebhooks } from '../../../data/webhooks';
import { getApiStatus } from '../../../data/apiStatus';
import { getAssets } from '../../../data/assets';
import { getFraudCases } from '../../../data/fraudCases';
import { getSubscriptions } from '../../../data/subscriptions';

// Types
import { AIInsight } from '../../../types/models/ai/ai-insight';
import { MLModel } from '../../../types/models/ai/ml-model';
import { FinancialAnomaly } from '../../../types/models/corporate/financial-anomaly';
import { FraudCase } from '../../../types/models/corporate/fraud-case';
import { CryptoAsset } from '../../../types/models/crypto/crypto-asset';
import { NftAsset } from '../../../types/models/crypto/nft-asset';
import { DynamicKpi } from '../../../types/models/dashboard/dynamic-kpi';
import { MarketMover } from '../../../types/models/system/market-mover';
import { ApiStatus } from '../../../types/models/system/api-status';
import { Notification } from '../../../types/models/system/notification';
import { Transaction } from '../../../types/models/personal/transaction';
import { Subscription } from '../../../types/models/personal/subscription';
import { Asset } from '../../../types/models/personal/asset';
import { Url } from '../../../types/models/common/url';
import * as CryptoTypes from '../../../types/crypto'; // Import all from crypto types

// Mock data structures for the view
interface OnChainKPI {
    id: string;
    name: string;
    value: string;
    change: string;
    trend: number[];
}

interface SmartContractAudit {
    id: string;
    contractAddress: string;
    status: 'passed' | 'failed' | 'in-progress';
    findingsCount: number;
    auditLink: Url;
}

interface NftCollectionStat {
    name: string;
    floorPrice: number;
    volume24h: number;
    owners: number;
}

// Utility function to generate mock trend data
const generateMockTrend = (): number[] => {
    const data = [];
    let value = Math.random() * 100;
    for (let i = 0; i < 30; i++) {
        value += (Math.random() - 0.5) * 10;
        data.push(Math.max(0, value));
    }
    return data;
};

const OnChainAnalyticsView: React.FC = () => {
    const { getAIResponse } = useContext(AIContext);
    const { /* Other data context values if needed */ } = useContext(DataContext);

    const [isExplainerOpen, setExplainerOpen] = useState(false);
    const [txHash, setTxHash] = useState("0x123...abc");
    const [explanation, setExplanation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [onChainKPIs, setOnChainKPIs] = useState<OnChainKPI[]>([]);
    const [smartContractAudits, setSmartContractAudits] = useState<SmartContractAudit[]>([]);
    const [nftCollectionStats, setNftCollectionStats] = useState<NftCollectionStat[]>([]);
    const [onChainTransactions, setOnChainTransactions] = useState<Transaction[]>([]);
    const [onChainAnomalies, setOnChainAnomalies] = useState<FinancialAnomaly[]>([]);
    const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);

    useEffect(() => {
        // Simulate fetching initial on-chain data
        setOnChainKPIs([
            { id: '1', name: 'Total Value Locked (TVL)', value: '$5.2B', change: '+3.1%', trend: generateMockTrend() },
            { id: '2', name: 'Daily Active Wallets', value: '789K', change: '-0.5%', trend: generateMockTrend() },
            { id: '3', name: '24h Transaction Volume', value: '$12.8B', change: '+5.7%', trend: generateMockTrend() },
            { id: '4', name: 'Average Gas Price', value: '35 Gwei', change: '+12.0%', trend: generateMockTrend() },
        ]);

        setSmartContractAudits(mockSmartContractData as SmartContractAudit[]);
        setNftCollectionStats(mockNftData.nftCollectionStats);
        setOnChainTransactions(getTransactions().slice(0, 5)); // Using mock transactions for now
        setOnChainAnomalies(fetchAnomalies().filter(a => a.entityType === 'blockchain_transaction').slice(0,3));

        // Simulate fetching AI insights
        const insights: AIInsight[] = [
            { id: 'ai1', title: 'High Gas Fees Alert', description: 'Ethereum gas fees are currently elevated, consider batching transactions or waiting for off-peak hours.', severity: 'warning', category: 'cost_optimization' },
            { id: 'ai2', title: 'New DEX Liquidity Pool Detected', description: 'A significant new liquidity pool has been created for token XYZ on Uniswap. Monitor for arbitrage opportunities or potential investment.', severity: 'info', category: 'market_opportunity' },
            { id: 'ai3', title: 'Unusual Volume in NFT Collection', description: 'NFT collection "RareApes" showing 200% increase in 24h volume. Investigate potential pump-and-dump or growing interest.', severity: 'alert', category: 'risk_management' },
        ];
        setAiInsights(insights);

    }, []);

    const handleExplain = async () => {
        setIsLoading(true);
        setExplanation('');
        try {
            if (getAIResponse) {
                const prompt = `In simple terms, explain what a hypothetical Ethereum transaction with hash "${txHash}" might represent if it involved a swap on Uniswap between ETH and USDC. Elaborate on typical components like sender, receiver, contract interaction, gas, and potential implications.`;
                const response = await getAIResponse(prompt);
                setExplanation(response);
            } else {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                const prompt = `In simple terms, explain what a hypothetical Ethereum transaction with hash "${txHash}" might represent if it involved a swap on Uniswap between ETH and USDC. Elaborate on typical components like sender, receiver, contract interaction, gas, and potential implications.`;
                const model = ai.getGenerativeModel({ model: 'gemini-pro' }); // Using gemini-pro for more detailed explanation
                const result = await model.generateContent(prompt);
                const response = result.response;
                setExplanation(response.text());
            }
        } catch (err) {
            console.error("Error explaining transaction:", err);
            setExplanation("Error explaining transaction. Please try a different hash or check your API key/network.");
        } finally {
            setIsLoading(false);
        }
    };

    const DynamicKpiDisplay: React.FC<{ kpi: OnChainKPI }> = ({ kpi }) => (
        <Card className="p-4 flex flex-col items-center justify-center text-center bg-gray-800/50 hover:bg-gray-700/50 transition-colors duration-200">
            <h4 className="text-sm font-medium text-gray-400">{kpi.name}</h4>
            <p className="text-2xl font-bold text-white mt-1">{kpi.value}</p>
            <p className={`text-xs mt-1 ${kpi.change.includes('+') ? 'text-green-400' : 'text-red-400'}`}>
                {kpi.change} (24h)
            </p>
            <div className="w-full h-16 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={kpi.trend.map((val, i) => ({ index: i, value: val }))}>
                        <Line type="monotone" dataKey="value" stroke={kpi.change.includes('+') ? '#4ade80' : '#f87171'} strokeWidth={2} dot={false} />
                        <Tooltip />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );

    const OnChainTransactionList: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => (
        <Card title="Recent On-Chain Transactions" className="col-span-2">
            <div className="space-y-3">
                {transactions.length > 0 ? (
                    transactions.map((tx) => (
                        <div key={tx.id} className="flex justify-between items-center text-sm border-b border-gray-700 pb-2 last:border-b-0 last:pb-0">
                            <div className="flex flex-col">
                                <span className="font-mono text-cyan-400">{tx.transactionId.substring(0, 10)}...</span>
                                <span className="text-gray-400 text-xs">{new Date(tx.date).toLocaleDateString()}</span>
                            </div>
                            <div className="text-right">
                                <span className="block text-white font-semibold">{tx.amount.toFixed(2)} {tx.currency}</span>
                                <span className="block text-gray-400 text-xs">{tx.description}</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500">No recent on-chain transactions found.</p>
                )}
            </div>
        </Card>
    );

    const SmartContractAuditOverview: React.FC<{ audits: SmartContractAudit[] }> = ({ audits }) => (
        <Card title="Smart Contract Audit Status">
            <div className="space-y-3">
                {audits.length > 0 ? (
                    audits.map((audit) => (
                        <div key={audit.id} className="flex justify-between items-center text-sm border-b border-gray-700 pb-2 last:border-b-0 last:pb-0">
                            <div className="flex flex-col">
                                <span className="font-mono text-purple-400">{audit.contractAddress.substring(0, 10)}...</span>
                                <span className="text-gray-400 text-xs">Findings: {audit.findingsCount}</span>
                            </div>
                            <div className="text-right">
                                <span className={`font-semibold ${audit.status === 'passed' ? 'text-green-500' : audit.status === 'failed' ? 'text-red-500' : 'text-yellow-500'}`}>
                                    {audit.status.toUpperCase()}
                                </span>
                                {audit.auditLink && (
                                    <a href={audit.auditLink} target="_blank" rel="noopener noreferrer" className="block text-xs text-blue-400 hover:underline">View Report</a>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500">No smart contract audits available.</p>
                )}
            </div>
        </Card>
    );

    const NftCollectionOverview: React.FC<{ collections: NftCollectionStat[] }> = ({ collections }) => (
        <Card title="NFT Collection Trends">
            <div className="space-y-3">
                {collections.length > 0 ? (
                    collections.map((col) => (
                        <div key={col.name} className="flex justify-between items-center text-sm border-b border-gray-700 pb-2 last:border-b-0 last:pb-0">
                            <div className="flex flex-col">
                                <span className="font-semibold text-yellow-400">{col.name}</span>
                                <span className="text-gray-400 text-xs">Owners: {col.owners.toLocaleString()}</span>
                            </div>
                            <div className="text-right">
                                <span className="block text-white font-semibold">Floor: ${col.floorPrice.toLocaleString()}</span>
                                <span className="block text-gray-400 text-xs">24h Volume: ${col.volume24h.toLocaleString()}</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500">No NFT collection data available.</p>
                )}
            </div>
        </Card>
    );

    const OnChainAnomalyAlerts: React.FC<{ anomalies: FinancialAnomaly[] }> = ({ anomalies }) => (
        <Card title="On-Chain Anomaly Alerts" className="col-span-2">
            <div className="space-y-3">
                {anomalies.length > 0 ? (
                    anomalies.map((anomaly) => (
                        <div key={anomaly.id} className="flex items-start space-x-3 text-sm border-b border-gray-700 pb-2 last:border-b-0 last:pb-0">
                            <span className={`flex-shrink-0 w-2 h-2 rounded-full mt-1 ${anomaly.severity === 'high' ? 'bg-red-500' : anomaly.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'}`}></span>
                            <div className="flex-grow">
                                <p className="font-semibold text-white">{anomaly.description}</p>
                                <p className="text-gray-400 text-xs">Severity: {anomaly.severity.charAt(0).toUpperCase() + anomaly.severity.slice(1)} | Status: {anomaly.status.replace('_', ' ').charAt(0).toUpperCase() + anomaly.status.slice(1)}</p>
                                <p className="text-gray-500 text-xs">Detected on: {new Date(anomaly.detectionDate).toLocaleDateString()}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500">No on-chain anomalies detected recently.</p>
                )}
            </div>
        </Card>
    );

    const AiOnChainInsights: React.FC<{ insights: AIInsight[] }> = ({ insights }) => (
        <Card title="AI-Powered On-Chain Insights" className="col-span-2">
            <div className="space-y-3">
                {insights.length > 0 ? (
                    insights.map((insight) => (
                        <div key={insight.id} className="flex items-start space-x-3 text-sm border-b border-gray-700 pb-2 last:border-b-0 last:pb-0">
                            <span className={`flex-shrink-0 w-2 h-2 rounded-full mt-1 ${insight.severity === 'alert' ? 'bg-orange-500' : insight.severity === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'}`}></span>
                            <div className="flex-grow">
                                <p className="font-semibold text-white">{insight.title}</p>
                                <p className="text-gray-400 text-xs">{insight.description}</p>
                                <p className="text-gray-500 text-xs">Category: {insight.category.replace('_', ' ').charAt(0).toUpperCase() + insight.category.slice(1)}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500">No AI-powered insights available for on-chain data.</p>
                )}
            </div>
        </Card>
    );


    return (
        <>
            <div className="space-y-6 p-6 bg-gray-900 min-h-screen">
                <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold text-white tracking-wider">On-Chain Analytics</h2>
                    <button onClick={() => setExplainerOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">AI Transaction Explainer</button>
                </div>

                {/* On-Chain Key Performance Indicators */}
                <section>
                    <h3 className="text-xl font-semibold text-white mb-4">Key On-Chain Metrics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {onChainKPIs.map(kpi => (
                            <DynamicKpiDisplay key={kpi.id} kpi={kpi} />
                        ))}
                    </div>
                </section>

                {/* On-Chain Activity & Explainer */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <OnChainTransactionList transactions={onChainTransactions} />
                    <AiOnChainInsights insights={aiInsights} />
                </section>

                {/* Smart Contract & DAO Governance Insights */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <SmartContractAuditOverview audits={smartContractAudits} />
                    <Card title="DAO Governance Overview">
                        <p className="text-gray-300">Overview of active DAO proposals, voting participation rates, and treasury balances. Integrate with <span className="text-blue-400">DaoGovernanceView</span> for details.</p>
                        <DaoGovernanceView /> {/* Example of embedding another view */}
                    </Card>
                </section>

                {/* NFT Marketplace Trends */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <NftCollectionOverview collections={nftCollectionStats} />
                    <Card title="NFT Vault Integration">
                        <p className="text-gray-300">View and manage your digital collectibles stored on-chain. Link directly to your <span className="text-blue-400">NftVaultView</span>.</p>
                        <NftVaultView /> {/* Example of embedding another view */}
                    </Card>
                </section>

                {/* Risk & Compliance on Blockchain */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <OnChainAnomalyAlerts anomalies={onChainAnomalies} />
                    <Card title="On-Chain Regulatory Monitoring">
                        <p className="text-gray-300">Monitor on-chain activities for potential regulatory compliance issues. Leverage <span className="text-blue-400">ComplianceView</span> and <span className="text-blue-400">FraudDetectionView</span> for deeper analysis.</p>
                        <ComplianceView />
                        <FraudDetectionView />
                    </Card>
                </section>

                {/* Other Digital Asset Views */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card title="Smart Contracts Deployment">
                        <p className="text-gray-300">Manage and monitor your deployed smart contracts. Access code, audit reports, and interact with contracts directly via <span className="text-blue-400">SmartContractsView</span>.</p>
                        <SmartContractsView />
                    </Card>
                    <Card title="Token Issuance & Management">
                        <p className="text-gray-300">Oversee the issuance and lifecycle of your digital tokens. Access features from <span className="text-blue-400">TokenIssuanceView</span>.</p>
                        <TokenIssuanceView />
                    </Card>
                    <Card title="Blockchain Platform Status">
                        <p className="text-gray-300">View the status and health of the underlying blockchain infrastructure. Consult <span className="text-blue-400">DemoBankBlockchainView</span> for details.</p>
                        <DemoBankBlockchainView />
                    </Card>
                </section>

            </div>

            {isExplainerOpen && (
                 <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setExplainerOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full border border-gray-700" onClick={e=>e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700"><h3 className="text-lg font-semibold text-white">AI Transaction Explainer</h3></div>
                        <div className="p-6 space-y-4">
                             <input type="text" value={txHash} onChange={e => setSetTxHash(e.target.value)} className="w-full bg-gray-700/50 p-2 rounded text-white font-mono" placeholder="Enter transaction hash (e.g., 0x...)" />
                             <button onClick={handleExplain} disabled={isLoading || !txHash.trim()} className="w-full py-2 bg-cyan-600 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200">{isLoading ? 'Analyzing...' : 'Explain Transaction'}</button>
                            <Card title="Explanation"><div className="min-h-[10rem] text-sm text-gray-300 whitespace-pre-line overflow-auto">{isLoading ? 'Analyzing transaction data, please wait...' : explanation || 'Enter a transaction hash above to get an AI-powered explanation.'}</div></Card>
                        </div>
                        <div className="p-4 border-t border-gray-700 text-right">
                            <button onClick={() => setExplainerOpen(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium">Close</button>
                        </div>
                    </div>
                 </div>
            )}
        </>
    );
};

export default OnChainAnalyticsView;