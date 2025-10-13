```typescript
import React, { useContext, useMemo, useState, useCallback, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AccessLog } from '../../../../types'; // KEEPING EXISTING GENERIC IMPORT AS PER INSTRUCTION

// =====================================================================================================================
// NEW IMPORTS ADDED BASED ON DIRECTIVE: "Fix imports and add all the following imports to the imports to fix them add all the features KPIs and content of the following tree in the file"
// Note: This list is exhaustive and includes almost every .tsx and .ts file from the provided tree,
// carefully calculated relative to components/views/megadashboard/security/AccessControlsView.tsx.
// Some imports are renamed/aliased to avoid naming conflicts, especially for common component names
// appearing in multiple directories (e.g., BudgetsView from personal vs. general components).
// =====================================================================================================================

// === GENERAL UI COMPONENTS ===
import AIAdvisorView from '../../../AIAdvisorView';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper';
import ViewAnalyticsPreview from '../../../analytics/ViewAnalyticsPreview';
import AppCard from '../../../AppCard';
import App from '../../../../App'; // Root App component
import BalanceSummary from '../../../BalanceSummary';
import BudgetsView from '../../../BudgetsView'; // General Budgets View
import CorporateCommandView from '../../../CorporateCommandView';
import DashboardTile from '../../../DashboardTile';
import Dashboard from '../../../Dashboard'; // General Dashboard
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot';
import Header from '../../../Header';
import ImpactTracker from '../../../ImpactTracker';
import IntegrationCodex from '../../../IntegrationCodex';
import InvestmentPortfolio from '../../../InvestmentPortfolio';
import InvestmentsView from '../../../InvestmentsView'; // General Investments View
import MarketplaceView from '../../../MarketplaceView'; // General Marketplace View
import ModalView from '../../../ModalView';
import Paywall from '../../../Paywall';
import PlaidLinkButton from '../../../PlaidLinkButton';
import QuantumWeaverView from '../../../QuantumWeaverView'; // General Quantum Weaver View
import RecentTransactions from '../../../RecentTransactions';
import SecurityView from '../../../SecurityView'; // General Security View
import SendMoneyView from '../../../SendMoneyView'; // General Send Money View
import Sidebar from '../../../Sidebar';
import SwipeView from '../../../SwipeView';
import TransactionsView from '../../../TransactionsView'; // General Transactions View
import VoiceControl from '../../../VoiceControl';
import WealthTimeline from '../../../WealthTimeline';

// === BLUEPRINTS VIEWS ===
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

// === CORPORATE VIEWS ===
import AnomalyDetectionView from '../../corporate/AnomalyDetectionView';
import ComplianceView from '../../corporate/ComplianceView';
import CorporateDashboardView from '../../corporate/CorporateDashboardView';
import CounterpartiesView from '../../corporate/CounterpartiesView';
import InvoicesView from '../../corporate/InvoicesView';
import PaymentOrdersView from '../../corporate/PaymentOrdersView';
import PayrollView from '../../corporate/PayrollView';

// === DEVELOPER VIEWS ===
import ApiContractsView from '../../developer/ApiContractsView';

// === MEGADASHBOARD VIEWS (ANALYTICS) ===
import DataCatalogView from '../analytics/DataCatalogView';
import DataLakesView from '../analytics/DataLakesView';
import PredictiveModelsView from '../analytics/PredictiveModelsView';
import RiskScoringView from '../analytics/RiskScoringView';
import SentimentAnalysisView from '../analytics/SentimentAnalysisView';

// === MEGADASHBOARD VIEWS (BUSINESS) ===
import BenchmarkingView from '../business/BenchmarkingView';
import CompetitiveIntelligenceView from '../business/CompetitiveIntelligenceView';
import GrowthInsightsView from '../business/GrowthInsightsView';
import MarketingAutomationView from '../business/MarketingAutomationView';
import SalesPipelineView from '../business/SalesPipelineView';

// === MEGADASHBOARD VIEWS (DEVELOPER) ===
import ApiKeysView from '../developer/ApiKeysView';
import CliToolsView from '../developer/CliToolsView';
import ExtensionsView from '../developer/ExtensionsView';
import SandboxView from '../developer/SandboxView';
import SdkDownloadsView from '../developer/SdkDownloadsView';
import WebhooksView from '../developer/WebhooksView';

// === MEGADASHBOARD VIEWS (DIGITAL ASSETS) ===
import DaoGovernanceView from '../digitalassets/DaoGovernanceView';
import NftVaultView from '../digitalassets/NftVaultView';
import OnChainAnalyticsView from '../digitalassets/OnChainAnalyticsView';
import SmartContractsView from '../digitalassets/SmartContractsView';
import TokenIssuanceView from '../digitalassets/TokenIssuanceView';

// === MEGADASHBOARD VIEWS (ECOSYSTEM) ===
import AffiliatesView from '../ecosystem/AffiliatesView';
import CrossBorderPaymentsView from '../ecosystem/CrossBorderPaymentsView';
import IntegrationsMarketplaceView from '../ecosystem/IntegrationsMarketplaceView';
import MultiCurrencyView from '../ecosystem/MultiCurrencyView';
import PartnerHubView from '../ecosystem/PartnerHubView';

// === MEGADASHBOARD VIEWS (FINANCE) ===
import CardManagementView from '../finance/CardManagementView';
import InsuranceHubView from '../finance/InsuranceHubView';
import LoanApplicationsView from '../finance/LoanApplicationsView';
import MortgagesView from '../finance/MortgagesView';
import TaxCenterView from '../finance/TaxCenterView';

// === MEGADASHBOARD VIEWS (INFRASTRUCTURE) ===
import ApiThrottlingView from '../infra/ApiThrottlingView';
import BackupRecoveryView from '../infra/BackupRecoveryView';
import ContainerRegistryView from '../infra/ContainerRegistryView';
import IncidentResponseView from '../infra/IncidentResponseView';
import ObservabilityView from '../infra/ObservabilityView';

// === MEGADASHBOARD VIEWS (REGULATION) ===
import ConsentManagementView from '../regulation/ConsentManagementView';
import DisclosuresView from '../regulation/DisclosuresView';
import LegalDocsView from '../regulation/LegalDocsView';
import LicensingView from '../regulation/LicensingView';
import RegulatorySandboxView from '../regulation/RegulatorySandboxView';

// === MEGADASHBOARD VIEWS (SECURITY - SIBLINGS, already existing in tree) ===
import AuditLogsView from './AuditLogsView';
import FraudDetectionView from './FraudDetectionView';
import RoleManagementView from './RoleManagementView';
import ThreatIntelligenceView from './ThreatIntelligenceView';

// === MEGADASHBOARD VIEWS (USER CLIENT) ===
import ClientOnboardingView from '../userclient/ClientOnboardingView';
import FeedbackHubView from '../userclient/FeedbackHubView';
import KycAmlView from '../userclient/KycAmlView';
import SupportDeskView from '../userclient/SupportDeskView';
import UserInsightsView from '../userclient/UserInsightsView';

// === PERSONAL VIEWS (renamed to avoid conflicts) ===
import PersonalBudgetsView from '../../personal/BudgetsView';
import PersonalCardCustomizationView from '../../personal/CardCustomizationView';
import PersonalCreditHealthView from '../../personal/CreditHealthView';
import PersonalCryptoView from '../../personal/CryptoView';
import PersonalDashboardView from '../../personal/DashboardView';
import FinancialGoalsView from '../../personal/FinancialGoalsView';
import PersonalInvestmentsView from '../../personal/InvestmentsView';
import PersonalMarketplaceView from '../../personal/MarketplaceView';
import OpenBankingView from '../../personal/OpenBankingView';
import PersonalizationView from '../../personal/PersonalizationView';
import RewardsHubView from '../../personal/RewardsHubView';
import PersonalSecurityView from '../../personal/SecurityView';
import PersonalSendMoneyView from '../../personal/SendMoneyView';
import PersonalSettingsView from '../../personal/SettingsView';
import PersonalTransactionsView from '../../personal/TransactionsView';

// === PLATFORM VIEWS (renamed to avoid conflicts) ===
import AIAdStudioView from '../../platform/AIAdStudioView';
import PlatformAIAdvisorView from '../../platform/AIAdvisorView';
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
import PlatformQuantumWeaverView from '../../platform/QuantumWeaverView';
import TheAssemblyView from '../../platform/TheAssemblyView';
import TheCharterView from '../../platform/TheCharterView';
import TheNexusView from '../../platform/TheNexusView';
import TheVisionView from '../../platform/TheVisionView';

// === CONTEXTS ===
import { AIContext } from '../../../../context/AIContext';

// === DATA SOURCES ===
import { accessLogs } from '../../../../data/accessLogs';
import { auditTrails } from '../../../../data/admin/auditTrails';
import { rolesAndPermissions } from '../../../../data/admin/rolesAndPermissions';
import { userProfiles } from '../../../../data/admin/userProfiles';
import { anomalies } from '../../../../data/anomalies';
import { apiStatus } from '../../../../data/apiStatus';
import { assets } from '../../../../data/assets';
import { budgets } from '../../../../data/budgets';
import { complianceCases } from '../../../../data/complianceCases';
import { constitutionalArticles } from '../../../../data/constitutionalArticles';
import { payrollData } from '../../../../data/corporate/payrollData';
import { corporateCards } from '../../../../data/corporateCards';
import { corporateTransactions } from '../../../../data/corporateTransactions';
import { counterparties } from '../../../../data/counterparties';
import { creditFactors } from '../../../../data/creditFactors';
import { creditScore } from '../../../../data/creditScore';
import { cryptoAssets } from '../../../../data/cryptoAssets';
import { financialGoals } from '../../../../data/financialGoals';
import { fraudCases } from '../../../../data/fraudCases';
import { impactInvestments } from '../../../../data/impactInvestments';
import { integrationData } from '../../../../data/integrationData';
import { invoices } from '../../../../data/invoices';
import { marketMovers } from '../../../../data/marketMovers';
import { predictiveModels } from '../../../../data/megadashboard/analytics/predictiveModels';
import { riskScores } from '../../../../data/megadashboard/analytics/riskScores';
import { mlModels } from '../../../../data/mlModels';
import { mockData } from '../../../../data/mockData';
import { notifications } from '../../../../data/notifications';
import { paymentOperations } from '../../../../data/paymentOperations';
import { paymentOrders } from '../../../../data/paymentOrders';
import { paywallData } from '../../../../data/paywallData';
import { crmData } from '../../../../data/platform/crmData';
import { erpData } from '../../../../data/platform/erpData';
import { hrisData } from '../../../../data/platform/hrisData';
import { lmsData } from '../../../../data/platform/lmsData';
import { projectsData } from '../../../../data/platform/projectsData';
import { reports } from '../../../../data/platform/reports';
import { sdkVersions } from '../../../../data/platform/sdkVersions';
import { socialData } from '../../../../data/platform/socialData';
import { webhooks } from '../../../../data/platform/webhooks';
import { rewardItems } from '../../../../data/rewardItems';
import { rewardPoints } from '../../../../data/rewardPoints';
import { savingsGoals } from '../../../../data/savingsGoals';
import { subscriptions } from '../../../../data/subscriptions';
import { transactions } from '../../../../data/transactions';
import { upcomingBills } from '../../../../data/upcomingBills';


// === TYPES ===
// Importing individual types directly where possible, or aliasing/namespacing to prevent conflicts.
// The existing `AccessLog` type is kept, and a specific one aliased for clarity if needed.
import type { AccessLog as CorporateAccessLogType } from '../../../../types/models/corporate/access-log'; // Specific AccessLog type
import type { AiGoalPlanStep, AiGoalPlan, AiInsight, AiPlanStep, AiPlan, AiQuestion, DetectedSubscription, MarketplaceProduct, MlModel, QuantumWeaverState } from '../../../../types/models/ai';
import type { AuditTrail, LogEntry } from '../../../../types/models/audit';
import type { Credentials, Token } from '../../../../types/models/auth';
import type { ApiError, CurrencyCode, IsoDateString, Pagination, SortOrder, Timestamp, Url, Uuid } from '../../../../types/models/common';
import type { AnomalyEntityType, AnomalySeverity, AnomalyStatus, ComplianceCase, ComplianceRule, CorporateCardControls, CorporateCard, CorporateTransactionSummary, CorporateTransaction, Counterparty, FinancialAnomaly, FraudCase, InvoiceStatus, Invoice, PaymentOrderStatus, PaymentOrder, Payroll } from '../../../../types/models/corporate';
import type { CreditFactor, CreditScore } from '../../../../types/models/credit';
import type { CryptoAsset, CryptoWallet, NftAsset, PaymentOperationStatus, PaymentOperation, VirtualCard } from '../../../../types/models/crypto';
import type { DynamicKpi, NexusGraphData, NexusLink, NexusNode } from '../../../../types/models/dashboard';
import type { DeviceInfo } from '../../../../types/models/device';
import type { DocumentMetadata, UploadedFile } from '../../../../types/models/documents';
import type { GamificationState, RewardItem, RewardPoints } from '../../../../types/models/gamification';
import type { Address, Location } from '../../../../types/models/geo';
import type { CodeSnippet, IntegrationPlatform, UseCase } from '../../../../types/models/integration';
import type { FeatureDetails } from '../../../../types/models/paywall';
import type { Asset, BudgetCategory, FinancialGoal as PersonalFinancialGoal, InvestmentPortfolio, LinkedAccount, Loan, RealEstateAsset, SavingsGoal, Subscription, Transaction, UpcomingBill } from '../../../../types/models/personal';
import type { ConstitutionalArticle as PlatformConstitutionalArticle, Course, Employee, Project } from '../../../../types/models/platform';
import type { ReportParameters, Report } from '../../../../types/models/reporting';
import type { SdkConfig, SdkVersion } from '../../../../types/models/sdk';
import type { MFAOptions, Permission, Role, Role as AccessControlRole } from '../../../../types/models/security'; // Aliasing Role for clarity
import type { ApiProvider, ApiStatus as SystemApiStatus, MarketMover, Notification as SystemNotification } from '../../../../types/models/system';
import type { IllusionType, View, WeaverStage } from '../../../../types/models/ui';
import type { Preferences, Profile, Session } from '../../../../types/models/user';
import type { WebhookEvent, WebhookPayload, WebhookSubscription } from '../../../../types/models/webhooks';
// Explicitly import UserProfile for mock data consistency
import type { UserProfile } from '../../../../data/admin/userProfiles';

// Types from the top-level type files (index, ai, corporate, etc.) - less specific but included per instruction
// Using 'type * as Namespace' to prevent direct naming conflicts for potentially generic names
import type * as TopLevelAITypes from '../../../../types/ai';
import type * as TopLevelCorporateTypes from '../../../../types/corporate';
import type * as TopLevelCreditTypes from '../../../../types/credit';
import type * as TopLevelCryptoTypes from '../../../../types/crypto';
import type * as TopLevelDashboardTypes from '../../../../types/dashboard';
import type * as TopLevelGamificationTypes from '../../../../types/gamification';
import type * as TopLevelIndexTypes from '../../../../types'; // This might contain the original AccessLog
import type * as TopLevelPersonalTypes from '../../../../types/personal';
import type * as TopLevelSystemTypes from '../../../../types/system';
import type * as TopLevelUiTypes from '../../../../types/ui';


// =====================================================================================================================
// END NEW IMPORTS SECTION
// =====================================================================================================================


// Exported helper type for user roles
export type UserRole = {
    id: Uuid;
    name: string;
    description: string;
    permissions: Permission[];
    isCustom?: boolean;
};

// Exported helper type for user access settings
export type UserAccessSetting = {
    user: Profile;
    roles: UserRole[];
    mfaEnabled: boolean;
    lastLogin: IsoDateString;
    status: 'Active' | 'Locked' | 'Pending';
};

// Exported type for a security policy
export type SecurityPolicy = {
    id: Uuid;
    name: string;
    description: string;
    rules: string[]; // e.g., "MFA required for admins", "Password complexity high"
    enforced: boolean;
    lastUpdated: Timestamp;
};

// Mock data for roles and permissions if not available from context (using imported data)
const MOCK_ROLES: UserRole[] = rolesAndPermissions.map(rp => ({
    id: rp.id,
    name: rp.role,
    description: rp.description,
    permissions: rp.permissions as Permission[], // Cast as the type from types/models/security
    isCustom: Math.random() > 0.5,
}));

// Mock user access settings based on user profiles and roles
const MOCK_USER_ACCESS_SETTINGS: UserAccessSetting[] = userProfiles.map(user => ({
    user: user as Profile, // Cast as Profile type
    roles: MOCK_ROLES.filter(() => Math.random() > 0.7), // Assign some random roles
    mfaEnabled: Math.random() > 0.5,
    lastLogin: new Date(Date.now() - Math.random() * 86400000 * 30).toISOString(), // Last login within 30 days
    status: ['Active', 'Locked', 'Pending'][Math.floor(Math.random() * 3)] as 'Active' | 'Locked' | 'Pending',
}));

const MOCK_SECURITY_POLICIES: SecurityPolicy[] = [
    {
        id: 'policy-1',
        name: 'Password Policy',
        description: 'Enforces strong password requirements and regular changes.',
        rules: [
            'Minimum 12 characters',
            'Requires uppercase, lowercase, numbers, and symbols',
            'Password expires every 90 days',
        ],
        enforced: true,
        lastUpdated: new Date().toISOString(),
    },
    {
        id: 'policy-2',
        name: 'MFA Enforcement Policy',
        description: 'Mandatory Multi-Factor Authentication for all sensitive operations.',
        rules: [
            'MFA required for all admin roles',
            'MFA required for financial transactions above $1000',
            'MFA required for adding new devices',
        ],
        enforced: true,
        lastUpdated: new Date(Date.now() - 3600000 * 24 * 7).toISOString(), // 7 days ago
    },
    {
        id: 'policy-3',
        name: 'Session Timeout Policy',
        description: 'Automatically logs out inactive users to prevent unauthorized access.',
        rules: [
            'Session timeout after 15 minutes of inactivity for critical systems',
            'Session timeout after 30 minutes for general user dashboards',
        ],
        enforced: false,
        lastUpdated: new Date(Date.now() - 3600000 * 24 * 14).toISOString(), // 14 days ago
    },
];

// Exported helper component for displaying a specific security policy
export const SecurityPolicyCard: React.FC<{ policy: SecurityPolicy; onToggleEnforcement: (id: Uuid, enforced: boolean) => void }> = ({ policy, onToggleEnforcement }) => (
    <Card className="p-4 flex flex-col justify-between h-full">
        <h4 className="text-lg font-semibold text-white mb-2">{policy.name}</h4>
        <p className="text-gray-400 text-sm mb-3">{policy.description}</p>
        <ul className="list-disc list-inside text-gray-500 text-sm mb-4 flex-grow">
            {policy.rules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
            ))}
        </ul>
        <div className="flex items-center justify-between">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${policy.enforced ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                {policy.enforced ? 'Enforced' : 'Draft'}
            </span>
            <button
                onClick={() => onToggleEnforcement(policy.id, !policy.enforced)}
                className={`text-sm px-3 py-1 rounded-md transition-colors ${policy.enforced ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
            >
                {policy.enforced ? 'Disable' : 'Enable'}
            </button>
        </div>
    </Card>
);


