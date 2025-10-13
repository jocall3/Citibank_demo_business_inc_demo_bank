import React, { useContext, useState, useEffect, useCallback } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI } from "@google/genai";

// Add all features, KPIs and content from the tree

// === UI Components ===
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import FeatureGuard from '../../../FeatureGuard';
import ModalView from '../../../ModalView';
import GlobalChatbot from '../../../GlobalChatbot';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// === Contexts ===
import { AIContext } from '../../../../context/AIContext';

// === Data ===
import { complianceCases } from '../../../../data/complianceCases';
import { constitutionalArticles } from '../../../../data/constitutionalArticles';
import { auditTrails } from '../../../../data/admin/auditTrails';
import { riskScores } from '../../../../data/megadashboard/analytics/riskScores';
import { predictiveModels } from '../../../../data/megadashboard/analytics/predictiveModels';
import { apiStatus } from '../../../../data/apiStatus';
import { rolesAndPermissions } from '../../../../data/admin/rolesAndPermissions';
import { userProfiles } from '../../../../data/admin/userProfiles'; // For user context in roles/permissions

// === Types ===
import {
    // Common types
    Timestamp,
    // AI types
    AIInsight,
    MLModel,
    // Audit types
    AuditTrail,
    LogEntry,
    // Corporate types
    ComplianceCase,
    ComplianceRule,
    // Dashboard types
    DynamicKpi,
    // Platform types
    ConstitutionalArticle,
    // Security types
    Permission,
    Role,
    // System types
    ApiStatus as SystemApiStatus, // Rename to avoid conflict with `apiStatus` data import
} from '../../../../types/models'; // Assuming types/models/index.ts re-exports these

// Specific type for License if not re-exported by index.ts
// Based on the usage `licenses.map(lic => ...)` it implies `licenses` is an array of objects with `id`, `name`, `jurisdiction`, `status`, `expiryDate`.
export interface License {
    id: string;
    name: string;
    jurisdiction: string;
    status: 'Active' | 'Pending' | 'Expired' | 'Lapsed';
    expiryDate: string; // ISO date string e.g., 'YYYY-MM-DD'
    renewalCost: number;
    licensingBody: string;
    notes?: string;
    documents?: { name: string; url: string }[];
}

// Define specific data structures for new content
export interface UpcomingDeadline {
    id: string;
    name: string;
    date: Timestamp;
    status: 'Upcoming' | 'Pending' | 'Completed' | 'Overdue';
    type: 'Renewal' | 'Report' | 'Audit' | 'Other';
    notes?: string;
}

export interface RegulatoryRiskScoreEntry {
    date: Timestamp;
    score: number; // 0-100
    description?: string;
}

export interface RegulationKpi {
    id: string;
    name: string;
    value: string | number;
    unit?: string;
    trend?: 'up' | 'down' | 'stable';
    description?: string;
    color?: string;
}

// Mock Data for new sections
export const mockUpcomingDeadlines: UpcomingDeadline[] = [
    { id: '1', name: 'Annual Report Filing (NY)', date: '2024-07-31', status: 'Pending', type: 'Report' },
    { id: '2', name: 'FinCEN Registration Renewal', date: '2024-09-15', status: 'Pending', type: 'Renewal' },
    { id: '3', name: 'GDPR Compliance Audit', date: '2024-08-01', status: 'Upcoming', type: 'Audit' },
    { id: '4', name: 'Banking License Renewal (EU)', date: '2025-01-01', status: 'Upcoming', type: 'Renewal' },
    { id: '5', name: 'Money Transmitter License (CA)', date: '2024-06-30', status: 'Overdue', type: 'Renewal' },
];

export const mockRegulatoryRiskScores: RegulatoryRiskScoreEntry[] = [
    { date: '2024-01-01', score: 75, description: 'Initial baseline risk score' },
    { date: '2024-02-01', score: 78, description: 'Slight increase due to new regulatory proposal' },
    { date: '2024-03-01', score: 76, description: 'Mitigation strategies applied' },
    { date: '2024-04-01', score: 80, description: 'Increased activity in high-risk jurisdictions' },
    { date: '2024-05-01', score: 82, description: 'New product launch awaiting regulatory approval' },
    { date: '2024-06-01', score: 85, description: 'Ongoing audit findings' },
];

