```typescript
// components/views/megadashboard/digitalassets/DaoGovernanceView.tsx
import React, { useState, useEffect, useContext } from 'react';

// Existing imports
import Card from '../../../Card'; // General Card component
import { GoogleGenAI } from "@google/genai"; // Google AI integration

// --- General UI Components ---
import AppCard from '../../../AppCard'; // A potentially different styled card
import DashboardTile from '../../../DashboardTile'; // For displaying key metrics
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // For loading dynamic KPIs
import FeatureGuard from '../../../FeatureGuard'; // For feature toggling
import ModalView from '../../../ModalView'; // Generic modal wrapper
import AIInsightsComponent from '../../../AIInsights'; // AI-driven insights display (renamed to avoid clash with types)
import AIDynamicKpiButton from '../../../AIDynamicKpiButton'; // Button to trigger dynamic KPI updates
import AIWrapper from '../../../AIWrapper'; // Wrapper for AI-enabled views
import GlobalChatbot from '../../../GlobalChatbot'; // Global AI chatbot
import RecentTransactions from '../../../RecentTransactions'; // To show treasury transactions

// --- Views/Components from megadashboard/digitalassets (siblings) ---
import NftVaultView from './NftVaultView'; // NFT related assets
import OnChainAnalyticsView from './OnChainAnalyticsView'; // Detailed on-chain metrics
import SmartContractsView from './SmartContractsView'; // For managing DAO smart contracts
import TokenIssuanceView from './TokenIssuanceView'; // For DAO tokenomics

// --- Views/Components from megadashboard/analytics (for proposal analysis) ---
import PredictiveModelsView from '../analytics/PredictiveModelsView'; // AI for predicting outcomes
import RiskScoringView from '../analytics/RiskScoringView'; // Risk assessment of proposals
import SentimentAnalysisView from '../analytics/SentimentAnalysisView'; // Sentiment of community discussions

// --- Views/Components from megadashboard/business (for DAO operations) ---
import BenchmarkingView from '../business/BenchmarkingView'; // Benchmarking DAO performance
import GrowthInsightsView from '../business/GrowthInsightsView'; // For DAO growth strategies

// --- Views/Components from megadashboard/developer (for DAO dev interaction) ---
import ApiKeysView from '../developer/ApiKeysView'; // API keys for DAO integrations
import SdkDownloadsView from '../developer/SdkDownloadsView'; // SDKs for interacting with DAO
import WebhooksView from '../developer/WebhooksView'; // Webhooks for DAO event notifications

// --- Views/Components from megadashboard/ecosystem (for external relations) ---
import IntegrationsMarketplaceView from '../ecosystem/IntegrationsMarketplaceView'; // For integrating with other DAOs/platforms
import PartnerHubView from '../ecosystem/PartnerHubView'; // Managing DAO partnerships

// --- Views/Components from megadashboard/finance (for treasury management) ---
import CardManagementView from '../finance/CardManagementView'; // If DAO issues corporate cards
import LoanApplicationsView from '../finance/LoanApplicationsView'; // DAO lending aspects
import MortgagesView from '../finance/MortgagesView'; // Potentially for DAO-backed real estate
import TaxCenterView from '../finance/TaxCenterView'; // DAO tax compliance

// --- Views/Components from megadashboard/infra (for DAO tech operations) ---
import ApiThrottlingView from '../infra/ApiThrottlingView'; // API rate limits for DAO services
import BackupRecoveryView from '../infra/BackupRecoveryView'; // DAO data backup and recovery
import ContainerRegistryView from '../infra/ContainerRegistryView'; // For deploying DAO services
import IncidentResponseView from '../infra/IncidentResponseView'; // Handling incidents in DAO infrastructure
import ObservabilityView from '../infra/ObservabilityView'; // Monitoring DAO infrastructure

// --- Views/Components from megadashboard/regulation (for legal compliance) ---
import ConsentManagementView from '../regulation/ConsentManagementView'; // GDPR/data consent for DAO members
import DisclosuresView from '../regulation/DisclosuresView'; // Legal disclosures
import LegalDocsView from '../regulation/LegalDocsView'; // Access to legal documents
import LicensingView from '../regulation/LicensingView'; // DAO licensing information
import RegulatorySandboxView from '../regulation/RegulatorySandboxView'; // For testing compliance

// --- Views/Components from megadashboard/security (for DAO security) ---
import AccessControlsView from '../security/AccessControlsView'; // Managing access to DAO resources
import AuditLogsView from '../security/AuditLogsView'; // Comprehensive audit trails
import FraudDetectionView from '../security/FraudDetectionView'; // Detecting fraud in voting/treasury
import RoleManagementView from '../security/RoleManagementView'; // Managing DAO roles and permissions
import ThreatIntelligenceView from '../security/ThreatIntelligenceView'; // Security intelligence for DAO

// --- Views/Components from megadashboard/userclient (for DAO member management) ---
import ClientOnboardingView from '../userclient/ClientOnboardingView'; // Onboarding new DAO members
import FeedbackHubView from '../userclient/FeedbackHubView'; // Member feedback
import KycAmlView from '../userclient/KycAmlView'; // KYC/AML for DAO members
import SupportDeskView from '../userclient/SupportDeskView'; // Support for DAO members
import UserInsightsView from '../userclient/UserInsightsView'; // Member analytics

// --- Views/Components from blueprints (advanced AI for governance) ---
import AdaptiveUITailorView from '../../blueprints/AdaptiveUITailorView'; // UI adaptation based on user
import ChaosTheoristView from '../../blueprints/ChaosTheoristView'; // Simulating complex system behaviors
import CognitiveLoadBalancerView from '../../blueprints/CognitiveLoadBalancerView'; // AI for information flow
import CrisisAIManagerView from '../../blueprints/CrisisAIManagerView'; // AI for crisis management
import CulturalAssimilationAdvisorView from '../../blueprints/CulturalAssimilationAdvisorView'; // AI for cultural integration
import DebateAdversaryView from '../../blueprints/DebateAdversaryView'; // AI for simulating debates
import DynamicSoundscapeGeneratorView from '../../blueprints/DynamicSoundscapeGeneratorView'; // Dynamic audio feedback (less direct)
import EmergentStrategyWargamerView from '../../blueprints/EmergentStrategyWargamerView'; // AI for strategic planning
import EtherealMarketplaceView from '../../blueprints/EtherealMarketplaceView'; // Virtual marketplace
import EthicalGovernorView from '../../blueprints/EthicalGovernorView'; // AI for ethical decision-making
import HolographicMeetingScribeView from '../../blueprints/HolographicMeetingScribeView'; // Meeting transcription/summarization
import LinguisticFossilFinderView from '../../blueprints/LinguisticFossilFinderView'; // Text analysis (less direct)
import PersonalHistorianAIView from '../../blueprints/PersonalHistorianAIView'; // Member history (less direct)
import QuantumEntanglementDebuggerView from '../../blueprints/QuantumEntanglementDebuggerView'; // Quantum specific debugging
import QuantumProofEncryptorView from '../../blueprints/QuantumProofEncryptorView'; // Quantum security
import SelfRewritingCodebaseView from '../../blueprints/SelfRewritingCodebaseView'; // Code automation
import UrbanSymphonyPlannerView from '../../blueprints/UrbanSymphonyPlannerView'; // City planning (less direct)

// --- Views/Components from platform (higher-level components) ---
import AIAdStudioView from '../../platform/AIAdStudioView'; // AI for advertising (less direct)
import AIAdvisorView from '../../platform/AIAdvisorView'; // General AI advisor
import AIDissertationGenerator from '../../platform/AIDissertationGenerator'; // AI for content generation
import APIStatusView from '../../platform/APIStatusView'; // API health monitoring
import ConstitutionalArticleView from '../../platform/ConstitutionalArticleView'; // Display constitutional articles
import DemoBankAIPlatformView from '../../platform/DemoBankAIPlatformView'; // AI platform specific
import DemoBankAnalyticsView from '../../platform/DemoBankAnalyticsView'; // Analytics specific
import DemoBankAPIGatewayView from '../../platform/DemoBankAPIGatewayView'; // API gateway specific
import DemoBankApiManagementView from '../../platform/DemoBankApiManagementView'; // API management specific
import DemoBankAppMarketplaceView from '../../platform/DemoBankAppMarketplaceView'; // App marketplace specific
import DemoBankBIView from '../../platform/DemoBankBIView'; // Business intelligence specific
import DemoBankBlockchainView from '../../platform/DemoBankBlockchainView'; // Blockchain services specific
import DemoBankBookingsView from '../../platform/DemoBankBookingsView'; // Bookings specific
import DemoBankCDPView from '../../platform/DemoBankCDPView'; // Customer Data Platform specific
import DemoBankCloudView from '../../platform/DemoBankCloudView'; // Cloud management specific
import DemoBankCMSView from '../../platform/DemoBankCMSView'; // Content management specific
import DemoBankCommerceView from '../../platform/DemoBankCommerceView'; // E-commerce specific
import DemoBankCommunicationsView from '../../platform/DemoBankCommunicationsView'; // Communications specific
import DemoBankComplianceHubView from '../../platform/DemoBankComplianceHubView'; // Compliance hub specific
import DemoBankComputerView from '../../platform/DemoBankComputerView'; // Compute services specific
import DemoBankConnectView from '../../platform/DemoBankConnectView'; // Connectivity specific
import DemoBankCRMView from '../../platform/DemoBankCRMView'; // CRM specific
import DemoBankDataFactoryView from '../../platform/DemoBankDataFactoryView'; // Data factory specific
import DemoBankDBQLView from '../../platform/DemoBankDBQLView'; // Database Query Language specific
import DemoBankDevOpsView from '../../platform/DemoBankDevOpsView'; // DevOps specific
import DemoBankDigitalTwinView from '../../platform/DemoBankDigitalTwinView'; // Digital twin specific
import DemoBankERPView from '../../platform/DemoBankERPView'; // ERP specific
import DemoBankEventGridView from '../../platform/DemoBankEventGridView'; // Event grid specific
import DemoBankEventsView from '../../platform/DemoBankEventsView'; // Events management specific
import DemoBankExperimentationPlatformView from '../../platform/DemoBankExperimentationPlatformView'; // Experimentation platform specific
import DemoBankFeatureManagementView from '../../platform/DemoBankFeatureManagementView'; // Feature management specific
import DemoBankFleetManagementView from '../../platform/DemoBankFleetManagementView'; // Fleet management specific
import DemoBankFunctionsView from '../../platform/DemoBankFunctionsView'; // Serverless functions specific
import DemoBankGamingServicesView from '../../platform/DemoBankGamingServicesView'; // Gaming services specific
import DemoBankGISView from '../../platform/DemoBankGISView'; // GIS specific
import DemoBankGraphExplorerView from '../../platform/DemoBankGraphExplorerView'; // Graph explorer specific
import DemoBankHRISView from '../../platform/DemoBankHRISView'; // HRIS specific
import DemoBankIdentityView from '../../platform/DemoBankIdentityView'; // Identity management specific
import DemoBankIoTHubView from '../../platform/DemoBankIoTHubView'; // IoT hub specific
import DemoBankKnowledgeBaseView from '../../platform/DemoBankKnowledgeBaseView'; // Knowledge base specific
import DemoBankLegalSuiteView from '../../platform/DemoBankLegalSuiteView'; // Legal suite specific
import DemoBankLMSView from '../../platform/DemoBankLMSView'; // LMS specific
import DemoBankLocalizationPlatformView from '../../platform/DemoBankLocalizationPlatformView'; // Localization platform specific
import DemoBankLogicAppsView from '../../platform/DemoBankLogicAppsView'; // Logic apps specific
import DemoBankMachineLearningView from '../../platform/DemoBankMachineLearningView'; // Machine learning specific
import DemoBankMapsView from '../../platform/DemoBankMapsView'; // Maps specific
import DemoBankMediaServicesView from '../../platform/DemoBankMediaServicesView'; // Media services specific
import DemoBankObservabilityPlatformView from '../../platform/DemoBankObservabilityPlatformView'; // Observability platform specific
import DemoBankProjectsView from '../../platform/DemoBankProjectsView'; // Projects management specific
import DemoBankPropTechView from '../../platform/DemoBankPropTechView'; // PropTech specific
import DemoBankQuantumServicesView from '../../platform/DemoBankQuantumServicesView'; // Quantum services specific
import DemoBankRoboticsView from '../../platform/DemoBankRoboticsView'; // Robotics specific
import DemoBankSearchSuiteView from '../../platform/DemoBankSearchSuiteView'; // Search suite specific
import DemoBankSecurityCenterView from '../../platform/DemoBankSecurityCenterView'; // Security center specific
import DemoBankSimulationsView from '../../platform/DemoBankSimulationsView'; // Simulations specific
import DemoBankSocialView from '../../platform/DemoBankSocialView'; // Social media integration specific
import DemoBankStorageView from '../../platform/DemoBankStorageView'; // Storage specific
import DemoBankSupplyChainView from '../../platform/DemoBankSupplyChainView'; // Supply chain specific
import DemoBankTeamsView from '../../platform/DemoBankTeamsView'; // Teams collaboration specific
import DemoBankVoiceServicesView from '../../platform/DemoBankVoiceServicesView'; // Voice services specific
import DemoBankWorkflowEngineView from '../../platform/DemoBankWorkflowEngineView'; // Workflow engine specific
import FractionalReserveView from '../../platform/FractionalReserveView'; // Financial model view
import MetaDashboardView from '../../platform/MetaDashboardView'; // Meta dashboard view
import QuantumOracleView from '../../platform/QuantumOracleView'; // Oracle services for smart contracts
import QuantumWeaverView from '../../platform/QuantumWeaverView'; // Complex system modeling
import TheAssemblyView from '../../platform/TheAssemblyView'; // For DAO meeting/assembly context
import TheCharterView from '../../platform/TheCharterView'; // DAO charter document
import TheNexusView from '../../platform/TheNexusView'; // Central dashboard/network visualization
import TheVisionView from '../../platform/TheVisionView'; // DAO vision statement

// --- Contexts ---
import { AIContext } from '../../../context/AIContext';
import { DataContext } from '../../../context/DataContext';

// --- Data Sources (mock or actual - assuming these paths eventually have content) ---
// For this expanded view, we'll use local mock data for direct display
// In a real application, you would import and use data fetching functions from these paths:
// import { getDaoProposals } from '../../../data/megadashboard/digitalassets';
// import { getConstitutionalArticles } from '../../../data/constitutionalArticles';
// import { getDynamicKpis } from '../../../data/megadashboard/analytics/index';
// import { getAuditTrails } from '../../../data/admin/auditTrails';
// import { getRolesAndPermissions } from '../../../data/admin/rolesAndPermissions';
// import { getUserProfiles } from '../../../data/admin/userProfiles';

// --- Types ---
import { AIInsight, MlModel, QuantumWeaverState } from '../../../types/models/ai';
import { AuditTrail } from '../../../types/models/audit'; // For audit logs
import { CurrencyCode } from '../../../types/models/common'; // For currency formatting
import { DynamicKpi } from '../../../types/dashboard'; // For KPIs
import { ConstitutionalArticle } from '../../../types/models/platform'; // For DAO charter
import { Role } from '../../../types/models/security'; // For roles management
import { UserProfile } from '../../../types/models/user'; // For displaying user/delegator info


// --- Local Type Definitions (would ideally be in types/models/dao.ts or types/models/digitalassets.ts) ---
export type DaoProposal = {
    id: string;
    title: string;
    description: string;
    creator: string;
    status: 'Pending' | 'Voting' | 'Executed' | 'Failed';
    votesFor: number;
    votesAgainst: number;
    totalVotes: number;
    endDate: Date;
    link: string;
    discussionLink?: string; // Added for sentiment analysis
};

export type DaoTreasuryAsset = {
    id: string;
    name: string;
    symbol: string;
    amount: number;
    valueUSD: number;
    contractAddress: string;
    imageUrl?: string; // Added for better UI
};

export type OnChainMetric = {
    name: string;
    value: string | number;
    unit?: string;
    description?: string;
    trend?: 'up' | 'down' | 'stable'; // Added for richer display
};

export type DaoAuditLog = AuditTrail & { // Extending AuditTrail from types for DAO context
    daoModule: string;
    relatedProposalId?: string;
    actionDetails?: string;
};

export type DaoRole = Role & { // Extending Role from types for DAO context
    daoSpecificPermissions: string[];
    description: string;
};

// --- Mock Data ---
const mockProposals: DaoProposal[] = [
    { id: '1', title: 'Implement Grant Program v2', description: 'Allocate 500,000 USDC for ecosystem grants with a new governance structure for approvals. This program aims to foster innovation and grow the developer community by providing seed funding for promising projects building on our DAO\'s infrastructure. Rigorous selection criteria will be enforced.', creator: '0xabc123def4567890abc123def4567890abc123de', status: 'Voting', votesFor: 1200, votesAgainst: 300, totalVotes: 1500, endDate: new Date(Date.now() + 86400000 * 3), link: '#', discussionLink: '#' },
    { id: '2', title: 'Upgrade Liquidity Pool Parameters', description: 'Adjust swap fees from 0.3% to 0.25% and incentive distribution mechanism for the main token liquidity pool to improve capital efficiency and attract more liquidity providers. This is a technical proposal requiring deep understanding of AMM mechanics.', creator: '0xdef456abc1237890def456abc1237890def456a', status: 'Pending', votesFor: 0, votesAgainst: 0, totalVotes: 0, endDate: new Date(Date.now() + 86400000 * 7), link: '#', discussionLink: '#' },
    { id: '3', title: 'Community Fund Investment in RWA', description: 'Explore investment of up to 1,000,000 DAI from the community fund into Real World Assets (RWAs) through a vetted institutional partner, aiming for stable treasury growth and diversification. This move seeks to bridge traditional finance with decentralized assets.', creator: '0xgui789jkl012mno345pqr678stu901vwx234yz', status: 'Executed', votesFor: 2500, votesAgainst: 100, totalVotes: 2600, endDate: new Date(Date.now() - 86400000 * 10), link: '#', discussionLink: '#' },
    { id: '4', title: 'Partnership with DeFi Protocol X', description: 'Form a strategic partnership with DeFi Protocol X to launch a co-branded staking pool, increasing utility for our native token and expanding reach into new markets. Requires smart contract integration and marketing collaboration.', creator: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b', status: 'Voting', votesFor: 800, votesAgainst: 150, totalVotes: 950, endDate: new Date(Date.now() + 86400000 * 1), link: '#', discussionLink: '#' },
];

const mockTreasuryAssets: DaoTreasuryAsset[] = [
    { id: 't1', name: 'USDC', symbol: 'USDC', amount: 5_230_000, valueUSD: 5_230_000, contractAddress: '0x...', imageUrl: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png?v=025' },
    { id: 't2', name: 'DAO Token', symbol: 'DAOT', amount: 15_000_000, valueUSD: 7_500_000, contractAddress: '0x...', imageUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=025' }, // Placeholder image, replace with actual DAO token logo
    { id: 't3', name: 'Ethereum', symbol: 'ETH', amount: 500, valueUSD: 1_500_000, contractAddress: '0x...', imageUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=025' },
    { id: 't4', name: 'Wrapped BTC', symbol: 'WBTC', amount: 50, valueUSD: 3_000_000, contractAddress: '0x...', imageUrl: 'https://cryptologos.cc/logos/wrapped-bitcoin-wbtc-logo.png?v=025' },
];

const mockOnChainMetrics: OnChainMetric[] = [
    { name: 'Active Voters (24h)', value: '1,234', unit: 'users', description: 'Unique addresses that voted in the last 24 hours.', trend: 'up' },
    { name: 'Proposal Velocity (7d)', value: '5', unit: 'proposals', description: 'Number of new proposals submitted in the last 7 days.', trend: 'stable' },
    { name: 'Treasury Value', value: '$17.23M', unit: 'USD', description: 'Current total value of assets held in the DAO treasury.', trend: 'up' },
    { name: 'Governance Participation Rate', value: '12.5%', unit: '%', description: 'Percentage of total voting power used in active votes.', trend: 'up' },
    { name: 'Unique Token Holders', value: '25,000', unit: '', description: 'Number of unique addresses holding DAO tokens.', trend: 'up' },
];

const mockAuditLogs: DaoAuditLog[] = [
    { id: 'log1', timestamp: new Date(Date.now() - 3600000), user: { id: 'user1', name: '0xabc...123' } as UserProfile, action: 'Voted For', details: 'Voted FOR proposal "Implement Grant Program v2"', daoModule: 'Governance', relatedProposalId: '1', actionDetails: 'User voted FOR proposal 1' },
    { id: 'log2', timestamp: new Date(Date.now() - 7200000), user: { id: 'user2', name: '0xdef...456' } as UserProfile, action: 'Submitted Proposal', details: 'Submitted new proposal "Upgrade Liquidity Pool Parameters"', daoModule: 'Governance', relatedProposalId: '2', actionDetails: 'User submitted proposal 2' },
    { id: 'log3', timestamp: new Date(Date.now() - 10800000), user: { id: 'user3', name: '0xgui...789' } as UserProfile, action: 'Treasury Transfer', details: 'Transferred 10,000 USDC to Grant Committee Multisig', daoModule: 'Treasury', actionDetails: 'Treasury funds moved for grants' },
    { id: 'log4', timestamp: new Date(Date.now() - 14400000), user: { id: 'user4', name: '0x1a2...3b4' } as UserProfile, action: 'Delegated Power', details: 'Delegated 50% voting power to 0xabc...123', daoModule: 'Governance', actionDetails: 'User delegated 50% voting power' },
];

const mockConstitutionalArticles: ConstitutionalArticle[] = [
    { id: 'art1', title: 'Article I: Mission & Vision', content: 'The DAO exists to foster a decentralized, community-driven ecosystem...', version: '1.0', lastUpdated: new Date(Date.now() - 86400000 * 30) },
    { id: 'art2', title: 'Article II: Governance Principles', content: 'Decentralization, Transparency, Inclusivity, and Meritocracy shall guide all governance decisions...', version: '1.1', lastUpdated: new Date(Date.now() - 86400000 * 15) },
    { id: 'art3', title: 'Article III: Treasury Management', content: 'All treasury movements require multi-sig approval and are subject to community vote...', version: '1.0', lastUpdated: new Date(Date.now() - 86400000 * 20) },
];

const mockKpis: DynamicKpi[] = [
    { id: 'kpi1', name: 'Next Proposal Due', value: '2 days', unit: '', description: 'Time remaining until the next scheduled proposal submission deadline.' },
    { id: 'kpi2', name: 'Community Engagement Score', value: '7.8', unit: '/10', description: 'AI-driven score reflecting forum activity and discussion sentiment.' },
];

const mockRoles: DaoRole[] = [
    { id: 'role1', name: 'Core Contributor', description: 'Active members who regularly contribute to the DAO\'s development and operations.', permissions: ['submit_proposal', 'vote'], daoSpecificPermissions: ['access_dev_channel'] },
    { id: 'role2', name: 'Delegated Voter', description: 'Members who have received delegated voting power from others.', permissions: ['vote'], daoSpecificPermissions: ['receive_delegated_power'] },
    { id: 'role3', name: 'Treasury Steward', description: 'Responsible for monitoring and executing approved treasury transactions.', permissions: ['execute_treasury_tx'], daoSpecificPermissions: ['monitor_treasury_wallets'] },
];

// Helper for formatting currency
const formatCurrency = (amount: number, currency: CurrencyCode = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
};

// Exported component
export const DaoGovernanceView: React.FC = () => {
    const { aiState } = useContext(AIContext); // Assuming AIContext provides AI-related state
    const { dataState, fetchData } = useContext(DataContext); // Assuming DataContext provides data fetching utilities

    // Local states
    const [isSummarizerOpen, setSummarizerOpen] = useState(false);
    const [proposalText, setProposalText] = useState("");
    const [summary, setSummary] = useState('');
    const [isLoadingSummary, setIsLoadingSummary] = useState(false);

    const [activeProposals, setActiveProposals] = useState<DaoProposal[]>(mockProposals);
    const [treasuryAssets, setTreasuryAssets] = useState<DaoTreasuryAsset[]>(mockTreasuryAssets);
    const [onChainData, setOnChainData] = useState<OnChainMetric[]>(mockOnChainMetrics);
    const [auditLogs, setAuditLogs] = useState<DaoAuditLog[]>(mockAuditLogs);
    const [constitutionalArticles, setConstitutionalArticles] = useState<ConstitutionalArticle[]>(mockConstitutionalArticles);
    const [kpis, setKpis] = useState<DynamicKpi[]>(mockKpis);
    const [daoRoles, setDaoRoles] = useState<DaoRole[]>(mockRoles);

    const [selectedProposal, setSelectedProposal] = useState<DaoProposal | null>(null);
    const [isProposalDetailModalOpen, setProposalDetailModalOpen] = useState(false);

    const [delegateAddress, setDelegateAddress] = useState('');
    const [delegatedPowerPercentage, setDelegatedPowerPercentage] = useState(0);
    const [showDelegateModal, setShowDelegateModal] = useState(false);

    const [sentimentAnalysisResult, setSentimentAnalysisResult] = useState<{ proposalId: string; sentiment: string; score: number; details: string } | null>(null);
    const [ethicalReviewResult, setEthicalReviewResult] = useState<{ proposalId: string; ethicalConcerns: string[] } | null>(null);

    // Initial data load simulation
    useEffect(() => {
        // In a real application, you would use fetchData from DataContext here
        // e.g., fetchData('daoProposals').then(data => setActiveProposals(data));
        // For this task, we're relying on initial useState with mock data.
    }, [fetchData]);

    // AI Proposal Summarizer (original functionality, enhanced)
    const handleSummarize = async () => {
        if (!proposalText.trim()) {
            setSummary("Please enter proposal text to summarize.");
            return;
        }
        setIsLoadingSummary(true);
        setSummary('');
        try {
            // Using VITE_GEMINI_API_KEY for client-side environment variable access with Vite
            const ai = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY as string }); 
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            const prompt = `Summarize the key points of the following DAO governance proposal into 3 concise bullet points. Focus on the core objective, proposed action, and expected impact. Proposal: "${proposalText}"`;
            const result = await model.generateContent(prompt);
            const response = result.response;
            setSummary(response.text());
        } catch (err) {
            console.error("AI summarization error:", err);
            setSummary("Error generating summary. Please ensure your API key is correct and the model is available.");
        } finally {
            setIsLoadingSummary(false);
        }
    };

    // New AI Feature: Sentiment Analysis of Proposal Discussions
    const handleAnalyzeSentiment = async (proposal: DaoProposal) => {
        if (sentimentAnalysisResult?.proposalId === proposal.id && !isLoadingSummary) return; // Already analyzed and not loading
        setIsLoadingSummary(true); // Reusing for loading state across AI features
        setSentimentAnalysisResult(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            // In a real app, this would fetch actual discussion data from a forum/social media
            const mockDiscussion = `Community reaction for "${proposal.title}": Many are excited about potential growth and innovation. Concerns exist regarding implementation complexity and funding transparency. Some smaller token holders feel their voices aren't heard, leading to some negative sentiment. Overall, a highly debated topic.`;
            const prompt = `Analyze the overall sentiment of the following DAO discussion for proposal "${proposal.title}" and provide an overall sentiment (Positive, Negative, Mixed, Neutral), a confidence score (0-1), and brief supporting details. Discussion: "${mockDiscussion}"`;
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();

            const sentimentMatch = responseText.match(/Sentiment: (\w+)/i);
            const scoreMatch = responseText.match(/Confidence Score: ([\d.]+)/i);
            const detailsMatch = responseText.match(/Supporting Details: (.*)/s);

            setSentimentAnalysisResult({
                proposalId: proposal.id,
                sentiment: sentimentMatch ? sentimentMatch[1] : "Mixed",
                score: scoreMatch ? parseFloat(scoreMatch[1]) : 0.6,
                details: detailsMatch ? detailsMatch[1].trim() : "Unable to extract detailed sentiment."
            });

        } catch (err) {
            console.error("Sentiment analysis error:", err);
            setSentimentAnalysisResult({
                proposalId: proposal.id,
                sentiment: "Error",
                score: 0,
                details: "Failed to perform sentiment analysis."
            });
        } finally {
            setIsLoadingSummary(false);
        }
    };

    // New AI Feature: Ethical Review of a Proposal
    const handleEthicalReview = async (proposal: DaoProposal) => {
        if (ethicalReviewResult?.proposalId === proposal.id && !isLoadingSummary) return; // Already analyzed and not loading
        setIsLoadingSummary(true);
        setEthicalReviewResult(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            const prompt = `Perform an ethical review of the following DAO proposal: "${proposal.title} - ${proposal.description}". Identify any potential ethical concerns related to fairness, transparency, inclusivity, potential for centralized power, or harm to minority stakeholders. List them concisely as bullet points. If no concerns, state "No obvious ethical concerns detected."`;
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            const ethicalConcerns = responseText.split('\n')
                .filter(line => line.startsWith('*'))
                .map(line => line.substring(1).trim())
                .filter(line => line.length > 0);

            setEthicalReviewResult({
                proposalId: proposal.id,
                ethicalConcerns: ethicalConcerns.length > 0 ? ethicalConcerns : ["No obvious ethical concerns detected by AI."]
            });
        } catch (err) {
            console.error("Ethical review error:", err);
            setEthicalReviewResult({
                proposalId: proposal.id,
                ethicalConcerns: ["Error performing ethical review."]
            });
        } finally {
            setIsLoadingSummary(false);
        }
    };


    const handleViewProposalDetails = (proposal: DaoProposal) => {
        setSelectedProposal(proposal);
        // Reset AI analysis results when opening a new proposal's details
        setSentimentAnalysisResult(null);
        setEthicalReviewResult(null);
        setProposalDetailModalOpen(true);
    };

    const handleVote = (proposalId: string, type: 'for' | 'against') => {
        setActiveProposals(prev => prev.map(p => {
            if (p.id === proposalId) {
                const newVotesFor = type === 'for' ? p.votesFor + 1 : p.votesFor;
                const newVotesAgainst = type === 'against' ? p.votesAgainst + 1 : p.votesAgainst;
                return { ...p, votesFor: newVotesFor, votesAgainst: newVotesAgainst, totalVotes: newVotesFor + newVotesAgainst };
            }
            return p;
        }));
        // In a real app, this would interact with a smart contract
        alert(`Successfully voted ${type.toUpperCase()} on proposal ${proposalId}!`);
    };

    const handleDelegatePower = () => {
        const addressRegex = /^0x[a-fA-F0-9]{40}$/; // Basic Ethereum address regex
        if (!delegateAddress.match(addressRegex)) {
            alert("Please enter a valid Ethereum address for delegation.");
            return;
        }
        if (delegatedPowerPercentage <= 0 || delegatedPowerPercentage > 100) {
            alert("Please enter a percentage between 1 and 100 to delegate.");
            return;
        }
        // Logic to interact with delegation smart contract
        alert(`Delegated ${delegatedPowerPercentage}% of voting power to ${delegateAddress}. This action would require a blockchain transaction.`);
        setShowDelegateModal(false);
        setDelegateAddress('');
        setDelegatedPowerPercentage(0);
    };

    const totalTreasuryValue = treasuryAssets.reduce((sum, asset) => sum + asset.valueUSD, 0);

    return (
        <AIWrapper
            viewName="DaoGovernanceView"
            kpis={kpis.map(kpi => ({ id: kpi.id, name: kpi.name, value: String(kpi.value), unit: kpi.unit }))}
            insights={summary ? [{ id: 'dao-proposal-summary', content: summary, type: 'summary' } as AIInsight] : []}
        >
            <div className="space-y-8 p-6 text-white bg-gray-900 min-h-screen">
                <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                    <h2 className="text-3xl font-bold tracking-wider text-cyan-400">DAO Governance</h2>
                    <div className="flex space-x-4">
                        <button onClick={() => setSummarizerOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors shadow-md">AI Proposal Summarizer</button>
                        <button onClick={() => setShowDelegateModal(true)} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors shadow-md">Delegate Voting Power</button>
                        <AIDynamicKpiButton featureKey="dao-governance-kpis" />
                    </div>
                </div>

                {/* KPI Tiles & On-Chain Metrics */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                    {onChainData.map((metric, index) => (
                        <DashboardTile
                            key={index}
                            title={metric.name}
                            value={String(metric.value)}
                            unit={metric.unit}
                            description={metric.description}
                            trend={metric.trend}
                            icon={<span className={`text-2xl ${metric.trend === 'up' ? 'text-green-400' : metric.trend === 'down' ? 'text-red-400' : 'text-blue-400'}`}>
                                {metric.trend === 'up' ? '▲' : metric.trend === 'down' ? '▼' : '▬'}
                            </span>}
                        />
                    ))}
                    {kpis.map(kpi => (
                        <DashboardTile
                            key={kpi.id}
                            title={kpi.name}
                            value={String(kpi.value)}
                            unit={kpi.unit}
                            description={kpi.description}
                            icon={<span className="text-2xl text-yellow-400">💡</span>}
                        />
                    ))}
                </section>

                {/* Active Proposals Section */}
                <section>
                    <h3 className="text-2xl font-semibold mb-4 text-cyan-300">Active Proposals</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activeProposals.filter(p => p.status === 'Voting' || p.status === 'Pending').map(proposal => (
                            <AppCard key={proposal.id} title={proposal.title} className="bg-gray-800 border border-gray-700 hover:border-cyan-500 transition-all duration-300 shadow-lg cursor-pointer">
                                <p className="text-sm text-gray-300 line-clamp-3 mb-3">{proposal.description}</p>
                                <div className="text-xs text-gray-400 mb-2 space-y-1">
                                    <p>Creator: <span className="font-mono text-cyan-300">{proposal.creator.substring(0, 6)}...{proposal.creator.substring(proposal.creator.length - 4)}</span></p>
                                    <p>Status: <span className={`font-medium ${proposal.status === 'Voting' ? 'text-green-400' : 'text-yellow-400'}`}>{proposal.status}</span></p>
                                    {proposal.status === 'Voting' && <p>Ends: <span className="font-medium">{new Date(proposal.endDate).toLocaleDateString()} at {new Date(proposal.endDate).toLocaleTimeString()}</span></p>}
                                    <p>Votes For: <span className="text-green-300">{proposal.votesFor}</span> | Against: <span className="text-red-300">{proposal.votesAgainst}</span></p>
                                </div>
                                <div className="flex justify-between items-center text-sm mt-4 pt-3 border-t border-gray-700">
                                    <button onClick={(e) => { e.stopPropagation(); handleViewProposalDetails(proposal); }} className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">View Details</button>
                                    {proposal.status === 'Voting' && (
                                        <div className="flex space-x-2">
                                            <button onClick={(e) => { e.stopPropagation(); handleVote(proposal.id, 'for'); }} className="px-3 py-1 bg-green-700 hover:bg-green-800 rounded text-white text-xs transition-colors">Vote For</button>
                                            <button onClick={(e) => { e.stopPropagation(); handleVote(proposal.id, 'against'); }} className="px-3 py-1 bg-red-700 hover:bg-red-800 rounded text-white text-xs transition-colors">Vote Against</button>
                                        </div>
                                    )}
                                </div>
                            </AppCard>
                        ))}
                    </div>
                </section>

                {/* DAO Treasury Overview */}
                <section>
                    <h3 className="text-2xl font-semibold mb-4 text-cyan-300">DAO Treasury Overview</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <AppCard title="Total Treasury Value" className="bg-gradient-to-br from-purple-800 to-indigo-900 border border-purple-700 col-span-1 md:col-span-2 lg:col-span-1 flex flex-col justify-center items-center p-6 text-center shadow-xl">
                            <p className="text-4xl font-extrabold mb-2 text-white">{formatCurrency(totalTreasuryValue)}</p>
                            <p className="text-md text-purple-200">Across {treasuryAssets.length} digital assets</p>
                            <button className="mt-6 px-5 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-white text-sm font-medium transition-colors shadow-md">Manage Treasury</button>
                        </AppCard>
                        {treasuryAssets.map(asset => (
                            <Card key={asset.id} title={asset.name} className="bg-gray-800 border border-gray-700 p-4 flex flex-col items-center text-center">
                                {asset.imageUrl && <img src={asset.imageUrl} alt={asset.symbol} className="w-10 h-10 mb-2 rounded-full" />}
                                <p className="text-2xl font-bold text-white">{asset.amount.toLocaleString()} <span className="text-xl text-gray-400">{asset.symbol}</span></p>
                                <p className="text-sm text-gray-400">~{formatCurrency(asset.valueUSD)}</p>
                                <button className="mt-3 text-cyan-400 hover:text-cyan-300 text-sm transition-colors">View Details</button>
                            </Card>
                        ))}
                    </div>
                    <div className="mt-8">
                        <h4 className="text-xl font-semibold mb-3 text-cyan-300">Recent Treasury Transactions</h4>
                        <RecentTransactions limit={5} /> {/* Reusing RecentTransactions component */}
                        <button className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm">View All Treasury Transactions</button>
                    </div>
                </section>

                {/* DAO Constitution and Legal Framework */}
                <section>
                    <h3 className="text-2xl font-semibold mb-4 text-cyan-300">DAO Constitution & Legal Framework</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card title="The DAO Charter: Foundational Articles" className="bg-gray-800 border border-gray-700 p-6">
                            <TheCharterView /> {/* Embed TheCharterView */}
                            <ul className="mt-4 space-y-2 text-gray-300">
                                {constitutionalArticles.map(article => (
                                    <li key={article.id} className="flex justify-between items-center text-sm border-b border-gray-700 pb-2 last:border-b-0">
                                        <span className="font-medium">{article.title}</span>
                                        <span className="text-xs text-gray-400">v{article.version} (updated {new Date(article.lastUpdated).toLocaleDateString()})</span>
                                    </li>
                                ))}
                            </ul>
                            <button className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm">Explore All Articles</button>
                        </Card>
                        <Card title="Regulatory & Compliance Overview" className="bg-gray-800 border border-gray-700 p-6">
                            <LegalDocsView /> {/* Embed LegalDocsView */}
                            <p className="mt-4 text-sm text-gray-300">Access essential legal documents, disclosures, and review current regulatory compliance status for DAO operations. Stay ahead of evolving legal landscapes in the decentralized space.</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <span className="px-3 py-1 bg-blue-700 rounded-full text-xs">GDPR Compliant</span>
                                <span className="px-3 py-1 bg-green-700 rounded-full text-xs">Open Source License</span>
                                <span className="px-3 py-1 bg-yellow-700 rounded-full text-xs">Regular Audits</span>
                            </div>
                            <button className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm">View Regulatory Sandbox</button>
                        </Card>
                    </div>
                </section>

                {/* Advanced AI for Governance Support */}
                <section>
                    <h3 className="text-2xl font-semibold mb-4 text-cyan-300">Advanced AI for Governance Support</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card title="Proposal Impact Simulation (Chaos Theorist)" className="bg-gray-800 border border-gray-700 p-6">
                            <ChaosTheoristView />
                            <p className="mt-4 text-sm text-gray-300">Utilize AI-driven chaos theory models to simulate complex interactions and predict multi-faceted impacts of governance decisions on the DAO ecosystem, treasury, and community dynamics.</p>
                            <button className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white text-sm font-medium transition-colors">Run Simulation</button>
                        </Card>
                        <Card title="Ethical Governance Advisor" className="bg-gray-800 border border-gray-700 p-6">
                            <EthicalGovernorView />
                            <p className="mt-4 text-sm text-gray-300">An AI framework designed to proactively identify and flag potential ethical conflicts, biases, or unintended consequences within governance proposals, ensuring alignment with DAO values.</p>
                            <button className="mt-4 px-4 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-white text-sm font-medium transition-colors">Request Ethical Review</button>
                        </Card>
                        <Card title="AI-Powered Debate & Scenario Planner" className="bg-gray-800 border border-gray-700 p-6">
                            <DebateAdversaryView />
                            <p className="mt-4 text-sm text-gray-300">Engage a sophisticated AI to argue both sides of contentious proposals, helping uncover blind spots and strengthen arguments. Prepare for future governance challenges with AI-assisted strategic planning.</p>
                            <button className="mt-4 px-4 py-2 bg-teal-600 hover:bg-teal-700 rounded-lg text-white text-sm font-medium transition-colors">Start AI Debate</button>
                        </Card>
                        <Card title="Quantum Weaver: Systemic Impact Analysis" className="bg-gray-800 border border-gray-700 p-6">
                            <QuantumWeaverView />
                            <p className="mt-4 text-sm text-gray-300">Leverage quantum computing-inspired AI to analyze the intricate interdependencies within the DAO, predicting macro-level shifts resulting from micro-level governance changes.</p>
                            <button className="mt-4 px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 rounded-lg text-white text-sm font-medium transition-colors">Analyze System</button>
                        </Card>
                    </div>
                </section>

                {/* DAO Roles & Permissions and Audit Logs */}
                <section>
                    <h3 className="text-2xl font-semibold mb-4 text-cyan-300">DAO Security & Administration</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card title="DAO Role Management" className="bg-gray-800 border border-gray-700 p-6">
                            <RoleManagementView /> {/* Embed RoleManagementView */}
                            <div className="mt-4">
                                <h4 className="font-semibold text-gray-300 mb-2">Defined Roles:</h4>
                                <ul className="space-y-2 text-sm text-gray-300">
                                    {daoRoles.map(role => (
                                        <li key={role.id} className="border-b border-gray-700 pb-2 last:border-b-0">
                                            <p><span className="font-medium text-purple-300">{role.name}</span>: {role.description}</p>
                                            <p className="text-xs text-gray-500">Permissions: {role.permissions.join(', ')}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <button className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm">Manage All Roles</button>
                        </Card>
                        <Card title="Governance Audit Trails" className="bg-gray-800 border border-gray-700 p-6">
                            <AuditLogsView /> {/* Embed AuditLogsView */}
                            <ul className="mt-4 space-y-3 text-sm text-gray-300">
                                {auditLogs.slice(0, 5).map(log => (
                                    <li key={log.id} className="border-b border-gray-700 pb-3 last:border-b-0">
                                        <p><span className="font-medium text-cyan-300">{log.user.name.substring(0, 6)}...</span> {log.action} on <span className="font-medium text-purple-300">{log.daoModule}</span></p>
                                        <p className="text-xs text-gray-500">{log.actionDetails || log.details} ({new Date(log.timestamp).toLocaleString()})</p>
                                    </li>
                                ))}
                                {auditLogs.length === 0 && <p className="text-gray-400">No recent governance audit logs available.</p>}
                            </ul>
                            <button className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm">View All Audit Logs</button>
                        </Card>
                    </div>
                </section>

                {/* AI Advisor for Strategic Governance */}
                <section>
                    <h3 className="text-2xl font-semibold mb-4 text-cyan-300">AI Advisor: Strategic Governance Insights</h3>
                    <Card title="Personalized DAO Strategic Insights" className="bg-gray-800 border border-gray-700 p-6">
                        <AIAdvisorView />
                        <p className="mt-4 text-sm text-gray-300">Receive personalized AI-driven recommendations to enhance your participation in DAO governance, optimize your voting strategies, and identify key proposals aligning with your long-term interests and the DAO's vision.</p>
                        <GlobalChatbot /> {/* Embed GlobalChatbot for interactive advice */}
                        <button className="mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white text-sm font-medium transition-colors">Ask AI for Strategy</button>
                    </Card>
                </section>

                {/* AI Proposal Summarizer Modal */}
                {isSummarizerOpen && (
                    <ModalView title="AI Proposal Summarizer" onClose={() => setSummarizerOpen(false)} isOpen={isSummarizerOpen}>
                        <div className="p-6 space-y-4">
                            <textarea
                                value={proposalText}
                                onChange={e => setProposalText(e.target.value)}
                                className="w-full h-40 bg-gray-900/50 p-2 rounded text-white text-sm border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500 placeholder-gray-500"
                                placeholder="Paste your DAO proposal text here to get a concise summary in bullet points."
                            />
                            <button
                                onClick={handleSummarize}
                                disabled={isLoadingSummary || !proposalText.trim()}
                                className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 rounded text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isLoadingSummary ? 'Summarizing...' : 'Summarize Proposal'}
                            </button>
                            <Card title="Summary" className="bg-gray-700 border-gray-600">
                                <div className="min-h-[6rem] text-sm text-gray-300 whitespace-pre-line">
                                    {isLoadingSummary ? (
                                        <div className="flex items-center justify-center h-full">
                                            <svg className="animate-spin h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span className="ml-2">Generating summary...</span>
                                        </div>
                                    ) : summary || 'Summary will appear here after analysis.'}
                                </div>
                            </Card>
                        </div>
                    </ModalView>
                )}

                {/* Proposal Details Modal */}
                {selectedProposal && isProposalDetailModalOpen && (
                    <ModalView title={selectedProposal.title} onClose={() => setProposalDetailModalOpen(false)} isOpen={isProposalDetailModalOpen}>
                        <div className="p-6 space-y-4 text-gray-200">
                            <p className="text-md font-medium leading-relaxed">{selectedProposal.description}</p>
                            <p><strong>Creator:</strong> <span className="text-cyan-400 font-mono">{selectedProposal.creator}</span></p>
                            <p><strong>Status:</strong> <span className={`font-medium ${selectedProposal.status === 'Voting' ? 'text-green-400' : selectedProposal.status === 'Executed' ? 'text-blue-400' : 'text-yellow-400'}`}>{selectedProposal.status}</span></p>
                            {selectedProposal.status === 'Voting' && <p><strong>Ends:</strong> {new Date(selectedProposal.endDate).toLocaleString()}</p>}
                            <p><strong>Votes For:</strong> <span className="text-green-300">{selectedProposal.votesFor}</span> | <strong>Votes Against:</strong> <span className="text-red-300">{selectedProposal.votesAgainst}</span></p>
                            <p><strong>Total Votes:</strong> {selectedProposal.totalVotes}</p>
                            <a href={selectedProposal.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex items-center">
                                View on Explorer
                                <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                            </a>
                            {selectedProposal.discussionLink && (
                                <a href={selectedProposal.discussionLink} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline flex items-center mt-2">
                                    View Discussion
                                    <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                                </a>
                            )}

                            {selectedProposal.status === 'Voting' && (
                                <div className="flex space-x-4 mt-6 pt-4 border-t border-gray-700">
                                    <button onClick={() => handleVote(selectedProposal.id, 'for')} className="flex-1 py-2 bg-green-600 hover:bg-green-700 rounded text-white font-medium transition-colors shadow-sm">Vote For</button>
                                    <button onClick={() => handleVote(selectedProposal.id, 'against')} className="flex-1 py-2 bg-red-600 hover:bg-red-700 rounded text-white font-medium transition-colors shadow-sm">Vote Against</button>
                                </div>
                            )}

                            <h4 className="text-xl font-semibold mt-8 mb-4 border-t border-gray-700 pt-4 text-cyan-300">AI Analysis & Insights</h4>
                            <div className="space-y-4">
                                {(sentimentAnalysisResult?.proposalId === selectedProposal.id || ethicalReviewResult?.proposalId === selectedProposal.id) ? (
                                    <>
                                        {sentimentAnalysisResult?.proposalId === selectedProposal.id && (
                                            <Card title="Sentiment Analysis" className="bg-gray-700 border-gray-600">
                                                <p>Overall Sentiment: <span className={`font-medium ${sentimentAnalysisResult.sentiment === 'Positive' ? 'text-green-400' : sentimentAnalysisResult.sentiment === 'Negative' ? 'text-red-400' : 'text-yellow-400'}`}>{sentimentAnalysisResult.sentiment}</span></p>
                                                <p>Confidence Score: {sentimentAnalysisResult.score.toFixed(2)}</p>
                                                <p className="text-xs text-gray-400 mt-2">{sentimentAnalysisResult.details}</p>
                                            </Card>
                                        )}
                                        {ethicalReviewResult?.proposalId === selectedProposal.id && (
                                            <Card title="Ethical Review" className="bg-gray-700 border-gray-600">
                                                <h5 className="font-semibold text-gray-300 mb-2">Potential Concerns:</h5>
                                                <ul className="list-disc list-inside text-sm text-yellow-300 space-y-1">
                                                    {ethicalReviewResult.ethicalConcerns.map((concern, i) => (
                                                        <li key={i}>{concern}</li>
                                                    ))}
                                                </ul>
                                            </Card>
                                        )}
                                    </>
                                ) : (
                                    <p className="text-gray-400">Run AI analyses below for deeper insights.</p>
                                )}

                                <div className="flex flex-wrap gap-3 mt-4">
                                    {(!sentimentAnalysisResult || sentimentAnalysisResult.proposalId !== selectedProposal.id) && (
                                        <button
                                            onClick={() => handleAnalyzeSentiment(selectedProposal)}
                                            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-lg text-white text-sm font-medium transition-colors shadow-sm"
                                            disabled={isLoadingSummary}
                                        >
                                            {isLoadingSummary && !sentimentAnalysisResult ? 'Analyzing Sentiment...' : 'Run Sentiment Analysis'}
                                        </button>
                                    )}
                                     {(!ethicalReviewResult || ethicalReviewResult.proposalId !== selectedProposal.id) && (
                                        <button
                                            onClick={() => handleEthicalReview(selectedProposal)}
                                            className="px-4 py-2 bg-orange-700 hover:bg-orange-800 rounded-lg text-white text-sm font-medium transition-colors shadow-sm"
                                            disabled={isLoadingSummary}
                                        >
                                            {isLoadingSummary && !ethicalReviewResult ? 'Reviewing Ethics...' : 'Run Ethical Review'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </ModalView>
                )}

                {/* Delegate Voting Power Modal */}
                {showDelegateModal && (
                    <ModalView title="Delegate Voting Power" onClose={() => setShowDelegateModal(false)} isOpen={showDelegateModal}>
                        <div className="p-6 space-y-5">
                            <p className="text-gray-300 text-sm leading-relaxed">Empower another address or a trusted representative to cast votes on your behalf. This is a powerful feature for active governance participation.</p>
                            <div>
                                <label htmlFor="delegateAddress" className="block text-sm font-medium text-gray-400 mb-2">Delegatee Address</label>
                                <input
                                    type="text"
                                    id="delegateAddress"
                                    value={delegateAddress}
                                    onChange={(e) => setDelegateAddress(e.target.value)}
                                    placeholder="e.g., 0xAbCdE...12345F"
                                    className="w-full p-3 bg-gray-900/50 rounded-lg text-white text-sm border border-gray-600 focus:ring-purple-500 focus:border-purple-500 placeholder-gray-500"
                                />
                            </div>
                            <div>
                                <label htmlFor="delegatedPowerPercentage" className="block text-sm font-medium text-gray-400 mb-2">Percentage of Power to Delegate (%)</label>
                                <input
                                    type="number"
                                    id="delegatedPowerPercentage"
                                    value={delegatedPowerPercentage}
                                    onChange={(e) => setDelegatedPowerPercentage(Math.min(100, Math.max(0, Number(e.target.value))))} // Clamp between 0 and 100
                                    min="0"
                                    max="100"
                                    step="1"
                                    className="w-full p-3 bg-gray-900/50 rounded-lg text-white text-sm border border-gray-600 focus:ring-purple-500 focus:border-purple-500"
                                />
                                <p className="text-xs text-gray-500 mt-1">Current available voting power: 100%</p> {/* Placeholder */}
                            </div>
                            <button
                                onClick={handleDelegatePower}
                                disabled={!delegateAddress.match(/^0x[a-fA-F0-9]{40}$/) || delegatedPowerPercentage <= 0} // Basic address validation
                                className="w-full py-3 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                            >
                                Confirm Delegation
                            </button>
                        </div>
                    </ModalView>
                )}
            </div>
        </AIWrapper>
    );
};

export default DaoGovernanceView;
```