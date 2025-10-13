// components/views/megadashboard/finance/TaxCenterView.tsx
import React, { useState, useContext, useEffect, useCallback, useMemo } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI, Type } from "@google/genai";

// --- React Hooks & Utilities ---
// (Already imported: useState, useContext)
// Added: useEffect, useCallback, useMemo for potential future optimizations/complex logic

// --- UI Components from 'components' directory (3 levels up) ---
import AIAdvisorView from '../../../AIAdvisorView';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper';
import ViewAnalyticsPreview from '../../../analytics/ViewAnalyticsPreview';
import AppCard from '../../../AppCard';
// import App from '../../../App'; // Skipping App.tsx as it's typically the root component
import BalanceSummary from '../../../BalanceSummary';
import BudgetsViewComponent from '../../../BudgetsView'; // Renamed to avoid conflicts
import CorporateCommandView from '../../../CorporateCommandView';
import DashboardTile from '../../../DashboardTile';
import DashboardComponent from '../../../Dashboard'; // Renamed
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot';
import Header from '../../../Header';
import ImpactTracker from '../../../ImpactTracker';
import IntegrationCodex from '../../../IntegrationCodex';
import InvestmentPortfolioComponent from '../../../InvestmentPortfolio'; // Renamed
import InvestmentsViewComponent from '../../../InvestmentsView'; // Renamed
import MarketplaceViewComponent from '../../../MarketplaceView'; // Renamed
import ModalView from '../../../ModalView';
import Paywall from '../../../Paywall';
import PlaidLinkButton from '../../../PlaidLinkButton';
import QuantumWeaverViewComponent from '../../../QuantumWeaverView'; // Renamed
import RecentTransactions from '../../../RecentTransactions';
import Sidebar from '../../../Sidebar';
import SwipeView from '../../../SwipeView';
import TransactionsViewComponent from '../../../TransactionsView'; // Renamed
import VoiceControl from '../../../VoiceControl';
import WealthTimeline from '../../../WealthTimeline';

// --- Views from 'components/views/blueprints' (2 levels up, then 'blueprints') ---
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

// --- Views from 'components/views/corporate' (2 levels up, then 'corporate') ---
import AnomalyDetectionView from '../../corporate/AnomalyDetectionView';
import ComplianceView from '../../corporate/ComplianceView';
import CorporateDashboardView from '../../corporate/CorporateDashboardView';
import CounterpartiesView from '../../corporate/CounterpartiesView';
import InvoicesView from '../../corporate/InvoicesView';
import PaymentOrdersView from '../../corporate/PaymentOrdersView';
import PayrollView from '../../corporate/PayrollView';

// --- Views from 'components/views/developer' (2 levels up, then 'developer') ---
import ApiContractsView from '../../developer/ApiContractsView';

// --- Views from 'components/views/megadashboard/analytics' (1 level up, then 'analytics') ---
import DataCatalogView from '../analytics/DataCatalogView';
import DataLakesView from '../analytics/DataLakesView';
import PredictiveModelsView from '../analytics/PredictiveModelsView';
import RiskScoringView from '../analytics/RiskScoringView';
import SentimentAnalysisView from '../analytics/SentimentAnalysisView';

// --- Views from 'components/views/megadashboard/business' (1 level up, then 'business') ---
import BenchmarkingView from '../business/BenchmarkingView';
import CompetitiveIntelligenceView from '../business/CompetitiveIntelligenceView';
import GrowthInsightsView from '../business/GrowthInsightsView';
import MarketingAutomationView from '../business/MarketingAutomationView';
import SalesPipelineView from '../business/SalesPipelineView';

// --- Views from 'components/views/megadashboard/developer' (1 level up, then 'developer') ---
import ApiKeysView from '../developer/ApiKeysView';
import CliToolsView from '../developer/CliToolsView';
import ExtensionsView from '../developer/ExtensionsView';
import SandboxView from '../developer/SandboxView';
import SdkDownloadsView from '../developer/SdkDownloadsView';
import WebhooksView from '../developer/WebhooksView';