export const mockRegulationKpis: RegulationKpi[] = [
    { id: 'kpi-1', name: 'Active Licenses', value: 24, unit: '', trend: 'stable', description: 'Total number of active operational licenses.', color: 'text-green-400' },
    { id: 'kpi-2', name: 'Upcoming Renewals (90 days)', value: 3, unit: '', trend: 'up', description: 'Licenses requiring renewal within the next 90 days.', color: 'text-yellow-400' },
    { id: 'kpi-3', name: 'Compliance Incidents (Last 30 days)', value: 1, unit: '', trend: 'down', description: 'Reported compliance breaches or near-misses.', color: 'text-red-400' },
    { id: 'kpi-4', name: 'Average Regulatory Risk Score', value: 81, unit: '/100', trend: 'up', description: 'Average risk score across all regulated activities.', color: 'text-orange-400' },
];

export const mockAIInsights: AIInsight[] = [
    {
        id: 'ai-lic-1',
        title: 'Proactive License Renewal Alert',
        summary: 'Detected 3 licenses expiring within the next 90 days. Recommend starting renewal process for California Money Transmitter License by July 15th.',
        category: 'Licensing',
        timestamp: '2024-06-20T10:00:00Z',
        severity: 'High',
        actionItems: ['Review CA MTL requirements', 'Initiate renewal application', 'Budget for renewal cost']
    },
    {
        id: 'ai-lic-2',
        title: 'Jurisdiction Expansion Opportunity',
        summary: 'Analysis suggests high demand for cross-border payments in Brazil. New licensing requirements for Brazil might be manageable given current compliance framework.',
        category: 'Market Expansion',
        timestamp: '2024-06-19T14:30:00Z',
        severity: 'Medium',
        actionItems: ['Consult legal on Brazil licensing', 'Assess market potential', 'Financial projection for expansion']
    }
];

