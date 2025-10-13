// components/views/megadashboard/business/MarketingAutomationView.tsx
import React, { useContext, useMemo, useState, useEffect, useCallback } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { GoogleGenAI, ModelResponse } from "@google/genai"; // Added ModelResponse

// Import Components relevant to Marketing Automation (using relative paths)
import AIAdvisorView from '../../../AIAdvisorView'; // General AI advice component
import AIDynamicKpiButton from '../../../AIDynamicKpiButton'; // Button to load dynamic KPIs
import AIInsights from '../../../AIInsights'; // AI generated insights component
import AIWrapper from '../../../AIWrapper'; // Wrapper for AI features
import AppCard from '../../../AppCard'; // Generic app card
import DashboardTile from '../../../DashboardTile'; // Generic dashboard tile
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // Loader for dynamic KPIs
import FeatureGuard from '../../../FeatureGuard'; // For conditional feature display
import GlobalChatbot from '../../../GlobalChatbot'; // Global AI chatbot
import ModalView from '../../../ModalView'; // Generic modal
import Paywall from '../../../Paywall'; // For premium features
import Header from '../../../Header'; // Generic header component

// Megadashboard Business Sub-views
import BenchmarkingView from './BenchmarkingView';
import CompetitiveIntelligenceView from './CompetitiveIntelligenceView';
import GrowthInsightsView from './GrowthInsightsView';
import SalesPipelineView from './SalesPipelineView';

// Megadashboard Analytics Sub-views
import DataCatalogView from '../analytics/DataCatalogView';
import PredictiveModelsView from '../analytics/PredictiveModelsView';
import SentimentAnalysisView from '../analytics/SentimentAnalysisView';

// Megadashboard Developer Sub-views (for integrations)
import ApiKeysView from '../../developer/ApiKeysView';
import WebhooksView from '../../developer/WebhooksView';

// Platform Views (AI, CDP, Experimentation, Comms)
import AIAdStudioView from '../../platform/AIAdStudioView';
import DemoBankAIPlatformView from '../../platform/DemoBankAIPlatformView';
import DemoBankMachineLearningView from '../../platform/DemoBankMachineLearningView';
import DemoBankCDPView from '../../platform/DemoBankCDPView';
import DemoBankExperimentationPlatformView from '../../platform/DemoBankExperimentationPlatformView';
import DemoBankCommunicationsView from '../../platform/DemoBankCommunicationsView';


// Data Imports
import { 
    marketingAutomationData, 
    marketingCampaigns as initialMarketingCampaigns, // Rename to avoid conflict with context
    aiInsights as mockAiInsights,
    abTestResults as mockABTestResults,
    audienceSegments as mockAudienceSegments,
    integrationStatus as mockIntegrationStatus,
    campaignSchedule as mockCampaignSchedule,
    marketingGoals as mockMarketingGoals
} from '../../../../data/megadashboard/business'; // Assuming this index.ts exists and exports these mocks

import { mlModels } from '../../../../data/platform/mlModels'; // For ML model insights
import { crmData } from '../../../../data/platform/crmData'; // For customer data integration
import { subscriptions } from '../../../../data/subscriptions'; // For subscription-based marketing
import { anomalies } from '../../../../data/anomalies'; // For detecting marketing anomalies

// Type Imports
import { AiInsight } from '../../../../types/models/ai/ai-insight';
import { MlModel } from '../../../../types/models/ai/ml-model';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import { Subscription } from '../../../../types/models/personal/subscription';
import { Report } from '../../../../types/models/reporting/report';
import { Notification } from '../../../../types/models/system/notification'; // For potential marketing notifications

// Define local interfaces for data not explicitly defined in the provided tree but implied
// These would ideally come from a types/megadashboard/business/marketing.ts or similar
export interface MarketingCampaign {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    status: 'Active' | 'Paused' | 'Completed';
    budget: number;
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    revenueGenerated: number;
    cost: number; // Keep existing cost for consistency
    channel: string;
    audience: string;
    goals: string[];
}

export interface AdCopy {
    id: string;
    productDescription: string;
    generatedCopy: string;
    sentiment: 'Positive' | 'Neutral' | 'Negative';
    performanceScore: number;
}

