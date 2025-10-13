```typescript
import React, { useContext, useMemo, useState, useCallback, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import AIContext from '../../../../context/AIContext'; // Assuming AIContext is available for broader AI functionalities
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line, BarChart, Bar, CartesianGrid } from 'recharts';
import { FraudCase, FinancialAnomaly, AnomalySeverity, AnomalyStatus, AnomalyEntityType, AccessLog, MlModel, AuditTrail, LogEntry, DynamicKpi } from '../../../../types/models/corporate'; // Updated type imports for fraud, anomalies, logs
import { AIInsight } from '../../../../types/models/ai'; // For AI insights if generated
import { RiskScoreEntry } from '../../../../types/models/megadashboard'; // Custom type for chart data
import DashboardTile from '../../../DashboardTile'; // New component import
import AIDynamicKpiButton from '../../../AIDynamicKpiButton'; // New AI KPI component import
import AIInsights from '../../../AIInsights'; // New AI insights display component
import FeatureGuard from '../../../FeatureGuard'; // For role-based feature access
import ModalView from '../../../ModalView'; // Generic modal for case details
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // For loading state of dynamic KPIs

// Data imports from the provided tree
import fraudCasesData from '../../../../data/fraudCases';
import anomaliesData from '../../../../data/anomalies';
import accessLogsData from '../../../../data/accessLogs';
import auditTrailsData from '../../../../data/auditTrails';
import predictiveModelsData from '../../../../data/megadashboard/analytics/predictiveModels';
import riskScoresData from '../../../../data/megadashboard/analytics/riskScores';
import { GoogleGenAI } from '@google/genai';

// Define a type for the chart data if not already existing in types.
// This is a minimal definition, more comprehensive types could be in types/dashboard.ts or types/megadashboard.ts
interface FraudRiskChartData {
    time: string;
    riskScore: number;
    anomalyCount?: number;
}

const FraudDetectionView: React.FC = () => {
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext);

    if (!dataContext) throw new Error("FraudDetectionView must be within a DataProvider");
    if (!aiContext) throw new Error("FraudDetectionView must be within an AIProvider");

    const { fraudCases: initialFraudCases, updateFraudCaseStatus, addAuditLog } = dataContext;
    const { generateAIContent, aiLoading: globalAiLoading } = aiContext;

    // Local state for fraud cases, allowing filtering/sorting without affecting global context if not intended
    const [fraudCases, setFraudCases] = useState<FraudCase[]>(initialFraudCases);
    useEffect(() => {
        setFraudCases(initialFraudCases); // Keep local state in sync with context
    }, [initialFraudCases]);

    const [selectedCase, setSelectedCase] = useState<FraudCase | null>(null);
    const [aiSummary, setAiSummary] = useState('');
    const [aiRecommendations, setAiRecommendations] = useState('');
    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    const [isRecommendationsLoading, setIsRecommendationsLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState<FraudCase['status'] | 'All'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);

    // Mock current user role for FeatureGuard demonstration
    const currentUserRole = 'Admin'; // 'Analyst', 'Auditor', 'Admin'

    // Filtered fraud cases
    const filteredFraudCases = useMemo(() => {
        let cases = fraudCases;
        if (filterStatus !== 'All') {
            cases = cases.filter(c => c.status === filterStatus);
        }
        if (searchTerm) {
            cases = cases.filter(c => 
                c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.id.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        return cases;
    }, [fraudCases, filterStatus, searchTerm]);

    const kpiData = useMemo(() => {
        const activeCases = fraudCases.filter(c => c.status === 'New' || c.status === 'Investigating');
        const resolvedCases = fraudCases.filter(c => c.status === 'Resolved');
        const totalPotentialLoss = fraudCases.reduce((sum, c) => sum + c.amount, 0);
        const resolvedAmount = resolvedCases.reduce((sum, c) => sum + c.amount, 0);
        const avgRiskScore = fraudCases.length > 0 ? fraudCases.reduce((sum, c) => sum + c.riskScore, 0) / fraudCases.length : 0;
        const recentAnomalies = anomaliesData.filter(a => new Date(a.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)); // Last 24 hours

        return {
            totalCases: fraudCases.length,
            newCases: fraudCases.filter(c => c.status === 'New').length,
            investigating: activeCases.length,
            amountAtRisk: activeCases.reduce((sum, c) => sum + c.amount, 0),
            resolvedCasesCount: resolvedCases.length,
            resolvedAmount: resolvedAmount,
            avgRiskScore: avgRiskScore.toFixed(1),
            highSeverityAnomalies: recentAnomalies.filter(a => a.severity === AnomalySeverity.High).length,
        };
    }, [fraudCases, anomaliesData]);

    const chartData = useMemo(() => {
        // Aggregate fraud cases and anomalies by time for trend analysis
        const dataMap = new Map<string, { riskScoreSum: number, riskScoreCount: number, anomalyCount: number }>();

        fraudCases.forEach(c => {
            const dateKey = new Date(c.timestamp).toLocaleDateString();
            if (!dataMap.has(dateKey)) {
                dataMap.set(dateKey, { riskScoreSum: 0, riskScoreCount: 0, anomalyCount: 0 });
            }
            const entry = dataMap.get(dateKey)!;
            entry.riskScoreSum += c.riskScore;
            entry.riskScoreCount++;
        });

        anomaliesData.forEach(a => {
            const dateKey = new Date(a.timestamp).toLocaleDateString();
            if (!dataMap.has(dateKey)) {
                dataMap.set(dateKey, { riskScoreSum: 0, riskScoreCount: 0, anomalyCount: 0 });
            }
            dataMap.get(dateKey)!.anomalyCount++;
        });

        return Array.from(dataMap.entries())
            .map(([time, data]) => ({
                time: time,
                riskScore: data.riskScoreCount > 0 ? data.riskScoreSum / data.riskScoreCount : 0,
                anomalyCount: data.anomalyCount,
            }))
            .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
    }, [fraudCases, anomaliesData]);

    const getAiSummaryAndRecommendations = useCallback(async (fraudCase: FraudCase) => {
        setSelectedCase(fraudCase);
        setShowModal(true);
        setAiSummary('');
        setAiRecommendations('');
        setIsSummaryLoading(true);
        setIsRecommendationsLoading(true);

        const ai = new GoogleGenAI({apiKey: process.env.VITE_GOOGLE_AI_API_KEY as string}); // Use VITE_ prefix for Vite environment variables

        try {
            // Generate Summary
            const summaryPrompt = `Summarize this potential fraud case in 2-3 concise bullet points for a financial analyst. Case ID: ${fraudCase.id}, Description: "${fraudCase.description}", Amount: $${fraudCase.amount}, Risk Score: ${fraudCase.riskScore}, Status: ${fraudCase.status}. Focus on the key risk factors and potential impact.`;
            const summaryResponse = await ai.getGenerativeModel({model: 'gemini-pro'}).generateContent(summaryPrompt);
            setAiSummary(summaryResponse.response.text());
        } catch(err) {
            console.error("Error generating AI summary:", err);
            setAiSummary("Could not generate summary.");
        } finally {
            setIsSummaryLoading(false);
        }

        try {
            // Generate Recommendations
            const recommendationsPrompt = `Based on the following fraud case details, provide 2-3 actionable recommendations for immediate next steps. Consider both investigation and prevention. Case ID: ${fraudCase.id}, Description: "${fraudCase.description}", Amount: $${fraudCase.amount}, Risk Score: ${fraudCase.riskScore}, Status: ${fraudCase.status}.`;
            const recommendationsResponse = await ai.getGenerativeModel({model: 'gemini-pro'}).generateContent(recommendationsPrompt);
            setAiRecommendations(recommendationsResponse.response.text());
        } catch(err) {
            console.error("Error generating AI recommendations:", err);
            setAiRecommendations("Could not generate recommendations.");
        } finally {
            setIsRecommendationsLoading(false);
        }
    }, [generateAIContent]);
    
    const StatusBadge: React.FC<{ status: FraudCase['status'] }> = ({ status }) => {
        const colors = {
            'New': 'bg-red-500/20 text-red-300',
            'Investigating': 'bg-yellow-500/20 text-yellow-300',
            'Resolved': 'bg-green-500/20 text-green-300',
            'Dismissed': 'bg-gray-500/20 text-gray-300',
        };
        return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status]}`}>{status}</span>;
    };

    const handleUpdateCaseStatus = useCallback((caseId: string, newStatus: FraudCase['status']) => {
        updateFraudCaseStatus(caseId, newStatus);
        addAuditLog({
            id: `audit-${Date.now()}`,
            timestamp: new Date().toISOString(),
            userId: 'current_user_id', // Replace with actual user ID
            action: `Updated fraud case ${caseId} status to ${newStatus}`,
            details: `Case description: ${selectedCase?.description || 'N/A'}`,
            entityType: 'FraudCase',
            entityId: caseId,
        });
        setSelectedCase(prev => prev ? { ...prev, status: newStatus } : null); // Update local selectedCase
        setFraudCases(prev => prev.map(c => c.id === caseId ? { ...c, status: newStatus } : c)); // Update local fraudCases
    }, [updateFraudCaseStatus, addAuditLog, selectedCase]);

    const handleBlockUser = useCallback((userId: string) => {
        alert(`Action: Block User ${userId}`);
        addAuditLog({
            id: `audit-${Date.now()}`,
            timestamp: new Date().toISOString(),
            userId: 'current_user_id',
            action: `Blocked user ${userId} associated with fraud case`,
            details: `Triggered from fraud case ${selectedCase?.id || 'N/A'}`,
            entityType: 'User',
            entityId: userId,
        });
    }, [addAuditLog, selectedCase]);

    const handleFreezeAccount = useCallback((accountId: string) => {
        alert(`Action: Freeze Account ${accountId}`);
        addAuditLog({
            id: `audit-${Date.now()}`,
            timestamp: new Date().toISOString(),
            userId: 'current_user_id',
            action: `Froze account ${accountId} associated with fraud case`,
            details: `Triggered from fraud case ${selectedCase?.id || 'N/A'}`,
            entityType: 'Account',
            entityId: accountId,
        });
    }, [addAuditLog, selectedCase]);

    // Mock function for AI KPI insights, usually provided by AIContext
    const getKpiAIInsights = useCallback(async (kpiId: string): Promise<AIInsight[]> => {
        console.log(`Requesting AI insights for KPI: ${kpiId}`);
        // Simulate an API call
        return new Promise(resolve => {
            setTimeout(() => {
                resolve([
                    { id: '1', title: 'Trend Analysis', description: `AI analysis shows ${kpiId} has increased by 10% in the last week.` },
                    { id: '2', title: 'Peer Comparison', description: `Compared to industry peers, our ${kpiId} is performing within expected ranges.` },
                ]);
            }, 1000);
        });
    }, []);

    const modelPerformanceData = useMemo(() => {
        // Assuming predictiveModelsData contains performance metrics or allows derivation
        const latestModel = predictiveModelsData.sort((a,b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())[0];
        if (latestModel && latestModel.performanceMetrics) {
            return [
                { name: 'Accuracy', value: latestModel.performanceMetrics.accuracy * 100 },
                { name: 'Precision', value: latestModel.performanceMetrics.precision * 100 },
                { name: 'Recall', value: latestModel.performanceMetrics.recall * 100 },
                { name: 'F1-Score', value: latestModel.performanceMetrics.f1Score * 100 },
            ];
        }
        return [];
    }, [predictiveModelsData]);

    const AnomalyTypeChart: React.FC = () => {
        const aggregatedData = useMemo(() => {
            const counts = new Map<AnomalyEntityType, number>();
            anomaliesData.forEach(a => {
                counts.set(a.entityType, (counts.get(a.entityType) || 0) + 1);
            });
            return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
        }, [anomaliesData]);

        return (
            <Card title="Anomalies by Entity Type">
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={aggregatedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                        <XAxis dataKey="name" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                        <Bar dataKey="count" fill="#8884d8" name="Anomaly Count" />
                    </BarChart>
                </ResponsiveContainer>
            </Card>
        );
    };

    return (
        <>
            <div className="space-y-6 p-4 md:p-6 lg:p-8 bg-gray-900 min-h-screen text-gray-100">
                <h2 className="text-3xl font-bold text-white tracking-wider">Fraud Detection Center</h2>
                <p className="text-gray-400">Monitor, analyze, and manage potential fraud activities with advanced analytics and AI insights.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DashboardTile title="Transactions Scanned (24h)">
                        <p className="text-3xl font-bold text-white">15.2M</p>
                        <AIDynamicKpiButton kpiId="transactions-scanned" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                    <DashboardTile title="New Cases (24h)">
                        <p className="text-3xl font-bold text-red-400">{kpiData.newCases}</p>
                        <AIDynamicKpiButton kpiId="new-fraud-cases" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                    <DashboardTile title="Under Investigation">
                        <p className="text-3xl font-bold text-yellow-400">{kpiData.investigating}</p>
                        <AIDynamicKpiButton kpiId="cases-investigating" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                    <DashboardTile title="Amount at Risk">
                        <p className="text-3xl font-bold text-white">${kpiData.amountAtRisk.toLocaleString()}</p>
                        <AIDynamicKpiButton kpiId="amount-at-risk" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                    <DashboardTile title="Resolved Cases (Total)">
                        <p className="text-3xl font-bold text-green-400">{kpiData.resolvedCasesCount}</p>
                        <AIDynamicKpiButton kpiId="resolved-cases" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                     <DashboardTile title="Avg. Risk Score">
                        <p className="text-3xl font-bold text-blue-400">{kpiData.avgRiskScore}</p>
                        <AIDynamicKpiButton kpiId="avg-risk-score" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                    <DashboardTile title="High Severity Anomalies (24h)">
                        <p className="text-3xl font-bold text-purple-400">{kpiData.highSeverityAnomalies}</p>
                        <AIDynamicKpiButton kpiId="high-severity-anomalies" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                    <DashboardTile title="Total Cases">
                        <p className="text-3xl font-bold text-gray-300">{kpiData.totalCases}</p>
                        <AIDynamicKpiButton kpiId="total-cases" getAIInsights={getKpiAIInsights} />
                    </DashboardTile>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Fraud Risk & Anomaly Trend (Daily)">
                        <ResponsiveContainer width="100%" height={300}>
                            <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                                    <linearGradient id="colorAnomaly" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/><stop offset="95%" stopColor="#8884d8" stopOpacity={0}/></linearGradient>
                                </defs>
                                <XAxis dataKey="time" stroke="#9ca3af" />
                                <YAxis yAxisId="left" stroke="#ef4444" label={{ value: 'Avg. Risk Score', angle: -90, position: 'insideLeft', fill: '#ef4444' }} domain={[0, 100]} />
                                <YAxis yAxisId="right" orientation="right" stroke="#8884d8" label={{ value: 'Anomaly Count', angle: 90, position: 'insideRight', fill: '#8884d8' }} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                                <Legend />
                                <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                                <Area yAxisId="left" type="monotone" dataKey="riskScore" stroke="#ef4444" fill="url(#colorRisk)" name="Avg. Risk Score" />
                                <Line yAxisId="right" type="monotone" dataKey="anomalyCount" stroke="#8884d8" name="Daily Anomalies" />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </Card>

                    <AnomalyTypeChart />
                </div>
                
                <Card title="Fraud Model Performance">
                    <FeatureGuard requiredRole="Admin" currentRole={currentUserRole}>
                        <div className="flex flex-col md:flex-row items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                            <div className="mb-4 md:mb-0">
                                <p className="text-gray-300">Latest Model: {predictiveModelsData[0]?.name || 'N/A'} (Last Updated: {new Date(predictiveModelsData[0]?.lastUpdated || '').toLocaleDateString()})</p>
                                <p className="text-sm text-gray-500">Version: {predictiveModelsData[0]?.version || 'N/A'}</p>
                            </div>
                            <div className="flex space-x-4">
                                {modelPerformanceData.map((metric, index) => (
                                    <div key={index} className="text-center">
                                        <p className="text-xl font-bold text-blue-300">{metric.value.toFixed(2)}%</p>
                                        <p className="text-xs text-gray-400">{metric.name}</p>
                                    </div>
                                ))}
                            </div>
                            <button className="mt-4 md:mt-0 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded text-white text-sm">
                                Retrain Model
                            </button>
                        </div>
                    </FeatureGuard>
                    <FeatureGuard requiredRole="Analyst" currentRole={currentUserRole}>
                        <div className="text-sm text-gray-500 mt-4">Analyst view: Model performance is critical for threat assessment.</div>
                    </FeatureGuard>
                </Card>

                <Card title="Active Fraud Cases">
                    <div className="mb-4 flex flex-col md:flex-row gap-4">
                        <select 
                            className="p-2 border border-gray-700 rounded bg-gray-800 text-gray-300 focus:ring-cyan-500 focus:border-cyan-500"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as FraudCase['status'] | 'All')}
                        >
                            <option value="All">All Statuses</option>
                            <option value="New">New</option>
                            <option value="Investigating">Investigating</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Dismissed">Dismissed</option>
                        </select>
                        <input
                            type="text"
                            placeholder="Search by description or ID..."
                            className="p-2 border border-gray-700 rounded bg-gray-800 text-gray-300 flex-grow focus:ring-cyan-500 focus:border-cyan-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Case ID</th>
                                    <th scope="col" className="px-6 py-3">Description</th>
                                    <th scope="col" className="px-6 py-3">Risk</th>
                                    <th scope="col" className="px-6 py-3">Amount</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Timestamp</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredFraudCases.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-4 text-center text-gray-500">No fraud cases found matching criteria.</td>
                                    </tr>
                                ) : (
                                    filteredFraudCases.map(c => (
                                        <tr key={c.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                            <td className="px-6 py-4 font-medium text-cyan-300">{c.id}</td>
                                            <td className="px-6 py-4 font-medium text-white">{c.description}</td>
                                            <td className="px-6 py-4 font-mono text-red-400">{c.riskScore}</td>
                                            <td className="px-6 py-4 font-mono">${c.amount.toLocaleString()}</td>
                                            <td className="px-6 py-4"><StatusBadge status={c.status} /></td>
                                            <td className="px-6 py-4 text-xs">{new Date(c.timestamp).toLocaleString()}</td>
                                            <td className="px-6 py-4">
                                                <button onClick={() => getAiSummaryAndRecommendations(c)} className="text-xs text-cyan-300 hover:underline mr-2">View Details</button>
                                                {c.status !== 'Resolved' && c.status !== 'Dismissed' && (
                                                    <button onClick={() => handleUpdateCaseStatus(c.id, 'Resolved')} className="text-xs text-green-300 hover:underline">Resolve</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card title="Recent System Anomalies (High Severity)">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Anomaly ID</th>
                                    <th scope="col" className="px-6 py-3">Description</th>
                                    <th scope="col" className="px-6 py-3">Severity</th>
                                    <th scope="col" className="px-6 py-3">Entity Type</th>
                                    <th scope="col" className="px-6 py-3">Timestamp</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {anomaliesData.filter(a => a.severity === AnomalySeverity.High).slice(0, 5).map(a => (
                                    <tr key={a.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                        <td className="px-6 py-4 font-medium text-purple-300">{a.id}</td>
                                        <td className="px-6 py-4">{a.description}</td>
                                        <td className="px-6 py-4"><span className="px-2 py-1 text-xs font-medium rounded-full bg-red-500/20 text-red-300">{a.severity}</span></td>
                                        <td className="px-6 py-4">{a.entityType}</td>
                                        <td className="px-6 py-4 text-xs">{new Date(a.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4"><button className="text-xs text-yellow-300 hover:underline">Investigate Anomaly</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
            {showModal && selectedCase && (
                 <ModalView isOpen={showModal} onClose={() => setShowModal(false)} title={`Fraud Case Details: ${selectedCase.id}`}>
                    <div className="p-6">
                        <p className="text-gray-300 mb-4">{selectedCase.description}</p>
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-400 mb-6">
                            <div><strong>Amount:</strong> ${selectedCase.amount.toLocaleString()}</div>
                            <div><strong>Risk Score:</strong> <span className="text-red-400">{selectedCase.riskScore}</span></div>
                            <div><strong>Status:</strong> <StatusBadge status={selectedCase.status} /></div>
                            <div><strong>Timestamp:</strong> {new Date(selectedCase.timestamp).toLocaleString()}</div>
                            <div><strong>Associated User:</strong> {selectedCase.userId || 'N/A'}</div>
                            <div><strong>Transaction ID:</strong> {selectedCase.transactionId || 'N/A'}</div>
                        </div>

                        <Card title="AI Summary" className="mb-4">
                            {isSummaryLoading ? <DynamicKpiLoader text="Analyzing case..." /> : <p className="text-sm text-gray-300 whitespace-pre-line">{aiSummary}</p>}
                        </Card>
                        <Card title="AI Recommendations" className="mb-6">
                            {isRecommendationsLoading ? <DynamicKpiLoader text="Generating recommendations..." /> : <p className="text-sm text-gray-300 whitespace-pre-line">{aiRecommendations}</p>}
                        </Card>

                        <Card title="Related User Activity (Mock)" className="mb-6">
                            <ul className="list-disc list-inside text-sm text-gray-400 max-h-40 overflow-y-auto custom-scrollbar">
                                {accessLogsData.filter(log => log.userId === selectedCase.userId).slice(0, 5).map((log, index) => (
                                    <li key={index} className="py-1">
                                        <span className="font-semibold text-white">{log.action}:</span> {log.details} at {new Date(log.timestamp).toLocaleString()}
                                    </li>
                                ))}
                                {accessLogsData.filter(log => log.userId === selectedCase.userId).length === 0 && <li>No recent activity found for this user.</li>}
                            </ul>
                        </Card>

                        <Card title="Case Audit Log (Mock)" className="mb-6">
                            <ul className="list-disc list-inside text-sm text-gray-400 max-h-40 overflow-y-auto custom-scrollbar">
                                {auditTrailsData.filter(log => log.entityId === selectedCase.id).slice(0, 5).map((log, index) => (
                                    <li key={index} className="py-1">
                                        <span className="font-semibold text-white">{new Date(log.timestamp).toLocaleString()}:</span> {log.action} by {log.userId}
                                    </li>
                                ))}
                                {auditTrailsData.filter(log => log.entityId === selectedCase.id).length === 0 && <li>No audit entries for this case.</li>}
                            </ul>
                        </Card>

                        <div className="mt-4 flex flex-wrap gap-2 justify-end">
                            <button onClick={() => handleUpdateCaseStatus(selectedCase.id, 'Investigating')} className="text-sm px-3 py-1 bg-yellow-600/50 hover:bg-yellow-600 rounded">Investigate</button>
                            <button onClick={() => handleUpdateCaseStatus(selectedCase.id, 'Dismissed')} className="text-sm px-3 py-1 bg-gray-600/50 hover:bg-gray-600 rounded">Dismiss</button>
                            <button onClick={() => handleUpdateCaseStatus(selectedCase.id, 'Resolved')} className="text-sm px-3 py-1 bg-green-600/50 hover:bg-green-600 rounded">Resolve</button>
                            
                            <FeatureGuard requiredRole="Admin" currentRole={currentUserRole}>
                                {selectedCase.userId && (
                                    <button onClick={() => handleBlockUser(selectedCase.userId!)} className="text-sm px-3 py-1 bg-red-700/50 hover:bg-red-700 rounded">Block User</button>
                                )}
                                {selectedCase.accountId && ( // Assuming a mock accountId in FraudCase
                                    <button onClick={() => handleFreezeAccount(selectedCase.accountId!)} className="text-sm px-3 py-1 bg-red-700/50 hover:bg-red-700 rounded">Freeze Account</button>
                                )}
                            </FeatureGuard>
                            <button onClick={() => setShowModal(false)} className="text-sm px-3 py-1 bg-blue-600/50 hover:bg-blue-600 rounded ml-auto">Close</button>
                        </div>
                    </div>
                 </ModalView>
            )}
        </>
    );
};

export default FraudDetectionView;

// Custom ComposedChart component to consolidate recharts usage
const ComposedChart = ({ data, children, ...props }: any) => {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <RechartsComposedChart data={data} {...props}>
                {children}
            </RechartsComposedChart>
        </ResponsiveContainer>
    );
};
import { ComposedChart as RechartsComposedChart } from 'recharts'; // Rename to avoid conflict with local ComposedChart

```