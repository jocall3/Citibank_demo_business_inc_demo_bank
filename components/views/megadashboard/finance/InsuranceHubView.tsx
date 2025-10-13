```typescript
// components/views/megadashboard/finance/InsuranceHubView.tsx
import React, { useState, useContext, useEffect, useMemo } from 'react';
import Card from '../../../Card';
import { GoogleGenAI, Type } from "@google/genai";
import { DataContext } from '../../../../context/DataContext';
import type { InsuranceClaim } from '../../../../types';

// --- New Component Imports ---
import AIAdvisorView from '../../../AIAdvisorView';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper';
import AppCard from '../../../AppCard';
import BalanceSummary from '../../../BalanceSummary';
import CorporateCommandView from '../../../CorporateCommandView';
import DashboardTile from '../../../DashboardTile';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot';
import Header from '../../../Header';
import ImpactTracker from '../../../ImpactTracker';
import IntegrationCodex from '../../../IntegrationCodex';
import InvestmentPortfolio from '../../../InvestmentPortfolio';
import InvestmentsView from '../../../InvestmentsView';
import MarketplaceView from '../../../MarketplaceView';
import ModalView from '../../../ModalView';
import Paywall from '../../../Paywall';
import PlaidLinkButton from '../../../PlaidLinkButton';
import QuantumWeaverView from '../../../QuantumWeaverView';
import RecentTransactions from '../../../RecentTransactions';
import SecurityView from '../../../SecurityView';
import SendMoneyView from '../../../SendMoneyView';
import Sidebar from '../../../Sidebar';
import SwipeView from '../../../SwipeView';
import TransactionsView from '../../../TransactionsView';

// Megadashboard finance specific views
import CardManagementView from './CardManagementView';
import LoanApplicationsView from './LoanApplicationsView';
import MortgagesView from './MortgagesView';
import TaxCenterView from './TaxCenterView';

// Megadashboard analytics views
import DataCatalogView from '../analytics/DataCatalogView';
import DataLakesView from '../analytics/DataLakesView';
import PredictiveModelsView from '../analytics/PredictiveModelsView';
import RiskScoringView from '../analytics/RiskScoringView';
import SentimentAnalysisView from '../analytics/SentimentAnalysisView';

// Megadashboard business views
import BenchmarkingView from '../business/BenchmarkingView';
import CompetitiveIntelligenceView from '../business/CompetitiveIntelligenceView';
import GrowthInsightsView from '../business/GrowthInsightsView';
import MarketingAutomationView from '../business/MarketingAutomationView';
import SalesPipelineView from '../business/SalesPipelineView';

// Megadashboard developer views
import ApiKeysView from '../developer/ApiKeysView';
import CliToolsView from '../developer/CliToolsView';
import ExtensionsView from '../developer/ExtensionsView';
import SandboxView from '../developer/SandboxView';
import SdkDownloadsView from '../developer/SdkDownloadsView';
import WebhooksView from '../developer/WebhooksView';

// Megadashboard digitalassets views
import DaoGovernanceView from '../digitalassets/DaoGovernanceView';
import NftVaultView from '../digitalassets/NftVaultView';
import OnChainAnalyticsView from '../digitalassets/OnChainAnalyticsView';
import SmartContractsView from '../digitalassets/SmartContractsView';
import TokenIssuanceView from '../digitalassets/TokenIssuanceView';

// Megadashboard ecosystem views
import AffiliatesView from '../ecosystem/AffiliatesView';
import CrossBorderPaymentsView from '../ecosystem/CrossBorderPaymentsView';
import IntegrationsMarketplaceView from '../ecosystem/IntegrationsMarketplaceView';
import MultiCurrencyView from '../ecosystem/MultiCurrencyView';
import PartnerHubView from '../ecosystem/PartnerHubView';

// Megadashboard infra views
import ApiThrottlingView from '../infra/ApiThrottlingView';
import BackupRecoveryView from '../infra/BackupRecoveryView';
import ContainerRegistryView from '../infra/ContainerRegistryView';
import IncidentResponseView from '../infra/IncidentResponseView';
import ObservabilityView from '../infra/ObservabilityView';

// Megadashboard regulation views
import ConsentManagementView from '../regulation/ConsentManagementView';
import DisclosuresView from '../regulation/DisclosuresView';
import LegalDocsView from '../regulation/LegalDocsView';
import LicensingView from '../regulation/LicensingView';
import RegulatorySandboxView from '../regulation/RegulatorySandboxView';

// Megadashboard security views
import AccessControlsView from '../security/AccessControlsView';
import AuditLogsView from '../security/AuditLogsView';
import FraudDetectionView from '../security/FraudDetectionView';
import RoleManagementView from '../security/RoleManagementView';
import ThreatIntelligenceView from '../security/ThreatIntelligenceView';

// Megadashboard userclient views
import ClientOnboardingView from '../userclient/ClientOnboardingView';
import FeedbackHubView from '../userclient/FeedbackHubView';
import KycAmlView from '../userclient/KycAmlView';
import SupportDeskView from '../userclient/SupportDeskView';
import UserInsightsView from '../userclient/UserInsightsView';

// Personal views
import BudgetsView from '../../personal/BudgetsView';
import CardCustomizationView from '../../personal/CardCustomizationView';
import CreditHealthView from '../../personal/CreditHealthView';
import CryptoView from '../../personal/CryptoView';
import DashboardView from '../../personal/DashboardView';
import FinancialGoalsView from '../../personal/FinancialGoalsView';
import OpenBankingView from '../../personal/OpenBankingView';
import PersonalizationView from '../../personal/PersonalizationView';
import RewardsHubView from '../../personal/RewardsHubView';
import SettingsView from '../../personal/SettingsView';

// Corporate views
import AnomalyDetectionView from '../../corporate/AnomalyDetectionView';
import ComplianceView from '../../corporate/ComplianceView';
import CorporateDashboardView from '../../corporate/CorporateDashboardView';
import CounterpartiesView from '../../corporate/CounterpartiesView';
import InvoicesView from '../../corporate/InvoicesView';
import PaymentOrdersView from '../../corporate/PaymentOrdersView';
import PayrollView from '../../corporate/PayrollView';

// Developer views
import ApiContractsView from '../../developer/ApiContractsView';

// Blueprint views
import AdaptiveUITailorView from '../../blueprints/AdaptiveUITailorView';
import ChaosTheoristView from '../../blueprints/ChaosTheoristView';
import CognitiveLoadBalancerView from '../../blueprints/CognitiveLoadBalancerView';
import CrisisAIManagerView from '../../blueprints/CrisisAIManagerView';
import CulturalAssimilationAdvisorView from '../../blueprints/CulturalAssimilationAdvisorView';
import DebateAdversaryView from '../../blueprints/DebateAdversaryView';
import DynamicSoundscapeGeneratorView from '../../blueprints/DynamicSoundscapeGeneratorView';
import EmergentStrategyWargamerView from '../../blueprints/EmergentStrategyWargamerView';
import EtherealMarketplaceView from '../../blueprints/EtherealMarketplaceView';
import EthicalGovernorView from '../../blueprints/EthicalGovernorView';
import HolographicMeetingScribeView from '../../blueprints/HolographicMeetingScribeView';
import LinguisticFossilFinderView from '../../blueprints/LinguisticFossilFinderView';
import PersonalHistorianAIView from '../../blueprints/PersonalHistorianAIView';
import QuantumEntanglementDebuggerView from '../../blueprints/QuantumEntanglementDebuggerView';
import QuantumProofEncryptorView from '../../blueprints/QuantumProofEncryptorView';
import SelfRewritingCodebaseView from '../../blueprints/SelfRewritingCodebaseView';
import UrbanSymphonyPlannerView from '../../blueprints/UrbanSymphonyPlannerView';

// Platform views
import AIAdStudioView from '../../platform/AIAdStudioView';
import AIDissertationGenerator from '../../platform/AIDissertationGenerator';
import APIStatusView from '../../platform/APIStatusView';
import ConstitutionalArticleView from '../../platform/ConstitutionalArticleView';
import DemoBankAIPlatformView from '../../platform/DemoBankAIPlatformView';
import DemoBankAnalyticsView from '../../platform/DemoBankAnalyticsView';
import DemoBankAPIGatewayView from '../../platform/DemoBankAPIGatewayView';
import DemoBankApiManagementView from '../../platform/DemoBankApiManagementView';
import DemoBankAppMarketplaceView from '../../platform/DemoBankAppMarketplaceView';
import DemoBankBIView from '../../platform/DemoBankBIView';
import DemoBankBlockchainView from '../../platform/DemoBankBlockchainView';
import DemoBankBookingsView from '../../platform/DemoBankBookingsView';
import DemoBankCDPView from '../../platform/DemoBankCDPView';
import DemoBankCloudView from '../../platform/DemoBankCloudView';
import DemoBankCMSView from '../../platform/DemoBankCMSView';
import DemoBankCommerceView from '../../platform/DemoBankCommerceView';
import DemoBankCommunicationsView from '../../platform/DemoBankCommunicationsView';
import DemoBankComplianceHubView from '../../platform/DemoBankComplianceHubView';
import DemoBankComputerView from '../../platform/DemoBankComputerView';
import DemoBankConnectView from '../../platform/DemoBankConnectView';
import DemoBankCRMView from '../../platform/DemoBankCRMView';
import DemoBankDataFactoryView from '../../platform/DemoBankDataFactoryView';
import DemoBankDBQLView from '../../platform/DemoBankDBQLView';
import DemoBankDevOpsView from '../../platform/DemoBankDevOpsView';
import DemoBankDigitalTwinView from '../../platform/DemoBankDigitalTwinView';
import DemoBankERPView from '../../platform/DemoBankERPView';
import DemoBankEventGridView from '../../platform/DemoBankEventGridView';
import DemoBankEventsView from '../../platform/DemoBankEventsView';
import DemoBankExperimentationPlatformView from '../../platform/DemoBankExperimentationPlatformView';
import DemoBankFeatureManagementView from '../../platform/DemoBankFeatureManagementView';
import DemoBankFleetManagementView from '../../platform/DemoBankFleetManagementView';
import DemoBankFunctionsView from '../../platform/DemoBankFunctionsView';
import DemoBankGamingServicesView from '../../platform/DemoBankGamingServicesView';
import DemoBankGISView from '../../platform/DemoBankGISView';
import DemoBankGraphExplorerView from '../../platform/DemoBankGraphExplorerView';
import DemoBankHRISView from '../../platform/DemoBankHRISView';
import DemoBankIdentityView from '../../platform/DemoBankIdentityView';
import DemoBankIoTHubView from '../../platform/DemoBankIoTHubView';
import DemoBankKnowledgeBaseView from '../../platform/DemoBankKnowledgeBaseView';
import DemoBankLegalSuiteView from '../../platform/DemoBankLegalSuiteView';
import DemoBankLMSView from '../../platform/DemoBankLMSView';
import DemoBankLocalizationPlatformView from '../../platform/DemoBankLocalizationPlatformView';
import DemoBankLogicAppsView from '../../platform/DemoBankLogicAppsView';
import DemoBankMachineLearningView from '../../platform/DemoBankMachineLearningView';
import DemoBankMapsView from '../../platform/DemoBankMapsView';
import DemoBankMediaServicesView from '../../platform/DemoBankMediaServicesView';
import DemoBankObservabilityPlatformView from '../../platform/DemoBankObservabilityPlatformView';
import DemoBankProjectsView from '../../platform/DemoBankProjectsView';
import DemoBankPropTechView from '../../platform/DemoBankPropTechView';
import DemoBankQuantumServicesView from '../../platform/DemoBankQuantumServicesView';
import DemoBankRoboticsView from '../../platform/DemoBankRoboticsView';
import DemoBankSearchSuiteView from '../../platform/DemoBankSearchSuiteView';
import DemoBankSecurityCenterView from '../../platform/DemoBankSecurityCenterView';
import DemoBankSimulationsView from '../../platform/DemoBankSimulationsView';
import DemoBankSocialView from '../../platform/DemoBankSocialView';
import DemoBankStorageView from '../../platform/DemoBankStorageView';
import DemoBankSupplyChainView from '../../platform/DemoBankSupplyChainView';
import DemoBankTeamsView from '../../platform/DemoBankTeamsView';
import DemoBankVoiceServicesView from '../../platform/DemoBankVoiceServicesView';
import DemoBankWorkflowEngineView from '../../platform/DemoBankWorkflowEngineView';
import FractionalReserveView from '../../platform/FractionalReserveView';
import MetaDashboardView from '../../platform/MetaDashboardView';
import QuantumOracleView from '../../platform/QuantumOracleView';
import TheAssemblyView from '../../platform/TheAssemblyView';
import TheCharterView from '../../platform/TheCharterView';
import TheNexusView from '../../platform/TheNexusView';
import TheVisionView from '../../platform/TheVisionView';

// Voice control / Wealth Timeline
import VoiceControl from '../../../VoiceControl';
import WealthTimeline from '../../../WealthTimeline';


// --- New Data Imports ---
import {
    accessLogs,
    anomalies,
    apiStatus,
    assets,
    auditTrails,
    budgets,
    complianceCases,
    constitutionalArticles,
    corporateCards,
    corporateTransactions,
    counterparties,
    creditFactors,
    creditScore,
    cryptoAssets,
    financialGoals,
    fraudCases,
    impactInvestments,
    integrationData,
    invoices,
    marketMovers,
    mockData,
    notifications,
    paymentOperations,
    paymentOrders,
    paywallData,
    reports,
    rewardItems,
    rewardPoints,
    rolesAndPermissions,
    savingsGoals,
    sdkVersions,
    subscriptions,
    transactions,
    upcomingBills,
    userProfiles,
    webhooks,
} from '../../../../data';

import { predictiveModels as predictiveModelsData } from '../../../../data/megadashboard/analytics/predictiveModels';
import { riskScores as riskScoresData } from '../../../../data/megadashboard/analytics/riskScores';
import { payrollData } from '../../../../data/corporate/payrollData';
import { mlModels } from '../../../../data/mlModels';

import { crmData } from '../../../../data/platform/crmData';
import { erpData } from '../../../../data/platform/erpData';
import { hrisData } from '../../../../data/platform/hrisData';
import { lmsData } from '../../../../data/platform/lmsData';
import { projectsData } from '../../../../data/platform/projectsData';
import { socialData } from '../../../../data/platform/socialData';
import { sdkVersions as platformSdkVersions } from '../../../../data/platform/sdkVersions';
import { webhooks as platformWebhooks } from '../../../../data/platform/webhooks';


// --- New Type Imports ---
import type {
    AIInsight, AIGoalPlan, AIGoalPlanStep, AIPlan, AIPlanStep, AIQuestion, DetectedSubscription, MarketplaceProduct, MLModel, QuantumWeaverState,
    AuditTrail, LogEntry,
    Credentials, Token,
    APIError, CurrencyCode, ISODateString, Pagination, SortOrder, Timestamp, URL, UUID,
    AccessLog, AnomalyEntityType, AnomalySeverity, AnomalyStatus, ComplianceCase, ComplianceRule, CorporateCardControls, CorporateCard, CorporateTransactionSummary, CorporateTransaction, Counterparty, FinancialAnomaly, FraudCase, InvoiceStatus, Invoice, PaymentOrderStatus, PaymentOrder, Payroll,
    CreditFactor, CreditScore,
    CryptoAsset, CryptoWallet, NFTAsset, PaymentOperationStatus, PaymentOperation, VirtualCard,
    DynamicKpi, NexusGraphData, NexusLink, NexusNode,
    DeviceInfo,
    DocumentMetadata, UploadedFile,
    GamificationState, RewardItem, RewardPoints,
    Address, Location,
    CodeSnippet, IntegrationPlatform, UseCase,
    FeatureDetails,
    Asset, BudgetCategory, FinancialGoal, InvestmentPortfolio, LinkedAccount, Loan, RealEstateAsset, SavingsGoal, Subscription, Transaction, UpcomingBill,
    ConstitutionalArticle, Course, Employee, Project,
    ReportParameters, Report,
    SDKConfig, SDKVersion,
    MFAOptions, Permission, Role,
    APIProvider, APIStatus, MarketMover, Notification,
    IllusionType, View, WeaverStage,
    Preferences, Profile, Session,
    WebhookEvent, WebhookPayload, WebhookSubscription
} from '../../../../types/models';

// Define more specific types for insurance if not in global types.
interface InsurancePolicy {
    id: UUID;
    type: 'Auto' | 'Home' | 'Life' | 'Health' | 'Business' | 'Travel';
    policyholder: string;
    coverageAmount: number;
    premium: number;
    startDate: ISODateString;
    endDate: ISODateString;
    status: 'Active' | 'Lapsed' | 'Pending' | 'Cancelled';
    documents: DocumentMetadata[];
    riskScore?: number;
    benefits: string[];
}

interface NewClaimFormData {
    policyId: UUID;
    claimType: string;
    description: string;
    dateOfIncident: ISODateString;
    estimatedCost?: number;
}

// Mock Data (if not available through DataContext or barrel exports)
const mockPolicies: InsurancePolicy[] = [
    {
        id: 'POL-AUTO-001', type: 'Auto', policyholder: 'John Doe', coverageAmount: 50000, premium: 1200,
        startDate: '2022-01-01', endDate: '2024-01-01', status: 'Active', documents: [], benefits: ['Collision', 'Liability']
    },
    {
        id: 'POL-HOME-002', type: 'Home', policyholder: 'Jane Smith', coverageAmount: 300000, premium: 2500,
        startDate: '2021-06-15', endDate: '2024-06-15', status: 'Active', documents: [], benefits: ['Dwelling', 'Personal Property']
    },
    {
        id: 'POL-LIFE-003', type: 'Life', policyholder: 'John Doe', coverageAmount: 1000000, premium: 800,
        startDate: '2020-03-01', endDate: '2050-03-01', status: 'Active', documents: [], benefits: ['Death Benefit']
    },
    {
        id: 'POL-BIZ-004', type: 'Business', policyholder: 'Acme Corp', coverageAmount: 1000000, premium: 5000,
        startDate: '2023-02-01', endDate: '2024-02-01', status: 'Active', documents: [], riskScore: 75, benefits: ['General Liability', 'Property Damage']
    },
    {
        id: 'POL-TRAVEL-005', type: 'Travel', policyholder: 'Jane Smith', coverageAmount: 10000, premium: 50,
        startDate: '2023-11-01', endDate: '2023-11-15', status: 'Lapsed', documents: [], benefits: ['Medical Emergency', 'Trip Cancellation']
    }
];

// Helper components
const StatusBadge: React.FC<{ status: InsuranceClaim['status'] }> = ({ status }) => {
    const colors = {
        'New': 'bg-red-500/20 text-red-300',
        'Under Review': 'bg-yellow-500/20 text-yellow-300',
        'Approved': 'bg-green-500/20 text-green-300',
        'Denied': 'bg-gray-500/20 text-gray-300',
    };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status]}`}>{status}</span>;
};