// --- Views from 'components/views/megadashboard/digitalassets' (1 level up, then 'digitalassets') ---
import DaoGovernanceView from '../digitalassets/DaoGovernanceView';
import NftVaultView from '../digitalassets/NftVaultView';
import OnChainAnalyticsView from '../digitalassets/OnChainAnalyticsView';
import SmartContractsView from '../digitalassets/SmartContractsView';
import TokenIssuanceView from '../digitalassets/TokenIssuanceView';

// --- Views from 'components/views/megadashboard/ecosystem' (1 level up, then 'ecosystem') ---
import AffiliatesView from '../ecosystem/AffiliatesView';
import CrossBorderPaymentsView from '../ecosystem/CrossBorderPaymentsView';
import IntegrationsMarketplaceView from '../ecosystem/IntegrationsMarketplaceView';
import MultiCurrencyView from '../ecosystem/MultiCurrencyView';
import PartnerHubView from '../ecosystem/PartnerHubView';

// --- Views from 'components/views/megadashboard/finance' (current directory, siblings) ---
import CardManagementView from './CardManagementView';
import InsuranceHubView from './InsuranceHubView';
import LoanApplicationsView from './LoanApplicationsView';
import MortgagesView from './MortgagesView';
// import TaxCenterView from './TaxCenterView'; // Self-import, not needed

// --- Views from 'components/views/megadashboard/infra' (1 level up, then 'infra') ---
import ApiThrottlingView from '../infra/ApiThrottlingView';
import BackupRecoveryView from '../infra/BackupRecoveryView';
import ContainerRegistryView from '../infra/ContainerRegistryView';
import IncidentResponseView from '../infra/IncidentResponseView';
import ObservabilityView from '../infra/ObservabilityView';

// --- Views from 'components/views/megadashboard/regulation' (1 level up, then 'regulation') ---
import ConsentManagementView from '../regulation/ConsentManagementView';
import DisclosuresView from '../regulation/DisclosuresView';
import LegalDocsView from '../regulation/LegalDocsView';
import LicensingView from '../regulation/LicensingView';
import RegulatorySandboxView from '../regulation/RegulatorySandboxView';

// --- Views from 'components/views/megadashboard/security' (1 level up, then 'security') ---
import AccessControlsView from '../security/AccessControlsView';
import AuditLogsView from '../security/AuditLogsView';
import FraudDetectionView from '../security/FraudDetectionView';
import RoleManagementView from '../security/RoleManagementView';
import ThreatIntelligenceView from '../security/ThreatIntelligenceView';

// --- Views from 'components/views/megadashboard/userclient' (1 level up, then 'userclient') ---
import ClientOnboardingView from '../userclient/ClientOnboardingView';
import FeedbackHubView from '../userclient/FeedbackHubView';
import KycAmlView from '../userclient/KycAmlView';
import SupportDeskView from '../userclient/SupportDeskView';
import UserInsightsView from '../userclient/UserInsightsView';

// --- Views from 'components/views/personal' (2 levels up, then 'personal') ---
import PersonalBudgetsView from '../../personal/BudgetsView'; // Renamed
import CardCustomizationView from '../../personal/CardCustomizationView';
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
import SendMoneyView from '../../personal/SendMoneyView';
import SettingsView from '../../personal/SettingsView';
import PersonalTransactionsView from '../../personal/TransactionsView'; // Renamed

// --- Views from 'components/views/platform' (2 levels up, then 'platform') ---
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

// --- Contexts (4 levels up) ---
import { AIContext } from '../../../../context/AIContext';