export interface AudienceSegment {
    id: string;
    name: string;
    description: string;
    size: number;
    demographics: { [key: string]: string };
    conversionRate: number;
    arpu: number; // Average Revenue Per User
}

export interface ABTestResult {
    id: string;
    campaignId: string;
    testName: string;
    variantA: {
        name: string;
        impressions: number;
        clicks: number;
        conversions: number;
    };
    variantB: {
        name: string;
        impressions: number;
        clicks: number;
        conversions: number;
    };
    winner: 'A' | 'B' | 'Tie';
    confidence: number;
}

export interface IntegrationStatus {
    id: string;
    name: string;
    status: 'Connected' | 'Disconnected' | 'Error';
    lastSync: string;
    type: 'CRM' | 'Analytics' | 'Email' | 'Ads';
}

export interface MarketingGoal {
    id: string;
    name: string;
    targetValue: number;
    currentValue: number;
    progress: number; // 0-1
    status: 'On Track' | 'At Risk' | 'Achieved';
}

export interface CampaignScheduleEntry {
    id: string;
    campaignName: string;
    date: string; // YYYY-MM-DD
    eventType: 'Launch' | 'Review' | 'Optimize' | 'End';
    description: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF19A6']; // For pie charts

// Mock data functions if not directly imported from data/megadashboard/business
const getAiInsights = (): AiInsight[] => mockAiInsights || [];
const getABTestResults = (): ABTestResult[] => mockABTestResults || [];
const getAudienceSegments = (): AudienceSegment[] => mockAudienceSegments || [];
const getIntegrationStatus = (): IntegrationStatus[] => mockIntegrationStatus || [];
const getMarketingGoals = (): MarketingGoal[] => mockMarketingGoals || [];
const getCampaignSchedule = (): CampaignScheduleEntry[] => mockCampaignSchedule || [];


export const MarketingAutomationView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("MarketingAutomationView must be within DataProvider");

    // Existing context data
    const { marketingCampaigns: contextMarketingCampaigns } = context;

    // Use a combination of context and potentially local mock data for richer features
    const marketingCampaigns: MarketingCampaign[] = useMemo(() => {
        // If context provides campaigns, use them. Otherwise, fall back to mock data.
        // Also enrich with any properties not present in context if necessary from mock.
        return contextMarketingCampaigns && contextMarketingCampaigns.length > 0
            ? contextMarketingCampaigns.map(c => ({
                ...c,
                // Add default values for new fields if not present in context's campaign type
                id: c.id || Math.random().toString(36).substring(2, 15),
                spend: c.cost, // Assuming spend is equivalent to cost from context
                impressions: c.impressions || Math.floor(Math.random() * 100000),
                clicks: c.clicks || Math.floor(Math.random() * 5000),
                conversions: c.conversions || Math.floor(Math.random() * 500),
                status: c.status || (Math.random() > 0.7 ? 'Active' : 'Completed'),
                budget: c.budget || c.cost * 1.5,
                channel: c.channel || (['Social', 'Search', 'Email', 'Display'])[Math.floor(Math.random() * 4)],
                audience: c.audience || (['Millennials', 'Gen Z', 'High Net Worth', 'SMBs'])[Math.floor(Math.random() * 4)],
                goals: c.goals || (Math.random() > 0.5 ? ['Lead Gen', 'Brand Awareness'] : ['Sales', 'Retention'])
            }))
            : initialMarketingCampaigns; // Fallback to a richer mock if context is sparse
    }, [contextMarketingCampaigns]);

    const [isCopyModalOpen, setCopyModalOpen] = useState(false);
    const [productDesc, setProductDesc] = useState("Our new AI-powered savings tool");
    const [adCopy, setAdCopy] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState<MarketingCampaign | null>(null);

    // New states for extended features
    const [aiMarketingInsights, setAiMarketingInsights] = useState<AiInsight[]>([]);
    const [abTestResults, setAbTestResults] = useState<ABTestResult[]>([]);
    const [audienceSegments, setAudienceSegments] = useState<AudienceSegment[]>([]);
    const [integrations, setIntegrations] = useState<IntegrationStatus[]>([]);
    const [marketingGoals, setMarketingGoals] = useState<MarketingGoal[]>([]);
    const [campaignSchedule, setCampaignSchedule] = useState<CampaignScheduleEntry[]>([]);