export const PolicyStatusBadge: React.FC<{ status: InsurancePolicy['status'] }> = ({ status }) => {
    const colors = {
        'Active': 'bg-green-500/20 text-green-300',
        'Lapsed': 'bg-red-500/20 text-red-300',
        'Pending': 'bg-yellow-500/20 text-yellow-300',
        'Cancelled': 'bg-gray-500/20 text-gray-400',
    };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status]}`}>{status}</span>;
};

// New Claim Submission Modal
export const NewClaimModal: React.FC<{ isOpen: boolean; onClose: () => void; onSubmit: (data: NewClaimFormData) => void; policies: InsurancePolicy[] }> = ({ isOpen, onClose, onSubmit, policies }) => {
    const [formData, setFormData] = useState<NewClaimFormData>({
        policyId: policies.length > 0 ? policies[0].id : '',
        claimType: 'General Incident',
        description: '',
        dateOfIncident: new Date().toISOString().slice(0, 10),
        estimatedCost: 0,
    });

    useEffect(() => {
        if (policies.length > 0 && !formData.policyId) {
            setFormData(prev => ({ ...prev, policyId: policies[0].id }));
        }
    }, [policies, formData.policyId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData({ ...formData, [name]: type === 'number' ? parseFloat(value) : value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <ModalView title="Submit New Claim" onClose={onClose}>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-gray-200">
                <div>
                    <label htmlFor="policyId" className="block text-sm font-medium text-gray-300">Policy</label>
                    <select
                        id="policyId"
                        name="policyId"
                        value={formData.policyId}
                        onChange={handleChange}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-600 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm rounded-md bg-gray-700 text-white"
                        required
                    >
                        {policies.map(policy => (
                            <option key={policy.id} value={policy.id}>{policy.type} - {policy.id} ({policy.policyholder})</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="claimType" className="block text-sm font-medium text-gray-300">Claim Type</label>
                    <input
                        type="text"
                        id="claimType"
                        name="claimType"
                        value={formData.claimType}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm bg-gray-700 text-white"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="dateOfIncident" className="block text-sm font-medium text-gray-300">Date of Incident</label>
                    <input
                        type="date"
                        id="dateOfIncident"
                        name="dateOfIncident"
                        value={formData.dateOfIncident}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm bg-gray-700 text-white"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="estimatedCost" className="block text-sm font-medium text-gray-300">Estimated Cost (Optional)</label>
                    <input
                        type="number"
                        id="estimatedCost"
                        name="estimatedCost"
                        value={formData.estimatedCost || ''}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm bg-gray-700 text-white"
                    />
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        rows={3}
                        value={formData.description}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm bg-gray-700 text-white"
                        required
                    ></textarea>
                </div>
                <div className="flex justify-end pt-4 border-t border-gray-700">
                    <button
                        type="submit"
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                    >
                        Submit Claim
                    </button>
                </div>
            </form>
        </ModalView>
    );
};

// AI Coverage Recommender Component
export const AICoverageRecommender: React.FC<{ userFinancialGoals?: FinancialGoal[]; userAssets?: Asset[]; policies: InsurancePolicy[] }> = ({ userFinancialGoals, userAssets, policies }) => {
    const [recommendations, setRecommendations] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const generateRecommendations = async () => {
        setIsLoading(true);
        setRecommendations(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `Based on the user's financial goals: ${JSON.stringify(userFinancialGoals)}, assets: ${JSON.stringify(userAssets)}, and existing insurance policies: ${JSON.stringify(policies)}, provide tailored recommendations for insurance coverage improvements or new policies. Focus on protecting assets, securing future goals, and identifying coverage gaps. Provide a concise, actionable summary.`;
            // Using a simple string response here, but a more complex schema could be used for structured output.
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
            setRecommendations(response.text);
        } catch (err) {
            console.error("AI Recommendation error:", err);
            setRecommendations("Could not generate recommendations at this time.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card title="AI Coverage Recommendations" className="lg:col-span-1">
            <AIWrapper>
                <div className="p-4 space-y-4">
                    {recommendations ? (
                        <div className="text-sm text-gray-300 whitespace-pre-wrap">{recommendations}</div>
                    ) : (
                        <p className="text-sm text-gray-400">Leverage AI to get personalized advice on your insurance coverage, identifying gaps and suggesting optimal policies.</p>
                    )}
                    <AIDynamicKpiButton
                        onClick={generateRecommendations}
                        isLoading={isLoading}
                        text="Generate Coverage Recommendations"
                        loadingText="Analyzing your financial landscape..."
                        className="bg-purple-600 hover:bg-purple-700"
                    />
                </div>
            </AIWrapper>
        </Card>
    );
};

