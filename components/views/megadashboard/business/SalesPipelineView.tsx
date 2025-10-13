```typescript
// components/views/megadashboard/business/SalesPipelineView.tsx
import React, { useContext, useMemo, useState, useCallback } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { FunnelChart, Funnel, Tooltip, ResponsiveContainer, LabelList, Cell } from 'recharts';
import { GoogleGenAI } from "@google/genai";

// === Components from the provided file tree relevant to Sales Pipeline and AI features ===
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import ModalView from '../../../ModalView';
import Paywall from '../../../Paywall'; // Assuming this component exists at the root 'components' folder

// === Contexts from the provided file tree ===
import { AIContext } from '../../../../context/AIContext';

// === Types from the provided file tree (most relevant for this view and new features) ===
// Updated import path for SalesDeal to a more specific model location based on tree structure
import type { SalesDeal } from '../../../../types/models/corporate/sales-deal';
import type { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import type { AIInsight } from '../../../../types/models/ai/ai-insight';
import type { Employee } from '../../../../types/models/platform/employee';
import type { UUID } from '../../../../types/models/common/uuid';
import type { ISODateString } from '../../../../types/models/common/iso-date-string';
// Other types like Report, Notification, CurrencyCode, MLModel, etc. are less critical for direct usage within this specific view,
// but could be part of larger imports if needed. We'll add the most directly applicable ones.
import type { CurrencyCode } from '../../../../types/models/common/currency-code';
import type { MLModel } from '../../../../types/models/ai/ml-model';


/**
 * Helper function to generate a simple UUID for mock data.
 * In a production application, this would typically come from a dedicated utility file (e.g., `src/utils/uuid.ts`).
 */
export const generateSimpleUUID = (): UUID => Math.random().toString(36).substring(2, 15) as UUID;

// Mock data for initial state or if DataContext doesn't fully provide everything.
// In a real application, these would typically be fetched from API calls or a more robust data layer.
const mockSalesDeals: SalesDeal[] = [
    {
        id: generateSimpleUUID(), name: 'Enterprise Software License', value: 500000, stage: 'Proposal', status: 'Open', closeDate: '2024-12-15' as ISODateString, ownerId: 'emp-001' as UUID, priority: 'High', lastActivity: '2024-10-25' as ISODateString, expectedRevenue: 500000, probability: 70, products: ['CRM Pro', 'Analytics Suite'], customerInfo: { name: 'Acme Corp', industry: 'Tech', contactEmail: 'contact@acmecorp.com' }, forecastedCompletion: '2024-12-15' as ISODateString
    },
    {
        id: generateSimpleUUID(), name: 'Cloud Migration Service', value: 250000, stage: 'Qualification', status: 'Open', closeDate: '2025-01-30' as ISODateString, ownerId: 'emp-002' as UUID, priority: 'Medium', lastActivity: '2024-10-20' as ISODateString, expectedRevenue: 250000, probability: 40, products: ['Cloud Infra Migr.'], customerInfo: { name: 'Global Logistics', industry: 'Logistics', contactEmail: 'info@globallogistics.com' }, forecastedCompletion: '2025-01-30' as ISODateString
    },
    {
        id: generateSimpleUUID(), name: 'Data Analytics Platform', value: 120000, stage: 'Negotiation', status: 'Open', closeDate: '2024-11-30' as ISODateString, ownerId: 'emp-001' as UUID, priority: 'High', lastActivity: '2024-10-26' as ISODateString, expectedRevenue: 120000, probability: 85, products: ['Data Platform'], customerInfo: { name: 'FinServe Bank', industry: 'Finance', contactEmail: 'sales@finserv.com' }, forecastedCompletion: '2024-11-30' as ISODateString
    },
    {
        id: generateSimpleUUID(), name: 'Security Audit & Consulting', value: 80000, stage: 'Closed Won', status: 'Closed Won', closeDate: '2024-09-10' as ISODateString, ownerId: 'emp-003' as UUID, priority: 'High', lastActivity: '2024-09-09' as ISODateString, expectedRevenue: 80000, probability: 100, products: ['Security Audit', 'Consulting'], customerInfo: { name: 'Retail Chain Inc.', industry: 'Retail', contactEmail: 'security@retailchain.com' }, forecastedCompletion: '2024-09-10' as ISODateString
    },
    {
        id: generateSimpleUUID(), name: 'AI Integration Project', value: 300000, stage: 'Prospecting', status: 'Open', closeDate: '2025-03-15' as ISODateString, ownerId: 'emp-002' as UUID, priority: 'Low', lastActivity: '2024-10-18' as ISODateString, expectedRevenue: 300000, probability: 20, products: ['AI Co-pilot'], customerInfo: { name: 'Innovate Startups', industry: 'Startup', contactEmail: 'hello@innovate.com' }, forecastedCompletion: '2025-03-15' as ISODateString
    },
    {
        id: generateSimpleUUID(), name: 'Legacy System Upgrade', value: 180000, stage: 'Closed Lost', status: 'Closed Lost', closeDate: '2024-08-01' as ISODateString, ownerId: 'emp-001' as UUID, priority: 'Medium', lastActivity: '2024-07-30' as ISODateString, expectedRevenue: 0, probability: 0, products: ['System Upgrade'], customerInfo: { name: 'Old School Co.', industry: 'Manufacturing', contactEmail: 'contact@oldschool.com' }, forecastedCompletion: '2024-08-01' as ISODateString
    }
];

const mockEmployees: Employee[] = [
    { id: 'emp-001' as UUID, name: 'Alice Smith', role: 'Senior Sales Executive', email: 'alice@example.com', performanceScore: 95 },
    { id: 'emp-002' as UUID, name: 'Bob Johnson', role: 'Sales Manager', email: 'bob@example.com', performanceScore: 88 },
    { id: 'emp-003' as UUID, name: 'Carol White', role: 'Sales Representative', email: 'carol@example.com', performanceScore: 72 },
];

const mockDynamicKpis: DynamicKpi[] = [
    { id: generateSimpleUUID(), name: 'Avg. Sales Cycle Length', value: '60 days', unit: 'days', trend: 'down', description: 'Reduced by improving qualification process.', generatedAt: new Date().toISOString() as ISODateString, source: 'AI' },
    { id: generateSimpleUUID(), name: 'Lead-to-Opportunity Conv. Rate', value: '30%', unit: '%', trend: 'up', description: 'Improved targeting based on historical data.', generatedAt: new Date().toISOString() as ISODateString, source: 'AI' },
];

const mockAiInsights: AIInsight[] = [
    { id: generateSimpleUUID(), title: 'Focus on Tech Sector', content: 'Deals with clients in the Technology industry are closing 20% faster than average. Prioritize these leads.', type: 'Recommendation', timestamp: new Date().toISOString() as ISODateString, confidenceScore: 90 },
    { id: generateSimpleUUID(), title: 'Stalled Deals in Proposal Stage', content: 'Three high-value deals (Acme Corp, Innovate Startups) have been in the "Proposal" stage for over 30 days. Recommend re-engaging with a new value proposition or offering a small incentive.', type: 'Recommendation', timestamp: new Date().toISOString() as ISODateString, confidenceScore: 85, relatedDeals: [mockSalesDeals[0].id, mockSalesDeals[4].id] },
];

/**
 * SalesPipelineView component displays key sales metrics, a sales funnel visualization,
 * deal management, and AI-driven insights and dynamic KPIs.
 */
const SalesPipelineView: React.FC = () => {
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext); // AIContext for more robust AI interactions

    // Provide fallback data if DataContext is not fully populated in the environment
    const salesDeals = dataContext?.salesDeals || mockSalesDeals;
    const employees = dataContext?.employees || mockEmployees; // Assuming employees are also part of DataContext

    const [selectedDeal, setSelectedDeal] = useState<SalesDeal | null>(null);
    const [aiProbability, setAiProbability] = useState<number | null>(null);
    const [isLoadingAi, setIsLoadingAi] = useState(false);
    const [showDealModal, setShowDealModal] = useState(false);
    const [dynamicKpis, setDynamicKpis] = useState<DynamicKpi[]>(mockDynamicKpis);
    const [isGeneratingKpis, setIsGeneratingKpis] = useState(false);
    const [aiInsights, setAiInsights] = useState<AIInsight[]>(mockAiInsights);
    const [selectedDealInsights, setSelectedDealInsights] = useState<AIInsight[]>([]);

    /**
     * Memoized calculation for sales funnel data.
     * Groups deals by stage and prepares data for the FunnelChart.
     */
    const pipelineData = useMemo(() => {
        const allStages: SalesDeal['stage'][] = ['Prospecting', 'Qualification', 'Needs Analysis', 'Value Proposition', 'Proposal', 'Negotiation', 'Closed Won'];
        const stagesMap = allStages.reduce((acc, stage) => ({ ...acc, [stage]: 0 }), {}) as { [key: string]: number };

        salesDeals.forEach(deal => {
            if (deal.stage in stagesMap) stagesMap[deal.stage]++;
        });

        const colors = {
            'Prospecting': '#06b6d4',      // Cyan
            'Qualification': '#3b82f6',    // Blue
            'Needs Analysis': '#6366f1',   // Indigo
            'Value Proposition': '#8b5cf6', // Violet
            'Proposal': '#a855f7',         // Purple
            'Negotiation': '#d946ef',       // Fuchsia
            'Closed Won': '#10b981',       // Green
        };

        // Filter out stages with zero deals, unless it's the 'Prospecting' stage (to always show pipeline start)
        return allStages.map(stage => ({
            value: stagesMap[stage],
            name: stage,
            fill: colors[stage]
        })).filter(entry => entry.value > 0 || entry.name === 'Prospecting');
    }, [salesDeals]);

    /**
     * Memoized calculation for core Sales KPIs.
     * Includes pipeline value, win rate, average deal size, and conversion rate.
     */
    const kpiData = useMemo(() => {
        if (salesDeals.length === 0) return { pipelineValue: 0, winRate: 0, avgDealSize: 0, conversionRate: 0, closedLostCount: 0, totalActiveDeals: 0 };

        const openDeals = salesDeals.filter(d => d.status === 'Open');
        const closedWonDeals = salesDeals.filter(d => d.status === 'Closed Won');
        const closedLostDeals = salesDeals.filter(d => d.status === 'Closed Lost');
        const totalClosedDeals = closedWonDeals.length + closedLostDeals.length;

        const totalPipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);
        const winRate = totalClosedDeals > 0 ? (closedWonDeals.length / totalClosedDeals) * 100 : 0;
        const avgDealSize = salesDeals.length > 0 ? salesDeals.reduce((sum, d) => sum + d.value, 0) / salesDeals.length : 0;

        // Simplified conversion rate: total closed won deals divided by total deals that started as prospecting.
        // A more accurate conversion rate would require tracking deal history through stages.
        const totalProspectingDeals = salesDeals.filter(d => d.stage === 'Prospecting').length;
        const conversionRate = totalProspectingDeals > 0 ? (closedWonDeals.length / totalProspectingDeals) * 100 : 0;

        return {
            pipelineValue: totalPipelineValue,
            winRate: winRate,
            avgDealSize: avgDealSize,
            conversionRate: conversionRate,
            closedLostCount: closedLostDeals.length,
            totalActiveDeals: openDeals.length,
        };
    }, [salesDeals]);

    /**
     * Fetches AI-generated probability and insights for a specific sales deal.
     * Uses GoogleGenAI directly or through AIContext if available.
     */
    const getAiProbabilityAndInsights = useCallback(async (deal: SalesDeal) => {
        setSelectedDeal(deal);
        setShowDealModal(true);
        setIsLoadingAi(true);
        setAiProbability(null);
        setSelectedDealInsights([]);

        try {
            const aiService = aiContext?.getAIService() || new GoogleGenAI({ apiKey: process.env.VITE_GOOGLE_API_KEY as string });
            const model = aiContext?.getPreferredModel('sales-forecasting') || 'gemini-1.5-flash';

            // --- Step 1: Get Probability ---
            const probabilityPrompt = `Based on this sales deal:
            - Deal Name: ${deal.name}
            - Value: $${deal.value}
            - Current Stage: ${deal.stage}
            - Priority: ${deal.priority}
            - Customer Industry: ${deal.customerInfo?.industry || 'N/A'}
            - Last Activity: ${deal.lastActivity ? new Date(deal.lastActivity).toLocaleDateString() : 'N/A'}
            - Expected Close Date: ${new Date(deal.closeDate).toLocaleDateString()}
            Estimate the probability (0-100) to close this deal as "Closed Won". Respond with only the number.`;

            const probabilityResponse = await aiService.models.generateContent({ model, contents: [{ text: probabilityPrompt }] });
            const probText = probabilityResponse.response.text().trim();
            const prob = parseFloat(probText.match(/\d+(\.\d+)?/)?.[0] || 'NaN'); // Robustly extract number
            const calculatedProb = isNaN(prob) ? null : Math.max(0, Math.min(100, prob));
            setAiProbability(calculatedProb);

            // --- Step 2: Get Insights (can use calculated probability) ---
            const insightPrompt = `Analyze the following sales deal and provide 1-2 actionable insights or recommendations for the sales team to improve the chances of closing. Format as a short bulleted list.
            Deal Details:
            - Deal Name: ${deal.name}
            - Value: $${deal.value}
            - Current Stage: ${deal.stage}
            - Priority: ${deal.priority}
            - Customer: ${deal.customerInfo?.name || 'N/A'} (Industry: ${deal.customerInfo?.industry || 'N/A'})
            - Products/Services: ${deal.products?.join(', ') || 'None'}
            - Last Activity: ${deal.lastActivity ? new Date(deal.lastActivity).toLocaleDateString() : 'N/A'}
            - Expected Close Date: ${new Date(deal.closeDate).toLocaleDateString()}
            ${calculatedProb !== null ? `(AI probability to close: ${calculatedProb}%)` : ''}`;

            const insightResponse = await aiService.models.generateContent({ model, contents: [{ text: insightPrompt }] });
            const insightsText = insightResponse.response.text().trim();
            const generatedInsights: AIInsight[] = insightsText.split('\n')
                .filter(line => line.trim().length > 0)
                .map(line => ({
                    id: generateSimpleUUID(),
                    title: 'Deal Insight',
                    content: line.replace(/^[*-]\s*/, '').trim(), // Remove leading bullet point or hyphen
                    type: 'Recommendation',
                    timestamp: new Date().toISOString() as ISODateString,
                    relatedDeals: [deal.id],
                    confidenceScore: 90, // Placeholder confidence
                }));
            setSelectedDealInsights(generatedInsights);

        } catch (err) {
            console.error("Error getting AI probability/insights:", err);
            setAiProbability(null);
            setSelectedDealInsights([{
                id: generateSimpleUUID(),
                title: 'AI Error',
                content: 'Failed to generate AI insights. Please check API key and try again.',
                type: 'Error',
                timestamp: new Date().toISOString() as ISODateString,
            }]);
        } finally {
            setIsLoadingAi(false);
        }
    }, [aiContext]); // Dependencies: aiContext. `deal` is passed as an argument.

    /**
     * Generates dynamic sales KPIs using AI, based on the current sales deals data.
     */
    const generateDynamicKpis = useCallback(async () => {
        setIsGeneratingKpis(true);
        try {
            const aiService = aiContext?.getAIService() || new GoogleGenAI({ apiKey: process.env.VITE_GOOGLE_API_KEY as string });
            const model = aiContext?.getPreferredModel('dynamic-kpi-generation') || 'gemini-1.5-flash';

            const dealSummaries = salesDeals.map(d => `Deal: ${d.name}, Value: $${d.value}, Stage: ${d.stage}, Status: ${d.status}, Priority: ${d.priority}, Owner: ${getOwnerName(d.ownerId)}`).join('; ');
            const prompt = `Based on the following sales deals data: [${dealSummaries}], generate 3 to 4 dynamic, actionable sales KPIs that could help improve pipeline management. For each KPI, provide a concise name, a current numerical value (or a descriptive string value), a unit (e.g., %, days, $), and a brief, impactful description. Also, indicate a trend ('up', 'down', or 'neutral') where applicable. Format the response as a JSON array of objects, like so: [{"name": "KPI Name", "value": "X", "unit": "%", "description": "Short desc.", "trend": "up"}]. Ensure the output is valid JSON only.`;

            const response = await aiService.models.generateContent({ model, contents: [{ text: prompt }] });
            const textResponse = response.response.text().trim();

            let parsedKpis: any[] = [];
            try {
                // Robust JSON parsing: AI might embed JSON in additional text
                const jsonMatch = textResponse.match(/\[.*\]/s);
                if (jsonMatch && jsonMatch[0]) {
                    parsedKpis = JSON.parse(jsonMatch[0]);
                } else {
                    console.warn("AI response for KPIs did not contain a clear JSON array:", textResponse);
                }
            } catch (jsonErr) {
                console.error("Failed to parse AI generated KPIs as JSON:", jsonErr, "Raw response:", textResponse);
            }

            const newKpis: DynamicKpi[] = parsedKpis.map(kpi => ({
                id: generateSimpleUUID(),
                name: kpi.name,
                value: kpi.value,
                unit: kpi.unit,
                description: kpi.description,
                generatedAt: new Date().toISOString() as ISODateString,
                source: 'AI',
                trend: kpi.trend || 'neutral', // Use AI's trend if provided, else default to neutral
            }));
            setDynamicKpis(prev => [...prev, ...newKpis]);

        } catch (err) {
            console.error("Error generating dynamic KPIs:", err);
        } finally {
            setIsGeneratingKpis(false);
        }
    }, [salesDeals, employees, aiContext]);

    /**
     * Retrieves the name of a sales deal owner based on their ID.
     * Assumes an `employees` array is available from the DataContext.
     */
    const getOwnerName = useCallback((ownerId: UUID) => {
        const owner = employees?.find(emp => emp.id === ownerId);
        return owner ? owner.name : 'Unknown';
    }, [employees]);


    return (
        <div className="space-y-6 p-6 bg-gray-900 min-h-screen text-white">
            <h2 className="text-4xl font-extrabold text-cyan-400 tracking-tight mb-8">Sales Pipeline Performance</h2>
            <p className="text-gray-300 text-lg mb-8">Gain comprehensive insights into your sales funnel, track key metrics, and leverage AI for predictive analysis to optimize your sales strategy.</p>

            {/* Core Sales KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="text-center bg-gray-800 border border-gray-700 hover:border-cyan-500 transition-colors duration-200 p-6">
                    <p className="text-4xl font-bold text-white">${(kpiData.pipelineValue / 1000).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k</p>
                    <p className="text-sm text-gray-400 mt-2">Open Pipeline Value</p>
                </Card>
                <Card className="text-center bg-gray-800 border border-gray-700 hover:border-cyan-500 transition-colors duration-200 p-6">
                    <p className="text-4xl font-bold text-white">{kpiData.winRate.toFixed(1)}%</p>
                    <p className="text-sm text-gray-400 mt-2">Win Rate (Closed)</p>
                </Card>
                <Card className="text-center bg-gray-800 border border-gray-700 hover:border-cyan-500 transition-colors duration-200 p-6">
                    <p className="text-4xl font-bold text-white">${(kpiData.avgDealSize / 1000).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k</p>
                    <p className="text-sm text-gray-400 mt-2">Avg. Deal Size</p>
                </Card>
                <Card className="text-center bg-gray-800 border border-gray-700 hover:border-cyan-500 transition-colors duration-200 p-6">
                    <p className="text-4xl font-bold text-white">{kpiData.conversionRate.toFixed(1)}%</p>
                    <p className="text-sm text-gray-400 mt-2">Conversion Rate</p>
                </Card>
            </div>

            {/* Dynamic AI-Generated KPIs Section */}
            <Card title="Dynamic AI Sales KPIs" className="bg-gray-800 border border-gray-700 p-6">
                <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                    <p className="text-gray-300 text-sm mb-4 sm:mb-0">AI-driven metrics to highlight emerging trends and focus areas for your sales team.</p>
                    <AIDynamicKpiButton
                        onClick={generateDynamicKpis}
                        isLoading={isGeneratingKpis}
                        buttonText="Generate New AI KPIs"
                        loadingText="Generating KPIs..."
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    />
                </div>
                {isGeneratingKpis && <DynamicKpiLoader message="Analyzing sales data for new insights..." />}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                    {dynamicKpis.map(kpi => (
                        <div key={kpi.id} className="p-4 bg-gray-700/50 rounded-lg shadow-md flex flex-col items-start hover:bg-gray-700 transition-colors duration-200">
                            <p className="text-xl font-semibold text-white">{kpi.name}</p>
                            <div className="flex items-baseline mt-1">
                                <p className="text-3xl font-bold text-cyan-300">{kpi.value}</p>
                                {kpi.unit && <span className="ml-2 text-lg text-gray-300">{kpi.unit}</span>}
                                {kpi.trend && (
                                    <span className={`ml-3 text-base ${kpi.trend === 'up' ? 'text-green-400' : kpi.trend === 'down' ? 'text-red-400' : 'text-gray-400'}`}>
                                        {kpi.trend === 'up' ? '▲ Up' : kpi.trend === 'down' ? '▼ Down' : '▬ Stable'}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-gray-400 mt-2">{kpi.description}</p>
                            <p className="text-xs text-gray-500 mt-1">Generated by {kpi.source} on {new Date(kpi.generatedAt).toLocaleDateString()}</p>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Sales Funnel and Overall AI Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Sales Funnel Visualization" className="bg-gray-800 border border-gray-700 p-6">
                    <p className="text-gray-300 text-sm mb-4">Visual representation of deals progressing through stages.</p>
                    <ResponsiveContainer width="100%" height={350}>
                        <FunnelChart>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                                labelStyle={{ color: '#a1a1aa' }}
                                formatter={(value: number, name: string) => [`${value} Deals`, name]}
                            />
                            <Funnel
                                dataKey="value"
                                data={pipelineData}
                                isAnimationActive
                                nameKey="name"
                                stroke="#1f2937"
                                lastShapeType="rectangle"
                            >
                                {pipelineData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                                <LabelList
                                    position="right"
                                    fill="#fff"
                                    stroke="none"
                                    dataKey="name"
                                    fontSize={14}
                                    style={{ textShadow: '1px 1px 2px #000000aa' }}
                                />
                            </Funnel>
                        </FunnelChart>
                    </ResponsiveContainer>
                </Card>
                <AIInsights
                    title="Overall Sales Insights & Recommendations"
                    insights={aiInsights}
                    className="bg-gray-800 border border-gray-700 p-6"
                    description="AI-generated recommendations to improve overall sales strategy and performance based on aggregate pipeline data."
                />
            </div>

            {/* Deal Management Section */}
            <Card title="Active Deals Overview" className="bg-gray-800 border border-gray-700 p-6">
                <p className="text-gray-300 text-sm mb-4">Review and take action on your current sales opportunities. Sorted by value.</p>
                <div className="space-y-4">
                    {salesDeals.filter(d => d.status === 'Open').sort((a, b) => b.value - a.value).slice(0, 10).map(deal => (
                        <div key={deal.id} className="p-4 bg-gray-700/50 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center shadow-md hover:bg-gray-700 transition-colors duration-200">
                            <div className="mb-2 md:mb-0 md:flex-grow">
                                <p className="font-semibold text-lg text-white">{deal.name}</p>
                                <p className="text-sm text-gray-400">{deal.stage} - <span className="font-medium text-cyan-300">${deal.value.toLocaleString('en-US')}</span></p>
                                <p className="text-xs text-gray-500">Owner: {getOwnerName(deal.ownerId)} | Priority: {deal.priority} | Close: {new Date(deal.closeDate).toLocaleDateString()}</p>
                            </div>
                            <div className="flex items-center space-x-3 mt-2 md:mt-0">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    deal.priority === 'High' ? 'bg-red-600 text-white' :
                                    deal.priority === 'Medium' ? 'bg-orange-500 text-white' :
                                    'bg-blue-600 text-white'
                                }`}>
                                    {deal.priority} Priority
                                </span>
                                <button
                                    onClick={() => getAiProbabilityAndInsights(deal)}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-colors duration-200"
                                    disabled={isLoadingAi && selectedDeal?.id === deal.id} // Disable if currently analyzing this deal
                                >
                                    {isLoadingAi && selectedDeal?.id === deal.id ? 'Analyzing...' : 'AI Forecast & Insights'}
                                </button>
                            </div>
                        </div>
                    ))}
                    {salesDeals.filter(d => d.status === 'Open').length === 0 && (
                        <p className="text-center text-gray-400 p-4">No active deals in the pipeline. Time to generate some leads!</p>
                    )}
                </div>
            </Card>

            {/* Premium Feature Section: Advanced Sales Reporting & Predictive Modeling */}
            <FeatureGuard featureKey="premiumSalesReports" fallback={<Paywall message="Unlock Premium Sales Analytics & Predictive Models" />}>
                <Card title="Advanced Sales Reporting & Predictive Modeling" className="bg-gray-800 border border-teal-700 p-6">
                    <p className="text-gray-300 mb-4">Access detailed, customizable reports and advanced machine learning models to predict future sales trends, identify high-risk deals, and forecast revenue with higher accuracy.</p>
                    <button className="px-6 py-3 bg-teal-600 text-white rounded-md font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-50">
                        View Predictive Models
                    </button>
                    <button className="ml-4 px-6 py-3 bg-teal-600 text-white rounded-md font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-50">
                        Generate Custom Report
                    </button>
                </Card>
            </FeatureGuard>

            {/* Modal for Selected Deal Details and AI Analysis */}
            <ModalView isOpen={showDealModal} onClose={() => { setShowDealModal(false); setSelectedDeal(null); }} title={`Deal Details: ${selectedDeal?.name || 'Loading...'}`}>
                {selectedDeal && (
                    <div className="p-4 space-y-4 text-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-lg font-semibold text-white">Value: <span className="text-cyan-400">${selectedDeal.value.toLocaleString('en-US')}</span></p>
                                <p className="text-lg font-semibold text-white">Stage: <span className="text-gray-300">{selectedDeal.stage}</span></p>
                                <p className="text-lg font-semibold text-white">Status: <span className="text-gray-300">{selectedDeal.status}</span></p>
                                <p className="text-lg font-semibold text-white">Priority: <span className="text-gray-300">{selectedDeal.priority}</span></p>
                            </div>
                            <div>
                                <p className="text-lg font-semibold text-white">Owner: <span className="text-gray-300">{getOwnerName(selectedDeal.ownerId)}</span></p>
                                <p className="text-lg font-semibold text-white">Expected Close: <span className="text-gray-300">{new Date(selectedDeal.closeDate).toLocaleDateString()}</span></p>
                                <p className="text-lg font-semibold text-white">Last Activity: <span className="text-gray-300">{new Date(selectedDeal.lastActivity).toLocaleDateString()}</span></p>
                                <p className="text-lg font-semibold text-white">Products: <span className="text-gray-300">{selectedDeal.products?.join(', ') || 'N/A'}</span></p>
                            </div>
                        </div>

                        {selectedDeal.customerInfo && (
                            <div className="pt-4 border-t border-gray-700">
                                <h3 className="font-bold text-white mb-2">Customer Information:</h3>
                                <p className="text-md text-gray-300">Name: {selectedDeal.customerInfo.name}</p>
                                <p className="text-md text-gray-300">Industry: {selectedDeal.customerInfo.industry}</p>
                                <p className="text-md text-gray-300">Contact: {selectedDeal.customerInfo.contactEmail}</p>
                            </div>
                        )}
                        <div className="pt-4 border-t border-gray-700">
                            <h3 className="text-xl font-bold text-cyan-300 mb-3">AI Forecast & Insights</h3>
                            {isLoadingAi ? (
                                <DynamicKpiLoader message="Calculating AI probability and insights for this deal..." />
                            ) : (
                                <>
                                    <p className="text-lg text-white">Probability to Close Won: <strong className="text-green-400 text-2xl">{aiProbability !== null ? `${aiProbability}%` : 'N/A'}</strong></p>
                                    {selectedDealInsights.length > 0 && (
                                        <div className="mt-4 p-3 bg-gray-800 rounded-md">
                                            <h4 className="font-semibold text-white mb-2">AI Insights:</h4>
                                            <ul className="list-disc list-inside text-gray-300 space-y-1">
                                                {selectedDealInsights.map((insight, index) => (
                                                    <li key={index} className="text-sm">{insight.content}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {selectedDealInsights.length === 0 && aiProbability === null && (
                                        <p className="text-gray-400">No AI forecast or specific insights available for this deal.</p>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </ModalView>
        </div>
    );
};

export default SalesPipelineView;
```