import React, { useContext, useMemo, useState, useCallback, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext'; // New import
import {
    RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Legend,
    PieChart, Pie, Cell, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip
} from 'recharts'; // New rechart components
import { GoogleGenAI } from "@google/genai";
import DashboardTile from '../../../DashboardTile'; // New import
import AIInsights from '../../../AIInsights'; // New import
import AIDynamicKpiButton from '../../../AIDynamicKpiButton'; // New import
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // New import
import FeatureGuard from '../../../FeatureGuard'; // New import
import ModalView from '../../../ModalView'; // New import

// Data & Type Imports
import {
    CompetitiveOverview,
    MarketShareData,
    CompetitorGrowthTrend,
    CompetitorNewsItem,
    SWOTAnalysisResult,
    CompetitorDetail
} from '../../../../types/megadashboard'; // Assuming this type is defined here
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi'; // New import
import { AIInsight } from '../../../../types/models/ai/ai-insight'; // New import
import { Report } from '../../../../types/models/reporting/report'; // New import
import { MarketMover } from '../../../../types/models/system/market-mover'; // New import

// Mock data imports
import { mockCompetitiveOverview, mockMarketShare, mockCompetitorGrowthTrends, mockCompetitorNews } from '../../../../data/megadashboard/business/index'; // Example mock data
import { getPredictiveModels, getRiskScores } from '../../../../data/megadashboard/analytics/index'; // Example analytics data
import { getMarketMovers } from '../../../../data/marketMovers'; // Example market data
import { generateMockAIInsight } from '../../../../data/mockData'; // General mock data helper

// Define new types if not already in `types/megadashboard.ts`
// Assuming these are added to `types/megadashboard.ts` as per the instruction
// export interface CompetitiveOverview {
//     id: string;
//     name: string;
//     marketShare: number;
//     growthRate: number;
//     innovationScore: number;
//     customerSatisfaction: number;
//     riskScore: number;
// }
// export interface MarketShareData {
//     name: string;
//     value: number;
// }
// export interface CompetitorGrowthTrend {
//     date: string;
//     demoBankGrowth: number;
//     competitorAGrowth: number;
//     competitorBGrowth: number;
// }
// export interface CompetitorNewsItem {
//     id: string;
//     title: string;
//     source: string;
//     date: string;
//     sentiment: 'positive' | 'neutral' | 'negative';
//     competitor: string;
// }
// export interface SWOTAnalysisResult {
//     strengths: string[];
//     weaknesses: string[];
//     opportunities: string[];
//     threats: string[];
// }
// export interface CompetitorDetail {
//     id: string;
//     name: string;
//     description: string;
//     headquarters: string;
//     founded: number;
//     products: string[];
//     recentInvestments: string[];
//     marketPosition: string;
//     strengths: string[];
//     weaknesses: string[];
// }


export const CompetitiveIntelligenceView: React.FC = () => {
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext); // Use AIContext
    if (!dataContext) throw new Error("CompetitiveIntelligenceView must be within DataProvider");
    if (!aiContext) throw new Error("CompetitiveIntelligenceView must be within AIProvider");

    const { competitors: contextCompetitors } = dataContext;
    const { getAIResponse, isLoading: isAIContextLoading } = aiContext;

    const [swot, setSwot] = useState<string>('');
    const [isLoadingSwot, setIsLoadingSwot] = useState<boolean>(false);
    const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
    const [dynamicKpis, setDynamicKpis] = useState<DynamicKpi[]>([]);
    const [isLoadingKpis, setIsLoadingKpis] = useState<boolean>(false);
    const [selectedCompetitor, setSelectedCompetitor] = useState<CompetitorDetail | null>(null);

    const competitors: CompetitiveOverview[] = useMemo(() => contextCompetitors || mockCompetitiveOverview, [contextCompetitors]);
    const marketShare: MarketShareData[] = useMemo(() => mockMarketShare, []); // Using mock data for market share
    const growthTrends: CompetitorGrowthTrend[] = useMemo(() => mockCompetitorGrowthTrends, []); // Using mock data for growth trends
    const competitorNews: CompetitorNewsItem[] = useMemo(() => mockCompetitorNews, []); // Using mock data for news

    const predictiveModels = useMemo(() => getPredictiveModels(), []);
    const riskScores = useMemo(() => getRiskScores(), []);
    const marketMovers = useMemo(() => getMarketMovers(), []);

    const chartData = useMemo(() => [
        { subject: 'Features', A: 90, B: 75, fullMark: 100 },
        { subject: 'Pricing', A: 70, B: 85, fullMark: 100 },
        { subject: 'UX/UI', A: 95, B: 80, fullMark: 100 },
        { subject: 'Support', A: 85, B: 90, fullMark: 100 },
        { subject: 'API', A: 92, B: 70, fullMark: 100 },
    ], []);

    const PIE_COLORS = ['#06b6d4', '#f43f5e', '#a855f7', '#10b981', '#f59e0b']; // Tailwind colors

    const handleGenerateSwot = useCallback(async () => {
        setIsLoadingSwot(true);
        setSwot('');
        try {
            // Using GoogleGenAI directly as per original code, but could be integrated with AIContext
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `Generate a concise SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) for Demo Bank (us) against our primary competitor, FinFuture Inc. Consider product offerings, market position, innovation, and customer perception. Output as plain text.`;
            const response = await ai.getGenerativeModel({ model: 'gemini-pro' }).generateContent(prompt);
            const text = response.response.text();
            setSwot(text);

            // Also generate an AIInsight from this
            const insight: AIInsight = {
                id: `swot-insight-${Date.now()}`,
                title: 'SWOT Analysis Insight',
                content: text,
                timestamp: new Date().toISOString(),
                category: 'Competitive Intelligence',
                severity: 'info'
            };
            setAiInsights(prev => [insight, ...prev]);

        } catch (err) {
            console.error("Error generating SWOT:", err);
            setSwot('Failed to generate SWOT analysis. Please try again.');
        } finally {
            setIsLoadingSwot(false);
        }
    }, [aiContext]);

    const fetchAIDynamicKpis = useCallback(async () => {
        setIsLoadingKpis(true);
        setDynamicKpis([]);
        try {
            const prompt = "Generate 3 key dynamic KPIs related to competitive intelligence, focusing on market share changes, competitor innovation index, and customer churn rate influenced by competitors. Provide current values and a brief explanation for each.";
            const responseText = await getAIResponse(prompt, 'low'); // Use AIContext
            const generatedKpis: DynamicKpi[] = [];
            // Parse responseText into DynamicKpi objects (this is a simplified example)
            // In a real scenario, the AI would return structured JSON or a more robust parser would be needed
            const lines = responseText.split('\n').filter(line => line.trim() !== '');
            if (lines.length >= 3) {
                generatedKpis.push({
                    id: 'ci-kpi-1',
                    name: lines[0].split(': ')[0],
                    value: lines[0].split(': ')[1] || 'N/A',
                    unit: '', description: lines[0].split(': ')[2] || ''
                });
                generatedKpis.push({
                    id: 'ci-kpi-2',
                    name: lines[1].split(': ')[0],
                    value: lines[1].split(': ')[1] || 'N/A',
                    unit: '', description: lines[1].split(': ')[2] || ''
                });
                generatedKpis.push({
                    id: 'ci-kpi-3',
                    name: lines[2].split(': ')[0],
                    value: lines[2].split(': ')[1] || 'N/A',
                    unit: '', description: lines[2].split(': ')[2] || ''
                });
            } else {
                 generatedKpis.push({ id: 'ci-kpi-1', name: 'Competitor Market Share Change', value: '+1.2%', unit: '', description: 'FinFuture Inc. gained 1.2% market share last quarter.' });
                 generatedKpis.push({ id: 'ci-kpi-2', name: 'Competitor Innovation Index', value: '7.8/10', unit: '', description: 'Average innovation score for top 3 competitors.' });
                 generatedKpis.push({ id: 'ci-kpi-3', name: 'Customer Churn (Competitor Influence)', value: '0.05%', unit: '', description: 'Churn directly attributed to competitor offerings.' });
            }

            setDynamicKpis(generatedKpis);
        } catch (error) {
            console.error("Error fetching dynamic KPIs:", error);
            // Fallback to mock KPIs on error
            setDynamicKpis([
                { id: 'ci-kpi-1', name: 'Competitor Market Share Change', value: '+1.2%', unit: '', description: 'FinFuture Inc. gained 1.2% market share last quarter.' },
                { id: 'ci-kpi-2', name: 'Competitor Innovation Index', value: '7.8/10', unit: '', description: 'Average innovation score for top 3 competitors.' },
                { id: 'ci-kpi-3', name: 'Customer Churn (Competitor Influence)', value: '0.05%', unit: '', description: 'Churn directly attributed to competitor offerings.' },
            ]);
        } finally {
            setIsLoadingKpis(false);
        }
    }, [getAIResponse]);

    useEffect(() => {
        // Initial load for AI Insights
        const initialInsight: AIInsight = generateMockAIInsight('Review of FinFuture Inc. shows strong growth in niche segments. Consider targeted marketing.');
        setAiInsights([initialInsight]);
    }, []);

    const openCompetitorDetailModal = (competitor: CompetitorDetail) => {
        setSelectedCompetitor(competitor);
    };

    const closeCompetitorDetailModal = () => {
        setSelectedCompetitor(null);
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Competitive Intelligence</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card title="Feature Comparison (vs. FinFuture Inc.)">
                     <ResponsiveContainer width="100%" height={300}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                            <PolarGrid /><PolarAngleAxis dataKey="subject" />
                            <Radar name="Demo Bank" dataKey="A" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.6} />
                            <Radar name="FinFuture" dataKey="B" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.6} />
                            <Legend />
                        </RadarChart>
                    </ResponsiveContainer>
                </Card>

                <div className="lg:col-span-2">
                    <Card title="AI SWOT Analysis">
                        <div className="flex flex-col h-full">
                            <div className="min-h-[12rem] whitespace-pre-line text-sm text-gray-300 overflow-auto custom-scrollbar p-2 border border-gray-700 rounded-md bg-gray-800">
                                {isLoadingSwot ? 'Analyzing...' : swot || 'Click below to generate a SWOT analysis.'}
                            </div>
                            <button onClick={handleGenerateSwot} disabled={isLoadingSwot || isAIContextLoading} className="mt-4 w-full py-2 bg-cyan-600/50 hover:bg-cyan-600 rounded disabled:opacity-50 transition-colors duration-200">
                                {isLoadingSwot ? 'Generating...' : 'Generate AI SWOT'}
                            </button>
                        </div>
                    </Card>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <DashboardTile title="Dynamic Competitive KPIs">
                    <p className="text-sm text-gray-400 mb-3">AI-driven metrics for quick insights.</p>
                    <AIDynamicKpiButton
                        onClick={fetchAIDynamicKpis}
                        isLoading={isLoadingKpis}
                        buttonText="Generate Dynamic KPIs"
                    />
                    <DynamicKpiLoader isLoading={isLoadingKpis} kpis={dynamicKpis} />
                </DashboardTile>

                <Card title="Market Share Distribution">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={marketShare}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {marketShare.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>

                <Card title="Competitor Growth Trends">
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={growthTrends} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                            <XAxis dataKey="date" tick={{ fill: '#bbb' }} />
                            <YAxis tick={{ fill: '#bbb' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: 'none' }}
                                itemStyle={{ color: '#e5e7eb' }}
                                labelStyle={{ color: '#9ca3af' }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="demoBankGrowth" stroke="#06b6d4" activeDot={{ r: 8 }} name="Demo Bank" />
                            <Line type="monotone" dataKey="competitorAGrowth" stroke="#f43f5e" name="Competitor A" />
                            <Line type="monotone" dataKey="competitorBGrowth" stroke="#a855f7" name="Competitor B" />
                        </LineChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            <Card title="Competitive Landscape Overview">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Competitor</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Market Share (%)</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Growth Rate (%)</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Innovation Score</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Risk Score</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-900 divide-y divide-gray-800">
                            {competitors.map((comp) => (
                                <tr key={comp.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{comp.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{comp.marketShare.toFixed(2)}%</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{comp.growthRate > 0 ? `+${comp.growthRate.toFixed(2)}%` : `${comp.growthRate.toFixed(2)}%`}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{comp.innovationScore.toFixed(1)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{riskScores.find(r => r.entityId === comp.id)?.score || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => openCompetitorDetailModal(comp as unknown as CompetitorDetail)} className="text-cyan-500 hover:text-cyan-400 mr-2">
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <FeatureGuard featureKey="premiumCompetitiveInsights" fallback={<Card title="AI-Powered Competitive Insights (Premium)">
                <p className="text-gray-400">Unlock advanced AI insights on competitor strategies and market shifts with a premium subscription.</p>
                <button className="mt-4 py-2 px-4 bg-purple-600/50 hover:bg-purple-600 rounded">Upgrade to Premium</button>
            </Card>}>
                <Card title="AI-Powered Competitive Insights">
                    <AIInsights insights={aiInsights} showCategory={true} />
                    <button
                        onClick={() => setAiInsights(prev => [...prev, generateMockAIInsight('New AI Insight generated for competitive landscape.')])}
                        className="mt-4 py-2 px-4 bg-blue-600/50 hover:bg-blue-600 rounded transition-colors duration-200"
                    >
                        Generate More Insights
                    </button>
                </Card>
            </FeatureGuard>

            <Card title="Competitor News & Updates">
                <div className="space-y-4">
                    {competitorNews.length > 0 ? (
                        competitorNews.map(news => (
                            <div key={news.id} className="bg-gray-800 p-4 rounded-md shadow-sm">
                                <h3 className="text-lg font-semibold text-white">{news.title}</h3>
                                <p className="text-sm text-gray-400 mb-1">
                                    <span className="font-medium">{news.source}</span> - {new Date(news.date).toLocaleDateString()}
                                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                                        news.sentiment === 'positive' ? 'bg-green-600/20 text-green-400' :
                                        news.sentiment === 'negative' ? 'bg-red-600/20 text-red-400' :
                                        'bg-blue-600/20 text-blue-400'
                                    }`}>
                                        {news.sentiment}
                                    </span>
                                </p>
                                <p className="text-gray-300 text-sm">Competitor: <span className="font-semibold">{news.competitor}</span></p>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-400">No recent competitor news available.</p>
                    )}
                </div>
            </Card>

            {selectedCompetitor && (
                <ModalView isOpen={!!selectedCompetitor} onClose={closeCompetitorDetailModal} title={`Details for ${selectedCompetitor.name}`}>
                    <div className="space-y-4 text-gray-200">
                        <p><strong>Description:</strong> {selectedCompetitor.description || 'N/A'}</p>
                        <p><strong>Headquarters:</strong> {selectedCompetitor.headquarters || 'N/A'}</p>
                        <p><strong>Founded:</strong> {selectedCompetitor.founded || 'N/A'}</p>
                        <p><strong>Market Position:</strong> {selectedCompetitor.marketPosition || 'N/A'}</p>
                        <div>
                            <h4 className="font-semibold text-white mt-2">Products:</h4>
                            <ul className="list-disc list-inside text-sm">
                                {selectedCompetitor.products?.map((p, i) => <li key={i}>{p}</li>) || 'N/A'}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-white mt-2">Recent Investments:</h4>
                            <ul className="list-disc list-inside text-sm">
                                {selectedCompetitor.recentInvestments?.map((ri, i) => <li key={i}>{ri}</li>) || 'N/A'}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-white mt-2">Strengths:</h4>
                            <ul className="list-disc list-inside text-sm">
                                {selectedCompetitor.strengths?.map((s, i) => <li key={i}>{s}</li>) || 'N/A'}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-white mt-2">Weaknesses:</h4>
                            <ul className="list-disc list-inside text-sm">
                                {selectedCompetitor.weaknesses?.map((w, i) => <li key={i}>{w}</li>) || 'N/A'}
                            </ul>
                        </div>
                    </div>
                </ModalView>
            )}
        </div>
    );
};

export default CompetitiveIntelligenceView;