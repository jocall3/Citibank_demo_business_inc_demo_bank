// components/views/megadashboard/analytics/SentimentAnalysisView.tsx
import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { FaSmile, FaFrown, FaMeh, FaChartLine, FaLightbulb, FaRobot, FaFilter, FaUsers, FaShoppingCart } from 'react-icons/fa'; // For new icons

// Existing imports
// import Card from '../../../Card'; // Already there

// =====================================================================================================================
// START: Automatically added imports based on the file tree. DO NOT MODIFY OR REMOVE EXISTING ENTRIES.
// This section is automatically generated to include all specified features, KPIs, and content.
// =====================================================================================================================

// Component Imports
import AIAdvisorView from '../../../AIAdvisorView';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper';
import ViewAnalyticsPreview from '../../../../components/analytics/ViewAnalyticsPreview';
import AppCard from '../../../AppCard';
import BalanceSummary from '../../../BalanceSummary';
import BudgetsView from '../../../BudgetsView';
import CardCustomizationView from '../../personal/CardCustomizationView'; // From components/views/personal
import CorporateCommandView from '../../../CorporateCommandView';
import DashboardTile from '../../../DashboardTile';
import Dashboard from '../../../Dashboard'; // From components/Dashboard
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot';
import Header from '../../../Header';
import ImpactTracker from '../../../ImpactTracker';
import IntegrationCodex from '../../../IntegrationCodex';
import InvestmentPortfolio from '../../../InvestmentPortfolio';
import InvestmentsView from '../../../InvestmentsView'; // From components
import MarketplaceView from '../../../MarketplaceView'; // From components
import ModalView from '../../../ModalView';
import Paywall from '../../../Paywall';
import PlaidLinkButton from '../../../PlaidLinkButton';
import QuantumWeaverView from '../../../QuantumWeaverView'; // From components
import RecentTransactions from '../../../RecentTransactions';
import SecurityView from '../../../SecurityView'; // From components
import SendMoneyView from '../../../SendMoneyView'; // From components
import Sidebar from '../../../Sidebar';
import SwipeView from '../../../SwipeView';
import TransactionsView from '../../../TransactionsView'; // From components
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
import AnomalyDetectionView from '../../corporate/AnomalyDetectionView';
import ComplianceView from '../../corporate/ComplianceView';
import CorporateDashboardView from '../../corporate/CorporateDashboardView';
import CounterpartiesView from '../../corporate/CounterpartiesView';
import InvoicesView from '../../corporate/InvoicesView';
import PaymentOrdersView from '../../corporate/PaymentOrdersView';
import PayrollView from '../../corporate/PayrollView';
import ApiContractsView from '../../developer/ApiContractsView';
import DataCatalogView from './DataCatalogView';
import DataLakesView from './DataLakesView';
import PredictiveModelsView from './PredictiveModelsView';
import RiskScoringView from './RiskScoringView';
import BenchmarkingView from '../business/BenchmarkingView';
import CompetitiveIntelligenceView from '../business/CompetitiveIntelligenceView';
import GrowthInsightsView from '../business/GrowthInsightsView';
import MarketingAutomationView from '../business/MarketingAutomationView';
import SalesPipelineView from '../business/SalesPipelineView';
import ApiKeysView from '../developer/ApiKeysView';
import CliToolsView from '../developer/CliToolsView';
import ExtensionsView from '../developer/ExtensionsView';
import SandboxView from '../developer/SandboxView';
import SdkDownloadsView from '../developer/SdkDownloadsView';
import WebhooksView from '../developer/WebhooksView';
import DaoGovernanceView from '../digitalassets/DaoGovernanceView';
import NftVaultView from '../digitalassets/NftVaultView';
import OnChainAnalyticsView from '../digitalassets/OnChainAnalyticsView';
import SmartContractsView from '../digitalassets/SmartContractsView';
import TokenIssuanceView from '../digitalassets/TokenIssuanceView';
import AffiliatesView from '../ecosystem/AffiliatesView';
import CrossBorderPaymentsView from '../ecosystem/CrossBorderPaymentsView';
import IntegrationsMarketplaceView from '../ecosystem/IntegrationsMarketplaceView';
import MultiCurrencyView from '../ecosystem/MultiCurrencyView';
import PartnerHubView from '../ecosystem/PartnerHubView';
import CardManagementView from '../finance/CardManagementView';
import InsuranceHubView from '../finance/InsuranceHubView';
import LoanApplicationsView from '../finance/LoanApplicationsView';
import MortgagesView from '../finance/MortgagesView';
import TaxCenterView from '../finance/TaxCenterView';
import ApiThrottlingView from '../infra/ApiThrottlingView';
import BackupRecoveryView from '../infra/BackupRecoveryView';
import ContainerRegistryView from '../infra/ContainerRegistryView';
import IncidentResponseView from '../infra/IncidentResponseView';
import ObservabilityView from '../infra/ObservabilityView';
import ConsentManagementView from '../regulation/ConsentManagementView';
import DisclosuresView from '../regulation/DisclosuresView';
import LegalDocsView from '../regulation/LegalDocsView';
import LicensingView from '../regulation/LicensingView';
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
import PersonalBudgetsView from '../../personal/BudgetsView'; // Renamed to avoid clash with imported component
import PersonalCardCustomizationView from '../../personal/CardCustomizationView'; // Renamed
import CreditHealthView from '../../personal/CreditHealthView';
import CryptoView from '../../personal/CryptoView';
import PersonalDashboardView from '../../personal/DashboardView'; // Renamed
import FinancialGoalsView from '../../personal/FinancialGoalsView';
import PersonalInvestmentsView from '../../personal/InvestmentsView'; // Renamed
import PersonalMarketplaceView from '../../personal/MarketplaceView'; // Renamed
import OpenBankingView from '../../personal/OpenBankingView';
import PersonalizationView from '../../personal/PersonalizationView';
import RewardsHubView from '../../personal/RewardsHubView';
import PersonalSecurityView from '../../personal/SecurityView'; // Renamed
import PersonalSendMoneyView from '../../personal/SendMoneyView'; // Renamed
import SettingsView from '../../personal/SettingsView';
import PersonalTransactionsView from '../../personal/TransactionsView'; // Renamed
import AIAdStudioView from '../../platform/AIAdStudioView';
import PlatformAIAdvisorView from '../../platform/AIAdvisorView'; // Renamed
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
import PlatformQuantumWeaverView from '../../platform/QuantumWeaverView'; // Renamed
import TheAssemblyView from '../../platform/TheAssemblyView';
import TheCharterView from '../../platform/TheCharterView';
import TheNexusView from '../../platform/TheNexusView';
import TheVisionView from '../../platform/TheVisionView';
import VoiceControl from '../../../VoiceControl';
import WealthTimeline from '../../../WealthTimeline';

