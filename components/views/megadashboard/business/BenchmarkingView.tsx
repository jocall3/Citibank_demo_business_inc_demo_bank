import React, { useContext, useState, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI } from "@google/genai";

// New UI Components from the tree structure
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIAdvisorView from '../../../AIAdvisorView';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import DashboardTile from '../../../DashboardTile';

// New Contexts from the tree structure
import { AIContext } from '../../../../context/AIContext';

// Types from the tree structure (consolidated via index.ts where available)
import { DynamicKpi, NexusGraphData } from '../../../../types/models/dashboard';
import { AIInsight, AIGoalPlan, AIGoalPlanStep, MLModel } from '../../../../types/models/ai';
import { Report, ReportParameters } from '../../../../types/models/reporting';
import { FinancialAnomaly, AnomalySeverity, AnomalyStatus, Invoice, PaymentOrder, CorporateTransaction, CorporateCard, Counterparty, Payroll } from '../../../../types/models/corporate';
import { MarketMover } from '../../../../types/models/system';
import { UserProfile } from '../../../../types/models/user';
import { AuditTrail } from '../../../../types/models/audit';
import { CurrencyCode } from '../../../../types/models/common';
import { Subscription } from '../../../../types/models/personal'; // Added for potential related metrics

// Data from the tree structure
import { anomalies as anomaliesData } from '../../../../data/anomalies';
import { marketMovers as marketMoversData } from '../../../../data/marketMovers';
import { invoices as invoicesData } from '../../../../data/invoices';
import { paymentOrders as paymentOrdersData } from '../../../../data/paymentOrders';
import { corporateTransactions as corporateTransactionsData } from '../../../../data/corporateTransactions';
import { corporateCards as corporateCardsData } from '../../../../data/corporateCards';
import { counterparties as counterpartiesData } from '../../../../data/counterparties';
import { userProfiles as userProfilesData } from '../../../../data/userProfiles';
import { mlModels as mlModelsData } from '../../../../data/mlModels';
import { auditTrails as auditTrailsData } from '../../../../data/admin/auditTrails'; // Specific admin audit trails
import { predictiveModels as predictiveModelsData } from '../../../../data/megadashboard/analytics/predictiveModels';
import { riskScores as riskScoresData } from '../../../../data/megadashboard/analytics/riskScores';

// Define interfaces for richer KPI data and benchmarking (exported for potential external use)
export interface KpiDefinition {
    id: string;
    name: string;
    description: string;
    unit: string;
    dataType: 'currency' | 'percentage' | 'number' | 'time';
    trendDirection: 'higherIsBetter' | 'lowerIsBetter'; // Indicates if a higher value is good or bad
    category: string;
}

export interface KpiBenchmarkData {
    id: string; // Unique ID for this benchmark entry
    kpiId: string; // References KpiDefinition.id
    ourValue: number;
    industryAverage: number;
    segmentAverage?: number; // Optional: average for a specific industry segment
    year?: number;
    quarter?: number;
    month?: number;
    periodLabel?: string; // e.g., "Q1 2023", "Jan 2024"
    isHistorical?: boolean; // Indicates if this is a historical data point
}

