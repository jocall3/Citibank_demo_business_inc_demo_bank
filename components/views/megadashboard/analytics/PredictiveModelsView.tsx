import React, { useContext, useState, useMemo, useCallback, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, AreaChart, Area, CartesianGrid } from 'recharts';
import { MLModel } from '../../../../types'; // This path implies types/index.ts re-exports MLModel
import { GoogleGenAI } from "@google/genai";

// === NEW IMPORTS FROM THE PROVIDED TREE ===

// React Hooks are already handled by the above
// import { useCallback, useEffect } from 'react'; // Already included above

// Core UI Components from the `components` directory (relative to components/views/megadashboard/analytics)
import AIAdvisorView from '../../../AIAdvisorView';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper';
import ViewAnalyticsPreview from '../../analytics/ViewAnalyticsPreview';
import AppCard from '../../../AppCard';
import BalanceSummary from '../../../BalanceSummary';
import DashboardTile from '../../../DashboardTile';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot';
import Header from '../../../Header';
import ImpactTracker from '../../../ImpactTracker';
import IntegrationCodex from '../../../IntegrationCodex';
import InvestmentPortfolio from '../../../InvestmentPortfolio';
import ModalView from '../../../ModalView';
import Paywall from '../../../Paywall';
import PlaidLinkButton from '../../../PlaidLinkButton';
import RecentTransactions from '../../../RecentTransactions';
import Sidebar from '../../../Sidebar';
import SwipeView from '../../../SwipeView';
import VoiceControl from '../../../VoiceControl';
import WealthTimeline from '../../../WealthTimeline';

// Views from `components/views` subdirectories, relevant to analytics or megadashboard context
import DataCatalogView from './DataCatalogView';
import DataLakesView from './DataLakesView';
import RiskScoringView from './RiskScoringView';
import SentimentAnalysisView from './SentimentAnalysisView';
import { AnomalyDetectionView } from '../../corporate/AnomalyDetectionView';
import { CorporateDashboardView } from '../../corporate/CorporateDashboardView';
import { FinancialGoalsView } from '../../personal/FinancialGoalsView';
import { RewardsHubView } from '../../personal/RewardsHubView';
import { ApiKeysView } from '../developer/ApiKeysView';
import { DaoGovernanceView } from '../digitalassets/DaoGovernanceView';
import { AffiliatesView } from '../ecosystem/AffiliatesView';
import { CardManagementView } from '../finance/CardManagementView';
import { ObservabilityView } from '../infra/ObservabilityView';
import { ConsentManagementView } from '../regulation/ConsentManagementView';
import { FraudDetectionView } from '../security/FraudDetectionView';
import { UserInsightsView } from '../userclient/UserInsightsView';
// A representative selection of other complex views, not all as the list is too long for direct use
import { AdaptiveUITailorView } from '../../blueprints/AdaptiveUITailorView';
import { DemoBankAIPlatformView } from '../../platform/DemoBankAIPlatformView';
import { MetaDashboardView } from '../../platform/MetaDashboardView';

// Contexts
import { AIContext } from '../../../../context/AIContext';

// Data sources from the `data` directory
import { predictiveModels as allPredictiveModelsData } from '../../../../data/megadashboard/analytics/predictiveModels';
import { riskScores as allRiskScoresData } from '../../../../data/megadashboard/analytics/riskScores';
import { anomalies as allAnomaliesData } from '../../../../data/anomalies';
import { auditTrails as allAuditTrailsData } from '../../../../data/auditTrails';
import { apiStatus as systemApiStatusData } from '../../../../data/apiStatus';
import { mlModels as platformMlModelsData } from '../../../../data/platform/mlModels'; // Alias to distinguish from context.mlModels
import { userProfiles as allUserProfilesData } from '../../../../data/userProfiles';
import { notifications as allNotificationsData } from '../../../../data/notifications';
import { transactions as allTransactionsData } from '../../../../data/transactions';
import { corporateTransactions as allCorporateTransactionsData } from '../../../../data/corporateTransactions';
import { fraudCases as allFraudCasesData } from '../../../../data/fraudCases';
import { complianceCases as allComplianceCasesData } from '../../../../data/complianceCases';
import { reports as allReportsData } from '../../../../data/reports';
import { accessLogs as allAccessLogsData } from '../../../../data/accessLogs';
import { marketMovers as allMarketMoversData } from '../../../../data/marketMovers';
import { corporateCards as allCorporateCardsData } from '../../../../data/corporateCards';
import { budgets as allBudgetsData } from '../../../../data/budgets';
import { cryptoAssets as allCryptoAssetsData } from '../../../../data/cryptoAssets';
import { financialGoals as allFinancialGoalsData } from '../../../../data/financialGoals';
import { invoices as allInvoicesData } from '../../../../data/invoices';
import { paymentOrders as allPaymentOrdersData } from '../../../../data/paymentOrders';
import { rewardItems as allRewardItemsData } from '../../../../data/rewardItems';
import { subscriptions as allSubscriptionsData } from '../../../../data/subscriptions';
import { upcomingBills as allUpcomingBillsData } from '../../../../data/upcomingBills';