// Context Imports
import { AIContext } from '../../../../context/AIContext';
import { DataContext } from '../../../../context/DataContext';

// Data Imports
import * as accessLogsData from '../../../../data/accessLogs';
import * as adminAuditTrailsData from '../../../../data/admin/auditTrails';
import * as adminIndexData from '../../../../data/admin/index';
import * as adminRolesAndPermissionsData from '../../../../data/admin/rolesAndPermissions';
import * as adminUserProfilesData from '../../../../data/admin/userProfiles';
import * as anomaliesData from '../../../../data/anomalies';
import * as apiStatusData from '../../../../data/apiStatus';
import * as assetsData from '../../../../data/assets';
import * as auditTrailsData from '../../../../data/auditTrails';
import * as budgetsData from '../../../../data/budgets';
import * as complianceCasesData from '../../../../data/complianceCases';
import * as constitutionalArticlesData from '../../../../data/constitutionalArticles';
import * as corporatePayrollData from '../../../../data/corporate/payrollData';
import * as corporateCardsData from '../../../../data/corporateCards';
import * as corporateTransactionsData from '../../../../data/corporateTransactions';
import * as counterpartiesData from '../../../../data/counterparties';
import * as creditFactorsData from '../../../../data/creditFactors';
import * as creditScoreData from '../../../../data/creditScore';
import * as cryptoAssetsData from '../../../../data/cryptoAssets';
import * as financialGoalsData from '../../../../data/financialGoals';
import * as fraudCasesData from '../../../../data/fraudCases';
import * as impactInvestmentsData from '../../../../data/impactInvestments';
import * as dataIndex from '../../../../data/index';
import * as integrationData from '../../../../data/integrationData';
import * as invoicesData from '../../../../data/invoices';
import * as marketMoversData from '../../../../data/marketMovers';
import * as megadashboardAnalyticsIndexData from '../../../data/analytics/index';
import * as predictiveModelsData from '../../../data/analytics/predictiveModels';
import * as riskScoresData from '../../../data/analytics/riskScores';
import * as megadashboardData from '../../../../data/megadashboard';
import * as mlModelsData from '../../../../data/mlModels';
import * as mockData from '../../../../data/mockData';
import * as notificationsData from '../../../../data/notifications';
import * as paymentOperationsData from '../../../../data/paymentOperations';
import *s paymentOrdersData from '../../../../data/paymentOrders';
import * as paywallData from '../../../../data/paywallData';
import * as platformCrmData from '../../../../data/platform/crmData';
import * as platformErpData from '../../../../data/platform/erpData';
import * as platformHrisData from '../../../../data/platform/hrisData';
import * as platformIndexData from '../../../../data/platform/index';
import * as platformLmsData from '../../../../data/platform/lmsData';
import * as platformMlModelsData from '../../../../data/platform/mlModels';
import * as platformPaywallData from '../../../../data/platform/paywallData';
import * as platformProjectsData from '../../../../data/platform/projectsData';
import * as platformReportsData from '../../../../data/platform/reports';
import * as platformSdkVersionsData from '../../../../data/platform/sdkVersions';
import * as platformSocialData from '../../../../data/platform/socialData';
import * as platformWebhooksData from '../../../../data/platform/webhooks';
import * as reportsData from '../../../../data/reports';
import * as rewardItemsData from '../../../../data/rewardItems';
import * as rewardPointsData from '../../../../data/rewardPoints';
import * as rolesAndPermissionsData from '../../../../data/rolesAndPermissions';
import * as savingsGoalsData from '../../../../data/savingsGoals';
import * as sdkVersionsData from '../../../../data/sdkVersions';
import * as subscriptionsData from '../../../../data/subscriptions';
import * as transactionsData from '../../../../data/transactions';
import * as upcomingBillsData from '../../../../data/upcomingBills';
import * as userProfilesData from '../../../../data/userProfiles';
import * as webhooksData from '../../../../data/webhooks';

