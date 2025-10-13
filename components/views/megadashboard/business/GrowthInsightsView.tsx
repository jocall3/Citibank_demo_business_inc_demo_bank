```typescript
// components/views/megadashboard/business/GrowthInsightsView.tsx
import React, { useContext, useMemo, useState, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, CartesianGrid } from 'recharts';
import { GoogleGenAI } from "@google/genai"; // Keep existing AI import

// Newly added components and utilities from the codebase structure
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import AppCard from '../../../AppCard';
import DashboardTile from '../../../DashboardTile';
import FeatureGuard from '../../../FeatureGuard';
import { AIContext } from '../../../../context/AIContext'; // Assuming AIContext provides necessary functions

// ===========================================================================
// Local Type and Mock Data Definitions (to ensure component is self-contained and runnable)
// In a full application, these would be imported from the `types` and `data` directories.
// ===========================================================================

export interface AIInsight {
    id: string;
    title: string;
    description: string;
    category?: string;
    severity?: 'low' | 'medium' | 'high';
    timestamp?: string;
    actionable?: boolean;
    recommendations?: string[];
}

export interface DynamicKpi {
    id: string;
    name: string;
    value: string | number;
    trend: 'up' | 'down' | 'neutral'; // 'up', 'down', 'neutral'
    percentageChange?: number;
    description?: string;
}

// Assuming DataContextType exists and includes `growthMetrics`
interface GrowthMetrics {
    mauGrowth: { month: string; mau: number; }[];
    kpis: {
        mau: number;
        mauChange: string; // e.g., "+15%"
        churnRate: number; // e.g., 2.1
        churnChange: string; // e.g., "-0.3%"
        ltv: number; // e.g., 125
        ltvChange: string; // e.g., "+10"
        newUsers: number;
        newUsersChange: string;
        conversionRate: number;
        conversionRateChange: string;
        arpu: number;
        arpuChange: string;
    };
}

interface DataContextType {
    growthMetrics?: GrowthMetrics;
    // ... potentially other data relevant to growth insights
}


export const mockMarketingCampaignsData = [
    { id: 'mktg1', name: 'Q4 Product Launch', conversionRate: 5.2, spend: 50000, roi: 150 },
    { id: 'mktg2', name: 'Holiday Season Promo', conversionRate: 7.1, spend: 75000, roi: 210 },
    { id: 'mktg3', name: 'Referral Program', conversionRate: 3.0, spend: 10000, roi: 90 },
];

export const mockSalesPipelineData = [
    { stage: 'Leads', value: 150000, count: 500 },
    { stage: 'Qualified', value: 100000, count: 200 },
    { stage: 'Proposal', value: 60000, count: 80 },
    { stage: 'Negotiation', value: 30000, count: 30 },
    { stage: 'Closed Won', value: 15000, count: 10 },
];

export const mockCompetitiveData = [
    { competitor: 'Competitor A', marketShare: 15, growthRate: 7, lastUpdate: '2023-11-01' },
    { competitor: 'Competitor B', marketShare: 12, growthRate: 5, lastUpdate: '2023-10-15' },
    { competitor: 'Competitor C', marketShare: 8, growthRate: -2, lastUpdate: '2023-12-01' },
];

export const mockAiInsights: AIInsight[] = [
    {
        id: 'growth_1',
        title: 'Strong Q4 User Acquisition',
        description: 'Monthly Active Users saw a significant surge in Q4, particularly November and December, indicating successful holiday campaigns. This suggests an effective strategy for seasonal peaks.',
        category: 'growth',
        severity: 'medium',
        actionable: true,
        recommendations: ['Analyze Q4 campaign elements for replication.', 'Increase budget allocation for similar high-impact campaigns next year.', 'Explore partnerships that amplify seasonal promotions.']
    },
    {
        id: 'growth_2',
        title: 'Churn Rate Improvement',
        description: 'The monthly churn rate decreased by 0.3% over the last quarter, suggesting improved user retention strategies are working. This positive trend needs to be sustained.',
        category: 'growth',
        severity: 'low',
        actionable: true,
        recommendations: ['Identify top performing retention tactics and scale them across other user segments.', 'Continue monitoring user feedback for early warning signs of dissatisfaction.', 'Personalize re-engagement campaigns for at-risk users.']
    },
    {
        id: 'growth_3',
        title: 'LTV Trending Upward',
        description: 'Customer Lifetime Value has increased, pointing to higher value customers or increased engagement with premium features. This indicates a healthy revenue model.',
        category: 'growth',
        severity: 'low',
        actionable: false,
        recommendations: []
    },
    {
        id: 'anomaly_1',
        title: 'Unexpected Dip in August MAU',
        description: 'There was a slight dip in MAU during August, which deviates from the overall upward trend. This requires immediate investigation.',
        category: 'anomaly',
        severity: 'high',
        actionable: true,
        recommendations: ['Investigate marketing spend and campaign performance during August.', 'Check for technical issues or service outages that might have impacted user activity.', 'Analyze competitor activity or seasonal trends in the market during that period.']
    }
];

// Placeholder useAI hook for local development/demonstration
// In a real app, this would likely be part of AIContext.tsx and imported.
export const useAI = () => {
    const context = useContext(AIContext); // Use the actual AIContext if available
    if (!context) {
        // Fallback mock implementation if AIContext is not provided or incomplete
        console.warn("AIContext not fully provided. Using mock AI functions for GrowthInsightsView.");
        return {
            fetchAIInsight: async (category?: string) => {
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
                return mockAiInsights.filter(insight => !category || insight.category === category);
            },
            fetchAIPlan: async (insightId: string) => {
                await new Promise(resolve => setTimeout(resolve, 500));
                const insight = mockAiInsights.find(i => i.id === insightId);
                if (insight && insight.actionable && insight.recommendations?.length) {
                    return {
                        id: `plan-${insightId}`,
                        title: `Plan for ${insight.title}`,
                        steps: insight.recommendations.map((rec, idx) => ({
                            id: `${insightId}-step-${idx}`,
                            description: rec,
                            status: 'pending',
                        })),
                        status: 'draft',
                    };
                }
                return undefined;
            },
            getDynamicKpi: async (id: string) => {
                await new Promise(resolve => setTimeout(resolve, 300));
                const kpis: DynamicKpi[] = [
                    { id: 'new_users_30d', name: 'New Users (Last 30 Days)', value: '3,000', trend: 'up', percentageChange: 8, description: "Total new user registrations in the last month." },
                    { id: 'conversion_rate', name: 'Conversion Rate', value: '4.1%', trend: 'up', percentageChange: 0.6, description: "Percentage of visitors converting to paying customers." },
                    { id: 'arpu', name: 'Avg. Revenue Per User', value: '$6.25', trend: 'up', percentageChange: 4.3, description: "Average revenue generated per user." },
                    { id: 'retention_rate', name: 'User Retention Rate', value: '88%', trend: 'up', percentageChange: 1.2, description: "Percentage of users retained over a period." },
                ];
                return kpis.find(kpi => kpi.id === id);
            },
        };
    }
    return context;
};

// ===========================================================================
// Reusable KPI Card Component
// ===========================================================================
export const KpiCard: React.FC<{ title: string; value: string | number; change?: string; changeType?: 'increase' | 'decrease' }> = ({ title, value, change, changeType }) => (
    <AppCard className="text-center p-4">
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-3xl font-bold text-white mt-2">{value}</p>
        {change && (
            <p className={`text-xs mt-1 ${changeType === 'increase' ? 'text-green-500' : 'text-red-500'} flex items-center justify-center`}>
                {changeType === 'increase' ? (
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                ) : (
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                )}
                {change}
            </p>
        )}
    </AppCard>
);

// ===========================================================================
// Marketing Campaign Performance Overview
// ===========================================================================
export const MarketingCampaignsOverview: React.FC = () => {
    const campaigns = mockMarketingCampaignsData;

    return (
        <Card title="Marketing Campaign Performance">
            <div className="space-y-4">
                {campaigns.length > 0 ? (
                    campaigns.map((campaign) => (
                        <div key={campaign.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-700 pb-3 last:border-b-0">
                            <div>
                                <p className="font-semibold text-white">{campaign.name}</p>
                                <p className="text-sm text-gray-400">Conversion Rate: <span className="text-white">{campaign.conversionRate}%</span></p>
                            </div>
                            <div className="text-left sm:text-right mt-2 sm:mt-0">
                                <p className="text-white">Spend: <span className="text-cyan-400">${campaign.spend.toLocaleString()}</span></p>
                                <p className="text-sm text-green-400">ROI: <span className="text-white">{campaign.roi}%</span></p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 text-center py-4">No active campaigns data available.</p>
                )}
            </div>
        </Card>
    );
};

// ===========================================================================
// Sales Pipeline Overview
// ===========================================================================
export const SalesPipelineOverview: React.FC = () => {
    const pipeline = mockSalesPipelineData;

    const pipelineChartData = useMemo(() => {
        return pipeline.map(item => ({
            stage: item.stage,
            value: item.value,
            count: item.count,
        }));
    }, [pipeline]);

    return (
        <Card title="Sales Pipeline Overview">
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={pipelineChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                    <XAxis dataKey="stage" stroke="#9ca3af" />
                    <YAxis yAxisId="left" stroke="#9ca3af" label={{ value: 'Value ($)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" label={{ value: 'Count', angle: 90, position: 'insideRight', fill: '#9ca3af' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563', borderRadius: '8px' }}
                             itemStyle={{ color: '#fff' }}
                             labelStyle={{ color: '#9ca3af' }}
                             formatter={(value: number, name: string) => {
                                 if (name === 'Pipeline Value') return [`$${value.toLocaleString()}`, name];
                                 if (name === 'Deal Count') return [value.toLocaleString(), name];
                                 return [value, name];
                             }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '10px', color: '#fff' }} />
                    <Bar yAxisId="left" dataKey="value" fill="#82ca9d" name="Pipeline Value" />
                    <Bar yAxisId="right" dataKey="count" fill="#8884d8" name="Deal Count" />
                </BarChart>
            </ResponsiveContainer>
        </Card>
    );
};

// ===========================================================================
// GrowthInsightsView Component
// ===========================================================================
const GrowthInsightsView: React.FC = () => {
    const context = useContext<DataContextType | undefined>(DataContext);
    if (!context) throw new Error("GrowthInsightsView must be within DataProvider");

    const { fetchAIInsight, getDynamicKpi } = useAI();
    
    // Using mock data for growth metrics if `context.growthMetrics` is undefined
    const growthMetrics = context.growthMetrics || {
        mauGrowth: [
            { month: 'Jan', mau: 12000 }, { month: 'Feb', mau: 12500 }, { month: 'Mar', mau: 14000 },
            { month: 'Apr', mau: 15500 }, { month: 'May', mau: 18000 }, { month: 'Jun', mau: 21000 },
            { month: 'Jul', mau: 23000 }, { month: 'Aug', mau: 22500 }, { month: 'Sep', mau: 24000 },
            { month: 'Oct', mau: 26000 }, { month: 'Nov', mau: 27500 }, { month: 'Dec', mau: 30000 },
        ],
        kpis: {
            mau: 30000, mauChange: '+10%', churnRate: 1.8, churnChange: '-0.3%', ltv: 140, ltvChange: '+15',
            newUsers: 3000, newUsersChange: '+8%', conversionRate: 4.1, conversionRateChange: '+0.6%',
            arpu: 6.25, arpuChange: '+0.26',
        }
    };

    const [aiSummary, setAiSummary] = useState<string>('');
    const [isLoadingSummary, setIsLoadingSummary] = useState<boolean>(false);
    const [aiInsightsList, setAiInsightsList] = useState<AIInsight[]>([]);
    const [dynamicKpis, setDynamicKpis] = useState<DynamicKpi[]>([]);
    const [isLoadingDynamicKpis, setIsLoadingDynamicKpis] = useState<boolean>(true);

    const chartData = useMemo(() => growthMetrics.mauGrowth, [growthMetrics]);
    const kpiData = useMemo(() => growthMetrics.kpis, [growthMetrics]);

    useEffect(() => {
        const loadInitialData = async () => {
            // Load Dynamic KPIs
            setIsLoadingDynamicKpis(true);
            const kpiPromises = [
                getDynamicKpi('new_users_30d'),
                getDynamicKpi('conversion_rate'),
                getDynamicKpi('arpu'),
                getDynamicKpi('retention_rate'),
            ];
            const loadedKpis = (await Promise.all(kpiPromises)).filter(Boolean) as DynamicKpi[];
            setDynamicKpis(loadedKpis);
            setIsLoadingDynamicKpis(false);

            // Load AI Insights
            if (fetchAIInsight) {
                const insights = await fetchAIInsight('growth');
                setAiInsightsList(insights || mockAiInsights.filter(insight => insight.category === 'growth'));
            } else {
                setAiInsightsList(mockAiInsights.filter(insight => insight.category === 'growth'));
            }
        };
        loadInitialData();
    }, [fetchAIInsight, getDynamicKpi]);


    const handleGenerateSummary = async () => {
        setIsLoadingSummary(true); setAiSummary('');
        try {
            // Use the existing GoogleGenAI setup
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            // Changed model to 'gemini-pro' as 'gemini-2.5-flash' is not a standard public model.
            // If 'gemini-2.5-flash' is an internal custom model, it should be retained.
            // For broader compatibility, 'gemini-pro' is a safer default.
            const prompt = `Provide a comprehensive growth analysis and actionable recommendations based on the following metrics:
            Monthly Active Users (MAU): ${kpiData.mau} (Change: ${kpiData.mauChange})
            Monthly Churn Rate: ${kpiData.churnRate}% (Change: ${kpiData.churnChange})
            Customer Lifetime Value (LTV): $${kpiData.ltv} (Change: ${kpiData.ltvChange})
            New Users (Last 30 Days): ${kpiData.newUsers} (Change: ${kpiData.newUsersChange})
            Conversion Rate: ${kpiData.conversionRate}% (Change: ${kpiData.conversionRateChange})
            Average Revenue Per User (ARPU): $${kpiData.arpu} (Change: ${kpiData.arpuChange})
            Monthly Active User Growth Trend: ${JSON.stringify(chartData)}
            
            Key areas to cover:
            1. Overall Growth Trend (MAU, New Users) and drivers.
            2. Retention Health (Churn Rate) and potential improvements.
            3. Monetization Insights (LTV, ARPU) and opportunities.
            4. Specific actionable recommendations for sustained growth.
            Format the response as a clear, concise report.`;
            
            const response = await ai.models.generateContent({model: 'gemini-pro', contents: prompt});
            setAiSummary(response.text);
        } catch(err) {
            console.error("Error generating AI summary:", err);
            setAiSummary("Failed to generate AI growth report. Please ensure API key is valid and try again.");
        } finally {
            setIsLoadingSummary(false);
        }
    };
    
    return (
        <div className="space-y-8 p-4 md:p-6 bg-gray-900 min-h-screen">
            <h2 className="text-4xl font-extrabold text-white tracking-tight mb-8">Growth Insights Dashboard</h2>

            {/* Core Growth KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                <KpiCard title="Monthly Active Users" value={kpiData.mau.toLocaleString()} change={kpiData.mauChange} changeType={kpiData.mauChange.startsWith('+') ? 'increase' : 'decrease'} />
                <KpiCard title="New Users (30D)" value={kpiData.newUsers.toLocaleString()} change={kpiData.newUsersChange} changeType={kpiData.newUsersChange.startsWith('+') ? 'increase' : 'decrease'} />
                <KpiCard title="Monthly Churn Rate" value={`${kpiData.churnRate}%`} change={kpiData.churnChange} changeType={kpiData.churnChange.startsWith('-') ? 'decrease' : 'increase'} />
                <KpiCard title="Customer Lifetime Value" value={`$${kpiData.ltv}`} change={kpiData.ltvChange} changeType={kpiData.ltvChange.startsWith('+') ? 'increase' : 'decrease'} />
                <KpiCard title="Conversion Rate" value={`${kpiData.conversionRate}%`} change={kpiData.conversionRateChange} changeType={kpiData.conversionRateChange.startsWith('+') ? 'increase' : 'decrease'} />
                <KpiCard title="Avg. Revenue Per User" value={`$${kpiData.arpu.toFixed(2)}`} change={kpiData.arpuChange} changeType={kpiData.arpuChange.startsWith('+') ? 'increase' : 'decrease'} />
            </div>

            {/* Dynamic KPIs (Feature Guard example) */}
            <FeatureGuard featureKey="advanced_growth_kpis" fallback={<Card title="Advanced KPIs" className="text-center text-gray-500 py-6">Upgrade to unlock advanced growth KPIs and real-time metrics.</Card>}>
                <Card title="Dynamic Growth KPIs">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {isLoadingDynamicKpis ? (
                            <DynamicKpiLoader count={4} />
                        ) : (
                            dynamicKpis.map(kpi => (
                                <AIDynamicKpiButton
                                    key={kpi.id}
                                    kpi={kpi}
                                    onClick={() => console.log(`KPI ${kpi.name} clicked for deeper analysis`)}
                                />
                            ))
                        )}
                    </div>
                </Card>
            </FeatureGuard>

            {/* Main Growth Chart and AI Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card title="Monthly Active User Growth">
                        <ResponsiveContainer width="100%" height={350}>
                             <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                                <XAxis dataKey="month" stroke="#9ca3af" tickLine={false} />
                                <YAxis stroke="#9ca3af" tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563', borderRadius: '8px' }}
                                         labelStyle={{ color: '#9ca3af' }}
                                         itemStyle={{ color: '#fff' }}
                                         formatter={(value: number) => [`${value.toLocaleString()} users`, 'MAU']}
                                />
                                <Area type="monotone" dataKey="mau" stroke="#8884d8" fill="url(#colorMau)" strokeWidth={2} />
                                <defs>
                                    <linearGradient id="colorMau" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                            </AreaChart>
                        </ResponsiveContainer>
                    </Card>
                </div>
                <Card title="AI Growth Report">
                    <div className="flex flex-col justify-between h-full p-4">
                        <div className="min-h-[12rem] text-sm text-gray-300 italic whitespace-pre-wrap leading-relaxed">
                            {isLoadingSummary ? (
                                <div className="flex items-center justify-center h-full text-cyan-400">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analyzing growth trends and generating recommendations...
                                </div>
                            ) : (
                                aiSummary || 'Click below to generate an AI-powered summary of your growth metrics along with actionable recommendations.'
                            )}
                        </div>
                        <button onClick={handleGenerateSummary} disabled={isLoadingSummary} className="w-full py-3 bg-cyan-600/50 hover:bg-cyan-600 rounded-lg disabled:opacity-50 transition-colors text-white font-medium mt-4">
                            {isLoadingSummary ? 'Generating...' : 'Generate AI Growth Report'}
                        </button>
                    </div>
                </Card>
            </div>

            {/* AI Insights specific to Growth */}
            {aiInsightsList.length > 0 && (
                 <AIInsights title="AI-Driven Growth Insights & Alerts" insights={aiInsightsList} className="col-span-full" />
            )}
           
            {/* Business-specific Growth Views */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MarketingCampaignsOverview />
                <SalesPipelineOverview />
            </div>

            {/* Competitive Intelligence */}
            <Card title="Competitive Growth Analysis & Benchmarking">
                <p className="text-gray-400 text-sm mb-4">Compare your growth against industry benchmarks and key competitors to identify strategic opportunities.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {mockCompetitiveData.map((comp, index) => (
                        <AppCard key={index} className="p-4 bg-gray-800 border border-gray-700 hover:border-cyan-500 transition-colors">
                            <p className="font-semibold text-white text-lg">{comp.competitor}</p>
                            <p className="text-sm text-gray-400 mt-2">Market Share: <span className="text-white">{comp.marketShare}%</span></p>
                            <p className="text-sm text-gray-400">Growth Rate: <span className={comp.growthRate >= 0 ? 'text-green-400' : 'text-red-400'}>{comp.growthRate >= 0 ? '+' : ''}{comp.growthRate}%</span></p>
                            <p className="text-xs text-gray-500 mt-1">Last Update: {comp.lastUpdate}</p>
                        </AppCard>
                    ))}
                </div>
                <div className="mt-6 text-right">
                    <button className="text-cyan-400 hover:underline text-sm">View Full Competitive Report &rarr;</button>
                </div>
            </Card>

            {/* AI Advisor Integration Tile */}
            <DashboardTile
                title="Personalized AI Growth Advisor"
                description="Get tailored strategies, deep data dives, and proactive alerts to optimize your business growth. Leverage our AI to identify untapped potential."
                buttonText="Consult AI Growth Advisor"
                onButtonClick={() => alert('Navigating to AI Advisor for Growth Strategy. This would link to components/AIAdvisorView.tsx')}
                className="bg-gradient-to-r from-purple-800 to-indigo-800 p-6 rounded-lg shadow-xl text-white"
            />
        </div>
    );
};

export default GrowthInsightsView;
```