    useEffect(() => {
        // Load additional marketing data
        setAiMarketingInsights(getAiInsights());
        setAbTestResults(getABTestResults());
        setAudienceSegments(getAudienceSegments());
        setIntegrations(getIntegrationStatus());
        setMarketingGoals(getMarketingGoals());
        setCampaignSchedule(getCampaignSchedule());
    }, []);

    const kpiData = useMemo(() => {
        if (marketingCampaigns.length === 0) return {
            leads: 0, roas: 0, cpl: 0, cac: 0, clv: 0, engagementRate: 0, conversionRate: 0
        };

        const totalRevenue = marketingCampaigns.reduce((sum, c) => sum + c.revenueGenerated, 0);
        const totalSpend = marketingCampaigns.reduce((sum, c) => sum + c.spend, 0);
        const totalConversions = marketingCampaigns.reduce((sum, c) => sum + c.conversions, 0);
        const totalClicks = marketingCampaigns.reduce((sum, c) => sum + c.clicks, 0);
        const totalImpressions = marketingCampaigns.reduce((sum, c) => sum + c.impressions, 0);

        // Define 'leads' as conversions for simplicity in this context if not distinct
        const totalLeads = totalConversions;

        const roas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
        const cpl = totalLeads > 0 ? totalSpend / totalLeads : 0; // Cost Per Lead
        const cac = totalConversions > 0 ? totalSpend / totalConversions : 0; // Customer Acquisition Cost (assuming conversion = new customer)
        const clv = totalConversions > 0 ? (totalRevenue / totalConversions) * 3 : 0; // Simplified CLV calculation (e.g., avg revenue per customer * 3 periods)
        const engagementRate = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
        const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;

        return {
            leads: totalLeads,
            roas: roas,
            cpl: cpl,
            cac: cac,
            clv: clv,
            engagementRate: engagementRate,
            conversionRate: conversionRate,
        };
    }, [marketingCampaigns]);

    const handleGenerateCopy = async () => {
        setIsLoading(true); setAdCopy(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.VITE_GOOGLE_API_KEY as string }); // Use VITE_ for Vite
            const model = ai.getGenerativeModel({ model: 'gemini-pro' }); // gemini-pro is more robust for text generation

            const prompt = `Generate 3 distinct, concise, and compelling ad copy variations (headlines and short descriptions) for the following product or feature: "${productDesc}".
Each variation should be suitable for a digital advertisement and target a general audience. Format the output as a numbered list, with each item containing a headline and a 1-2 sentence description.`;

            const result = await model.generateContent(prompt);
            const response = result.response;
            const text = response.text();