// Type Imports
import * as AiTypes from '../../../../types/ai';
import * as CorporateTypes from '../../../../types/corporate';
import * as CreditTypes from '../../../../types/credit';
import * as CryptoTypes from '../../../../types/crypto';
import * as DashboardTypes from '../../../../types/dashboard';
import * as GamificationTypes from '../../../../types/gamification';
import * as GeneralTypes from '../../../../types'; // From types/index.ts is already covered by types/
import * as AiModelTypes from '../../../../types/models/ai/index';
import * as AiGoalPlanStep from '../../../../types/models/ai/ai-goal-plan-step';
import * as AiGoalPlan from '../../../../types/models/ai/ai-goal-plan';
import * as AiInsight from '../../../../types/models/ai/ai-insight';
import * as AiPlanStep from '../../../../types/models/ai/ai-plan-step';
import * as AiPlan from '../../../../types/models/ai/ai-plan';
import * as AiQuestion from '../../../../types/models/ai/ai-question';
import * as DetectedSubscription from '../../../../types/models/ai/detected-subscription';
import * as MarketplaceProduct from '../../../../types/models/ai/marketplace-product';
import * as MlModel from '../../../../types/models/ai/ml-model';
import * as QuantumWeaverState from '../../../../types/models/ai/quantum-weaver-state';
import * as AuditModelTypes from '../../../../types/models/audit/index';
import * as AuditTrail from '../../../../types/models/audit/audit-trail';
import * as LogEntry from '../../../../types/models/audit/log-entry';
import * as AuthModelTypes from '../../../../types/models/auth/index';
import * as Credentials from '../../../../types/models/auth/credentials';
import * as Token from '../../../../types/models/auth/token';
import * as CommonModelTypes from '../../../../types/models/common/index';
import * as ApiError from '../../../../types/models/common/api-error';
import * as CurrencyCode from '../../../../types/models/common/currency-code';
import * as IsoDateString from '../../../../types/models/common/iso-date-string';
import * as Pagination from '../../../../types/models/common/pagination';
import * as SortOrder from '../../../../types/models/common/sort-order';
import * as Timestamp from '../../../../types/models/common/timestamp';
import * as Url from '../../../../types/models/common/url';
import * as Uuid from '../../../../types/models/common/uuid';
import * as CorporateModelTypes from '../../../../types/models/corporate/index';
import * as AccessLog from '../../../../types/models/corporate/access-log';
import * as AnomalyEntityType from '../../../../types/models/corporate/anomaly-entity-type';
import * as AnomalySeverity from '../../../../types/models/corporate/anomaly-severity';
import * as AnomalyStatus from '../../../../types/models/corporate/anomaly-status';
import * as ComplianceCase from '../../../../types/models/corporate/compliance-case';
import *s ComplianceRule from '../../../../types/models/corporate/compliance-rule';
import * as CorporateCardControls from '../../../../types/models/corporate/corporate-card-controls';
import * as CorporateCard from '../../../../types/models/corporate/corporate-card';
import * as CorporateTransactionSummary from '../../../../types/models/corporate/corporate-transaction-summary';
import * as CorporateTransaction from '../../../../types/models/corporate/corporate-transaction';
import * as Counterparty from '../../../../types/models/corporate/counterparty';
import * as FinancialAnomaly from '../../../../types/models/corporate/financial-anomaly';
import * as FraudCase from '../../../../types/models/corporate/fraud-case';
import * as InvoiceStatus from '../../../../types/models/corporate/invoice-status';
import * as Invoice from '../../../../types/models/corporate/invoice';
import * as PaymentOrderStatus from '../../../../types/models/corporate/payment-order-status';
import * as PaymentOrder from '../../../../types/models/corporate/payment-order';
import * as Payroll from '../../../../types/models/corporate/payroll';
import * as CreditModelTypes from '../../../../types/models/credit/index';
import * as CreditFactor from '../../../../types/models/credit/credit-factor';
import * as CreditScore from '../../../../types/models/credit/credit-score';
import * as CryptoModelTypes from '../../../../types/models/crypto/index';
import * as CryptoAsset from '../../../../types/models/crypto/crypto-asset';
import * as CryptoWallet from '../../../../types/models/crypto/crypto-wallet';
import * as NftAsset from '../../../../types/models/crypto/nft-asset';
import * as PaymentOperationStatus from '../../../../types/models/crypto/payment-operation-status';
import * as PaymentOperation from '../../../../types/models/crypto/payment-operation';
import * as VirtualCard from '../../../../types/models/crypto/virtual-card';
import * as DashboardModelTypes from '../../../../types/models/dashboard/index';
import * as DynamicKpi from '../../../../types/models/dashboard/dynamic-kpi';
import * as NexusGraphData from '../../../../types/models/dashboard/nexus-graph-data';
import * as NexusLink from '../../../../types/models/dashboard/nexus-link';
import * as NexusNode from '../../../../types/models/dashboard/nexus-node';
import * as DeviceModelTypes from '../../../../types/models/device/index';
import * as DeviceInfo from '../../../../types/models/device/device-info';
import * as DocumentsModelTypes from '../../../../types/models/documents/index';
import * as DocumentMetadata from '../../../../types/models/documents/document-metadata';
import *s UploadedFile from '../../../../types/models/documents/uploaded-file';
import * as GamificationModelTypes from '../../../../types/models/gamification/index';
import * as GamificationState from '../../../../types/models/gamification/gamification-state';
import * as RewardItem from '../../../../types/models/gamification/reward-item';
import * as RewardPoints from '../../../../types/models/gamification/reward-points';
import * as GeoModelTypes from '../../../../types/models/geo/index';
import * as Address from '../../../../types/models/geo/address';
import * as Location from '../../../../types/models/geo/location';
import * as ModelsIndex from '../../../../types/models/index';
import * as IntegrationModelTypes from '../../../../types/models/integration/index';
import *s CodeSnippet from '../../../../types/models/integration/code-snippet';
import * as IntegrationPlatform from '../../../../types/models/integration/integration-platform';
import * as UseCase from '../../../../types/models/integration/use-case';
import * as MegadashboardModelTypes from '../../../../types/models/megadashboard';
import * as PaywallModelTypes from '../../../../types/models/paywall/index';
import * as FeatureDetails from '../../../../types/models/paywall/feature-details';
import * as PersonalModelTypes from '../../../../types/models/personal/index';
import * as Asset from '../../../../types/models/personal/asset';
import * as BudgetCategory from '../../../../types/models/personal/budget-category';
import * as FinancialGoal from '../../../../types/models/personal/financial-goal';
import * as InvestmentPortfolioType from '../../../../types/models/personal/investment-portfolio';
import * as LinkedAccount from '../../../../types/models/personal/linked-account';
import * as Loan from '../../../../types/models/personal/loan';
import * as RealEstateAsset from '../../../../types/models/personal/real-estate-asset';
import * as SavingsGoal from '../../../../types/models/personal/savings-goal';
import * as Subscription from '../../../../types/models/personal/subscription';
import * as Transaction from '../../../../types/models/personal/transaction';
import * as UpcomingBill from '../../../../types/models/personal/upcoming-bill';
import * as PlatformModelTypes from '../../../../types/models/platform/index';
import * as ConstitutionalArticle from '../../../../types/models/platform/constitutional-article';
import * as Course from '../../../../types/models/platform/course';
import * as Employee from '../../../../types/models/platform/employee';
import * as Project from '../../../../types/models/platform/project';
import * as ReportingModelTypes from '../../../../types/models/reporting/index';
import * as ReportParameters from '../../../../types/models/reporting/report-parameters';
import * as Report from '../../../../types/models/reporting/report';
import * as SdkModelTypes from '../../../../types/models/sdk/index';
import * as SdkConfig from '../../../../types/models/sdk/sdk-config';
import * as SdkVersion from '../../../../types/models/sdk/sdk-version';
import * as SecurityModelTypes from '../../../../types/models/security/index';
import * as MfaOptions from '../../../../types/models/security/mfa-options';
import * as Permission from '../../../../types/models/security/permission';
import * as Role from '../../../../types/models/security/role';
import * as SystemModelTypes from '../../../../types/models/system/index';
import * as ApiProvider from '../../../../types/models/system/api-provider';
import * as ApiStatus from '../../../../types/models/system/api-status';
import * as MarketMover from '../../../../types/models/system/market-mover';
import * as Notification from '../../../../types/models/system/notification';
import * as UiModelTypes from '../../../../types/models/ui/index';
import * as IllusionType from '../../../../types/models/ui/illusion-type';
import * as ViewModel from '../../../../types/models/ui/view';
import * as WeaverStage from '../../../../types/models/ui/weaver-stage';
import * as UserModelTypes from '../../../../types/models/user/index';
import * as Preferences from '../../../../types/models/user/preferences';
import * as Profile from '../../../../types/models/user/profile';
import * as Session from '../../../../types/models/user/session';
import * as WebhooksModelTypes from '../../../../types/models/webhooks/index';
import * as WebhookEvent from '../../../../types/models/webhooks/webhook-event';
import * as WebhookPayload from '../../../../types/models/webhooks/webhook-payload';
import * as WebhookSubscription from '../../../../types/models/webhooks/webhook-subscription';
import * as PersonalTypes from '../../../../types/personal';
import * as SystemTypes from '../../../../types/system';
import * as UiTypes from '../../../../types/ui';