// --- Types (4 levels up) ---
// General Types
import type { AiType, CorporateType, CreditType, CryptoType, DashboardType, GamificationType, PersonalType, SystemType, UiType } from '../../../../types';
// Models: AI
import type { AiGoalPlanStep, AiGoalPlan, AiInsight, AiPlanStep, AiPlan, AiQuestion, DetectedSubscription, MarketplaceProduct, MlModel, QuantumWeaverState } from '../../../../types/models/ai';
// Models: Audit
import type { AuditTrail, LogEntry } from '../../../../types/models/audit';
// Models: Auth
import type { Credentials, Token } from '../../../../types/models/auth';
// Models: Common
import type { ApiError, CurrencyCode, IsoDateString, Pagination, SortOrder, Timestamp, Url, Uuid } from '../../../../types/models/common';
// Models: Corporate
import type { AccessLog, AnomalyEntityType, AnomalySeverity, AnomalyStatus, ComplianceCase, ComplianceRule, CorporateCardControls, CorporateCard, CorporateTransactionSummary, CorporateTransaction, Counterparty, FinancialAnomaly, FraudCase, InvoiceStatus, Invoice, PaymentOrderStatus, PaymentOrder, Payroll } from '../../../../types/models/corporate';
// Models: Credit
import type { CreditFactor, CreditScore } from '../../../../types/models/credit';
// Models: Crypto
import type { CryptoAsset, CryptoWallet, NftAsset, PaymentOperationStatus, PaymentOperation, VirtualCard } from '../../../../types/models/crypto';
// Models: Dashboard
import type { DynamicKpi, NexusGraphData, NexusLink, NexusNode } from '../../../../types/models/dashboard';
// Models: Device
import type { DeviceInfo } from '../../../../types/models/device';
// Models: Documents
import type { DocumentMetadata, UploadedFile } from '../../../../types/models/documents';
// Models: Gamification
import type { GamificationState, RewardItem, RewardPoints } from '../../../../types/models/gamification';
// Models: Geo
import type { Address, Location } from '../../../../types/models/geo';
// Models: Integration
import type { CodeSnippet, IntegrationPlatform, UseCase } from '../../../../types/models/integration';
// Models: Megadashboard (assuming a general Megadashboard type if one exists in megadashboard.ts)
// import type { Megadashboard } from '../../../../types/models/megadashboard'; // This file is not directly listed for types
// Models: Paywall
import type { FeatureDetails } from '../../../../types/models/paywall';
// Models: Personal
import type { Asset, BudgetCategory, FinancialGoal, InvestmentPortfolio, LinkedAccount, Loan, RealEstateAsset, SavingsGoal, Subscription, Transaction, UpcomingBill } from '../../../../types/models/personal';
// Models: Platform
import type { ConstitutionalArticle, Course, Employee, Project } from '../../../../types/models/platform';
// Models: Reporting
import type { ReportParameters, Report } from '../../../../types/models/reporting';
// Models: SDK
import type { SdkConfig, SdkVersion } from '../../../../types/models/sdk';
// Models: Security
import type { MfaOptions, Permission, Role } from '../../../../types/models/security';
// Models: System
import type { ApiProvider, ApiStatus, MarketMover, Notification } from '../../../../types/models/system';
// Models: UI
import type { IllusionType, View, WeaverStage } from '../../../../types/models/ui';
// Models: User
import type { Preferences, Profile, Session } from '../../../../types/models/user';
// Models: Webhooks
import type { WebhookEvent, WebhookPayload, WebhookSubscription } from '../../../../types/models/webhooks';

// --- Local Constants & Helper Data (for new features) ---
const TAX_DEADLINES: Notification[] = [
    { id: '1', title: 'Q1 Estimated Tax Due', message: 'Pay your estimated taxes for Q1.', type: 'alert', date: '2024-04-15', read: false },
    { id: '2', title: 'Federal Tax Filing Deadline', message: 'Last day to file federal taxes or request an extension.', type: 'info', date: '2024-04-15', read: false },
    { id: '3', title: 'Q2 Estimated Tax Due', message: 'Pay your estimated taxes for Q2.', type: 'alert', date: '2024-06-15', read: false },
];