// Claim Detail Modal (enhanced)
const ClaimDetailModal: React.FC<{ claim: InsuranceClaim | null; onClose: () => void; }> = ({ claim, onClose }) => {
    const [aiAssessment, setAiAssessment] = useState<any>(null); // Ideally, this would be typed more strictly
    const [isLoading, setIsLoading] = useState(false);
    const [fraudCheckLoading, setFraudCheckLoading] = useState(false);
    const [fraudResult, setFraudResult] = useState<string | null>(null);

    if (!claim) return null;

    const generateAssessment = async () => {
        setIsLoading(true);
        setAiAssessment(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `You are an expert insurance claims adjudication AI. Based on the claim description "${claim.description}", policyholder "${claim.policyholder}", and amount $${claim.amount.toLocaleString()}, provide a structured damage assessment, a recommended payout amount, and identify any red flags for potential fraud. Output in JSON format with 'assessment', 'recommendedPayout', and 'fraudFlags' (array of strings).`;
            const schema = {
                type: Type.OBJECT,
                properties: {
                    assessment: { type: Type.STRING },
                    recommendedPayout: { type: Type.NUMBER },
                    fraudFlags: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['assessment', 'recommendedPayout', 'fraudFlags']
            };
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: "application/json", responseSchema: schema } });
            setAiAssessment(JSON.parse(response.text));
        } catch (err) {
            console.error("AI assessment error:", err);
            setAiAssessment({ assessment: 'Error generating assessment.', recommendedPayout: 0, fraudFlags: ['AI service error'] });
        } finally {
            setIsLoading(false);
        }
    };

    const runFraudCheck = async () => {
        setFraudCheckLoading(true);
        setFraudResult(null);
        try {
            // Simulate calling a FraudDetectionView's underlying API or service
            // In a real app, this would be an API call to a backend service
            const response = await new Promise(resolve => setTimeout(() => {
                const isFraudulent = Math.random() < 0.15; // 15% chance of fraud flag
                resolve({
                    isFraud: isFraudulent,
                    reason: isFraudulent ? "High risk activity detected based on historical claim patterns." : "No immediate fraud indicators found."
                });
            }, 1500));
            setFraudResult((response as any).reason);
            if ((response as any).isFraud) {
                // Potentially log to AuditLogsView or trigger an alert
                console.warn(`Fraud detected for claim ${claim.id}: ${(response as any).reason}`);
            }
        } catch (error) {
            console.error("Fraud check error:", error);
            setFraudResult("Failed to perform fraud check.");
        } finally {
            setFraudCheckLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full border border-gray-700" onClick={e=>e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">Claim Details: {claim.id}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-sm text-gray-300 bg-gray-900/50 p-3 rounded-lg">{claim.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card title="Claim Information">
                            <ul className="text-sm text-gray-300 space-y-1">
                                <li><strong className="text-cyan-300">Policy ID:</strong> {claim.policyId}</li>
                                <li><strong className="text-cyan-300">Policyholder:</strong> {claim.policyholder}</li>
                                <li><strong className="text-cyan-300">Amount:</strong> ${claim.amount.toLocaleString()}</li>
                                <li><strong className="text-cyan-300">Date Filed:</strong> {new Date(claim.dateFiled).toLocaleDateString()}</li>
                                <li><strong className="text-cyan-300">Status:</strong> <StatusBadge status={claim.status} /></li>
                            </ul>
                        </Card>
                        <Card title="Fraud Detection">
                            {fraudCheckLoading && <p className="text-sm text-gray-400">Running fraud check...</p>}
                            {fraudResult && (
                                <p className={`text-sm ${fraudResult.includes('No immediate fraud') ? 'text-green-400' : 'text-red-400'}`}>
                                    {fraudResult}
                                </p>
                            )}
                            {!fraudResult && !fraudCheckLoading && (
                                <button onClick={runFraudCheck} className="text-sm text-red-400 hover:underline">
                                    Run AI Fraud Check
                                </button>
                            )}
                            {aiAssessment?.fraudFlags && aiAssessment.fraudFlags.length > 0 && (
                                <div className="mt-2 text-sm text-orange-400">
                                    <strong className="block">AI Adjudicator Flags:</strong>
                                    <ul className="list-disc list-inside">
                                        {aiAssessment.fraudFlags.map((flag: string, i: number) => <li key={i}>{flag}</li>)}
                                    </ul>
                                </div>
                            )}
                        </Card>
                    </div>

                    <Card title="AI Claims Adjudicator">
                        {isLoading && <p className="text-gray-400">Analyzing claim details with Gemini AI...</p>}
                        {aiAssessment && (
                            <div className="text-sm space-y-2">
                                <p><strong className="text-cyan-300">Assessment:</strong> {aiAssessment.assessment}</p>
                                <p className="mt-2"><strong className="text-cyan-300">Recommended Payout:</strong> ${aiAssessment.recommendedPayout.toLocaleString()}</p>
                            </div>
                        )}
                        {!aiAssessment && !isLoading && (
                            <button onClick={generateAssessment} className="text-sm text-cyan-400 hover:underline">
                                Generate AI Assessment
                            </button>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
};


const InsuranceHubView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("InsuranceHubView must be within DataProvider");
    
    // Destructure necessary data from context
    const { insuranceClaims, financialGoals: contextFinancialGoals, assets: contextAssets, userProfile } = context;
    const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);
    const [isNewClaimModalOpen, setIsNewClaimModalOpen] = useState(false);
    const [policies, setPolicies] = useState<InsurancePolicy[]>(mockPolicies); // Using mock for policies for now

    // KPI Calculations
    const totalActivePolicies = policies.filter(p => p.status === 'Active').length;
    const newClaimsToday = insuranceClaims.filter(c => {
        const claimDate = new Date(c.dateFiled);
        const today = new Date();
        return claimDate.toDateString() === today.toDateString();
    }).length;
    const avgClaimCost = insuranceClaims.length > 0
        ? insuranceClaims.reduce((sum, claim) => sum + claim.amount, 0) / insuranceClaims.length
        : 0;
    const fraudFlaggedClaims = fraudCases.filter(fc => fc.status === 'Flagged' || fc.status === 'Investigation').length;
    const totalClaimsProcessed = insuranceClaims.filter(c => c.status === 'Approved' || c.status === 'Denied').length;
    const totalPayouts = insuranceClaims.filter(c => c.status === 'Approved').reduce((sum, claim) => sum + claim.amount, 0);

    const handleNewClaimSubmit = (data: NewClaimFormData) => {
        console.log("Submitting new claim:", data);
        // In a real application, this would involve an API call to save the claim
        const newClaim: InsuranceClaim = {
            id: `CLM${Math.floor(Math.random() * 1000000)}`,
            policyId: data.policyId,
            policyholder: userProfile?.name || 'Guest User', // Assuming userProfile is available
            description: data.description,
            amount: data.estimatedCost || 0, // Amount is typically assessed later
            dateFiled: new Date().toISOString(),
            status: 'New',
        };
        // This would ideally update the context's insuranceClaims state or call an update function
        // For now, we'll just simulate adding it to the context's data for immediate UI update
        context.setInsuranceClaims(prevClaims => [newClaim, ...prevClaims]);
        alert('Claim submitted successfully! It will now appear in the queue for review.');
    };

    const insuranceKpis = useMemo(() => [
        { id: 'active_policies', title: 'Active Policies', value: totalActivePolicies.toLocaleString(), unit: '', change: '+2%', changeType: 'positive', description: 'Policies currently active and in force.' },
        { id: 'new_claims_today', title: 'New Claims Today', value: newClaimsToday.toLocaleString(), unit: '', change: '-1', changeType: 'negative', description: 'Claims filed in the last 24 hours.' },
        { id: 'avg_claim_cost', title: 'Avg. Claim Cost', value: avgClaimCost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }), unit: '$', change: '', changeType: 'neutral', description: 'Average value of all filed claims.' },
        { id: 'total_payouts', title: 'Total Payouts YTD', value: totalPayouts.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }), unit: '$', change: '+5%', changeType: 'positive', description: 'Total amount paid out for approved claims this year.' },
        { id: 'fraud_flag_rate', title: 'AI Fraud Flag Rate', value: ((fraudFlaggedClaims / (insuranceClaims.length || 1)) * 100).toFixed(1), unit: '%', change: '+0.1%', changeType: 'negative', description: 'Percentage of claims flagged by AI for potential fraud.' },
        { id: 'resolution_time', title: 'Avg. Resolution Time', value: '14', unit: 'days', change: '-2', changeType: 'positive', description: 'Average time to resolve a claim from filing to payout.' },
    ], [totalActivePolicies, newClaimsToday, avgClaimCost, fraudFlaggedClaims, insuranceClaims.length, totalPayouts]);


    return (
        <AIWrapper>
            <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100">
                <Header title="Insurance Hub" /> {/* Using a generic Header, if exists */}

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white tracking-wider">Insurance Hub</h2>
                    <FeatureGuard featureKey="insurance_claim_submission">
                        <button
                            onClick={() => setIsNewClaimModalOpen(true)}
                            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-lg transition duration-200"
                        >
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd"></path></svg>
                            File New Claim
                        </button>
                    </FeatureGuard>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {insuranceKpis.map(kpi => (
                        <DashboardTile
                            key={kpi.id}
                            title={kpi.title}
                            value={kpi.value}
                            unit={kpi.unit}
                            change={kpi.change}
                            changeType={kpi.changeType}
                            description={kpi.description}
                        />
                    ))}
                    {/* Add a DynamicKpiLoader for an advanced AI-driven KPI */}
                    <DynamicKpiLoader kpiId="ai_risk_assessment_score" title="AI Risk Score" initialValue="Loading..." fetchKpi={() => new Promise(res => setTimeout(() => res({ value: '85/100', unit: '', change: '+3%', changeType: 'positive' }), 2000))}>
                        {({ value, unit, change, changeType }) => (
                            <DashboardTile
                                title="Overall Risk Assessment"
                                value={value}
                                unit={unit}
                                change={change}
                                changeType={changeType}
                                description="AI-driven score of overall insurance risk portfolio."
                            />
                        )}
                    </DynamicKpiLoader>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card title="Active Insurance Policies" className="lg:col-span-2">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Policy ID</th>
                                        <th scope="col" className="px-6 py-3">Type</th>
                                        <th scope="col" className="px-6 py-3">Policyholder</th>
                                        <th scope="col" className="px-6 py-3">Coverage</th>
                                        <th scope="col" className="px-6 py-3">Premium</th>
                                        <th scope="col" className="px-6 py-3">Status</th>
                                        <th scope="col" className="px-6 py-3">Expires</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {policies.map(policy => (
                                        <tr key={policy.id} className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer">
                                            <td className="px-6 py-4 font-mono text-white">{policy.id}</td>
                                            <td className="px-6 py-4">{policy.type}</td>
                                            <td className="px-6 py-4">{policy.policyholder}</td>
                                            <td className="px-6 py-4 font-mono">${policy.coverageAmount.toLocaleString()}</td>
                                            <td className="px-6 py-4 font-mono">${policy.premium.toLocaleString()}</td>
                                            <td className="px-6 py-4"><PolicyStatusBadge status={policy.status} /></td>
                                            <td className="px-6 py-4">{new Date(policy.endDate).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-4 text-center">
                            <button className="text-cyan-400 hover:underline text-sm">Explore New Policy Options <span aria-hidden="true">&rarr;</span></button>
                        </div>
                    </Card>

                    <AICoverageRecommender
                        userFinancialGoals={contextFinancialGoals}
                        userAssets={contextAssets}
                        policies={policies}
                    />
                </div>

                <Card title="Claims Processing Queue">
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Claim ID</th>
                                    <th scope="col" className="px-6 py-3">Policyholder</th>
                                    <th scope="col" className="px-6 py-3">Policy ID</th>
                                    <th scope="col" className="px-6 py-3">Est. Amount</th>
                                    <th scope="col" className="px-6 py-3">Date Filed</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {insuranceClaims.map(claim => (
                                    <tr key={claim.id} onClick={() => setSelectedClaim(claim)} className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer">
                                        <td className="px-6 py-4 font-mono text-white">{claim.id}</td>
                                        <td className="px-6 py-4">{claim.policyholder}</td>
                                        <td className="px-6 py-4 font-mono">{claim.policyId}</td>
                                        <td className="px-6 py-4 font-mono">${claim.amount.toLocaleString()}</td>
                                        <td className="px-6 py-4">{new Date(claim.dateFiled).toLocaleDateString()}</td>
                                        <td className="px-6 py-4"><StatusBadge status={claim.status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Additional Insights/Integrations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <FeatureGuard featureKey="fraud_detection_insights">
                        <Card title="Fraud Insights & Alerts">
                            <div className="p-4 space-y-3">
                                <p className="text-sm text-gray-300">
                                    Our AI-powered fraud detection system continuously monitors claims for suspicious patterns.
                                </p>
                                <div className="flex items-center text-orange-400 text-sm">
                                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M8.257 3.099c.765-1.3 2.614-1.3 3.379 0l1.49 2.564c.325.558-.094 1.258-.755 1.258H7.522c-.661 0-1.08-.7-.755-1.258L8.257 3.099zM10 8a1 1 0 011 1v4a1 1 0 11-2 0V9a1 1 0 011-1zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"></path></svg>
                                    <p><strong className="font-semibold">{fraudCases.filter(f => f.status !== 'Resolved').length} Active Fraud Cases</strong> require your attention.</p>
                                </div>
                                <div className="text-sm text-gray-400">
                                    <ul className="list-disc list-inside">
                                        {fraudCases.slice(0, 2).map((fc, index) => (
                                            <li key={index} className="flex justify-between items-center py-1">
                                                <span>Case {fc.id}: {fc.description}</span>
                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-500/20 text-orange-300">{fc.status}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <button onClick={() => alert('Navigating to Fraud Detection View...')} className="text-sm text-cyan-400 hover:underline">
                                    View All Fraud Cases
                                </button>
                            </div>
                        </Card>
                    </FeatureGuard>

                    <Card title="Important Documents">
                        <div className="p-4 space-y-3">
                            <ul className="text-sm text-gray-300 list-disc list-inside">
                                <li>Auto Policy - Renewal Notice (PDF)</li>
                                <li>Home Insurance Declaration Page (PDF)</li>
                                <li>Claim CLM54321 - Settlement Agreement (PDF)</li>
                                <li>Life Insurance Beneficiary Update Form (PDF)</li>
                            </ul>
                            <p className="text-sm text-gray-400 mt-2">
                                Easily access and manage all your insurance-related documents here.
                            </p>
                            <button onClick={() => alert('Navigating to Document Management...')} className="text-sm text-cyan-400 hover:underline">
                                Go to Document Vault
                            </button>
                        </div>
                    </Card>
                </div>

                {/* Example of a Global Chatbot integration, always available */}
                <GlobalChatbot /> 
            </div>
            <ClaimDetailModal claim={selectedClaim} onClose={() => setSelectedClaim(null)} />
            <NewClaimModal isOpen={isNewClaimModalOpen} onClose={() => setIsNewClaimModalOpen(false)} onSubmit={handleNewClaimSubmit} policies={policies} />
        </AIWrapper>
    );
};

export default InsuranceHubView;
```