// =====================================================================================================================
// END: Automatically added imports
// =====================================================================================================================

// --- Mock Data (can be replaced by DataContext or API calls) ---
const sentimentTrendData = [
    { name: 'Jan', positive: 85, neutral: 5, negative: 10, total: 100 },
    { name: 'Feb', positive: 88, neutral: 4, negative: 8, total: 100 },
    { name: 'Mar', positive: 82, neutral: 3, negative: 15, total: 100 },
    { name: 'Apr', positive: 90, neutral: 5, negative: 5, total: 100 },
    { name: 'May', positive: 92, neutral: 4, negative: 4, total: 100 },
    { name: 'Jun', positive: 91, neutral: 3, negative: 6, total: 100 },
];

const sentimentDistribution = [
    { name: 'Positive', value: 75, color: '#10b981' },
    { name: 'Neutral', value: 15, color: '#eab308' },
    { name: 'Negative', value: 10, color: '#ef4444' },
];

const emergingTopics = [
    { id: '1', topic: 'Mobile App Speed', sentiment: 'Negative', volume: 125, keywords: ['slow loading', 'app crash', 'unresponsive UI'] },
    { id: '2', topic: 'New Savings Feature', sentiment: 'Positive', volume: 350, keywords: ['great rates', 'easy to use', 'high yield'] },
    { id: '3', topic: 'Customer Support Wait Times', sentiment: 'Negative', volume: 88, keywords: ['long waits', 'unhelpful agents', 'chat bot issues'] },
    { id: '4', topic: 'Fraud Alert System', sentiment: 'Neutral', volume: 50, keywords: ['false positives', 'effective notifications', 'security concerns'] },
    { id: '5', topic: 'International Transfer Fees', sentiment: 'Negative', volume: 150, keywords: ['expensive', 'hidden fees', 'better alternatives'] },
    { id: '6', topic: 'Investment Portfolio UI', sentiment: 'Positive', volume: 200, keywords: ['intuitive', 'modern design', 'data visualization'] },
];

