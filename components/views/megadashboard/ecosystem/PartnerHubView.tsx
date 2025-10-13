```typescript
// components/views/megadashboard/ecosystem/PartnerHubView.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';

// --- Existing Imports (DO NOT MODIFY OR REMOVE) ---
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";
// --- End Existing Imports ---


// --- New UI Component Imports from File Tree ---
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper'; // General AI wrapper
import AppCard from '../../../AppCard';
import DashboardTile from '../../../DashboardTile';
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // For loading KPIs
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot'; // For potential chat interaction
import Header from '../../../Header'; // General header, maybe for embedded use
import ImpactTracker from '../../../ImpactTracker'; // For tracking partner impact
import IntegrationCodex from '../../../IntegrationCodex'; // For integration details
import InvestmentPortfolio from '../../../InvestmentPortfolio'; // If partners are investment-related
import ModalView from '../../../ModalView'; // Generic modal component
import Paywall from '../../../Paywall'; // If some partner features are paywalled
import PlaidLinkButton from '../../../PlaidLinkButton'; // If partners involve banking links
import RecentTransactions from '../../../RecentTransactions'; // If showing partner-related transactions
import Sidebar from '../../../Sidebar'; // General sidebar
import SwipeView from '../../../SwipeView'; // UI component
import VoiceControl from '../../../VoiceControl'; // Voice interaction
import WealthTimeline from '../../../WealthTimeline'; // Financial timeline related to partners

// --- New View Imports from File Tree (Megadashboard Ecosystem) ---
import AffiliatesView from './AffiliatesView';
import CrossBorderPaymentsView from './CrossBorderPaymentsView';
import IntegrationsMarketplaceView from './IntegrationsMarketplaceView';
import MultiCurrencyView from './MultiCurrencyView';

// --- New View Imports from File Tree (Megadashboard Analytics) ---
import DataCatalogView from '../analytics/DataCatalogView';
import DataLakesView from '../analytics/DataLakesView';
import PredictiveModelsView from '../analytics/PredictiveModelsView';
import RiskScoringView from '../analytics/RiskScoringView';
import SentimentAnalysisView from '../analytics/SentimentAnalysisView';

// --- New View Imports from File Tree (Megadashboard Business) ---
import BenchmarkingView from '../business/BenchmarkingView';
import CompetitiveIntelligenceView from '../business/CompetitiveIntelligenceView';
import GrowthInsightsView from '../business/GrowthInsightsView';
import MarketingAutomationView from '../business/MarketingAutomationView';
import SalesPipelineView from '../business/SalesPipelineView';

// --- New View Imports from File Tree (Megadashboard Developer) ---
import ApiKeysView from '../developer/ApiKeysView';
import CliToolsView from '../developer/CliToolsView';
import ExtensionsView from '../developer/ExtensionsView';
import SandboxView from '../developer/SandboxView';
import SdkDownloadsView from '../developer/SdkDownloadsView';
import WebhooksView from '../developer/WebhooksView';

// --- New View Imports from File Tree (Megadashboard Digital Assets) ---
import DaoGovernanceView from '../digitalassets/DaoGovernanceView';
import NftVaultView from '../digitalassets/NftVaultView';
import OnChainAnalyticsView from '../digitalassets/OnChainAnalyticsView';
import SmartContractsView from '../digitalassets/SmartContractsView';
import TokenIssuanceView from '../digitalassets/TokenIssuanceView';

// --- New View Imports from File Tree (Megadashboard Finance) ---
import CardManagementView from '../finance/CardManagementView';
import InsuranceHubView from '../finance/InsuranceHubView';
import LoanApplicationsView from '../finance/LoanApplicationsView';
import MortgagesView from '../finance/MortgagesView';
import TaxCenterView from '../finance/TaxCenterView';

// --- New View Imports from File Tree (Megadashboard Infra) ---
import ApiThrottlingView from '../infra/ApiThrottlingView';
import BackupRecoveryView from '../infra/BackupRecoveryView';
import ContainerRegistryView from '../infra/ContainerRegistryView';
import IncidentResponseView from '../infra/IncidentResponseView';
import ObservabilityView from '../infra/ObservabilityView';

// --- New View Imports from File Tree (Megadashboard Regulation) ---
import ConsentManagementView from '../regulation/ConsentManagementView';
import DisclosuresView from '../regulation/DisclosuresView';
import LegalDocsView from '../regulation/LegalDocsView';
import LicensingView from '../regulation/LicensingView';
import RegulatorySandboxView from '../regulation/RegulatorySandboxView';

// --- New View Imports from File Tree (Megadashboard Security) ---
import AccessControlsView from '../security/AccessControlsView';
import AuditLogsView from '../security/AuditLogsView';
import FraudDetectionView from '../security/FraudDetectionView';
import RoleManagementView from '../security/RoleManagementView';
import ThreatIntelligenceView from '../security/ThreatIntelligenceView';

// --- New View Imports from File Tree (Megadashboard User Client) ---
import ClientOnboardingView from '../userclient/ClientOnboardingView';
import FeedbackHubView from '../userclient/FeedbackHubView';
import KycAmlView from '../userclient/KycAmlView';
import SupportDeskView from '../userclient/SupportDeskView';
import UserInsightsView from '../userclient/UserInsightsView';

// --- New View Imports from File Tree (Blueprints) ---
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

// --- New View Imports from File Tree (Corporate) ---
import AnomalyDetectionView from '../../corporate/AnomalyDetectionView';
import ComplianceView from '../../corporate/ComplianceView';
import CorporateDashboardView from '../../corporate/CorporateDashboardView';
import CounterpartiesView from '../../corporate/CounterpartiesView';
import InvoicesView from '../../corporate/InvoicesView';
import PaymentOrdersView from '../../corporate/PaymentOrdersView';
import PayrollView from '../../corporate/PayrollView';

// --- New View Imports from File Tree (Developer) ---
import ApiContractsView from '../../developer/ApiContractsView';

// --- New View Imports from File Tree (Personal) ---
import BudgetsView from '../../personal/BudgetsView';
import CardCustomizationView from '../../personal/CardCustomizationView';
import CreditHealthView from '../../personal/CreditHealthView';
import CryptoView from '../../personal/CryptoView';
import DashboardView from '../../personal/DashboardView'; // Personal dashboard view
import FinancialGoalsView from '../../personal/FinancialGoalsView';
import InvestmentsView from '../../personal/InvestmentsView';
import MarketplaceView from '../../personal/MarketplaceView'; // Personal marketplace
import OpenBankingView from '../../personal/OpenBankingView';
import PersonalizationView from '../../personal/PersonalizationView';
import RewardsHubView from '../../personal/RewardsHubView';
import SecurityView from '../../personal/SecurityView'; // Personal security
import SendMoneyView from '../../personal/SendMoneyView';
import SettingsView from '../../personal/SettingsView';
import TransactionsView from '../../personal/TransactionsView'; // Personal transactions

// --- New View Imports from File Tree (Platform) ---
import AIAdStudioView from '../../platform/AIAdStudioView';
import AIAdvisorView from '../../platform/AIAdvisorView';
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
import QuantumWeaverView from '../../platform/QuantumWeaverView';
import TheAssemblyView from '../../platform/TheAssemblyView';
import TheCharterView from '../../platform/TheCharterView';
import TheNexusView from '../../platform/TheNexusView';
import TheVisionView from '../../platform/TheVisionView';

// --- New Context Imports from File Tree ---
import { AIContext, AIContextType } from '../../../../context/AIContext';
import { DataContext, DataContextType } from '../../../../context/DataContext';

// --- New Data Imports from File Tree ---
// Note: Assuming `index.ts` in data folders exports relevant functions/data structures
import { fetchMegadashboardEcosystemData, fetchPartnerInsights as fetchDataPartnerInsights } from '../../../../data/megadashboard/ecosystem';
import { getApiStatus } from '../../../../data/apiStatus';
import { getMlModels } from '../../../../data/mlModels';
import { getReports } from '../../../../data/platform/reports';
import { getUserProfiles } from '../../../../data/admin/userProfiles';
import { getNotifications } from '../../../../data/notifications';
import { getIntegrationData } from '../../../../data/integrationData';
import { getAccessLogs } from '../../../../data/accessLogs';
import { getWebhooks } from '../../../../data/webhooks';
import { getSdkVersions } from '../../../../data/sdkVersions';
import { getAuditTrails } from '../../../../data/admin/auditTrails';
import { getAnomalies } from '../../../../data/anomalies';
import { getBudgets } from '../../../../data/budgets';
import { getComplianceCases } from '../../../../data/complianceCases';
import { getConstitutionalArticles } from '../../../../data/constitutionalArticles';
import { getCorporateCards } from '../../../../data/corporateCards';
import { getCorporateTransactions } from '../../../../data/corporateTransactions';
import { getCounterparties } from '../../../../data/counterparties';
import { getCreditFactors } from '../../../../data/creditFactors';
import { getCreditScore } '../../../../data/creditScore';
import { getCryptoAssets } from '../../../../data/cryptoAssets';
import { getFinancialGoals } from '../../../../data/financialGoals';
import { getFraudCases } from '../../../../data/fraudCases';
import { getImpactInvestments } from '../../../../data/impactInvestments';
import { getInvoices } from '../../../../data/invoices';
import { getMarketMovers } from '../../../../data/marketMovers';
import { getPaymentOperations } from '../../../../data/paymentOperations';
import { getPaymentOrders } from '../../../../data/paymentOrders';
import { getPaywallData } from '../../../../data/paywallData';
import { getRewardItems } from '../../../../data/rewardItems';
import { getRewardPoints } from '../../../../data/rewardPoints';
import { getRolesAndPermissions } from '../../../../data/rolesAndPermissions';
import { getSavingsGoals } from '../../../../data/savingsGoals';
import { getSubscriptions } from '../../../../data/subscriptions';
import { getTransactions } from '../../../../data/transactions';
import { getUpcomingBills } from '../../../../data/upcomingBills';
import { getPayrollData } from '../../../../data/corporate/payrollData';
import { getCrmData } from '../../../../data/platform/crmData';
import { getErpData } from '../../../../data/platform/erpData';
import { getHrisData } from '../../../../data/platform/hrisData';
import { getLmsData } from '../../../../data/platform/lmsData';
import { getPlatformMlModels } from '../../../../data/platform/mlModels';
import { getPlatformPaywallData } from '../../../../data/platform/paywallData';
import { getProjectsData } from '../../../../data/platform/projectsData';
import { getPlatformReports } from '../../../../data/platform/reports';
import { getPlatformSdkVersions } from '../../../../data/platform/sdkVersions';
import { getSocialData } from '../../../../data/platform/socialData';
import { getPlatformWebhooks } from '../../../../data/platform/webhooks';
import { getMegaDashboardData } from '../../../../data/megadashboard';
import { getAnalyticsPredictiveModels } from '../../../../data/megadashboard/analytics/predictiveModels';
import { getAnalyticsRiskScores } from '../../../../data/megadashboard/analytics/riskScores';
import { getMockData } from '../../../../data/mockData';
import { getAssets } from '../../../../data/assets';
import { getAdminUserProfiles } from '../../../../data/admin/userProfiles'; // Corrected path/name to distinguish from platform/userProfiles

// --- New Type/Model Imports from File Tree ---
import { UUID, Timestamp, CurrencyCode, ApiError, Pagination, SortOrder, URL } from '../../../../types/models/common';
import { DynamicKpi, NexusGraphData, NexusLink, NexusNode } from '../../../../types/models/dashboard/dynamic-kpi'; // Adjusted to dashboard/index.ts or individual files
import { AIInsight, AIMarketplaceProduct, AIMlModel, AIPlan, AIPlanStep, AIGoalPlan, AIGoalPlanStep, AIQuestion, QuantumWeaverState, DetectedSubscription } from '../../../../types/models/ai';
import { AuditTrail, LogEntry } from '../../../../types/models/audit';
import { Credentials, Token } from '../../../../types/models/auth';
import { AccessLog as CorporateAccessLog, AnomalyEntityType, AnomalySeverity, AnomalyStatus, ComplianceCase, ComplianceRule, CorporateCardControls, CorporateCard, CorporateTransactionSummary, CorporateTransaction, Counterparty, FinancialAnomaly, FraudCase, InvoiceStatus, Invoice, PaymentOrderStatus, PaymentOrder, Payroll } from '../../../../types/models/corporate';
import { CreditFactor, CreditScore } from '../../../../types/models/credit';
import { CryptoAsset, CryptoWallet, NftAsset, PaymentOperationStatus, PaymentOperation, VirtualCard } from '../../../../types/models/crypto';
import { DeviceInfo } from '../../../../types/models/device';
import { DocumentMetadata, UploadedFile } from '../../../../types/models/documents';
import { GamificationState, RewardItem, RewardPoints } from '../../../../types/models/gamification';
import { Address, Location } from '../../../../types/models/geo';
import { CodeSnippet, IntegrationPlatform, UseCase } from '../../../../types/models/integration';
import { Megadashboard } from '../../../../types/models/megadashboard';
import { FeatureDetails } from '../../../../types/models/paywall';
import { Asset, BudgetCategory, FinancialGoal, InvestmentPortfolio as PersonalInvestmentPortfolio, LinkedAccount, Loan, RealEstateAsset, SavingsGoal, Subscription, Transaction, UpcomingBill } from '../../../../types/models/personal';
import { ConstitutionalArticle, Course, Employee, Project } from '../../../../types/models/platform';
import { Report as ReportingReport, ReportParameters } from '../../../../types/models/reporting';
import { SdkConfig, SdkVersion as SdkSdkVersion } from '../../../../types/models/sdk';
import { MFAOptions, Permission, Role } from '../../../../types/models/security';
import { ApiProvider, ApiStatus as SystemApiStatus, MarketMover, Notification as SystemNotification } from '../../../../types/models/system';
import { IllusionType, View, WeaverStage } from '../../../../types/models/ui';
import { Preferences, Profile, Session } from '../../../../types/models/user';
import { WebhookEvent, WebhookPayload, WebhookSubscription as WebhooksWebhookSubscription } from '../../../../types/models/webhooks';

// --- Custom Types for Partner Hub ---
export interface PartnerKpi {
    metric: string;
    value: string | number;
    trend: 'up' | 'down' | 'stable'; // Using 'up' | 'down' | 'stable'
    unit?: string;
}

export interface PartnerIntegration {
    id: UUID;
    name: string;
    status: 'Active' | 'Inactive' | 'Pending' | 'Error';
    lastSync: Timestamp;
    type: 'API' | 'Webhook' | 'SFTP' | 'EDI';
    healthScore?: number; // 0-100
    errorsToday?: number;
}

export interface Partner {
    id: UUID;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    status: 'Active' | 'Pending Review' | 'Onboarding' | 'Terminated';
    revenueGenerated: number;
    integrationStatus: 'Integrated' | 'Partial' | 'Not Started' | 'Blocked';
    contactPerson: string;
    email: string;
    phone: string;
    contractEndDate: Timestamp | 'N/A';
    onboardingProgress: number; // 0-100%
    kpis: PartnerKpi[];
    integrations: PartnerIntegration[];
    notes?: string;
    lastActivity: Timestamp;
    marketSegment: string;
}

// --- Mock Data (Expanded) ---
const MOCK_PARTNERS: Partner[] = [
    {
        id: 'p-1', name: 'Quantum Innovations', tier: 'Platinum', status: 'Active', revenueGenerated: 250000,
        integrationStatus: 'Integrated', contactPerson: 'Alice Smith', email: 'alice@quantum.com', phone: '555-0101',
        contractEndDate: '2025-12-31T00:00:00Z', onboardingProgress: 100, lastActivity: '2023-10-27T14:00:00Z', marketSegment: 'AI/ML Solutions',
        kpis: [
            { metric: 'Integration Success Rate', value: 99.5, trend: 'up', unit: '%' },
            { metric: 'Monthly Transaction Volume', value: 150000, trend: 'up', unit: '$' },
            { metric: 'Active Users', value: 1500, trend: 'up' },
        ],
        integrations: [
            { id: 'int-1', name: 'Payment Gateway', status: 'Active', lastSync: '2023-10-27T10:00:00Z', type: 'API', healthScore: 98, errorsToday: 0 },
            { id: 'int-5', name: 'CRM Integration', status: 'Active', lastSync: '2023-10-27T12:00:00Z', type: 'Webhook', healthScore: 99, errorsToday: 0 }
        ],
    },
    {
        id: 'p-2', name: 'Cyber Solutions Ltd.', tier: 'Gold', status: 'Active', revenueGenerated: 120000,
        integrationStatus: 'Partial', contactPerson: 'Bob Johnson', email: 'bob@cyber.com', phone: '555-0102',
        contractEndDate: '2024-06-30T00:00:00Z', onboardingProgress: 100, lastActivity: '2023-10-26T18:00:00Z', marketSegment: 'Security Services',
        kpis: [
            { metric: 'Monthly Transaction Volume', value: 75000, trend: 'stable', unit: '$' },
            { metric: 'Average Payout Time', value: 24, trend: 'down', unit: 'hours' },
        ],
        integrations: [
            { id: 'int-2', name: 'CRM Sync', status: 'Error', lastSync: '2023-10-26T14:30:00Z', type: 'Webhook', healthScore: 45, errorsToday: 12 },
            { id: 'int-6', name: 'Compliance Feed', status: 'Active', lastSync: '2023-10-27T09:00:00Z', type: 'SFTP', healthScore: 90, errorsToday: 1 }
        ],
    },
    {
        id: 'p-3', name: 'NextGen Fintech', tier: 'Silver', status: 'Active', revenueGenerated: 75000,
        integrationStatus: 'Integrated', contactPerson: 'Charlie Brown', email: 'charlie@nextgen.com', phone: '555-0103',
        contractEndDate: '2024-09-15T00:00:00Z', onboardingProgress: 100, lastActivity: '2023-10-27T11:00:00Z', marketSegment: 'Payment Processing',
        kpis: [
            { metric: 'Support Ticket Resolution (Avg. hours)', value: 8, trend: 'down', unit: 'hours' },
            { metric: 'New Referrals', value: 12, trend: 'up' },
        ],
        integrations: [
            { id: 'int-3', name: 'Data Feed', status: 'Active', lastSync: '2023-10-27T11:00:00Z', type: 'SFTP', healthScore: 95, errorsToday: 0 }
        ],
    },
    {
        id: 'p-4', name: 'Future Integrators', tier: 'Bronze', status: 'Pending Review', revenueGenerated: 0,
        integrationStatus: 'Not Started', contactPerson: 'Diana Prince', email: 'diana@future.com', phone: '555-0104',
        contractEndDate: 'N/A', onboardingProgress: 10, lastActivity: '2023-10-25T16:00:00Z', marketSegment: 'Emerging Tech',
        kpis: [], integrations: [],
        notes: "Awaiting final approval on security audit before onboarding can begin. Potential for high growth.",
    },
    {
        id: 'p-5', name: 'Global Connect', tier: 'Gold', status: 'Onboarding', revenueGenerated: 0,
        integrationStatus: 'Partial', contactPerson: 'Eve Adams', email: 'eve@global.com', phone: '555-0105',
        contractEndDate: '2025-03-01T00:00:00Z', onboardingProgress: 60, lastActivity: '2023-10-27T09:30:00Z', marketSegment: 'Cross-Border Payments',
        kpis: [],
        integrations: [
            { id: 'int-4', name: 'Multi-Currency Settlement', status: 'Pending', lastSync: '2023-10-27T09:30:00Z', type: 'API', healthScore: 70, errorsToday: 0 }
        ],
        notes: "Onboarding in progress, API keys exchanged. Awaiting initial data synchronization."
    }
];

// --- Exported Helper Functions/Components ---
export const PartnerKpiCard: React.FC<{ kpi: PartnerKpi }> = ({ kpi }) => (
    <Card className="p-4 flex flex-col items-center justify-center text-center bg-gray-900/40 border border-gray-700">
        <div className="text-3xl font-bold text-white mb-2">
            {kpi.value} {kpi.unit && <span className="text-base font-normal text-gray-400">{kpi.unit}</span>}
        </div>
        <div className="text-sm text-gray-400">{kpi.metric}</div>
        <div className={`text-xs mt-1 ${kpi.trend === 'up' ? 'text-green-400' : kpi.trend === 'down' ? 'text-red-400' : 'text-gray-400'}`}>
            {kpi.trend === 'up' ? '▲' : kpi.trend === 'down' ? '▼' : '▬'} {kpi.trend}
        </div>
    </Card>
);

export const PartnerDetailModal: React.FC<{ partner: Partner; onClose: () => void }> = ({ partner, onClose }) => (
    <ModalView isOpen={true} onClose={onClose} title={`Partner Details: ${partner.name}`}>
        <div className="p-6 space-y-4 text-gray-300">
            <p><strong>Tier:</strong> <span className="font-semibold text-white">{partner.tier}</span></p>
            <p><strong>Status:</strong> <span className={partner.status === 'Active' ? 'text-green-400' : partner.status === 'Pending Review' ? 'text-yellow-400' : 'text-blue-400'}>{partner.status}</span></p>
            <p><strong>Revenue (YTD):</strong> <span className="font-mono text-white">${partner.revenueGenerated.toLocaleString()}</span></p>
            <p><strong>Integration Status:</strong> {partner.integrationStatus}</p>
            <p><strong>Onboarding Progress:</strong> {partner.onboardingProgress}%</p>
            <p><strong>Contact:</strong> {partner.contactPerson} ({partner.email})</p>
            <p><strong>Contract End:</strong> {partner.contractEndDate === 'N/A' ? 'N/A' : new Date(partner.contractEndDate).toLocaleDateString()}</p>
            {partner.notes && <p><strong>Notes:</strong> {partner.notes}</p>}

            <h4 className="text-lg font-semibold text-white mt-6">Key Performance Indicators</h4>
            {partner.kpis.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {partner.kpis.map((kpi, idx) => (
                        <PartnerKpiCard key={idx} kpi={kpi} />
                    ))}
                </div>
            ) : <p className="text-gray-500">No specific KPIs defined for this partner yet.</p>}

            <h4 className="text-lg font-semibold text-white mt-6">Integrations</h4>
            {partner.integrations.length > 0 ? (
                <div className="space-y-3">
                    {partner.integrations.map(integration => (
                        <div key={integration.id} className="bg-gray-700/50 p-3 rounded-md border border-gray-600">
                            <p className="font-semibold text-white">{integration.name} ({integration.type})</p>
                            <p>Status: <span className={integration.status === 'Active' ? 'text-green-400' : integration.status === 'Error' ? 'text-red-400' : 'text-yellow-400'}>{integration.status}</span></p>
                            {integration.healthScore && <p>Health Score: {integration.healthScore}%</p>}
                            {integration.errorsToday !== undefined && <p>Errors Today: {integration.errorsToday}</p>}
                            <p className="text-xs text-gray-500">Last Sync: {new Date(integration.lastSync).toLocaleString()}</p>
                        </div>
                    ))}
                </div>
            ) : <p className="text-gray-500">No active integrations for this partner.</p>}
        </div>
    </ModalView>
);

const PartnerHubView: React.FC = () => {
    const { ai, userProfile, addNotification } = useContext(AIContext) as AIContextType;
    const { data, loading, error, fetchData } = useContext(DataContext) as DataContextType;

    const [partners, setPartners] = useState<Partner[]>([]);
    const [overallKpis, setOverallKpis] = useState<DynamicKpi[]>([]);
    const [integrationHealthSummary, setIntegrationHealthSummary] = useState<{ active: number, errors: number, pending: number }>({ active: 0, errors: 0, pending: 0 });
    const [aiPartnerInsights, setAiPartnerInsights] = useState<AIInsight | null>(null);

    const [isRiskModalOpen, setRiskModalOpen] = useState(false);
    const [partnerNameToVet, setPartnerNameToVet] = useState("");
    const [riskReport, setRiskReport] = useState('');
    const [isVettingLoading, setIsVettingLoading] = useState(false);

    const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);

    useEffect(() => {
        // Simulate fetching data from DataContext or local mocks
        setPartners(MOCK_PARTNERS); // For now, use mock data

        // Calculate overall KPIs
        const totalRevenue = MOCK_PARTNERS.reduce((sum, p) => sum + p.revenueGenerated, 0);
        const activePartners = MOCK_PARTNERS.filter(p => p.status === 'Active').length;
        const pendingOnboarding = MOCK_PARTNERS.filter(p => p.onboardingProgress < 100 && p.status !== 'Pending Review').length;
        const integrationsInError = MOCK_PARTNERS.reduce((sum, p) => sum + p.integrations.filter(i => i.status === 'Error').length, 0);

        setOverallKpis([
            { id: 'kpi-1', name: 'Total Partner Revenue (YTD)', value: `$${totalRevenue.toLocaleString()}`, trend: totalRevenue > 200000 ? 'up' : 'stable', description: 'Total revenue generated by all partners this year.' },
            { id: 'kpi-2', name: 'Active Partners', value: activePartners.toString(), trend: activePartners > 3 ? 'up' : 'stable', description: 'Number of partners with active contracts.' },
            { id: 'kpi-3', name: 'Partners in Onboarding', value: pendingOnboarding.toString(), trend: pendingOnboarding > 0 ? 'up' : 'stable', description: 'Partners currently going through the onboarding process.' },
            { id: 'kpi-4', name: 'Integrations in Error', value: integrationsInError.toString(), trend: integrationsInError > 0 ? 'up' : 'down', description: 'Number of partner integrations reporting errors.' }
        ]);

        const activeIntegrations = MOCK_PARTNERS.reduce((sum, p) => sum + p.integrations.filter(i => i.status === 'Active').length, 0);
        const errorIntegrations = MOCK_PARTNERS.reduce((sum, p) => sum + p.integrations.filter(i => i.status === 'Error').length, 0);
        const pendingIntegrations = MOCK_PARTNERS.reduce((sum, p) => sum + p.integrations.filter(i => i.status === 'Pending').length, 0);
        setIntegrationHealthSummary({ active: activeIntegrations, errors: errorIntegrations, pending: pendingIntegrations });

        // Simulate fetching AI insights for partners
        const fetchInsights = async () => {
            // In a real app, this would query an AI model for a summary or recommendations
            setAiPartnerInsights({
                id: 'ai-partner-1',
                title: 'Strategic Partner Growth Insights',
                summary: 'AI analysis suggests focusing on "Bronze" tier partners with high onboarding progress for rapid tier advancement. Cyber Solutions Ltd. integration issues require immediate attention to prevent revenue loss. Explore potential synergy between Quantum Innovations and emerging "AI/ML Solutions" market segment.',
                recommendations: [
                    'Prioritize resolving integration errors for Cyber Solutions Ltd.',
                    'Develop a targeted growth plan for Future Integrators to accelerate their onboarding and revenue generation.',
                    'Identify new strategic partners in the "AI/ML Solutions" sector to expand ecosystem reach.',
                    'Review contract terms for NextGen Fintech for potential upsell opportunities based on their referral performance.'
                ],
                source: 'Internal AI Advisor',
                timestamp: new Date().toISOString()
            });
        };
        fetchInsights();

        if (userProfile && userProfile.notificationsEnabled && addNotification) {
            addNotification({
                id: `partner-hub-loaded-${Date.now()}`,
                title: 'Partner Hub Ready',
                message: 'Your partner ecosystem overview has loaded.',
                type: 'info',
                read: false,
                timestamp: new Date().toISOString(),
            });
        }

    }, [userProfile, addNotification]); // Depend on userProfile and addNotification from context

    const handleGenerateRiskReport = async () => {
        setIsVettingLoading(true);
        setRiskReport('');
        try {
            if (!partnerNameToVet) {
                setRiskReport("Please enter a partner name.");
                return;
            }
            if (!ai) { // Using AI from context
                setRiskReport("AI service not available.");
                return;
            }
            // Use the correct `ai.models.generateContent` signature
            // const aiInstance = new GoogleGenAI({ apiKey: process.env.VITE_API_KEY as string }); // Assuming VITE prefix for client-side env vars
            const prompt = `Generate a brief business risk assessment for a potential new partner named "${partnerNameToVet}". Focus on potential reputational, financial, and integration risks. Provide a risk score (1-100, 100 being high risk) and specific actionable recommendations.`;
            // Assuming `ai` from context has a similar interface to GoogleGenAI instance.
            // If `ai` in context is just the API key or config, you might need to instantiate GoogleGenAI here.
            // For this example, assuming `ai` from AIContext is an initialized GoogleGenAI instance or similar service.
            const response = await ai.generateText({
                model: 'gemini-2.5-flash', // Or use ai.defaultModel
                prompt: [{ text: prompt }],
            });
            setRiskReport(response.candidates?.[0]?.content?.parts?.[0]?.text || "No report generated.");
        } catch (err: any) {
            console.error("Error generating risk report:", err);
            setRiskReport(`Error generating risk report: ${err.message || 'Unknown error'}`);
        } finally {
            setIsVettingLoading(false);
        }
    };

    const getIntegrationHealthColor = (healthScore: number | undefined) => {
        if (healthScore === undefined) return 'text-gray-400';
        if (healthScore > 85) return 'text-green-400';
        if (healthScore > 60) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <>
            <div className="space-y-6 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-white tracking-tight">Partner Hub</h2>
                    <div className="flex space-x-4">
                        <button onClick={() => setRiskModalOpen(true)} className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-700 hover:to-blue-800 text-white rounded-lg text-base font-medium shadow-lg transition-all duration-300">
                            AI Partner Vetting
                        </button>
                        <button className="px-5 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-base font-medium transition-all duration-300">
                            Add New Partner
                        </button>
                    </div>
                </div>

                {/* Overall Partner Ecosystem KPIs */}
                <Card title="Ecosystem Overview KPIs" className="bg-gray-800/50 backdrop-blur-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-4">
                        {overallKpis.map(kpi => (
                            <AIDynamicKpiButton key={kpi.id} kpi={kpi} onClick={() => alert(`KPI Clicked: ${kpi.name}`)} />
                        ))}
                        {loading && <DynamicKpiLoader />}
                    </div>
                </Card>

                {/* AI Partner Insights */}
                {aiPartnerInsights && (
                    <AIInsights
                        title={aiPartnerInsights.title}
                        summary={aiPartnerInsights.summary}
                        recommendations={aiPartnerInsights.recommendations}
                        timestamp={aiPartnerInsights.timestamp}
                        source={aiPartnerInsights.source}
                        className="bg-purple-900/30 border border-purple-700"
                    />
                )}

                {/* Partner Integration Health */}
                <Card title="Integration Health Summary" className="bg-gray-800/50 backdrop-blur-sm">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center py-4">
                        <div className="p-4 bg-green-900/30 rounded-lg shadow-inner">
                            <div className="text-4xl font-bold text-green-400">{integrationHealthSummary.active}</div>
                            <div className="text-sm text-gray-300">Active Integrations</div>
                        </div>
                        <div className="p-4 bg-red-900/30 rounded-lg shadow-inner">
                            <div className="text-4xl font-bold text-red-400">{integrationHealthSummary.errors}</div>
                            <div className="text-sm text-gray-300">Integrations in Error</div>
                        </div>
                        <div className="p-4 bg-yellow-900/30 rounded-lg shadow-inner">
                            <div className="text-4xl font-bold text-yellow-400">{integrationHealthSummary.pending}</div>
                            <div className="text-sm text-gray-300">Pending Integrations</div>
                        </div>
                    </div>
                    <div className="mt-4 text-center text-gray-400 text-sm">
                        Monitor <a href="#" className="text-blue-400 hover:underline" onClick={(e) => { e.preventDefault(); alert("Navigating to Integrations Marketplace..."); }}>Integrations Marketplace</a> for detailed health metrics.
                    </div>
                </Card>

                {/* Partner Directory */}
                <Card title="Partner Directory" className="bg-gray-800/50 backdrop-blur-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left">Name</th>
                                    <th scope="col" className="px-6 py-3 text-left">Tier</th>
                                    <th scope="col" className="px-6 py-3 text-left">Status</th>
                                    <th scope="col" className="px-6 py-3 text-left">Onboarding</th>
                                    <th scope="col" className="px-6 py-3 text-left">Revenue (YTD)</th>
                                    <th scope="col" className="px-6 py-3 text-left">Integrations</th>
                                    <th scope="col" className="px-6 py-3 text-left">Last Activity</th>
                                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {partners.map(p => (
                                    <tr key={p.id} className="border-b border-gray-700 hover:bg-gray-800/70 cursor-pointer" onClick={() => setSelectedPartner(p)}>
                                        <td className="px-6 py-4 text-white font-medium">{p.name}</td>
                                        <td className="px-6 py-4 text-gray-300">{p.tier}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${p.status === 'Active' ? 'bg-green-600/30 text-green-400' : p.status === 'Pending Review' ? 'bg-yellow-600/30 text-yellow-400' : 'bg-blue-600/30 text-blue-400'}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="w-24 bg-gray-700 rounded-full h-2.5">
                                                <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${p.onboardingProgress}%` }}></div>
                                            </div>
                                            <span className="text-xs text-gray-400 mt-1 block">{p.onboardingProgress}% Complete</span>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-white">${p.revenueGenerated.toLocaleString()}</td>
                                        <td className="px-6 py-4">
                                            <span className={`font-semibold ${p.integrations.filter(i => i.status === 'Error').length > 0 ? 'text-red-400' : p.integrations.filter(i => i.status === 'Active').length > 0 ? 'text-green-400' : 'text-gray-400'}`}>
                                                {p.integrations.filter(i => i.status === 'Active').length} Active
                                                {p.integrations.filter(i => i.status === 'Error').length > 0 && `, ${p.integrations.filter(i => i.status === 'Error').length} Error`}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-400 text-xs">{new Date(p.lastActivity).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={(e) => { e.stopPropagation(); setSelectedPartner(p); }} className="text-cyan-400 hover:text-cyan-300 text-sm font-medium">View</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            {/* AI Partner Vetting Modal */}
            {isRiskModalOpen && (
                <ModalView isOpen={isRiskModalOpen} onClose={() => setRiskModalOpen(false)} title="AI Partner Risk Assessment">
                    <div className="p-6 space-y-4">
                        <label htmlFor="partnerNameInput" className="block text-sm font-medium text-gray-300">Partner Name to Vet</label>
                        <input
                            id="partnerNameInput"
                            type="text"
                            value={partnerNameToVet}
                            onChange={e => setPartnerNameToVet(e.target.value)}
                            placeholder="e.g., Stellar Innovations Corp."
                            className="w-full bg-gray-700/50 p-2.5 rounded-md text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500"
                        />
                        <button
                            onClick={handleGenerateRiskReport}
                            disabled={isVettingLoading || !partnerNameToVet.trim()}
                            className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-blue-700 rounded-md text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:from-cyan-700 hover:to-blue-800 transition-all duration-300"
                        >
                            {isVettingLoading ? 'Assessing...' : 'Assess Risk'}
                        </button>
                        <Card title="AI Risk Report" className="bg-gray-900/30 border border-gray-700 mt-4">
                            <div className="min-h-[10rem] text-sm text-gray-300 whitespace-pre-line p-4">
                                {isVettingLoading ? <div className="animate-pulse text-gray-500">Generating report...</div> : riskReport || "Enter a partner name and click 'Assess Risk' to get an AI-generated risk report."}
                            </div>
                        </Card>
                    </div>
                </ModalView>
            )}

            {/* Partner Details Modal */}
            {selectedPartner && (
                <PartnerDetailModal partner={selectedPartner} onClose={() => setSelectedPartner(null)} />
            )}
        </>
    );
};

export default PartnerHubView;
```