// In a real application, these might come from a central configuration or API.
// For this expansion, we define a comprehensive set of KPIs.
export const kpiDefinitions: KpiDefinition[] = [
    { id: 'cac', name: 'Customer Acquisition Cost', description: 'Cost to acquire a new customer', unit: '$', dataType: 'currency', trendDirection: 'lowerIsBetter', category: 'Marketing & Sales' },
    { id: 'cltv', name: 'Customer Lifetime Value', description: 'Total revenue expected from a customer relationship', unit: '$', dataType: 'currency', trendDirection: 'higherIsBetter', category: 'Marketing & Sales' },
    { id: 'churn_rate', name: 'Customer Churn Rate', description: 'Percentage of customers who stopped using a product/service', unit: '%', dataType: 'percentage', trendDirection: 'lowerIsBetter', category: 'Customer Success' },
    { id: 'gross_profit_margin', name: 'Gross Profit Margin', description: 'Percentage of revenue left after deducting cost of goods sold', unit: '%', dataType: 'percentage', trendDirection: 'higherIsBetter', category: 'Financial' },
    { id: 'net_profit_margin', name: 'Net Profit Margin', description: 'Percentage of revenue after all expenses', unit: '%', dataType: 'percentage', trendDirection: 'higherIsBetter', category: 'Financial' },
    { id: 'employee_retention', name: 'Employee Retention Rate', description: 'Percentage of employees retained over a period', unit: '%', dataType: 'percentage', trendDirection: 'higherIsBetter', category: 'HR' },
    { id: 'api_latency', name: 'API Latency', description: 'Average response time for critical API calls', unit: 'ms', dataType: 'time', trendDirection: 'lowerIsBetter', category: 'Infrastructure' },
    { id: 'fraud_rate', name: 'Fraud Transaction Rate', description: 'Percentage of transactions identified as fraudulent', unit: '%', dataType: 'percentage', trendDirection: 'lowerIsBetter', category: 'Security' },
    { id: 'conversion_rate', name: 'Conversion Rate', description: 'Percentage of website visitors completing a desired action', unit: '%', dataType: 'percentage', trendDirection: 'higherIsBetter', category: 'Marketing & Sales' },
    { id: 'avg_transaction_value', name: 'Average Transaction Value', description: 'Average monetary value of each transaction', unit: '$', dataType: 'currency', trendDirection: 'higherIsBetter', category: 'Financial' },
    { id: 'support_ticket_res_time', name: 'Support Ticket Resolution Time', description: 'Average time to resolve customer support tickets', unit: 'hrs', dataType: 'time', trendDirection: 'lowerIsBetter', category: 'Customer Service' },
    { id: 'payment_success_rate', name: 'Payment Success Rate', description: 'Percentage of successful payment transactions', unit: '%', dataType: 'percentage', trendDirection: 'higherIsBetter', category: 'Operations' },
    { id: 'regulatory_compliance_score', name: 'Regulatory Compliance Score', description: 'Internal score indicating adherence to regulations', unit: '/100', dataType: 'number', trendDirection: 'higherIsBetter', category: 'Regulation' },
    { id: 'user_engagement_score', name: 'User Engagement Score', description: 'AI-derived score of user activity and interaction', unit: '/10', dataType: 'number', trendDirection: 'higherIsBetter', category: 'User Client' },
];

// Helper to format KPI values based on their definition
export const formatKpiValue = (value: number, def: KpiDefinition): string => {
    if (def.dataType === 'currency') return `$${value.toFixed(2)}`;
    if (def.dataType === 'percentage') return `${value.toFixed(2)}%`;
    if (def.dataType === 'time') return `${value.toFixed(1)}${def.unit}`;
    return `${value.toFixed(2)}${def.unit}`;
};

// Component to display a single KPI benchmark, extended from the original Gauge
export const KpiBenchmarkTile: React.FC<{ data: KpiBenchmarkData; kpiDef: KpiDefinition; }> = ({ data, kpiDef }) => {
    const { ourValue, industryAverage, segmentAverage } = data;
    const isGood = kpiDef.trendDirection === 'lowerIsBetter' ? ourValue < industryAverage : ourValue > industryAverage;
    const valueColorClass = isGood ? 'text-green-400' : 'text-orange-400';
    const comparisonText = isGood ? 'Better than Avg.' : 'Worse than Avg.';

    return (
        <DashboardTile title={kpiDef.name} className="flex flex-col items-center justify-center p-4">
            <p className="text-sm text-gray-400 mt-1">{kpiDef.description}</p>
            <p className={`text-5xl font-extrabold my-3 ${valueColorClass}`}>
                {formatKpiValue(ourValue, kpiDef)}
            </p>
            <div className="text-center">
                <p className="text-md text-gray-300">Industry Avg: <span className="font-semibold">{formatKpiValue(industryAverage, kpiDef)}</span></p>
                {segmentAverage !== undefined && (
                    <p className="text-sm text-gray-500">Segment Avg: <span className="font-semibold">{formatKpiValue(segmentAverage, kpiDef)}</span></p>
                )}
                <p className={`text-xs font-medium ${valueColorClass} mt-1`}>{comparisonText}</p>
            </div>
        </DashboardTile>
    );
};