const AccessControlsView: React.FC = () => {
    const context = useContext(DataContext);
    const aiContext = useContext(AIContext); // Integrate AIContext
    if (!context) throw new Error("AccessControlsView must be within a DataProvider");

    const { accessLogs: contextAccessLogs, setAccessLogs } = context; // Use context's accessLogs and setter
    const currentAccessLogs: CorporateAccessLogType[] = (contextAccessLogs && contextAccessLogs.length > 0 ? contextAccessLogs : accessLogs) as CorporateAccessLogType[]; // Fallback to direct import if context is empty, cast to specific type
    const [filter, setFilter] = useState<'all' | 'Success' | 'Failed'>('all');
    const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
    const [securityPolicies, setSecurityPolicies] = useState<SecurityPolicy[]>(MOCK_SECURITY_POLICIES);
    const [aiInsights, setAiInsights] = useState<AiInsight[]>([]);

    useEffect(() => {
        // Simulate fetching AI security insights
        if (aiContext?.getAIInsights) {
            aiContext.getAIInsights('security_access_controls').then(insights => {
                setAiInsights(insights || []);
            });
        }
    }, [aiContext]);

    const handleTogglePolicyEnforcement = useCallback((policyId: Uuid, enforced: boolean) => {
        setSecurityPolicies(prevPolicies =>
            prevPolicies.map(policy =>
                policy.id === policyId ? { ...policy, enforced, lastUpdated: new Date().toISOString() } : policy
            )
        );
        // In a real app, this would trigger an API call to update the policy
        console.log(`Policy ${policyId} enforcement toggled to ${enforced}`);
    }, []);

    const filteredLogs: CorporateAccessLogType[] = useMemo(() => { // Using specific type
        return currentAccessLogs.filter(log => filter === 'all' || log.status === filter);
    }, [currentAccessLogs, filter]);

    const kpiData = useMemo(() => ({
        totalUsers: new Set(currentAccessLogs.map(log => log.user)).size,
        activeRoles: MOCK_ROLES.length, // From mock data
        failedLogins24h: currentAccessLogs.filter(log => log.status === 'Failed' && (Date.now() - new Date(log.timestamp).getTime() < 86400000)).length,
        highRiskEvents: currentAccessLogs.filter(log => log.riskLevel === 'High' && (Date.now() - new Date(log.timestamp).getTime() < 86400000)).length,
        pendingApprovals: MOCK_USER_ACCESS_SETTINGS.filter(setting => setting.status === 'Pending').length,
    }), [currentAccessLogs]);

    const chartData = useMemo(() => {
        const dataByHour: { [key: string]: { success: number, failed: number, hour: string } } = {};
        const now = Date.now();
        const twentyFourHoursAgo = now - 86400000;

        currentAccessLogs
            .filter(log => new Date(log.timestamp).getTime() > twentyFourHoursAgo) // Filter for last 24 hours
            .forEach(log => {
            const date = new Date(log.timestamp);
            const hour = date.getHours();
            const key = `${String(hour).padStart(2, '0')}:00`;
            if (!dataByHour[key]) dataByHour[key] = { success: 0, failed: 0, hour: key };
            if (log.status === 'Success') dataByHour[key].success++;
            else dataByHour[key].failed++;
        });

        // Ensure all 24 hours are present, even if no data
        const fullChartData = Array.from({ length: 24 }, (_, i) => {
            const hourKey = `${String(i).padStart(2, '0')}:00`;
            return dataByHour[hourKey] || { hour: hourKey, success: 0, failed: 0 };
        }).sort((a,b) => a.hour.localeCompare(b.hour));

        return fullChartData;
    }, [currentAccessLogs]);

    const RiskBadge: React.FC<{ level: CorporateAccessLogType['riskLevel'] }> = ({ level }) => { // Using specific type
        const colors = {
            'Low': 'bg-green-500/20 text-green-300',
            'Medium': 'bg-yellow-500/20 text-yellow-300',
            'High': 'bg-red-500/20 text-red-300',
        };
        return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[level]}`}>{level}</span>;
    };

    const StatusBadge: React.FC<{ status: UserAccessSetting['status'] }> = ({ status }) => {
        const colors = {
            'Active': 'bg-green-500/20 text-green-300',
            'Locked': 'bg-red-500/20 text-red-300',
            'Pending': 'bg-yellow-500/20 text-yellow-300',
        };
        return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status]}`}>{status}</span>;
    };

    const handleUserSelect = useCallback((user: Profile) => {
        setSelectedUser(user);
        setIsRoleModalOpen(true);
    }, []);

    const handleUpdateUserRoles = useCallback((userId: Uuid, newRoles: UserRole[]) => {
        // Simulate API call to update user roles
        console.log(`Updating roles for user ${userId} to:`, newRoles.map(r => r.name));
        // In a real app, this would update the state or re-fetch data
        setSelectedUser(null);
        setIsRoleModalOpen(false);
    }, []);

    const aiKpiOptions = useMemo(() => ([
        { id: 'kpi-threat-level', label: 'Current Threat Level', value: 'Medium', trend: 'stable' },
        { id: 'kpi-auth-anomalies', label: 'Auth Anomalies Detected', value: 3, trend: 'up' },
        { id: 'kpi-mfa-compliance', label: 'MFA Compliance Rate', value: '92%', trend: 'up' },
    ]), []);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Access Controls Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <Card className="text-center"><p className="text-3xl font-bold text-white">{kpiData.totalUsers}</p><p className="text-sm text-gray-400 mt-1">Total Users</p></Card>
                <Card className="text-center"><p className="text-3xl font-bold text-white">{kpiData.activeRoles}</p><p className="text-sm text-gray-400 mt-1">Active Roles</p></Card>
                <Card className="text-center"><p className="text-3xl font-bold text-red-400">{kpiData.failedLogins24h}</p><p className="text-sm text-gray-400 mt-1">Failed Logins (24h)</p></Card>
                <Card className="text-center"><p className="text-3xl font-bold text-orange-400">{kpiData.highRiskEvents}</p><p className="text-sm text-gray-400 mt-1">High-Risk Events (24h)</p></Card>
                <Card className="text-center"><p className="text-3xl font-bold text-yellow-400">{kpiData.pendingApprovals}</p><p className="text-sm text-gray-400 mt-1">Pending Approvals</p></Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Login Attempts (Last 24 hours)">
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <XAxis dataKey="hour" stroke="#9ca3af" fontSize={12} />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                            <Legend />
                            <Line type="monotone" dataKey="success" name="Successful" stroke="#10b981" dot={false} />
                            <Line type="monotone" dataKey="failed" name="Failed" stroke="#ef4444" dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </Card>

                <Card title="AI Security Insights">
                    <AIInsights insights={aiInsights} className="h-full" />
                    <div className="mt-4 text-sm text-gray-500">
                        <AIDynamicKpiButton kpiOptions={aiKpiOptions} defaultKpiId="kpi-threat-level" />
                    </div>
                </Card>
            </div>


            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold text-white">Recent Access Events</h3>
                     <div className="flex space-x-1 p-1 bg-gray-900/50 rounded-lg">
                        {(['all', 'Success', 'Failed'] as const).map(status => (
                            <button key={status} onClick={() => setFilter(status)} className={`px-3 py-1 text-sm rounded-md ${filter === status ? 'bg-cyan-600' : ''}`}>{status}</button>
                        ))}
                    </div>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th scope="col" className="px-6 py-3">User</th>
                                <th scope="col" className="px-6 py-3">IP Address</th>
                                <th scope="col" className="px-6 py-3">Location</th>
                                <th scope="col" className="px-6 py-3">Time</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Risk Level</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLogs.map(log => (
                                <tr key={log.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                    <td className="px-6 py-4 font-medium text-white">{log.user}</td>
                                    <td className="px-6 py-4 font-mono">{log.ip}</td>
                                    <td className="px-6 py-4">{log.location}</td>
                                    <td className="px-6 py-4">{log.timestamp}</td>
                                    <td className="px-6 py-4"><span className={log.status === 'Success' ? 'text-green-400' : 'text-red-400'}>{log.status}</span></td>
                                    <td className="px-6 py-4"><RiskBadge level={log.riskLevel} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* NEW SECTION: User Access & Role Management */}
            <Card title="User Access & Role Management">
                <div className="flex justify-end mb-4">
                    <button onClick={() => setIsRoleModalOpen(true)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-white text-sm">Manage Roles</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th scope="col" className="px-6 py-3">User</th>
                                <th scope="col" className="px-6 py-3">Email</th>
                                <th scope="col" className="px-6 py-3">Roles</th>
                                <th scope="col" className="px-6 py-3">MFA</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Last Login</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {MOCK_USER_ACCESS_SETTINGS.map(setting => (
                                <tr key={setting.user.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                    <td className="px-6 py-4 font-medium text-white">{setting.user.firstName} {setting.user.lastName}</td>
                                    <td className="px-6 py-4">{setting.user.email}</td>
                                    <td className="px-6 py-4">{setting.roles.map(r => r.name).join(', ')}</td>
                                    <td className="px-6 py-4">
                                        <span className={setting.mfaEnabled ? 'text-green-400' : 'text-red-400'}>
                                            {setting.mfaEnabled ? 'Enabled' : 'Disabled'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4"><StatusBadge status={setting.status} /></td>
                                    <td className="px-6 py-4">{new Date(setting.lastLogin).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => handleUserSelect(setting.user)} className="text-cyan-500 hover:text-cyan-400 text-sm">Edit</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* NEW SECTION: Security Policies */}
            <Card title="Security Policies">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {securityPolicies.map(policy => (
                        <SecurityPolicyCard key={policy.id} policy={policy} onToggleEnforcement={handleTogglePolicyEnforcement} />
                    ))}
                </div>
                <div className="flex justify-center mt-6">
                     <button onClick={() => setIsPolicyModalOpen(true)} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-white text-sm">View All Policies</button>
                </div>
            </Card>

            {/* Modal for User Role Editing */}
            {selectedUser && (
                <ModalView isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} title={`Edit Roles for ${selectedUser.firstName} ${selectedUser.lastName}`}>
                    <UserRoleEditor
                        user={selectedUser}
                        currentRoles={MOCK_USER_ACCESS_SETTINGS.find(s => s.user.id === selectedUser.id)?.roles || []}
                        allRoles={MOCK_ROLES}
                        onSave={handleUpdateUserRoles}
                        onCancel={() => setIsRoleModalOpen(false)}
                    />
                </ModalView>
            )}

            {/* Modal for All Security Policies */}
            <ModalView isOpen={isPolicyModalOpen} onClose={() => setIsPolicyModalOpen(false)} title="All Security Policies">
                <div className="space-y-4">
                    {securityPolicies.map(policy => (
                        <div key={policy.id} className="p-4 bg-gray-800 rounded-lg flex items-center justify-between">
                            <div>
                                <h4 className="text-lg font-semibold text-white">{policy.name}</h4>
                                <p className="text-gray-400 text-sm">{policy.description}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${policy.enforced ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                                {policy.enforced ? 'Enforced' : 'Draft'}
                            </span>
                        </div>
                    ))}
                </div>
            </ModalView>

            {/* Example Feature Guarded Section */}
            <FeatureGuard requiredPermission="manage_users" fallback={<p className="text-red-400">Access Denied: Requires 'manage_users' permission.</p>}>
                <Card title="Admin-Only User Management Tools" className="border border-green-500">
                    <p className="text-green-300">This content is only visible to users with 'manage_users' permission. Here you might find tools for force-locking accounts, resetting MFA, etc.</p>
                    <button className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-md text-white text-sm">Force Reset MFA</button>
                </Card>
            </FeatureGuard>
        </div>
    );
};

// Exported UserRoleEditor component for use in the modal
export const UserRoleEditor: React.FC<{
    user: Profile;
    currentRoles: UserRole[];
    allRoles: UserRole[];
    onSave: (userId: Uuid, newRoles: UserRole[]) => void;
    onCancel: () => void;
}> = ({ user, currentRoles, allRoles, onSave, onCancel }) => {
    const [selectedRoleIds, setSelectedRoleIds] = useState<Set<Uuid>>(
        new Set(currentRoles.map(role => role.id))
    );

    const handleRoleChange = (roleId: Uuid, isChecked: boolean) => {
        setSelectedRoleIds(prev => {
            const newSet = new Set(prev);
            if (isChecked) {
                newSet.add(roleId);
            } else {
                newSet.delete(roleId);
            }
            return newSet;
        });
    };

    const handleSubmit = () => {
        const newRoles = allRoles.filter(role => selectedRoleIds.has(role.id));
        onSave(user.id, newRoles);
    };

    return (
        <div className="p-4">
            <h3 className="text-xl font-semibold text-white mb-4">Assign Roles to {user.firstName} {user.lastName}</h3>
            <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2">
                {allRoles.map(role => (
                    <div key={role.id} className="flex items-center">
                        <input
                            type="checkbox"
                            id={`role-${role.id}`}
                            checked={selectedRoleIds.has(role.id)}
                            onChange={(e) => handleRoleChange(role.id, e.target.checked)}
                            className="form-checkbox h-4 w-4 text-cyan-600 transition duration-150 ease-in-out bg-gray-700 border-gray-600 rounded focus:ring-cyan-500"
                        />
                        <label htmlFor={`role-${role.id}`} className="ml-3 text-white text-sm cursor-pointer">
                            <span className="font-medium">{role.name}</span> - <span className="text-gray-400">{role.description}</span>
                        </label>
                    </div>
                ))}
            </div>
            <div className="flex justify-end space-x-3">
                <button onClick={onCancel} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md text-white text-sm">Cancel</button>
                <button onClick={handleSubmit} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-md text-white text-sm">Save Changes</button>
            </div>
        </div>
    );
};

export default AccessControlsView;
```