const LicensingView: React.FC = () => {
    const dataContext = useContext(DataContext);
    if (!dataContext) throw new Error("LicensingView must be within DataProvider");

    const aiContext = useContext(AIContext); // Assuming AIContext also exists
    const { generateAIInsight } = aiContext || {}; // Destructure AI utilities

    // Destructure licenses from dataContext, assuming it's an array of the `License` interface
    // Provide a default empty array to prevent issues if `licenses` is undefined in context
    const { licenses = [] } = dataContext as { licenses?: License[] }; 

    const [isCheckerOpen, setCheckerOpen] = useState(false);
    const [featureDesc, setFeatureDesc] = useState("A new feature to allow cross-border payments to Brazil.");
    const [complianceReport, setComplianceReport] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSandboxOpen, setSandboxOpen] = useState(false);
    const [sandboxFeatureDesc, setSandboxFeatureDesc] = useState("Proposing a new AI-driven fraud detection model in EU region.");
    const [sandboxResponse, setSandboxResponse] = useState('');
    const [isSandboxLoading, setIsSandboxLoading] = useState(false);
    const [aiInsights, setAiInsights] = useState<AIInsight[]>(mockAIInsights);
    const [dynamicKpis, setDynamicKpis] = useState<RegulationKpi[]>(mockRegulationKpis);

    const handleCheckCompliance = async () => {
        setIsLoading(true);
        setComplianceReport('');
        try {
            if (!process.env.API_KEY) {
                setComplianceReport("API Key is not set for Google GenAI.");
                setIsLoading(false);
                return;
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            // Using a more recent model if available
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash-latest' }); 
            const licensesSummary = licenses.map(lic => `${lic.name} (${lic.jurisdiction}, Status: ${lic.status}, Expiry: ${lic.expiryDate})`).join('; ');
            const complianceCasesSummary = complianceCases.filter(c => c.status !== 'Closed').map(c => `Case ID: ${c.id}, Type: ${c.type}, Status: ${c.status}`).join('; ');
            const constitutionalArticlesSummary = constitutionalArticles.map(ca => `Article: "${ca.title}" relevant to ${ca.topic}`).join('; ');

            const prompt = `As a highly experienced compliance expert for a global financial institution, provide a comprehensive regulatory assessment for the following new feature proposal: "${featureDesc}".

            Consider the following existing context:
            - Our current active licenses: [${licensesSummary}]
            - Open compliance cases: [${complianceCasesSummary}]
            - Relevant constitutional articles/principles: [${constitutionalArticlesSummary}]

            Your report should cover:
            1.  **Required New Licenses/Permits:** Based on the feature and current licenses, identify specific new licenses or permits potentially needed, detailing the jurisdiction and type.
            2.  **Regulatory Impacts & Obligations:** Outline key regulations (e.g., GDPR, AML, consumer protection laws, specific financial acts) that this feature might trigger or significantly impact.
            3.  **Compliance Steps & Mitigation:** Suggest concrete compliance steps, policy updates, or risk mitigation strategies.
            4.  **Jurisdictional Considerations:** Highlight any specific nuances or complexities related to different jurisdictions.
            5.  **Alignment with Internal Frameworks:** Briefly comment on how this aligns with or challenges our internal constitutional articles/compliance rules.
            6.  **Next Steps:** Provide clear, actionable next steps for the legal and compliance teams.
            
            Format your response as a detailed, well-structured report.`;
            
            const result = await model.generateContent(prompt);
            const response = result.response;
            setComplianceReport(response.text());
        } catch (err) {
            console.error("AI Compliance Check Error:", err);
            setComplianceReport("Failed to get compliance report. Please check console for details.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleRunRegulatorySandbox = useCallback(async () => {
        setIsSandboxLoading(true);
        setSandboxResponse('');
        try {
            if (!process.env.API_KEY) {
                setSandboxResponse("API Key is not set for Google GenAI.");
                setIsSandboxLoading(false);
                return;
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
            const prompt = `Simulate a regulatory sandbox evaluation for the following proposed financial feature: "${sandboxFeatureDesc}". Assume this is an experimental environment for new financial products/services.

            Provide feedback on:
            1.  **Primary Regulatory Challenges:** What are the top 3 regulatory hurdles this feature would face?
            2.  **Potential Risks Identified:** What risks (e.g., consumer, systemic, operational, data privacy) would regulators highlight?
            3.  **Required Data/Metrics for Evaluation:** What key data points or performance metrics would regulators demand during the sandbox period?
            4.  **Simulated Regulatory Outcome/Feedback:** Provide a summary of how a typical financial regulator might respond to this proposal after an initial sandbox period (e.g., 'Proceed with cautions', 'Requires significant amendments', 'Not approved for full launch without X, Y, Z').

            Be concise and focus on regulatory perspective.`;
            const result = await model.generateContent(prompt);
            const response = result.response;
            setSandboxResponse(response.text());
        } catch (err) {
            console.error("Regulatory Sandbox Error:", err);
            setSandboxResponse("Failed to run sandbox simulation. Please check console for details.");
        } finally {
            setIsSandboxLoading(false);
        }
    }, [sandboxFeatureDesc]);

    useEffect(() => {
        // Example of using AIContext if available to fetch or generate AI insights
        // In a real application, this might dispatch an action to fetch insights
        // or trigger AI generation based on certain conditions.
        if (generateAIInsight) {
            // Placeholder: Could trigger an AI insight generation for "upcoming regulatory changes"
            // generateAIInsight('Analyze potential impact of upcoming EU MiFID III on our investment licenses.');
        }
    }, [generateAIInsight]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active': return 'text-green-400';
            case 'Pending': return 'text-yellow-400';
            case 'Expired': return 'text-red-400';
            case 'Overdue': return 'text-red-500';
            case 'Upcoming': return 'text-blue-400';
            case 'Open': return 'text-orange-400';
            case 'In Progress': return 'text-yellow-400';
            default: return 'text-gray-400';
        }
    };

    const getKpiValue = useCallback((id: string) => {
        const kpi = dynamicKpis.find(k => k.id === id);
        return kpi ? kpi.value : 'N/A';
    }, [dynamicKpis]);

    const getKpiTrend = useCallback((id: string) => {
        const kpi = dynamicKpis.find(k => k.id === id);
        if (!kpi || !kpi.trend) return null;
        const icon = kpi.trend === 'up' ? '▲' : kpi.trend === 'down' ? '▼' : '-';
        const color = kpi.trend === 'up' ? 'text-green-400' : kpi.trend === 'down' ? 'text-red-400' : 'text-gray-400';
        return <span className={`ml-2 ${color}`}>{icon}</span>;
    }, [dynamicKpis]);


    return (
        <>
            <div className="space-y-6 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-white tracking-tight">Regulatory & Licensing Hub</h2>
                    <div className="flex space-x-4">
                        <button onClick={() => setCheckerOpen(true)} className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-base font-medium transition duration-200">
                            AI Compliance Check
                        </button>
                        <button onClick={() => setSandboxOpen(true)} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-base font-medium transition duration-200">
                            Regulatory Sandbox
                        </button>
                    </div>
                </div>

                {/* Regulation KPIs */}
                <Card title="Regulation Overview KPIs" className="bg-gray-800/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {mockRegulationKpis.map(kpi => (
                            <DashboardTile
                                key={kpi.id}
                                title={kpi.name}
                                value={kpi.value}
                                unit={kpi.unit}
                                description={kpi.description}
                                trend={kpi.trend}
                                color={kpi.color}
                            />
                        ))}
                        {/* AIDynamicKpiButton to allow users to generate custom KPIs based on regulatory data */}
                        <AIDynamicKpiButton onKpiGenerated={(newKpi) => setDynamicKpis(prev => [...prev, {
                            id: `dynamic-${Date.now()}`,
                            name: newKpi.title,
                            value: 'N/A', // KPILoader would fetch this
                            description: newKpi.description,
                            color: 'text-purple-400'
                        }])} />
                    </div>
                </Card>

                {/* AI Insights for Licensing and Compliance */}
                <AIInsights title="Proactive Regulatory Insights" insights={aiInsights} />

                {/* License Repository */}
                <Card title="License Repository" className="bg-gray-800/50">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left">License Name</th>
                                    <th scope="col" className="px-6 py-3 text-left">Jurisdiction</th>
                                    <th scope="col" className="px-6 py-3 text-left">Status</th>
                                    <th scope="col" className="px-6 py-3 text-left">Expiry</th>
                                    <th scope="col" className="px-6 py-3 text-left">Cost</th>
                                    <th scope="col" className="px-6 py-3 text-left">Body</th>
                                    <th scope="col" className="px-6 py-3 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {licenses.length > 0 ? (
                                    licenses.map(lic => (
                                        <tr key={lic.id} className="border-b border-gray-700 hover:bg-gray-700/30">
                                            <td className="px-6 py-4 text-white font-medium">{lic.name}</td>
                                            <td className="px-6 py-4">{lic.jurisdiction}</td>
                                            <td className="px-6 py-4"><span className={`${getStatusColor(lic.status)}`}>{lic.status}</span></td>
                                            <td className="px-6 py-4">{lic.expiryDate}</td>
                                            <td className="px-6 py-4">${lic.renewalCost?.toLocaleString()}</td>
                                            <td className="px-6 py-4">{lic.licensingBody}</td>
                                            <td className="px-6 py-4">
                                                <button className="text-blue-400 hover:underline text-xs">View Details</button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan={7} className="px-6 py-4 text-center text-gray-400">No licenses found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Upcoming Regulatory Deadlines */}
                <Card title="Upcoming Regulatory Deadlines" className="bg-gray-800/50">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left">Deadline Name</th>
                                    <th scope="col" className="px-6 py-3 text-left">Type</th>
                                    <th scope="col" className="px-6 py-3 text-left">Due Date</th>
                                    <th scope="col" className="px-6 py-3 text-left">Status</th>
                                    <th scope="col" className="px-6 py-3 text-left">Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mockUpcomingDeadlines.length > 0 ? (
                                    mockUpcomingDeadlines.map(deadline => (
                                        <tr key={deadline.id} className="border-b border-gray-700 hover:bg-gray-700/30">
                                            <td className="px-6 py-4 text-white font-medium">{deadline.name}</td>
                                            <td className="px-6 py-4">{deadline.type}</td>
                                            <td className="px-6 py-4">{new Date(deadline.date).toLocaleDateString()}</td>
                                            <td className="px-6 py-4"><span className={`${getStatusColor(deadline.status)}`}>{deadline.status}</span></td>
                                            <td className="px-6 py-4 text-gray-400">{deadline.notes || 'N/A'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-400">No upcoming deadlines.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Regulatory Risk Score Trend */}
                <Card title="Regulatory Risk Score Trend" className="bg-gray-800/50">
                    <FeatureGuard featureKey="regulatoryRiskAnalytics">
                        <p className="text-gray-400 text-sm mb-4">Historical trend of the aggregated regulatory risk score.</p>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={mockRegulatoryRiskScores.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) }))}
                                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                                    <XAxis dataKey="date" stroke="#999" />
                                    <YAxis stroke="#999" domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#333', border: '1px solid #555', color: '#eee' }}
                                        labelStyle={{ color: '#aaa' }}
                                        formatter={(value: number, name: string, props: any) => [`${value}/100`, 'Risk Score']}
                                        labelFormatter={(label: string) => `Month: ${label}`}
                                    />
                                    <Line type="monotone" dataKey="score" stroke="#8884d8" activeDot={{ r: 8 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                        <p className="text-gray-500 text-xs mt-4">Higher scores indicate increased regulatory risk factors.</p>
                    </FeatureGuard>
                </Card>

                {/* Compliance Cases Overview */}
                <Card title="Open Compliance Cases" className="bg-gray-800/50">
                    <p className="text-gray-400 text-sm mb-4">Summary of active compliance incidents and investigations.</p>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left">Case ID</th>
                                    <th scope="col" className="px-6 py-3 text-left">Type</th>
                                    <th scope="col" className="px-6 py-3 text-left">Status</th>
                                    <th scope="col" className="px-6 py-3 text-left">Priority</th>
                                    <th scope="col" className="px-6 py-3 text-left">Opened Date</th>
                                    <th scope="col" className="px-6 py-3 text-left">Assigned To</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complianceCases.length > 0 ? (
                                    complianceCases.filter(c => c.status !== 'Closed').map(caseItem => (
                                        <tr key={caseItem.id} className="border-b border-gray-700 hover:bg-gray-700/30">
                                            <td className="px-6 py-4 text-white font-medium">{caseItem.id}</td>
                                            <td className="px-6 py-4">{caseItem.type}</td>
                                            <td className="px-6 py-4"><span className={`${getStatusColor(caseItem.status)}`}>{caseItem.status}</span></td>
                                            <td className="px-6 py-4">{caseItem.priority}</td>
                                            <td className="px-6 py-4">{new Date(caseItem.openedDate).toLocaleDateString()}</td>
                                            <td className="px-6 py-4">{caseItem.assignedTo || 'N/A'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-400">No open compliance cases.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Relevant Constitutional Articles */}
                <Card title="Relevant Constitutional Articles" className="bg-gray-800/50">
                    <FeatureGuard featureKey="constitutionalLegalFramework">
                        <p className="text-gray-400 text-sm mb-4">Core principles guiding our institutional regulatory stance.</p>
                        <div className="space-y-4">
                            {constitutionalArticles.slice(0, 3).map(article => ( // Display a few relevant ones
                                <div key={article.id} className="p-4 bg-gray-900/30 rounded-lg shadow-inner border border-gray-700">
                                    <h4 className="text-lg font-semibold text-white">{article.title}</h4>
                                    <p className="text-gray-300 text-sm mt-1">{article.description}</p>
                                    <p className="text-gray-500 text-xs mt-2">Topic: {article.topic}</p>
                                    <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline text-xs mt-2 inline-block">Read Full Article</a>
                                </div>
                            ))}
                            {constitutionalArticles.length > 3 && (
                                <button className="text-cyan-400 hover:underline text-sm mt-2">View All Articles</button>
                            )}
                        </div>
                    </FeatureGuard>
                </Card>
                
                {/* Global Chatbot for Quick Queries */}
                <GlobalChatbot triggerPhrase="licensing regulations" initialMessage="Hello! How can I assist you with licensing or regulatory queries today?" />
            </div>

            {/* AI Compliance Checker Modal */}
            {isCheckerOpen && (
                <ModalView title="AI Compliance Checker" onClose={() => setCheckerOpen(false)}>
                    <div className="p-6 space-y-4">
                        <p className="text-gray-400 text-sm">
                            Utilize AI to assess potential regulatory impacts and licensing requirements for new features.
                        </p>
                        <label htmlFor="featureDesc" className="block text-gray-300 text-sm font-medium">Feature Description:</label>
                        <textarea
                            id="featureDesc"
                            value={featureDesc}
                            onChange={e => setFeatureDesc(e.target.value)}
                            className="w-full h-32 bg-gray-700/50 p-3 rounded-lg text-white border border-gray-600 focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                            placeholder="Describe your new feature for compliance review (e.g., 'Launch a new crypto lending product in European markets')..."
                        />
                        <button
                            onClick={handleCheckCompliance}
                            disabled={isLoading}
                            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                        >
                            {isLoading ? 'Checking Compliance...' : 'Check Compliance'}
                        </button>
                        {complianceReport && (
                            <div className="p-4 bg-gray-900/50 rounded-lg whitespace-pre-line text-sm text-gray-200 border border-gray-700">
                                <h4 className="font-semibold text-white mb-2">AI Compliance Report:</h4>
                                {complianceReport}
                            </div>
                        )}
                    </div>
                </ModalView>
            )}

            {/* Regulatory Sandbox Modal */}
            {isSandboxOpen && (
                <ModalView title="Regulatory Sandbox Simulation" onClose={() => setSandboxOpen(false)}>
                    <div className="p-6 space-y-4">
                        <p className="text-gray-400 text-sm">
                            Simulate regulatory feedback for new features or changes in a controlled virtual environment.
                        </p>
                        <label htmlFor="sandboxFeatureDesc" className="block text-gray-300 text-sm font-medium">Proposed Feature Description:</label>
                        <textarea
                            id="sandboxFeatureDesc"
                            value={sandboxFeatureDesc}
                            onChange={e => setSandboxFeatureDesc(e.target.value)}
                            className="w-full h-32 bg-gray-700/50 p-3 rounded-lg text-white border border-gray-600 focus:border-indigo-500 focus:ring focus:ring-indigo-500 focus:ring-opacity-50"
                            placeholder="Describe the feature you want to test in the regulatory sandbox (e.g., 'Pilot a biometric payment authentication system in Germany')..."
                        />
                        <button
                            onClick={handleRunRegulatorySandbox}
                            disabled={isSandboxLoading}
                            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                        >
                            {isSandboxLoading ? 'Running Sandbox...' : 'Run Regulatory Sandbox'}
                        </button>
                        {sandboxResponse && (
                            <div className="p-4 bg-gray-900/50 rounded-lg whitespace-pre-line text-sm text-gray-200 border border-gray-700">
                                <h4 className="font-semibold text-white mb-2">Sandbox Simulation Feedback:</h4>
                                {sandboxResponse}
                            </div>
                        )}
                    </div>
                </ModalView>
            )}
        </>
    );
};

export default LicensingView;