// All relevant Types from `types/models` (ordered alphabetically by subfolder)
import { AIGoalPlanStep } from '../../../../types/models/ai/ai-goal-plan-step';
import { AIGoalPlan } from '../../../../types/models/ai/ai-goal-plan';
import { AIInsight } from '../../../../types/models/ai/ai-insight';
import { AIPlanStep } from '../../../../types/models/ai/ai-plan-step';
import { AIPlan } from '../../../../types/models/ai/ai-plan';
import { AIQuestion } from '../../../../types/models/ai/ai-question';
import { DetectedSubscription } from '../../../../types/models/ai/detected-subscription';
import { MarketplaceProduct } from '../../../../types/models/ai/marketplace-product';
import { QuantumWeaverState } from '../../../../types/models/ai/quantum-weaver-state';

import { AuditTrail } from '../../../../types/models/audit/audit-trail';
import { LogEntry } from '../../../../types/models/audit/log-entry';

import { Credentials } from '../../../../types/models/auth/credentials';
import { Token } from '../../../../types/models/auth/token';

import { ApiError } from '../../../../types/models/common/api-error';
import { CurrencyCode } from '../../../../types/models/common/currency-code';
import { IsoDateString } from '../../../../types/models/common/iso-date-string';
import { Pagination } from '../../../../types/models/common/pagination';
import { SortOrder } from '../../../../types/models/common/sort-order';
import { Timestamp } from '../../../../types/models/common/timestamp';
import { Url } from '../../../../types/models/common/url';
import { Uuid } from '../../../../types/models/common/uuid';