// Simple chart component for trends (using div-based representation for brevity)
export const KpiTrendChart: React.FC<{ title: string, data: KpiBenchmarkData[], kpiDef: KpiDefinition }> = ({ title, data, kpiDef }) => {
    const sortedData = [...data].sort((a, b) => {
        const primarySort = (a.year || 0) - (b.year || 0);
        if (primarySort !== 0) return primarySort;
        return (a.quarter || 0) - (b.quarter || 0);
    });

    if (sortedData.length < 2) {
        return <Card title={`Trend: ${title}`}><p className="text-gray-400">Not enough historical data for trend analysis.</p></Card>;
    }

    const firstValue = sortedData[0].ourValue;
    const lastValue = sortedData[sortedData.length - 1].ourValue;
    const trendChange = lastValue - firstValue;
    const trendDirection = kpiDef.trendDirection === 'higherIsBetter' ? (trendChange > 0 ? 'Improving' : 'Declining') : (trendChange < 0 ? 'Improving' : 'Declining');
    const trendColorClass = (kpiDef.trendDirection === 'higherIsBetter' && trendChange > 0) || (kpiDef.trendDirection === 'lowerIsBetter' && trendChange < 0) ? 'text-green-400' : 'text-red-400';

    return (
        <Card title={`Historical Trend: ${title}`}>
            <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between text-lg mb-2">
                    <span className="font-semibold">Overall Trend:</span>
                    <span className={`${trendColorClass} font-bold`}>{trendDirection} ({formatKpiValue(Math.abs(trendChange), kpiDef)})</span>
                </div>
                {sortedData.map((d, index) => (
                    <div key={d.id || index} className="flex justify-between items-center text-sm border-b border-gray-700 pb-1 last:border-b-0">
                        <span className="text-gray-300">{d.periodLabel || `Y${d.year} Q${d.quarter || 1}`}:</span>
                        <span className="font-semibold">{formatKpiValue(d.ourValue, kpiDef)}</span>
                        <span className="text-gray-400 text-right"> (Avg: {formatKpiValue(d.industryAverage, kpiDef)})</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export const BenchmarkingView: React.FC = () => {
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext);
    if (!dataContext) throw new Error("BenchmarkingView must be within DataProvider");
    if (!aiContext) throw new Error("BenchmarkingView must be within AIProvider");

    // Assume DataContext provides a richer 'benchmarks' array now.
    // If DataContext.benchmarks is still the original simple type, we'd need to adapt it.
    // For this exercise, we assume it's KpiBenchmarkData[].
    const { benchmarks: rawBenchmarks } = dataContext;
    const { generateAIResponse, aiLoading, aiError } = aiContext;

    const [recommendations, setRecommendations] = useState<string>('');
    const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
    const [selectedKpiId, setSelectedKpiId] = useState<string>('cac'); // Default selected KPI
    const [competitiveInsights, setCompetitiveInsights] = useState<AIInsight[]>([]);
    const [dynamicKpis, setDynamicKpis] = useState<DynamicKpi[]>([]);
    const [selectedSegment, setSelectedSegment] = useState<string>('overall'); // e.g., 'small_business', 'enterprise'

    const industrySegments = ['overall', 'e-commerce', 'fintech', 'healthcare']; // Simulated segments

    const currentKpiDef = kpiDefinitions.find(def => def.id === selectedKpiId) || kpiDefinitions[0];

    // Filter benchmarks for the current KPI and segment, taking the most recent non-historical value
    const currentKpiBenchmark = rawBenchmarks
        .filter(b => b.kpiId === currentKpiDef.id && !b.isHistorical)
        .find(b => (selectedSegment === 'overall' || b.segmentAverage !== undefined)); // Find a relevant benchmark for segment or overall

    // Get historical data for the selected KPI and segment
    const historicalKpiBenchmarks = rawBenchmarks
        .filter(b => b.kpiId === currentKpiDef.id && b.isHistorical && (selectedSegment === 'overall' || b.segmentAverage !== undefined))
        .sort((a, b) => (a.year || 0) - (b.year || 0) || (a.quarter || 0) - (b.quarter || 0) || (a.month || 0) - (b.month || 0));

    // AI-driven competitive intelligence analysis
    const generateCompetitiveInsights = async () => {
        setIsLoadingRecommendations(true);
        setCompetitiveInsights([]);
        try {
            const ourValue = currentKpiBenchmark?.ourValue || 0;
            const industryAvg = currentKpiBenchmark?.industryAverage || 0;
            const segmentAvg = currentKpiBenchmark?.segmentAverage || 'N/A';

            const prompt = `Our company's ${currentKpiDef.name} is ${formatKpiValue(ourValue, currentKpiDef)} (Industry Avg: ${formatKpiValue(industryAvg, currentKpiDef)}, Segment Avg: ${segmentAvg}).
            Considering general market trends (e.g., from marketMoversData: ${marketMoversData.slice(0, 2).map(m => m.title).join(', ')})
            and potential internal anomalies (e.g., recent anomaliesData: ${anomaliesData.slice(0, 1).map(a => a.description).join('') || 'none detected'}).
            Provide 3 actionable competitive insights to improve our position relative to benchmarks, focusing on unique strategies for market advantage.`;

            const responseText = await generateAIResponse(prompt);
            if (responseText) {
                setCompetitiveInsights([
                    { id: 'comp-insight-1', title: `Competitive Edge for ${currentKpiDef.name}`, summary: responseText, relevance: 5, timestamp: new Date().toISOString() }
                ]);
            }
        } catch (err) {
            console.error("Error generating competitive insights:", err);
            setCompetitiveInsights([{ id: 'error', title: 'Error', summary: `Failed to generate competitive insights: ${(err as Error).message}`, relevance: 1, timestamp: new Date().toISOString() }]);
        } finally {
            setIsLoadingRecommendations(false);
        }
    };

    // AI-driven strategy recommendations for selected KPI
    const handleGenerateKpiRecs = async () => {
        setIsLoadingRecommendations(true);
        setRecommendations('');
        try {
            const ourValue = currentKpiBenchmark?.ourValue || 0;
            const industryAvg = currentKpiBenchmark?.industryAverage || 0;
            const segmentAvg = currentKpiBenchmark?.segmentAverage || 'N/A';
            
            const prompt = `Based on our ${currentKpiDef.name} of ${formatKpiValue(ourValue, currentKpiDef)} compared to the industry average of ${formatKpiValue(industryAvg, currentKpiDef)} and segment average of ${segmentAvg}, provide 3 specific and actionable strategies to improve this KPI. Keep in mind that for ${currentKpiDef.name}, ${currentKpiDef.trendDirection === 'lowerIsBetter' ? 'a lower value is better' : 'a higher value is better'}. Consider data like user profiles (${userProfilesData.length} users), corporate transactions (${corporateTransactionsData.length} transactions), and ML models (${mlModelsData.length} models) for potential leverage.`;
            const responseText = await generateAIResponse(prompt);
            setRecommendations(responseText || 'No specific recommendations at this time.');
        } catch(err) {
            console.error("Error generating KPI recommendations:", err);
            setRecommendations('Failed to generate recommendations due to an error.');
        } finally {
            setIsLoadingRecommendations(false);
        }
    };

    // Effect to trigger AI analysis and recommendations when KPI or segment changes
    useEffect(() => {
        if (currentKpiBenchmark && currentKpiDef) {
            handleGenerateKpiRecs();
            generateCompetitiveInsights();
        } else {
            setRecommendations('');
            setCompetitiveInsights([]);
        }
    }, [selectedKpiId, selectedSegment, currentKpiBenchmark?.ourValue, currentKpiBenchmark?.industryAverage]); // Dependencies for re-running effects

    // Simulate fetching dynamic KPIs (in a real app, AIDynamicKpiButton might trigger an AI call)
    useEffect(() => {
        // For demonstration, populate some initial dynamic KPIs
        setDynamicKpis([
            { id: 'custom-kpi-1', name: 'Engagement Score (AI)', value: 7.8, unit: '/10', description: 'AI-generated user engagement metric based on platform activity.', category: 'User Behavior' },
            { id: 'custom-kpi-2', name: 'Product Feature Adoption Rate (AI)', value: 0.72, unit: '%', description: 'AI-derived rate of new feature adoption post-launch.', category: 'Product Innovation' }
        ]);
    }, []);

    const handleDynamicKpiGenerated = (kpi: DynamicKpi) => {
        setDynamicKpis(prev => [...prev, kpi]);
    };

    const handleKpiChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedKpiId(event.target.value);
    };

    const handleSegmentChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedSegment(event.target.value);
    };

    return (
        <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100 font-sans">
            <h1 className="text-5xl font-extrabold text-white tracking-tight mb-4">Business Benchmarking & AI Insights</h1>
            <p className="text-lg text-gray-400 max-w-3xl">
                Gain a competitive edge by comparing your performance against industry standards and leveraging AI-driven strategies.
                Monitor key metrics, analyze trends, and receive actionable recommendations to optimize your business operations.
            </p>

            {/* KPI Selection and Dynamic KPI Generation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-gray-800 p-4 rounded-lg shadow-md">
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-4 md:mb-0">
                    <div>
                        <label htmlFor="kpi-selector" className="block text-sm font-medium text-gray-300 mb-1">Select Core KPI:</label>
                        <select
                            id="kpi-selector"
                            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 p-2.5 w-60"
                            value={selectedKpiId}
                            onChange={handleKpiChange}
                        >
                            {kpiDefinitions.map(def => (
                                <option key={def.id} value={def.id}>{def.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="segment-selector" className="block text-sm font-medium text-gray-300 mb-1">Compare Against Segment:</label>
                        <select
                            id="segment-selector"
                            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 p-2.5 w-60"
                            value={selectedSegment}
                            onChange={handleSegmentChange}
                        >
                            {industrySegments.map(segment => (
                                <option key={segment} value={segment}>{segment.split('_').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="mt-4 md:mt-0">
                    <AIDynamicKpiButton onKpiGenerated={handleDynamicKpiGenerated} />
                </div>
            </div>

            {currentKpiBenchmark && currentKpiDef ? (
                <>
                    {/* Main KPI Benchmarking Tiles */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        <KpiBenchmarkTile data={currentKpiBenchmark} kpiDef={currentKpiDef} />

                        {/* Display a few other related KPIs from the same category */}
                        {kpiDefinitions
                            .filter(def => def.category === currentKpiDef.category && def.id !== currentKpiDef.id)
                            .slice(0, 2)
                            .map(def => {
                                const relatedBenchmark = rawBenchmarks.find(b => b.kpiId === def.id && !b.isHistorical);
                                return relatedBenchmark ? <KpiBenchmarkTile key={def.id} data={relatedBenchmark} kpiDef={def} /> : null;
                            })}

                        {/* Display dynamically generated KPIs */}
                        {dynamicKpis.length > 0 && dynamicKpis.map(dkpi => (
                            <DashboardTile key={dkpi.id} title={dkpi.name} className="flex flex-col items-center justify-center p-4">
                                <p className="text-sm text-gray-400 mt-1">{dkpi.description}</p>
                                <p className="text-5xl font-extrabold my-3 text-purple-400">
                                    {formatKpiValue(dkpi.value, { id: dkpi.id, name: dkpi.name, description: dkpi.description, unit: dkpi.unit, dataType: 'number', trendDirection: 'higherIsBetter', category: dkpi.category || 'Dynamic' })}
                                </p>
                                <p className="text-xs text-gray-500 mt-2">AI-Generated Metric</p>
                            </DashboardTile>
                        ))}
                    </div>

                    {/* AI-Powered Sections */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card title={`AI-Driven Strategy for ${currentKpiDef.name}`} className="min-h-[250px]">
                            <div className="flex flex-col h-full">
                                <div className="flex-grow min-h-[8rem] whitespace-pre-line text-sm text-gray-300 custom-scroll">
                                    {isLoadingRecommendations || aiLoading ? (
                                        <DynamicKpiLoader loadingText="Generating AI-driven strategies and recommendations..." />
                                    ) : (
                                        recommendations || 'Click "Generate New Strategies" to get AI-driven recommendations based on your KPI performance.'
                                    )}
                                    {aiError && <p className="text-red-500 mt-2">Error from AI: {aiError.message}</p>}
                                </div>
                                <button onClick={handleGenerateKpiRecs} disabled={isLoadingRecommendations || aiLoading} className="mt-4 w-full py-3 bg-cyan-600/50 hover:bg-cyan-600 rounded-lg disabled:opacity-50 transition-all duration-200">
                                    {isLoadingRecommendations || aiLoading ? (
                                        <span className="flex items-center justify-center">
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Analyzing...
                                        </span>
                                    ) : 'Generate New Strategies'}
                                </button>
                            </div>
                        </Card>

                        {competitiveInsights.length > 0 && (
                            <AIInsights title="AI Competitive Insights" insights={competitiveInsights} isLoading={isLoadingRecommendations || aiLoading} />
                        )}

                        {historicalKpiBenchmarks.length >= 2 && (
                            <KpiTrendChart title={currentKpiDef.name} data={historicalKpiBenchmarks} kpiDef={currentKpiDef} />
                        )}
                    </div>
                    
                    {/* Broader AI Advisor for business performance */}
                    <Card title="AI Advisor for Holistic Business Performance" className="p-6">
                        <AIAdvisorView
                            contextualPrompt={`Provide a high-level overview of our business performance based on the selected KPI (${currentKpiDef.name} at ${formatKpiValue(currentKpiBenchmark.ourValue, currentKpiDef)} vs Industry Avg ${formatKpiValue(currentKpiBenchmark.industryAverage, currentKpiDef)}) and suggest general areas for strategic improvement across the megadashboard business modules.`}
                            initialMessage="The AI Advisor can help you understand your overall business health and identify strategic opportunities."
                        />
                    </Card>

                    {/* Integration with other Megadashboard Analytics data */}
                    <Card title="Supporting Analytics Data & Models" className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-200 mb-3">Predictive Models Insights</h3>
                                <ul className="list-disc list-inside text-gray-300 space-y-2">
                                    {predictiveModelsData.slice(0,5).map(model => (
                                        <li key={model.id}>
                                            <span className="font-medium">{model.name}:</span> Accuracy {model.accuracy}, Status: {model.status}
                                            <p className="text-xs text-gray-500 ml-4">{model.description}</p>
                                        </li>
                                    ))}
                                    {predictiveModelsData.length === 0 && <li>No active predictive models found.</li>}
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-200 mb-3">Top Risk Scores in Megadashboard</h3>
                                <ul className="list-disc list-inside text-gray-300 space-y-2">
                                    {riskScoresData.slice(0,5).map(score => (
                                        <li key={score.id}>
                                            <span className="font-medium">{score.entityId}:</span> Score {score.score} (Level: <span className={score.level === 'High' ? 'text-red-400' : score.level === 'Medium' ? 'text-yellow-400' : 'text-green-400'}>{score.level}</span>)
                                            <p className="text-xs text-gray-500 ml-4">Source: {score.source}, Last Updated: {new Date(score.timestamp).toLocaleDateString()}</p>
                                        </li>
                                    ))}
                                    {riskScoresData.length === 0 && <li>No recent risk scores available.</li>}
                                </ul>
                            </div>
                        </div>
                    </Card>
                </>
            ) : (
                <Card className="text-center p-12 bg-gray-800 shadow-lg rounded-xl">
                    <p className="text-2xl text-gray-300 font-medium mb-4">No benchmark data available for the selected KPI and segment.</p>
                    <p className="text-lg text-gray-500">Please select a different KPI or industry segment, or ensure that relevant data has been loaded into the system.</p>
                    <p className="text-sm text-gray-600 mt-4">Tip: Check your DataContext configuration for available benchmarks.</p>
                </Card>
            )}
        </div>
    );
};

export default BenchmarkingView;