            setAdCopy(text);
        } catch (err) {
            console.error("Failed to generate ad copy:", err);
            setAdCopy("Failed to generate ad copy. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateInsight = async (topic: string) => {
        setIsLoading(true); // Re-using for this specific AI call, though could have separate state
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.VITE_GOOGLE_API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });

            const prompt = `Based on current marketing trends and campaign data, provide a brief AI-driven insight about "${topic}" for optimizing marketing automation strategies. Limit to 2-3 sentences.`;
            const result = await model.generateContent(prompt);
            const response = result.response;
            const text = response.text();
            alert(`AI Insight for ${topic}: ${text}`); // Display as an alert for simplicity
        } catch (err) {
            console.error("Failed to generate insight:", err);
            alert("Failed to generate AI insight.");
        } finally {
            setIsLoading(false);
        }
    };

    const campaignStatusData = useMemo(() => {
        const statusCounts = marketingCampaigns.reduce((acc, campaign) => {
            acc[campaign.status] = (acc[campaign.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    }, [marketingCampaigns]);


    return (
        <AIWrapper> {/* Wrap the entire view with AIWrapper for potential global AI features */}
            <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100">
                <Header title="Marketing Automation Dashboard" description="Optimize your campaigns and understand customer behavior with AI-powered insights." />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DashboardTile title="Leads Generated" value={kpiData.leads.toLocaleString()} unit="" trend="up" percentage={15} />
                    <DashboardTile title="ROAS" value={kpiData.roas.toFixed(1)} unit="x" trend="up" percentage={10} />
                    <DashboardTile title="Cost Per Lead" value={kpiData.cpl.toFixed(2)} unit="$" trend="down" percentage={5} />
                    <DashboardTile title="Conversion Rate" value={kpiData.conversionRate.toFixed(1)} unit="%" trend="up" percentage={7} />
                    <DashboardTile title="Customer Acquisition Cost" value={kpiData.cac.toFixed(2)} unit="$" trend="down" percentage={3} />
                    <DashboardTile title="Customer Lifetime Value" value={kpiData.clv.toLocaleString(undefined, {style: 'currency', currency: 'USD', maximumFractionDigits: 0})} unit="" trend="up" percentage={12} />
                    <DashboardTile title="Engagement Rate" value={kpiData.engagementRate.toFixed(1)} unit="%" trend="up" percentage={8} />
                </div>

                {/* AI Ad Copy Generator & Ad Studio Link */}
                <Card className="p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold text-white">AI Ad Creative & Copy Studio</h3>
                        <button onClick={() => setCopyModalOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">Generate Ad Copy</button>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">Leverage AI to create compelling ad headlines and descriptions. Access the full Ad Studio for visual creative generation and A/B testing.</p>
                    <div className="flex justify-end mt-4">
                         {/* This could link to the actual AIAdStudioView page */}
                        <a href="/megadashboard/platform/ai-ad-studio" className="px-4 py-2 border border-blue-500 text-blue-500 rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors">Go to AI Ad Studio</a>
                    </div>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Campaign Performance Chart (Existing, but with more data) */}
                    <Card title="Campaign Performance (Revenue vs. Cost)">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={marketingCampaigns} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <XAxis dataKey="name" stroke="#9ca3af" interval={0} angle={-30} textAnchor="end" height={60} />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563' }} />
                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                <Bar dataKey="revenueGenerated" fill="#82ca9d" name="Revenue" />
                                <Bar dataKey="spend" fill="#ef4444" name="Spend" />
                            </BarChart>
                        </ResponsiveContainer>
                    </Card>

                    {/* Marketing Goals Progress */}
                    <Card title="Marketing Goals Overview">
                        <div className="space-y-4">
                            {marketingGoals.length > 0 ? marketingGoals.map(goal => (
                                <div key={goal.id} className="flex items-center space-x-4">
                                    <div className="flex-grow">
                                        <p className="font-semibold text-white">{goal.name}</p>
                                        <div className="w-full bg-gray-700 rounded-full h-2.5">
                                            <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${Math.min(100, goal.progress * 100)}%` }}></div>
                                        </div>
                                    </div>
                                    <p className={`text-sm font-medium ${goal.status === 'Achieved' ? 'text-green-400' : goal.status === 'At Risk' ? 'text-red-400' : 'text-blue-400'}`}>
                                        {Math.round(goal.progress * 100)}% ({goal.status})
                                    </p>
                                </div>
                            )) : <p className="text-gray-500">No marketing goals defined.</p>}
                        </div>
                    </Card>
                </div>

                {/* AI-Powered Marketing Insights */}
                <Card title="AI-Powered Marketing Insights" className="p-6">
                    <p className="text-gray-400 text-sm mb-4">Leverage AI to gain deeper understanding and actionable recommendations for your marketing efforts.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {aiMarketingInsights.length > 0 ? aiMarketingInsights.map((insight, index) => (
                            <div key={insight.id || index} className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                                <h4 className="font-semibold text-blue-400 mb-2 flex items-center">
                                    <LightbulbIcon className="w-5 h-5 mr-2" /> {insight.title}
                                </h4>
                                <p className="text-sm text-gray-300">{insight.description}</p>
                                <button
                                    onClick={() => handleGenerateInsight(insight.title)}
                                    className="mt-3 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-md disabled:opacity-50"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Loading...' : 'Deep Dive (AI)'}
                                </button>
                            </div>
                        )) : (
                            <p className="text-gray-500">No AI insights available. Try generating one for "Campaign Optimization".</p>
                        )}
                        <AIDynamicKpiButton kpiName="Future Trend Analysis" onGenerate={() => handleGenerateInsight("Future Trend Analysis")} isLoading={isLoading} />
                        <DynamicKpiLoader kpi={{ id: 'sentimentKpi', name: 'Overall Sentiment', value: 'Positive', trend: 'up', unit: '' }} />
                    </div>
                </Card>

                {/* Audience Segmentation & CDP Integration */}
                <Card title="Audience Segmentation & CDP Integration" className="p-6">
                    <p className="text-gray-400 text-sm mb-4">Segment your customers for targeted campaigns. Integrated with DemoBank Customer Data Platform.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {audienceSegments.length > 0 ? audienceSegments.map(segment => (
                            <div key={segment.id} className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                                <h4 className="font-semibold text-green-400 mb-2">{segment.name}</h4>
                                <p className="text-sm text-gray-300 mb-2">{segment.description}</p>
                                <p className="text-xs text-gray-400">Size: {segment.size.toLocaleString()}</p>
                                <p className="text-xs text-gray-400">Conversion Rate: {segment.conversionRate.toFixed(2)}%</p>
                                <p className="text-xs text-gray-400">ARPU: ${segment.arpu.toFixed(2)}</p>
                            </div>
                        )) : <p className="text-gray-500">No audience segments defined. Integrate with <DemoBankCDPView /> to start.</p>}
                    </div>
                    <div className="flex justify-end mt-4">
                        <a href="/megadashboard/platform/cdp" className="px-4 py-2 border border-purple-500 text-purple-500 rounded-lg text-sm font-medium hover:bg-purple-900 transition-colors">Manage Segments (CDP)</a>
                    </div>
                </Card>

                {/* A/B Testing Results */}
                <Card title="A/B Testing Dashboard" className="p-6">
                    <p className="text-gray-400 text-sm mb-4">Track the performance of your A/B tests to optimize campaign elements.</p>
                    <div className="space-y-4">
                        {abTestResults.length > 0 ? abTestResults.map(test => (
                            <div key={test.id} className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                                <h4 className="font-semibold text-yellow-400 mb-2">{test.testName} (Campaign: {test.campaignId})</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="font-medium">Variant A: {test.variantA.name}</p>
                                        <p>Impressions: {test.variantA.impressions}</p>
                                        <p>Clicks: {test.variantA.clicks}</p>
                                        <p>Conversions: {test.variantA.conversions}</p>
                                    </div>
                                    <div>
                                        <p className="font-medium">Variant B: {test.variantB.name}</p>
                                        <p>Impressions: {test.variantB.impressions}</p>
                                        <p>Clicks: {test.variantB.clicks}</p>
                                        <p>Conversions: {test.variantB.conversions}</p>
                                    </div>
                                </div>
                                <p className={`mt-3 font-semibold ${test.winner === 'A' || test.winner === 'B' ? 'text-green-400' : 'text-gray-400'}`}>
                                    Winner: {test.winner} (Confidence: {(test.confidence * 100).toFixed(0)}%)
                                </p>
                            </div>
                        )) : <p className="text-gray-500">No A/B test results found. Start new tests with <DemoBankExperimentationPlatformView />.</p>}
                    </div>
                    <div className="flex justify-end mt-4">
                        <a href="/megadashboard/platform/experimentation" className="px-4 py-2 border border-red-500 text-red-500 rounded-lg text-sm font-medium hover:bg-red-900 transition-colors">View Experimentation Platform</a>
                    </div>
                </Card>

                {/* Campaign Schedule/Calendar */}
                <Card title="Upcoming Campaign Schedule" className="p-6">
                    {campaignSchedule.length > 0 ? (
                        <ol className="relative border-s border-gray-700 ml-4">
                            {campaignSchedule.map((event, index) => (
                                <li key={event.id} className="mb-6 ms-6">
                                    <span className="absolute flex items-center justify-center w-6 h-6 bg-blue-900 rounded-full -start-3 ring-8 ring-gray-900">
                                        <CalendarIcon className="w-3 h-3 text-blue-300" />
                                    </span>
                                    <h3 className="flex items-center mb-1 text-lg font-semibold text-white">{event.campaignName} - {event.eventType}</h3>
                                    <time className="block mb-2 text-sm font-normal leading-none text-gray-500">{event.date}</time>
                                    <p className="text-base font-normal text-gray-400">{event.description}</p>
                                </li>
                            ))}
                        </ol>
                    ) : <p className="text-gray-500">No upcoming campaign events scheduled.</p>}
                </Card>


                {/* Marketing Integrations Status */}
                <Card title="Marketing Integrations" className="p-6">
                    <p className="text-gray-400 text-sm mb-4">Monitor the status of your connected marketing tools and platforms.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {integrations.length > 0 ? integrations.map(integration => (
                            <div key={integration.id} className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                                <h4 className="font-semibold text-white">{integration.name}</h4>
                                <p className={`text-sm ${integration.status === 'Connected' ? 'text-green-400' : 'text-red-400'}`}>{integration.status}</p>
                                <p className="text-xs text-gray-500">Last Sync: {integration.lastSync}</p>
                            </div>
                        )) : <p className="text-gray-500">No integrations configured. Visit <ApiKeysView /> or <WebhooksView />.</p>}
                    </div>
                    <div className="flex justify-end mt-4 space-x-2">
                        <a href="/megadashboard/developer/api-keys" className="px-4 py-2 border border-teal-500 text-teal-500 rounded-lg text-sm font-medium hover:bg-teal-900 transition-colors">Manage API Keys</a>
                        <a href="/megadashboard/developer/webhooks" className="px-4 py-2 border border-teal-500 text-teal-500 rounded-lg text-sm font-medium hover:bg-teal-900 transition-colors">Manage Webhooks</a>
                    </div>
                </Card>

                {/* Campaign Status Distribution */}
                <Card title="Campaign Status Distribution">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={campaignStatusData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {campaignStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563' }} />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>


                {/* Detailed Campaigns Table */}
                <Card title="All Marketing Campaigns" className="p-6">
                    <div className="overflow-x-auto">
                        {marketingCampaigns.length > 0 ? (
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-800">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Channel</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Budget</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Spend</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Impressions</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Clicks</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Conversions</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Revenue</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ROAS</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {marketingCampaigns.map((campaign) => (
                                        <tr key={campaign.id} className="hover:bg-gray-800 transition-colors">
                                            <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-white">{campaign.name}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    campaign.status === 'Active' ? 'bg-green-100 text-green-800' :
                                                    campaign.status === 'Paused' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-gray-100 text-gray-800'
                                                }`}>{campaign.status}</span>
                                            </td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">{campaign.channel}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">${campaign.budget.toLocaleString()}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">${campaign.spend.toLocaleString()}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">{campaign.impressions.toLocaleString()}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">{campaign.clicks.toLocaleString()}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">{campaign.conversions.toLocaleString()}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">${campaign.revenueGenerated.toLocaleString()}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">{(campaign.spend > 0 ? campaign.revenueGenerated / campaign.spend : 0).toFixed(1)}x</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : <p className="text-gray-500">No marketing campaigns available.</p>}
                    </div>
                </Card>


                {/* AI Ad Copy Generator Modal */}
                {isCopyModalOpen && (
                    <ModalView title="AI Ad Copy Generator" isOpen={isCopyModalOpen} onClose={() => setCopyModalOpen(false)}>
                        <div className="p-6 space-y-4">
                            <label htmlFor="productDesc" className="block text-sm font-medium text-gray-300">Product/Feature Description</label>
                            <input
                                id="productDesc"
                                type="text"
                                value={productDesc}
                                onChange={e => setProductDesc(e.target.value)}
                                className="w-full bg-gray-700/50 p-3 rounded-lg border border-gray-600 focus:ring-blue-500 focus:border-blue-500 text-white"
                                placeholder="e.g., A new AI-powered savings tool that analyzes spending habits"
                            />
                            <button
                                onClick={handleGenerateCopy}
                                disabled={isLoading || productDesc.trim() === ''}
                                className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                            >
                                {isLoading ? 'Generating...' : 'Generate Copy'}
                            </button>
                            {adCopy && (
                                <div className="p-4 bg-gray-900/50 rounded-lg whitespace-pre-line text-sm border border-gray-700 mt-4">
                                    <h4 className="font-semibold text-blue-400 mb-2">Generated Ad Copy:</h4>
                                    <p className="text-gray-300">{adCopy}</p>
                                </div>
                            )}
                        </div>
                    </ModalView>
                )}

                {/* Potentially render other views as embedded cards or links */}
                <FeatureGuard featureKey="advanced-marketing-analytics">
                    <Card title="Advanced Analytics & Predictive Models" className="p-6">
                        <p className="text-gray-400 mb-4">Integrate with advanced analytics and predictive modeling for deeper insights into future campaign performance and market trends.</p>
                        <div className="flex flex-wrap gap-4">
                            <a href="/megadashboard/analytics/predictive-models" className="px-4 py-2 border border-blue-500 text-blue-500 rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors">Predictive Models</a>
                            <a href="/megadashboard/analytics/sentiment-analysis" className="px-4 py-2 border border-blue-500 text-blue-500 rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors">Sentiment Analysis</a>
                            <a href="/megadashboard/analytics/data-catalog" className="px-4 py-2 border border-blue-500 text-blue-500 rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors">Data Catalog</a>
                        </div>
                    </Card>
                </FeatureGuard>

                <FeatureGuard featureKey="competitive-intelligence">
                    <Card title="Competitive Intelligence" className="p-6">
                        <p className="text-gray-400 mb-4">Keep an eye on competitor strategies and market shifts to inform your marketing decisions.</p>
                        <div className="flex flex-wrap gap-4">
                            <a href="/megadashboard/business/competitive-intelligence" className="px-4 py-2 border border-purple-500 text-purple-500 rounded-lg text-sm font-medium hover:bg-purple-900 transition-colors">View Competitor Insights</a>
                            <a href="/megadashboard/business/benchmarking" className="px-4 py-2 border border-purple-500 text-purple-500 rounded-lg text-sm font-medium hover:bg-purple-900 transition-colors">Benchmarking Reports</a>
                        </div>
                    </Card>
                </FeatureGuard>

                {/* Example of a linked Chatbot for assistance */}
                <GlobalChatbot initialMessage="Hello! How can I assist with your marketing automation today?" />

                {/* Paywall example for a premium feature */}
                <Paywall featureName="Premium AI Marketing Advisor" isPremium={false} /> {/* Set to true/false based on user's subscription */}


            </div>
        </AIWrapper>
    );
};

export default MarketingAutomationView;

// Helper Icons (can be moved to a separate icons file if needed)
const LightbulbIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M10.5 3.75a6.75 6.75 0 100 13.5 6.75 6.75 0 000-13.5zM2.25 10.5a8.25 8.25 0 1114.59 5.28c1.127-1.287 2.87-1.745 4.372-1.204a.75.75 0 01.056 1.411 8.25 8.25 0 10-16.5 0v.004zM16.5 7.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM12 17.25a.75.75 0 01.75.75v2.25H18a.75.75 0 010 1.5h-5.25a.75.75 0 01-.75-.75V18a.75.75 0 01.75-.75z" clipRule="evenodd" />
    </svg>
);

const CalendarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5m18 7.5v-7.5m-9 5.25h.008v.008H12v-.008zM12 10.5h.008v.008H12v-.008zM12 15.75h.008v.008H12v-.008zM12 21h.008v.008H12v-.008zM9.75 18h.008v.008H9.75v-.008zM9.75 15.75h.008v.008H9.75v-.008zM9.75 13.5h.008v.008H9.75v-.008zM9.75 11.25h.008v.008H9.75v-.008zM9.75 9h.008v.008H9.75v-.008zM14.25 18h.008v.008H14.25v-.008zM14.25 15.75h.008v.008H14.25v-.008zM14.25 13.5h.008v.008H14.25v-.008zM14.25 11.25h.008v.008H14.25v-.008zM14.25 9h.008v.008H14.25v-.008z" />
    </svg>
);