import { AccessLog } from '../../../../types/models/corporate/access-log';
import { AnomalyEntityType } from '../../../../types/models/corporate/anomaly-entity-type';
import { AnomalySeverity } from '../../../../types/models/corporate/anomaly-severity';
import { AnomalyStatus } from '../../../../types/models/corporate/anomaly-status';
import { ComplianceCase } from '../../../../types/models/corporate/compliance-case';
import { ComplianceRule } from '../../../../types/models/corporate/compliance-rule';
import { CorporateCardControls } from '../../../../types/models/corporate/corporate-card-controls';
import { CorporateCard } from '../../../../types/models/corporate/corporate-card';
import { CorporateTransactionSummary } from '../../../../types/models/corporate/corporate-transaction-summary';
import { CorporateTransaction } from '../../../../types/models/corporate/corporate-transaction';
import { Counterparty } from '../../../../types/models/corporate/counterparty';
import { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import { FraudCase } from '../../../../types/models/corporate/fraud-case';
import { InvoiceStatus } from '../../../../types/models/corporate/invoice-status';
import { Invoice } from '../../../../types/models/corporate/invoice';
import { PaymentOrderStatus } from '../../../../types/models/corporate/payment-order-status';
import { PaymentOrder } from '../../../../types/models/corporate/payment-order';
import { Payroll } from '../../../../types/models/corporate/payroll';

import { CreditFactor } from '../../../../types/models/credit/credit-factor';
import { CreditScore } from '../../../../types/models/credit/credit-score';

import { CryptoAsset } from '../../../../types/models/crypto/crypto-asset';
import { CryptoWallet } from '../../../../types/models/crypto/crypto-wallet';
import { NftAsset } from '../../../../types/models/crypto/nft-asset';
import { PaymentOperationStatus } from '../../../../types/models/crypto/payment-operation-status';
import { PaymentOperation } from '../../../../types/models/crypto/payment-operation';
import { VirtualCard } from '../../../../types/models/crypto/virtual-card';

import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { NexusGraphData } from '../../../../types/models/dashboard/nexus-graph-data';
import { NexusLink } from '../../../../types/models/dashboard/nexus-link';
import { NexusNode } from '../../../../types/models/dashboard/nexus-node';

import { DeviceInfo } from '../../../../types/models/device/device-info';

import { DocumentMetadata } from '../../../../types/models/documents/document-metadata';
import { UploadedFile } from '../../../../types/models/documents/uploaded-file';

import { GamificationState } from '../../../../types/models/gamification/gamification-state';
import { RewardItem } from '../../../../types/models/gamification/reward-item';
import { RewardPoints } from '../../../../types/models/gamification/reward-points';

import { Address } from '../../../../types/models/geo/address';
import { Location } from '../../../../types/models/geo/location';

import { CodeSnippet } from '../../../../types/models/integration/code-snippet';
import { IntegrationPlatform } from '../../../../types/models/integration/integration-platform';
import { UseCase } from '../../../../types/models/integration/use-case';

import { Megadashboard } from '../../../../types/models/megadashboard';

import { FeatureDetails } from '../../../../types/models/paywall/feature-details';

import { Asset } from '../../../../types/models/personal/asset';
import { BudgetCategory } from '../../../../types/models/personal/budget-category';
import { FinancialGoal } from '../../../../types/models/personal/financial-goal';
import { InvestmentPortfolio } from '../../../../types/models/personal/investment-portfolio';
import { LinkedAccount } from '../../../../types/models/personal/linked-account';
import { Loan } from '../../../../types/models/personal/loan';
import { RealEstateAsset } from '../../../../types/models/personal/real-estate-asset';
import { SavingsGoal } from '../../../../types/models/personal/savings-goal';
import { Subscription } from '../../../../types/models/personal/subscription';
import { Transaction } from '../../../../types/models/personal/transaction';
import { UpcomingBill } from '../../../../types/models/personal/upcoming-bill';

import { ConstitutionalArticle } from '../../../../types/models/platform/constitutional-article';
import { Course } from '../../../../types/models/platform/course';
import { Employee } from '../../../../types/models/platform/employee';
import { Project } from '../../../../types/models/platform/project';

import { Report } from '../../../../types/models/reporting/report';
import { ReportParameters } from '../../../../types/models/reporting/report-parameters';

import { SdkConfig } from '../../../../types/models/sdk/sdk-config';
import { SdkVersion } from '../../../../types/models/sdk/sdk-version';

import { MfaOptions } from '../../../../types/models/security/mfa-options';
import { Permission } from '../../../../types/models/security/permission';
import { Role } from '../../../../types/models/security/role';

import { ApiProvider } from '../../../../types/models/system/api-provider';
import { ApiStatus } from '../../../../types/models/system/api-status';
import { MarketMover } from '../../../../types/models/system/market-mover';
import { Notification } from '../../../../types/models/system/notification';

import { IllusionType } from '../../../../types/models/ui/illusion-type';
import { View } from '../../../../types/models/ui/view';
import { WeaverStage } from '../../../../types/models/ui/weaver-stage';

import { UserPreferences } from '../../../../types/models/user/preferences';
import { UserProfile } from '../../../../types/models/user/profile';
import { UserSession } from '../../../../types/models/user/session';

import { WebhookEvent } from '../../../../types/models/webhooks/webhook-event';
import { WebhookPayload } from '../../../../types/models/webhooks/webhook-payload';
import { WebhookSubscription } from '../../../../types/models/webhooks/webhook-subscription';

// End of NEW IMPORTS

// Define additional types for local use, like feature importance or drift data
export interface FeatureImportance {
    feature: string;
    importance: number;
}

export interface DriftMetric {
    date: string;
    driftScore: number;
}

export interface ModelDeployment {
    id: Uuid;
    modelId: Uuid;
    version: string;
    deployedBy: string;
    deploymentDate: IsoDateString;
    status: 'Success' | 'Failed' | 'Pending' | 'RolledBack';
    environment: 'Production' | 'Staging';
}

const PredictiveModelsView: React.FC = () => {
    const context = useContext(DataContext);
    const aiContext = useContext(AIContext); // Using AIContext
    if (!context) throw new Error("PredictiveModelsView must be within a DataProvider");
    if (!aiContext) throw new Error("PredictiveModelsView must be within an AIProvider");

    const { mlModels, retrainMlModel, updateMlModel } = context; // Assuming updateMlModel might exist
    const { generateAIInsight } = aiContext; // Assuming an AI context for insights

    const [selectedModel, setSelectedModel] = useState<MLModel | null>(mlModels[0] || null);
    const [aiDocs, setAiDocs] = useState('');
    const [isDocsLoading, setIsDocsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState<React.ReactNode>(null);
    const [modelToCompare, setModelToCompare] = useState<MLModel | null>(null);

    // Mock data for new features
    const mockFeatureImportance: FeatureImportance[] = useMemo(() => ([
        { feature: 'transaction_amount', importance: 0.35 },
        { feature: 'merchant_category', importance: 0.25 },
        { feature: 'transaction_time_of_day', importance: 0.15 },
        { feature: 'user_location', importance: 0.10 },
        { feature: 'previous_transactions_count', importance: 0.08 },
        { feature: 'card_type', importance: 0.07 },
    ]), []);

    const mockDriftData: DriftMetric[] = useMemo(() => ([
        { date: '2023-01-01', driftScore: 0.05 },
        { date: '2023-02-01', driftScore: 0.07 },
        { date: '2023-03-01', driftScore: 0.06 },
        { date: '2023-04-01', driftScore: 0.09 },
        { date: '2023-05-01', driftScore: 0.12 },
        { date: '2023-06-01', driftScore: 0.11 },
    ]), []);

    const mockDeployments: ModelDeployment[] = useMemo(() => ([
        { id: 'dep-1', modelId: 'mlm-1', version: '1.0.1', deployedBy: 'Alice', deploymentDate: '2023-06-01', status: 'Success', environment: 'Production' },
        { id: 'dep-2', modelId: 'mlm-1', version: '1.0.0', deployedBy: 'Bob', deploymentDate: '2023-05-15', status: 'RolledBack', environment: 'Production' },
        { id: 'dep-3', modelId: 'mlm-2', version: '2.1.0', deployedBy: 'Charlie', deploymentDate: '2023-06-05', status: 'Success', environment: 'Staging' },
    ]), []);

    const generateDocs = async (model: MLModel) => {
        setAiDocs('');
        setIsDocsLoading(true);
        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            // Enhanced prompt for more comprehensive documentation
            const prompt = `Generate a brief, professional and technical documentation entry for this machine learning model, suitable for MLOps engineers. 
            Include:
            1. Short description.
            2. Primary use case.
            3. Key features.
            4. Input features and their expected types (mock if not specified).
            5. Output (prediction type).
            6. Metrics to monitor (e.g., accuracy, precision, recall, F1, latency, data drift).
            7. Any known limitations or biases.
            Model details: Name=${model.name}, Version=${model.version}, Accuracy=${model.accuracy}%, Status=${model.status}.`;
            const result = await ai.getGenerativeModel({model: 'gemini-pro'}).generateContent(prompt); // Changed to gemini-pro for better text generation
            const response = await result.response;
            setAiDocs(response.text || "Could not generate documentation.");
        } catch(err) {
            console.error("Error generating AI docs:", err);
            setAiDocs("Could not generate documentation. Please check API key and network connection.");
        } finally {
            setIsDocsLoading(false);
        }
    };

    const StatusBadge: React.FC<{ status: MLModel['status'] }> = ({ status }) => {
        const colors = {
            'Production': 'bg-green-500/20 text-green-300',
            'Staging': 'bg-cyan-500/20 text-cyan-300',
            'Training': 'bg-yellow-500/20 text-yellow-300 animate-pulse',
            'Archived': 'bg-gray-500/20 text-gray-300',
            'Error': 'bg-red-500/20 text-red-300 animate-pulse',
        };
        return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status]}`}>{status}</span>;
    };

    const handleDeployModel = useCallback((modelId: Uuid, version: string, environment: 'Production' | 'Staging') => {
        setModalContent(
            <div className="p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Confirm Deployment</h3>
                <p className="text-gray-300 mb-4">Are you sure you want to deploy model <span className="font-bold">{selectedModel?.name} v{version}</span> to {environment}?</p>
                <div className="flex justify-end gap-3">
                    <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-700">Cancel</button>
                    <button
                        onClick={() => {
                            // Simulate deployment logic
                            console.log(`Deploying model ${modelId} v${version} to ${environment}`);
                            if (selectedModel) {
                                // Update model status or add a new deployment entry
                                // For simplicity, we'll just log and close the modal
                                const updatedModel: MLModel = { ...selectedModel, status: 'Production', version: version };
                                // In a real app, you'd call an API to update the model
                                updateMlModel && updateMlModel(updatedModel);
                                setSelectedModel(updatedModel);
                            }
                            setIsModalOpen(false);
                        }}
                        className="px-4 py-2 bg-green-600 rounded-md hover:bg-green-700"
                    >
                        Deploy
                    </button>
                </div>
            </div>
        );
        setIsModalOpen(true);
    }, [selectedModel, updateMlModel]);

    const handleRollbackModel = useCallback((deploymentId: Uuid) => {
        setModalContent(
            <div className="p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Confirm Rollback</h3>
                <p className="text-gray-300 mb-4">Are you sure you want to roll back to a previous deployment? This will revert the model in production.</p>
                <div className="flex justify-end gap-3">
                    <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-700">Cancel</button>
                    <button
                        onClick={() => {
                            // Simulate rollback logic
                            console.log(`Rolling back deployment ${deploymentId}`);
                            if (selectedModel) {
                                // Find previous version, update model status
                                const previousDeployment = mockDeployments.find(d => d.id !== deploymentId && d.modelId === selectedModel.id && d.status === 'Success' && d.environment === 'Production');
                                if (previousDeployment) {
                                    const updatedModel: MLModel = { ...selectedModel, status: 'Production', version: previousDeployment.version };
                                    updateMlModel && updateMlModel(updatedModel);
                                    setSelectedModel(updatedModel);
                                }
                            }
                            setIsModalOpen(false);
                        }}
                        className="px-4 py-2 bg-red-600 rounded-md hover:bg-red-700"
                    >
                        Rollback
                    </button>
                </div>
            </div>
        );
        setIsModalOpen(true);
    }, [selectedModel, updateMlModel, mockDeployments]);

    // Overall Model Health KPIs
    const totalModels = mlModels.length;
    const modelsInProduction = mlModels.filter(m => m.status === 'Production').length;
    const avgAccuracy = mlModels.length > 0 ? (mlModels.reduce((sum, m) => sum + m.accuracy, 0) / mlModels.length).toFixed(2) : 'N/A';
    const modelsInTraining = mlModels.filter(m => m.status === 'Training').length;

    const dynamicKpis: DynamicKpi[] = useMemo(() => ([
        { id: 'kpi-1', name: 'Total Models', value: totalModels.toString(), unit: '', change: 5, changeType: 'increase', description: 'Total models registered' },
        { id: 'kpi-2', name: 'Models in Production', value: modelsInProduction.toString(), unit: '', change: 2, changeType: 'increase', description: 'Models actively serving predictions' },
        { id: 'kpi-3', name: 'Avg. Accuracy', value: avgAccuracy, unit: '%', change: 0.5, changeType: 'increase', description: 'Average accuracy across all production models' },
        { id: 'kpi-4', name: 'Models in Training', value: modelsInTraining.toString(), unit: '', change: 1, changeType: 'decrease', description: 'Models currently undergoing training' },
        { id: 'kpi-5', name: 'Avg. Data Drift Score', value: '0.08', unit: '', change: 0.01, changeType: 'increase', description: 'Average data drift across active models' },
    ]), [totalModels, modelsInProduction, avgAccuracy, modelsInTraining]);

    const handleGenerateAIInsight = useCallback(async (contextualPrompt: string) => {
        if (generateAIInsight) {
            await generateAIInsight(contextualPrompt);
        }
    }, [generateAIInsight]);

    useEffect(() => {
        if (selectedModel) {
            setAiDocs(''); // Clear docs when model changes
        }
    }, [selectedModel]);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Predictive Models Hub (MLOps)</h2>
            <p className="text-gray-400">Manage, monitor, and deploy your machine learning models with advanced analytics and AI insights.</p>

            {/* Overall MLOps Dashboard KPIs */}
            <Card title="MLOps Overview">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {dynamicKpis.map(kpi => (
                        <AIDynamicKpiButton key={kpi.id} kpi={kpi} onClick={() => console.log(`KPI clicked: ${kpi.name}`)} />
                    ))}
                    {/* Add a placeholder for AI Insights related to overall health */}
                    <DashboardTile title="Overall Model Health Advice">
                        <button
                            onClick={() => handleGenerateAIInsight("Provide an overview analysis of the current MLOps model health based on the displayed KPIs, highlighting potential risks or opportunities for improvement.")}
                            className="text-xs px-3 py-1 bg-violet-600 hover:bg-violet-700 rounded-lg text-white"
                        >
                            Get AI Health Report
                        </button>
                        <AIInsights className="mt-2 text-sm max-h-24 overflow-y-auto" />
                    </DashboardTile>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2">
                    <Card title="Model Registry">
                         <div className="space-y-2 max-h-96 overflow-y-auto">
                            {mlModels.map(model => (
                                <button
                                    key={model.id}
                                    onClick={() => setSelectedModel(model)}
                                    className={`w-full text-left p-3 rounded-lg border-l-4 transition-colors flex justify-between items-center ${selectedModel?.id === model.id ? 'bg-cyan-500/20 border-cyan-400' : 'bg-gray-800/50 border-transparent hover:bg-gray-700/50'}`}
                                >
                                    <div>
                                        <p className="font-semibold text-white">{model.name} <span className="font-mono text-sm text-gray-400">v{model.version}</span></p>
                                        <p className="text-xs text-gray-400">Accuracy: {model.accuracy}%</p>
                                    </div>
                                    <StatusBadge status={model.status} />
                                </button>
                            ))}
                        </div>
                    </Card>

                    <Card title="Model Comparison" className="mt-6">
                        <p className="text-sm text-gray-400 mb-3">Select two models to compare their performance history.</p>
                        <select
                            className="w-full p-2 bg-gray-700 rounded-md text-white mb-3"
                            value={modelToCompare?.id || ''}
                            onChange={(e) => setModelToCompare(mlModels.find(m => m.id === e.target.value) || null)}
                        >
                            <option value="">Select model for comparison</option>
                            {mlModels.filter(m => m.id !== selectedModel?.id).map(model => (
                                <option key={model.id} value={model.id}>{model.name} v{model.version}</option>
                            ))}
                        </select>
                        {selectedModel && modelToCompare && (
                            <ResponsiveContainer width="100%" height={200}>
                                <LineChart data={selectedModel.performanceHistory.map((history, index) => ({
                                    date: history.date,
                                    [selectedModel.name]: history.accuracy,
                                    [modelToCompare.name]: modelToCompare.performanceHistory[index]?.accuracy || null
                                }))}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                                    <YAxis stroke="#9ca3af" domain={['dataMin - 1', 'dataMax + 1']} unit="%" />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                                    <Legend />
                                    <Line type="monotone" dataKey={selectedModel.name} stroke="#06b6d4" name={selectedModel.name} />
                                    <Line type="monotone" dataKey={modelToCompare.name} stroke="#f97316" name={modelToCompare.name} />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </Card>
                </div>
                <div className="lg:col-span-3">
                    <Card title={selectedModel ? `Performance & Operations: ${selectedModel.name} v${selectedModel.version}` : 'Select a Model'}>
                        {selectedModel ? (
                            <>
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={selectedModel.performanceHistory}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                                    <YAxis stroke="#9ca3af" domain={[ 'dataMin - 1', 'dataMax + 1' ]} unit="%" />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                                    <Legend />
                                    <Line type="monotone" dataKey="accuracy" stroke="#06b6d4" name="Accuracy" />
                                </LineChart>
                            </ResponsiveContainer>
                            <div className="mt-4 grid grid-cols-2 gap-4">
                                <div>
                                    <h4 className="font-semibold text-white mb-2">Feature Importance</h4>
                                    <ResponsiveContainer width="100%" height={150}>
                                        <BarChart data={mockFeatureImportance} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                            <YAxis dataKey="feature" type="category" stroke="#9ca3af" fontSize={12} width={100} />
                                            <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                                            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                                            <Bar dataKey="importance" fill="#8884d8" name="Importance" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white mb-2">Data Drift Score</h4>
                                    <ResponsiveContainer width="100%" height={150}>
                                        <AreaChart data={mockDriftData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                                            <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                                            <YAxis stroke="#9ca3af" domain={[0, 0.2]} />
                                            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                                            <Area type="monotone" dataKey="driftScore" stroke="#ffc658" fill="#ffc658" fillOpacity={0.3} name="Drift Score" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <button onClick={() => generateDocs(selectedModel)} disabled={isDocsLoading} className="text-xs px-3 py-1 bg-gray-600 hover:bg-gray-700 rounded-lg">AI Docs</button>
                                <button onClick={() => retrainMlModel(selectedModel.id)} disabled={selectedModel.status === 'Training'} className="text-xs px-3 py-1 bg-cyan-600 hover:bg-cyan-700 rounded-lg disabled:opacity-50">{selectedModel.status === 'Training' ? 'Training...' : 'Retrain'}</button>
                                <button onClick={() => handleDeployModel(selectedModel.id, '1.0.2', 'Staging')} className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg">Deploy to Staging</button>
                                <button onClick={() => handleDeployModel(selectedModel.id, '1.0.2', 'Production')} className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-lg">Deploy to Prod</button>
                                <button onClick={() => handleRollbackModel(mockDeployments[0].id)} disabled={selectedModel.status !== 'Production'} className="text-xs px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50">Rollback Prod</button>
                            </div>
                            </>
                        ) : (
                            <div className="h-80 flex items-center justify-center text-gray-500">Select a model to see its details and performance.</div>
                        )}
                    </Card>
                </div>
            </div>

            {(isDocsLoading || aiDocs) && (
                <Card title="AI-Generated Documentation">
                    {isDocsLoading ? <p>Generating...</p> : <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">{aiDocs}</pre>}
                </Card>
            )}

            {selectedModel && (
                <Card title="Model Audit Trail & Deployments">
                    <p className="text-sm text-gray-400 mb-4">Recent activities for {selectedModel.name} v{selectedModel.version}.</p>
                    <div className="space-y-3">
                        {mockDeployments.filter(d => d.modelId === selectedModel.id).map(deployment => (
                            <div key={deployment.id} className="bg-gray-800/50 p-3 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-white">Deployment v{deployment.version} to {deployment.environment}</p>
                                    <p className="text-xs text-gray-400">By {deployment.deployedBy} on {new Date(deployment.deploymentDate).toLocaleDateString()} - Status: <span className={deployment.status === 'Success' ? 'text-green-400' : 'text-red-400'}>{deployment.status}</span></p>
                                </div>
                                {deployment.environment === 'Production' && deployment.status === 'Success' && (
                                    <button onClick={() => handleRollbackModel(deployment.id)} className="text-xs px-2 py-1 bg-red-700 hover:bg-red-800 rounded-md">Rollback</button>
                                )}
                            </div>
                        ))}
                        {allAuditTrailsData.filter(log => log.entityId === selectedModel.id).slice(0, 5).map(log => (
                            <div key={log.id} className="bg-gray-800/30 p-2 rounded-lg text-xs text-gray-400">
                                <span className="font-mono text-gray-500 mr-2">{new Date(log.timestamp).toLocaleString()}</span>
                                <span className="text-white">{log.action}</span> by {log.userId} on {log.entityType} <span className="font-mono">{log.entityId}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {selectedModel && (
                 <Card title={`AI-Powered Insights for ${selectedModel.name}`}>
                    <p className="text-gray-400 mb-3">Get advanced recommendations and analysis for the selected predictive model.</p>
                    <button
                        onClick={() => handleGenerateAIInsight(`Provide actionable insights and recommendations for the machine learning model named "${selectedModel.name}" with accuracy ${selectedModel.accuracy}%. Consider its status (${selectedModel.status}) and performance history. Suggest next steps for improvement or anomaly detection.`)}
                        className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-lg text-white mb-4"
                    >
                        Generate Model Insights
                    </button>
                    {/* The AIInsights component will display insights managed by AIContext */}
                    <AIInsights className="text-sm max-h-48 overflow-y-auto" />
                </Card>
            )}


            {/* Modal for confirmations or detailed actions */}
            <ModalView isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Model Operation">
                {modalContent}
            </ModalView>
        </div>
    );
};

export default PredictiveModelsView;

// Export any new top-level components or utilities if intended for external use
// For example, if StatusBadge or a new KPI component were defined outside, they would be exported here.
// In this case, StatusBadge is an internal helper, but AIDynamicKpiButton, AIInsights etc. are imported components.
// The new types (FeatureImportance, DriftMetric, ModelDeployment) are already exported above.