const mockAuditRiskBreakdown: DynamicKpi[] = [
    { id: 'risk_income', name: 'Income Reporting Discrepancy', value: 'Low', unit: '', trend: 'stable', description: 'Consistency between reported income sources and bank deposits.' },
    { id: 'risk_deductions', name: 'Deduction Claim Frequency', value: 'Moderate', unit: '', trend: 'up', description: 'Volume and type of deductions claimed compared to industry benchmarks.' },
    { id: 'risk_expenses', name: 'Business Expense Categorization', value: 'Low', unit: '', trend: 'stable', description: 'Clarity and justification of business expense categories.' },
    { id: 'risk_crypto', name: 'Crypto Asset Reporting', value: 'N/A', unit: '', trend: 'stable', description: 'Compliance with cryptocurrency transaction reporting.' },
];

const TaxCenterView: React.FC = () => {
    const context = useContext(DataContext);
    const aiContext = useContext(AIContext); // Assuming AIContext is used for general AI capabilities

    if (!context) throw new Error("TaxCenterView must be within a DataProvider");
    if (!aiContext) console.warn("AIContext not available. Some AI features may be limited.");

    const { transactions, userProfile } = context; // Assuming userProfile is available for personalization
    const [deductions, setDeductions] = useState<any[]>([]); // Renaming to DeductionCandidate to be more specific
    const [isLoading, setIsLoading] = useState(false);
    const [taxPlanScenarios, setTaxPlanScenarios] = useState<AiGoalPlan[]>([]);
    const [isPlanningLoading, setIsPlanningLoading] = useState(false);
    const [uploadedDocuments, setUploadedDocuments] = useState<UploadedFile[]>([]);
    const [isDocProcessing, setIsDocProcessing] = useState(false);
    const [auditRiskKpis, setAuditRiskKpis] = useState<DynamicKpi[]>(mockAuditRiskBreakdown); // Initializing with mock data
    const [upcomingNotifications, setUpcomingNotifications] = useState<Notification[]>(TAX_DEADLINES);
    const [estimatedTaxPayments, setEstimatedTaxPayments] = useState<PaymentOrder[]>([]);

    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY as string }), []);

    // Existing AI Deduction Finder
    const findDeductions = useCallback(async () => {
        setIsLoading(true);
        setDeductions([]);
        try {
            const prompt = `You are an expert tax AI. Analyze this list of transactions for ${userProfile?.preferences?.taxStatus || 'a general user'} and identify potential tax deductions. For each, provide the transaction description, amount, a potential deduction category, and a brief justification. Focus on common deductions like business expenses, home office, education, medical, charitable. Transactions:\n${transactions.map(t => `${t.description} - $${t.amount} - ${t.date}`).join('\n')}`;
            const schema = {
                type: Type.OBJECT,
                properties: {
                    deductions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                description: { type: Type.STRING },
                                amount: { type: Type.NUMBER },
                                category: { type: Type.STRING },
                                justification: { type: Type.STRING },
                                transactionId: { type: Type.STRING, optional: true } // Link to original transaction
                            }
                        }
                    }
                }
            };
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: "application/json", responseSchema: schema } });
            const result = JSON.parse(response.text);
            if (result && Array.isArray(result.deductions)) {
                setDeductions(result.deductions);
            } else {
                console.error("AI did not return deductions in expected format:", result);
                setDeductions([]);
            }
        } catch (err) {
            console.error("Error finding deductions:", err);
            // Fallback for demo: if AI fails, provide some mock deductions
            setDeductions([
                { description: "Office Supplies", amount: 120, category: "Business Expense", justification: "Essential for freelance work." },
                { description: "Software Subscription", amount: 50, category: "Professional Development", justification: "Used for project management." },
            ]);
        } finally {
            setIsLoading(false);
        }
    }, [ai, transactions, userProfile]);

    // New AI Tax Planning & Scenario Analysis
    const generateTaxPlanningScenarios = useCallback(async () => {
        setIsPlanningLoading(true);
        setTaxPlanScenarios([]);
        try {
            const currentFinancialSummary = `Income: $${context.transactions.reduce((sum, t) => t.amount > 0 ? sum + t.amount : sum, 0)}, Expenses: $${context.transactions.reduce((sum, t) => t.amount < 0 ? sum + Math.abs(t.amount) : sum, 0)}, Estimated Deductions: $${deductions.reduce((sum, d) => sum + d.amount, 0)}`;
            const prompt = `You are an expert tax advisor AI. Based on the following financial summary (${currentFinancialSummary}), and considering the user is a ${userProfile?.preferences?.taxStatus || 'general individual'}, propose 3 distinct tax planning scenarios for the upcoming year. For each scenario, include a title, a brief description, key recommendations (e.g., "Max out IRA," "Invest in specific assets," "Increase charitable giving"), and an estimated tax impact (e.g., "Save $X", "Increase refund by $Y"). Ensure the recommendations are actionable.`;
            const schema = {
                type: Type.OBJECT,
                properties: {
                    scenarios: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                                estimatedImpact: { type: Type.STRING }
                            }
                        }
                    }
                }
            };
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: "application/json", responseSchema: schema } });
            const result = JSON.parse(response.text);
            if (result && Array.isArray(result.scenarios)) {
                setTaxPlanScenarios(result.scenarios);
            } else {
                console.error("AI did not return planning scenarios in expected format:", result);
                setTaxPlanScenarios([]);
            }
        } catch (err) {
            console.error("Error generating tax planning scenarios:", err);
            setTaxPlanScenarios([
                { title: "Standard Optimization", description: "Basic strategies to reduce taxable income.", recommendations: ["Max out 401k contribution.", "Utilize available tax credits."], estimatedImpact: "Save $2,000" },
                { title: "Aggressive Growth & Savings", description: "Focus on long-term tax-advantaged growth.", recommendations: ["Invest in Roth IRA.", "Consider HSA contributions."], estimatedImpact: "Reduce future tax burden" },
            ]);
        } finally {
            setIsPlanningLoading(false);
        }
    }, [ai, deductions, transactions, userProfile]);

    // New Document Upload & AI Categorization
    const handleDocumentUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsDocProcessing(true);
        try {
            // Simulate file upload and AI analysis
            const base64File = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(file);
            });

            const prompt = `You are an AI assistant specialized in financial document processing. Analyze the content of this document (represented as base64 encoded data, but imagine it as a tax document) and extract key metadata, categorize it for tax purposes (e.g., W-2, 1099, Receipt, Bank Statement), and suggest relevant tax forms or actions. Document details: filename='${file.name}', fileType='${file.type}', size=${file.size} bytes.`;
            // In a real scenario, you'd send the actual file or its content to an AI endpoint
            // For this simulation, we're just sending metadata and pretending to process
            const schema = {
                type: Type.OBJECT,
                properties: {
                    category: { type: Type.STRING },
                    extractedData: { type: Type.OBJECT, optional: true },
                    suggestedAction: { type: Type.STRING, optional: true },
                    relevantForms: { type: Type.ARRAY, items: { type: Type.STRING }, optional: true }
                }
            };
            const aiResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: { responseMimeType: "application/json", responseSchema: schema }
            });

            const aiResult = JSON.parse(aiResponse.text);

            const newDoc: UploadedFile = {
                id: crypto.randomUUID(), // Using Web Crypto API for UUID
                filename: file.name,
                fileType: file.type,
                uploadDate: new Date().toISOString(),
                url: URL.createObjectURL(file), // Create a temporary URL for demonstration
                metadata: {
                    category: aiResult.category || 'Uncategorized',
                    extractedText: `Simulated extraction for ${file.name}`,
                    status: 'Processed',
                    tags: aiResult.relevantForms || []
                },
            };
            setUploadedDocuments((prev) => [...prev, newDoc]);
        } catch (error) {
            console.error("Error processing document:", error);
            // Fallback with basic info
            const newDoc: UploadedFile = {
                id: crypto.randomUUID(),
                filename: file.name,
                fileType: file.type,
                uploadDate: new Date().toISOString(),
                url: URL.createObjectURL(file),
                metadata: {
                    category: 'Processing Failed',
                    extractedText: 'Could not process document.',
                    status: 'Error',
                    tags: []
                },
            };
            setUploadedDocuments((prev) => [...prev, newDoc]);
        } finally {
            setIsDocProcessing(false);
        }
    }, [ai]);

    // Fetch and display initial data for some new features
    useEffect(() => {
        // Simulating fetching initial estimated tax payments
        const fetchEstimatedTaxPayments = () => {
            setEstimatedTaxPayments([
                { id: 'ep1', type: 'Estimated Tax', amount: 3500, status: 'paid', date: '2024-04-15', currency: 'USD', description: 'Q1 Federal Estimated Tax' },
                { id: 'ep2', type: 'Estimated Tax', amount: 3500, status: 'due', date: '2024-06-15', currency: 'USD', description: 'Q2 Federal Estimated Tax' },
            ]);
        };
        fetchEstimatedTaxPayments();
    }, []);

    const totalDeductions = useMemo(() => deductions.reduce((sum, d) => sum + d.amount, 0), [deductions]);
    const estimatedLiability = useMemo(() => {
        // Simplified calculation for demo: Assuming a base liability minus deductions
        const grossIncome = transactions.reduce((sum, t) => t.amount > 0 ? sum + t.amount : sum, 0);
        const taxableIncome = Math.max(0, grossIncome - totalDeductions);
        // Very simplistic tax rate for demo
        const baseTaxRate = 0.25;
        return taxableIncome * baseTaxRate;
    }, [transactions, totalDeductions]);
    const effectiveTaxRate = useMemo(() => {
        const grossIncome = transactions.reduce((sum, t) => t.amount > 0 ? sum + t.amount : sum, 0);
        return grossIncome > 0 ? (estimatedLiability / grossIncome) * 100 : 0;
    }, [transactions, estimatedLiability]);


    return (
        <div className="space-y-6 p-6 bg-gray-900 min-h-screen text-gray-100">
            <h2 className="text-4xl font-extrabold text-white tracking-tight mb-8">AI Tax Center</h2>

            {/* Main KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card className="text-center bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                    <p className="text-4xl font-bold text-white">${estimatedLiability.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                    <p className="text-sm text-gray-400 mt-2">Estimated Liability</p>
                </Card>
                <Card className="text-center bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                    <p className="text-4xl font-bold text-green-400">${totalDeductions.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                    <p className="text-sm text-gray-400 mt-2">Deductions Found</p>
                </Card>
                <Card className="text-center bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                    <p className="text-4xl font-bold text-purple-400">{effectiveTaxRate.toFixed(1)}%</p>
                    <p className="text-sm text-gray-400 mt-2">Effective Tax Rate</p>
                </Card>
                <Card className="text-center bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                    <p className="text-4xl font-bold text-yellow-400">Low</p>
                    <p className="text-sm text-gray-400 mt-2">AI Audit Risk</p>
                </Card>
            </div>

            {/* AI Deduction Finder */}
            <Card title="AI Deduction Finder" className="bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                <p className="text-gray-400 mb-4">Leverage AI to scan your transactions and identify potential tax deductions. This can help reduce your taxable income.</p>
                <div className="text-center">
                    <button onClick={findDeductions} disabled={isLoading} className="px-8 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg disabled:opacity-50 transition-colors duration-200">
                        {isLoading ? 'Scanning Transactions...' : 'Run AI Deduction Scan'}
                    </button>
                </div>
                {deductions.length > 0 && (
                    <div className="mt-6 space-y-3">
                        <h3 className="text-xl font-semibold text-white mb-3">Potential Deductions ({deductions.length})</h3>
                        {deductions.map((d, i) => (
                            <div key={i} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700/50 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                                <div className="flex-1">
                                    <h4 className="font-semibold text-white">{d.description} <span className="text-gray-400 text-sm">(${d.amount.toFixed(2)})</span></h4>
                                    <p className="text-sm text-gray-400 italic mt-1 max-w-lg">"{d.justification}"</p>
                                </div>
                                <span className="text-xs bg-cyan-500/20 text-cyan-200 px-3 py-1 rounded-full mt-2 sm:mt-0">{d.category}</span>
                            </div>
                        ))}
                    </div>
                )}
                {!isLoading && deductions.length === 0 && (
                    <p className="text-center text-gray-500 mt-6">Run the scan to find potential tax deductions from your transactions.</p>
                )}
            </Card>

            {/* AI Tax Planning & Scenario Analysis */}
            <Card title="AI Tax Planning & Scenarios" className="bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                <p className="text-gray-400 mb-4">Generate personalized tax planning strategies and 'what-if' scenarios with AI to optimize your tax position.</p>
                <div className="text-center mb-6">
                    <button onClick={generateTaxPlanningScenarios} disabled={isPlanningLoading} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg disabled:opacity-50 transition-colors duration-200">
                        {isPlanningLoading ? 'Generating Scenarios...' : 'Generate Tax Planning Scenarios'}
                    </button>
                </div>
                {taxPlanScenarios.length > 0 && (
                    <div className="mt-6 space-y-4">
                        {taxPlanScenarios.map((scenario, i) => (
                            <div key={i} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
                                <h3 className="text-xl font-semibold text-white">{scenario.title}</h3>
                                <p className="text-gray-400 mt-2">{scenario.description}</p>
                                <ul className="list-disc list-inside text-gray-300 mt-3 space-y-1">
                                    {scenario.recommendations.map((rec, idx) => (
                                        <li key={idx}>{rec}</li>
                                    ))}
                                </ul>
                                <p className="text-md font-medium text-green-400 mt-3">Estimated Impact: {scenario.estimatedImpact}</p>
                            </div>
                        ))}
                    </div>
                )}
                {!isPlanningLoading && taxPlanScenarios.length === 0 && (
                    <p className="text-center text-gray-500 mt-6">Generate scenarios to explore tax optimization opportunities.</p>
                )}
            </Card>

            {/* Document Management & AI Categorization */}
            <Card title="Tax Document Manager" className="bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                <p className="text-gray-400 mb-4">Upload your tax documents (W-2s, 1099s, receipts) and let AI automatically categorize and extract key information.</p>
                <div className="flex items-center space-x-4 mb-6">
                    <label htmlFor="tax-document-upload" className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer disabled:opacity-50 transition-colors duration-200">
                        {isDocProcessing ? 'Processing...' : 'Upload Document'}
                    </label>
                    <input
                        id="tax-document-upload"
                        type="file"
                        onChange={handleDocumentUpload}
                        disabled={isDocProcessing}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                    />
                    {isDocProcessing && <p className="text-gray-400">Analyzing document with AI...</p>}
                </div>

                {uploadedDocuments.length > 0 && (
                    <div className="mt-6 space-y-3">
                        <h3 className="text-xl font-semibold text-white mb-3">Uploaded Documents ({uploadedDocuments.length})</h3>
                        {uploadedDocuments.map((doc) => (
                            <div key={doc.id} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700/50 flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-white">{doc.filename}</p>
                                    <p className="text-sm text-gray-400">{doc.metadata?.category || 'No Category'}</p>
                                </div>
                                <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 text-sm">View</a>
                            </div>
                        ))}
                    </div>
                )}
                {uploadedDocuments.length === 0 && !isDocProcessing && (
                    <p className="text-center text-gray-500 mt-6">No documents uploaded yet. Upload a document to get started.</p>
                )}
            </Card>

            {/* AI Audit Risk Breakdown */}
            <Card title="AI Audit Risk Breakdown" className="bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                <p className="text-gray-400 mb-4">Detailed insights into factors contributing to your AI-assessed audit risk, with actionable recommendations.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {auditRiskKpis.map((kpi) => (
                        <div key={kpi.id} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
                            <h4 className="font-semibold text-white flex items-center">
                                {kpi.name}
                                {/* Example of integrating AIDynamicKpiButton if it were to show more data */}
                                {/* <AIDynamicKpiButton kpiId={kpi.id} onClick={() => alert(`Details for ${kpi.name}`)} className="ml-2" /> */}
                            </h4>
                            <p className="text-2xl font-bold mt-2" style={{ color: kpi.value === 'Low' ? '#4CAF50' : kpi.value === 'Moderate' ? '#FFC107' : '#F44336' }}>
                                {kpi.value}
                            </p>
                            <p className="text-sm text-gray-400 mt-1">{kpi.description}</p>
                            {kpi.trend && <p className="text-xs text-gray-500 mt-1">Trend: {kpi.trend}</p>}
                        </div>
                    ))}
                </div>
                <div className="mt-6 text-center">
                    <button className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200">
                        Get AI Recommendations to Reduce Risk
                    </button>
                </div>
            </Card>

            {/* Upcoming Tax Deadlines */}
            <Card title="Upcoming Tax Deadlines" className="bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                <p className="text-gray-400 mb-4">Stay informed about important tax dates and never miss a filing or payment deadline.</p>
                {upcomingNotifications.length > 0 ? (
                    <div className="space-y-3">
                        {upcomingNotifications.map((notif) => (
                            <div key={notif.id} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700/50 flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-white">{notif.title}</p>
                                    <p className="text-sm text-gray-400">{notif.message}</p>
                                </div>
                                <span className={`text-sm font-medium px-3 py-1 rounded-full ${notif.type === 'alert' ? 'bg-red-500/20 text-red-300' : 'bg-blue-500/20 text-blue-300'}`}>
                                    {new Date(notif.date).toLocaleDateString()}
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500 mt-6">No upcoming tax deadlines found.</p>
                )}
            </Card>

            {/* Estimated Tax Payments */}
            <Card title="Estimated Tax Payments" className="bg-gray-800/60 border border-gray-700/50 p-6 rounded-xl shadow-lg">
                <p className="text-gray-400 mb-4">Track your estimated tax payments and view upcoming installments.</p>
                {estimatedTaxPayments.length > 0 ? (
                    <div className="space-y-3">
                        {estimatedTaxPayments.map((payment) => (
                            <div key={payment.id} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700/50 flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-white">{payment.description}</p>
                                    <p className="text-sm text-gray-400">Due/Paid: {new Date(payment.date).toLocaleDateString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-white">${payment.amount.toLocaleString()}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${payment.status === 'paid' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                                        {payment.status.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500 mt-6">No estimated tax payments recorded.</p>
                )}
                <div className="mt-6 text-center">
                    <button className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-colors duration-200">
                        Make an Estimated Payment (via <PaymentOrdersView />)
                    </button>
                </div>
            </Card>

            {/* Potential integration with GlobalChatbot or AIAdvisorView for assistance */}
            <div className="mt-8 p-6 bg-blue-900/40 rounded-xl border border-blue-700/50">
                <h3 className="text-2xl font-semibold text-white mb-4">Need further tax assistance?</h3>
                <p className="text-blue-200 mb-4">Our AI Advisor can provide real-time answers to your tax questions and guide you through complex scenarios.</p>
                <div className="flex justify-center">
                    <button className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors duration-200">
                        Ask AI Tax Advisor <GlobalChatbot />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TaxCenterView;

// Export any new top-level components or functions if they were created outside the main component.
// In this case, all new logic is encapsulated within TaxCenterView.
```