const sentimentByChannelData = [
    { channel: 'Social Media', positive: 65, neutral: 15, negative: 20 },
    { channel: 'Customer Support', positive: 80, neutral: 10, negative: 10 },
    { channel: 'Product Reviews', positive: 70, neutral: 20, negative: 10 },
    { channel: 'News & Media', positive: 50, neutral: 30, negative: 20 },
    { channel: 'Forum Discussions', positive: 55, neutral: 25, negative: 20 },
];

export const SentimentAnalysisView: React.FC = () => {
    const { aiInsights, generateAIInsight } = useContext(AIContext) || {}; // Safely access AIContext
    const { data } = useContext(DataContext) || {}; // Safely access DataContext

    const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
    const [sentimentKPIData, setSentimentKPIData] = useState<DashboardModelTypes.DynamicKpi.DynamicKpi | null>(null);

    useEffect(() => {
        // Simulate fetching a dynamic KPI
        const fetchKpi = async () => {
            // In a real app, this would be an API call
            const kpi: DashboardModelTypes.DynamicKpi.DynamicKpi = {
                id: 'sentiment_kpi',
                name: 'Sentiment Shift Alert',
                value: '-5%',
                unit: 'change',
                trend: 'down',
                timestamp: new Date().toISOString(),
                description: 'Overall sentiment dipped 5% this week due to recent app performance complaints.',
                insightId: 'AI_SENTIMENT_DIP_123',
            };
            setSentimentKPIData(kpi);
        };
        fetchKpi();
    }, []);

    const handleGenerateInsight = (context: string) => {
        if (generateAIInsight) {
            generateAIInsight(`Analyze sentiment data for: ${context}`);
        }
    };

    const overallPositiveSentiment = sentimentDistribution.find(d => d.name === 'Positive')?.value || 0;
    const overallNegativeSentiment = sentimentDistribution.find(d => d.name === 'Negative')?.value || 0;
    const emergingNegativeTopicsCount = emergingTopics.filter(t => t.sentiment === 'Negative').length;
    const sourcesAnalyzed = '1.2M'; // Mock value, could come from data.megadashboard.analytics.dataLakes or similar

    return (
        <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-6">
                <FaSmile className="inline-block mr-3 text-yellow-400" /> AI-Powered Sentiment Analysis
            </h1>

            {/* Overall Sentiment KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="text-center bg-gray-800 p-6 rounded-lg shadow-lg">
                    <FaSmile className="text-5xl text-green-400 mx-auto mb-3" />
                    <p className="text-4xl font-bold text-green-400">{overallPositiveSentiment}%</p>
                    <p className="text-sm text-gray-400 mt-2">Overall Positive Sentiment</p>
                </Card>
                <Card className="text-center bg-gray-800 p-6 rounded-lg shadow-lg">
                    <FaFrown className="text-5xl text-red-400 mx-auto mb-3" />
                    <p className="text-4xl font-bold text-red-400">{overallNegativeSentiment}%</p>
                    <p className="text-sm text-gray-400 mt-2">Overall Negative Sentiment</p>
                </Card>
                <Card className="text-center bg-gray-800 p-6 rounded-lg shadow-lg">
                    <FaLightbulb className="text-5xl text-blue-400 mx-auto mb-3" />
                    <p className="text-4xl font-bold text-white">{emergingNegativeTopicsCount}</p>
                    <p className="text-sm text-gray-400 mt-2">Emerging Negative Topics</p>
                </Card>
                <Card className="text-center bg-gray-800 p-6 rounded-lg shadow-lg">
                    <FaChartLine className="text-5xl text-purple-400 mx-auto mb-3" />
                    <p className="text-4xl font-bold text-white">{sourcesAnalyzed}</p>
                    <p className="text-sm text-gray-400 mt-2">Sources Analyzed (24h)</p>
                </Card>
            </div>

            {/* AI Advisor & Dynamic KPI Integration */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <AIWrapper title="AI Sentiment Advisor" description="Get proactive recommendations based on sentiment trends.">
                    <AIAdvisorView
                        persona="Marketing Analyst"
                        context="customer sentiment"
                        onProvideFeedback={() => alert('Feedback sent to AI.')}
                        initialQuery="What are the key drivers of recent sentiment changes?"
                    />
                </AIWrapper>

                <Card title="Sentiment Dynamic KPI" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    {sentimentKPIData ? (
                        <DynamicKpiLoader
                            kpi={sentimentKPIData}
                            isLoading={false}
                            error={null}
                            onDrillDown={() => alert(`Drilling down into ${sentimentKPIData.name}`)}
                        />
                    ) : (
                        <p className="text-gray-400">Loading dynamic KPI...</p>
                    )}
                    <div className="mt-4 flex justify-end">
                        <AIDynamicKpiButton kpiName="Sentiment Shift" onAction={() => handleGenerateInsight("Dynamic KPI Sentiment Shift")} />
                    </div>
                </Card>
            </div>

            {/* Sentiment Trend Chart */}
            <Card title="Sentiment Trend (Last 6 Months)" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={sentimentTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <XAxis dataKey="name" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" unit="%" />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563', borderRadius: '8px' }}
                                 labelStyle={{ color: '#fff' }} itemStyle={{ color: '#ccc' }} />
                        <Legend wrapperStyle={{ paddingTop: '10px' }} />
                        <Line type="monotone" dataKey="positive" name="Positive" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                        <Line type="monotone" dataKey="neutral" name="Neutral" stroke="#eab308" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                        <Line type="monotone" dataKey="negative" name="Negative" stroke="#ef4444" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                    </LineChart>
                </ResponsiveContainer>
                <button
                    onClick={() => handleGenerateInsight("Overall Sentiment Trend")}
                    className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md flex items-center justify-center"
                >
                    <FaRobot className="mr-2" /> Get AI Insight on Trend
                </button>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Sentiment Distribution Pie Chart */}
                <Card title="Current Sentiment Distribution" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={sentimentDistribution}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                                {sentimentDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563', borderRadius: '8px' }}
                                     labelStyle={{ color: '#fff' }} itemStyle={{ color: '#ccc' }} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>

                {/* Sentiment by Channel Bar Chart / Table */}
                <Card title="Sentiment by Communication Channel" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Channel</th>
                                    <th scope="col" className="px-6 py-3 text-green-400">Positive (%)</th>
                                    <th scope="col" className="px-6 py-3 text-yellow-400">Neutral (%)</th>
                                    <th scope="col" className="px-6 py-3 text-red-400">Negative (%)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sentimentByChannelData.map((data, index) => (
                                    <tr key={index} className="border-b border-gray-800 hover:bg-gray-800/50">
                                        <td className="px-6 py-4 font-medium text-white">{data.channel}</td>
                                        <td className="px-6 py-4 text-green-400">{data.positive}</td>
                                        <td className="px-6 py-4 text-yellow-400">{data.neutral}</td>
                                        <td className="px-6 py-4 text-red-400">{data.negative}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>


            {/* AI-Detected Emerging Topics */}
            <Card title="AI-Detected Emerging Topics & Keywords" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th scope="col" className="px-6 py-3">Topic</th>
                                <th scope="col" className="px-6 py-3">Sentiment</th>
                                <th scope="col" className="px-6 py-3">Mention Volume</th>
                                <th scope="col" className="px-6 py-3">Keywords</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {emergingTopics.map((topic) => (
                                <React.Fragment key={topic.id}>
                                    <tr className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer" onClick={() => setSelectedTopic(selectedTopic === topic.id ? null : topic.id)}>
                                        <td className="px-6 py-4 font-medium text-white">{topic.topic}</td>
                                        <td className="px-6 py-4">
                                            <span className={
                                                topic.sentiment === 'Positive' ? 'text-green-400' :
                                                topic.sentiment === 'Negative' ? 'text-red-400' : 'text-yellow-400'
                                            }>{topic.sentiment}</span>
                                        </td>
                                        <td className="px-6 py-4">{topic.volume}</td>
                                        <td className="px-6 py-4">
                                            {topic.keywords.slice(0, 2).join(', ')}
                                            {topic.keywords.length > 2 && '...'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleGenerateInsight(`Detailed analysis for topic: ${topic.topic}`); }}
                                                className="text-blue-500 hover:text-blue-400 text-sm mr-2"
                                            >
                                                <FaRobot className="inline mr-1" /> AI Analyze
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); alert(`View details for ${topic.topic}`); }}
                                                className="text-indigo-500 hover:text-indigo-400 text-sm"
                                            >
                                                <FaFilter className="inline mr-1" /> Drill Down
                                            </button>
                                        </td>
                                    </tr>
                                    {selectedTopic === topic.id && (
                                        <tr className="bg-gray-800/70">
                                            <td colSpan={5} className="px-6 py-4 text-gray-300">
                                                <h4 className="font-semibold mb-2">Detailed Keywords for "{topic.topic}":</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {topic.keywords.map((keyword, kwIndex) => (
                                                        <span key={kwIndex} className="bg-gray-700 text-gray-200 text-xs px-2 py-1 rounded-full">
                                                            {keyword}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* AI Insights Display */}
            <Card title="AI-Generated Sentiment Insights" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <AIInsights category="Sentiment Analysis" onRefresh={() => handleGenerateInsight("General Sentiment Insights")} />
                {aiInsights && aiInsights.length > 0 ? (
                    <div className="mt-4 space-y-3">
                        {aiInsights.map((insight: AiInsight.AiInsight, index: number) => (
                            <div key={index} className="bg-gray-700 p-3 rounded-md border border-gray-600">
                                <p className="text-sm text-blue-300 font-semibold">{insight.title}</p>
                                <p className="text-sm text-gray-300 mt-1">{insight.summary}</p>
                                <p className="text-xs text-gray-400 mt-2">Source: {insight.source} | Date: {new Date(insight.timestamp).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-400 text-sm">No new AI insights available for sentiment analysis. Click "Get AI Insight" buttons to generate.</p>
                )}
            </Card>

            {/* Integration with User Insights for targeted action */}
            <Card title="User Segment Sentiment Breakdown" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <p className="text-gray-400 mb-4">
                    Analyze sentiment across different user demographics or segments to identify key pain points and opportunities.
                </p>
                <div className="flex items-center space-x-4 mb-4">
                    <FaUsers className="text-blue-400 text-2xl" />
                    <select className="bg-gray-700 text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>All Users</option>
                        <option>High Net Worth Individuals</option>
                        <option>Small Business Owners</option>
                        <option>Mobile App Users</option>
                        <option>New Customers (Last 30 Days)</option>
                    </select>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md">Apply Filter</button>
                </div>
                {/* Placeholder for segmented sentiment data visualization */}
                <div className="h-48 bg-gray-700 rounded-md flex items-center justify-center text-gray-500 text-lg">
                    [Sentiment Data Visualization for Selected Segment - e.g., a bar chart or word cloud]
                </div>
            </Card>

            {/* Link to other relevant analytics views */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Explore Predictive Models" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <p className="text-gray-400 mb-4">
                        Dive deeper into models that predict future sentiment shifts or impact of product changes.
                    </p>
                    <a href="#" onClick={() => alert('Navigating to Predictive Models View')} className="text-blue-500 hover:underline flex items-center">
                        <FaChartLine className="mr-2" /> Go to Predictive Models
                    </a>
                </Card>
                <Card title="Review Risk Scoring" className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <p className="text-gray-400 mb-4">
                        Understand how negative sentiment might correlate with reputational or financial risk scores.
                    </p>
                    <a href="#" onClick={() => alert('Navigating to Risk Scoring View')} className="text-blue-500 hover:underline flex items-center">
                        <FaShoppingCart className="mr-2" /> Go to Risk Scoring
                    </a>
                </Card>
            </div>
        </div>
    );
};

export default SentimentAnalysisView;