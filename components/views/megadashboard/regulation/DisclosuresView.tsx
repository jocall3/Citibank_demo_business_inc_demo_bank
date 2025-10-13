```typescript
// components/views/megadashboard/regulation/DisclosuresView.tsx
import React, { useContext, useState, useEffect, useMemo, useCallback } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenerativeAI } from "@google/generative-ai"; // Corrected import to use GoogleGenerativeAI

// Importing new components based on the tree
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import FeatureGuard from '../../../FeatureGuard';

// Importing types from the tree - using specific paths for clarity
import { ComplianceCase } from '../../../../types/models/corporate/compliance-case';
import { AuditTrail, LogEntry } from '../../../../types/models/audit';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { AIInsight } from '../../../../types/models/ai/ai-insight'; // Specific path for AIInsight
import { FeatureDetails } from '../../../../types/models/paywall/feature-details'; // For FeatureGuard
import { SortOrder } from '../../../../types/models/common/sort-order'; // Specific path for SortOrder

// Import specific mock data files
import { disclosures as allDisclosuresData } from '../../../../data/megadashboard/regulation'; // Adjusting path based on typical index.ts usage
import { complianceCases as allComplianceCases } from '../../../../data/complianceCases';
import { auditTrails as allAuditTrails } from '../../../../data/auditTrails';
import { riskScores as allRiskScores } from '../../../../data/megadashboard/analytics/riskScores'; // Assuming specific analytics path

// Define a simple Disclosure interface based on extended needs, also compatible with DataContext's current output
interface Disclosure {
    id: string;
    title: string;
    jurisdiction: string;
    filingDate: string; // ISO date string
    status: 'Filed' | 'Pending' | 'Rejected' | 'Draft';
    type: 'Regulatory Update' | 'Incident Report' | 'Financial Statement' | 'Legal Notice';
    relatedComplianceCaseId?: string;
    summary: string;
}

// Define RiskScore for KPI calculation, if not explicitly imported from types
interface RiskScore { id: string; name: string; score: number; }

// Assuming DataContext might evolve, but for now explicitly using mock data for added features
interface DataContextType {
    disclosures: Disclosure[];
    // Other data properties can be added here if DataContext expands
}

// Helper for feature guarding (these would typically come from a constants file)
export const FEATURES = {
    ADVANCED_AI_DRAFTING: 'ADVANCED_AI_DRAFTING',
    DISCLOSURE_ANALYTICS: 'DISCLOSURE_ANALYTICS',
    BATCH_FILING: 'BATCH_FILING', // Example of another feature
};

// Define local types for sorting/filtering
type DisclosureSortKey = 'title' | 'jurisdiction' | 'filingDate' | 'status' | 'type';
type DisclosureFilterType = 'All' | 'Filed' | 'Pending' | 'Rejected' | 'Draft';
type DisclosureTypeFilter = 'All' | 'Regulatory Update' | 'Incident Report' | 'Financial Statement' | 'Legal Notice';


export const DisclosuresView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("DisclosuresView must be within DataProvider");

    // Use context disclosures if available, otherwise fall back to comprehensive mock data
    const contextDisclosures = (context as unknown as DataContextType).disclosures || [];
    const [disclosures, setDisclosures] = useState<Disclosure[]>(
        contextDisclosures.length > 0 ? contextDisclosures : allDisclosuresData.map(d => ({ ...d, summary: d.summary || d.title })) // Ensure summary field exists
    );

    // Using mock data for features not yet in DataContext
    const [complianceCases] = useState<ComplianceCase[]>(allComplianceCases);
    const [auditLogs, setAuditLogs] = useState<LogEntry[]>(allAuditTrails);
    const [riskScores] = useState<RiskScore[]>(allRiskScores); // Use imported riskScores

    // AI Disclosure Drafter State
    const [isDrafterOpen, setDrafterOpen] = useState(false);
    const [prompt, setPrompt] = useState("A minor data breach affecting 500 users, no PII exposed. Draft for public release, focusing on transparency and minimal impact.");
    const [draft, setDraft] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [aiDraftSuggestions, setAiDraftSuggestions] = useState<AIInsight[]>([]); // Renamed for clarity

    // Filtering and Sorting State
    const [filterStatus, setFilterStatus] = useState<DisclosureFilterType>('All');
    const [filterType, setFilterType] = useState<DisclosureTypeFilter>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<DisclosureSortKey>('filingDate');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const disclosuresPerPage = 10;

    // Initialize AI API using GoogleGenerativeAI
    const ai = useMemo(() => {
        // In a Vite project, environment variables are accessed via import.meta.env
        // But the original code uses process.env.API_KEY, so I'll preserve that.
        // Adding a fallback for Vite's env if process.env isn't populated as expected.
        const apiKey = (typeof process !== 'undefined' && process.env.API_KEY) || (typeof import.meta !== 'undefined' && import.meta.env.VITE_GOOGLE_API_KEY);
        if (apiKey) {
            return new GoogleGenerativeAI(apiKey as string);
        }
        console.warn("GoogleGenerativeAI API Key not found. AI features may be limited. Please set process.env.API_KEY or VITE_GOOGLE_API_KEY.");
        return null;
    }, []);

    // Effect to update local disclosures if context changes
    useEffect(() => {
        // If context data arrives later, update the local state, ensuring 'summary' exists.
        if (contextDisclosures.length > 0 && disclosures.length !== contextDisclosures.length) { // Simple check to avoid infinite loop
            setDisclosures(contextDisclosures.map(d => ({ ...d, summary: d.summary || d.title })));
        }
    }, [contextDisclosures]);


    // AI-driven disclosure drafting
    const handleDraft = async () => {
        if (!ai) {
            alert("AI service not available. Please check API key configuration.");
            return;
        }
        setIsLoading(true);
        setDraft('');
        setAiDraftSuggestions([]);

        try {
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
            const generationConfig = {
                temperature: 0.7,
                topP: 0.95,
                topK: 60,
            };

            const fullPrompt = `You are a legal AI assistant specializing in regulatory compliance. Your task is to draft a concise, professional, and legally sound public disclosure statement (maximum 250 words) based on the following event description. Focus on transparency, factual accuracy, and mitigating reputational risk. Include a clear call to action or next steps if appropriate.
                Event Details: "${prompt}"
                Draft:`;

            const result = await model.generateContent(fullPrompt, generationConfig);
            const responseText = result.response.text();
            setDraft(responseText);

            // Generate AI insights for refinement of the drafted disclosure
            const insightPrompt = `Review the following public disclosure draft for potential regulatory compliance gaps, areas for improved clarity, tone, and completeness. Provide specific, actionable suggestions as a bulleted list.
                Disclosure Draft: "${responseText}"
                Critique and Suggestions:`;
            const insightResult = await model.generateContent(insightPrompt, generationConfig);
            const insightText = insightResult.response.text();

            // Attempt to parse insightText into AIInsight[] if it's bulleted, otherwise, use a single insight.
            const insights: AIInsight[] = insightText.split('\n').filter(line => line.trim().startsWith('* ') || line.trim().startsWith('- ')).map((line, index) => ({
                id: `suggestion-${index}`,
                title: `Suggestion ${index + 1}`,
                description: line.substring(2).trim(),
                category: 'Draft Review',
                severity: 'medium',
            }));
            setAiDraftSuggestions(insights.length > 0 ? insights : [{ id: 'general-insight', title: 'General Review', description: insightText, category: 'Draft Review', severity: 'low' }]);

        } catch (err) {
            console.error("Error drafting disclosure or generating insights:", err);
            setDraft("Failed to draft disclosure. An error occurred with the AI service. Please try again or refine your prompt.");
            setAiDraftSuggestions([{ id: 'error-ai', title: 'AI Service Error', description: 'Failed to generate AI insights due to an error.', category: 'Error', severity: 'high' }]);
        } finally {
            setIsLoading(false);
        }
    };

    // KPI Data for the view
    const kpiData: DynamicKpi[] = useMemo(() => {
        const totalDisclosures = disclosures.length;
        const pendingDisclosures = disclosures.filter(d => d.status === 'Pending' || d.status === 'Draft').length;
        const overdueFilings = disclosures.filter(d => d.status === 'Pending' && new Date(d.filingDate) < new Date()).length; // Simplified overdue check

        // Calculate average risk score from imported riskScores
        const totalRiskScore = riskScores.reduce((sum, score) => sum + score.score, 0);
        const avgRiskScore = riskScores.length > 0 ? (totalRiskScore / riskScores.length).toFixed(1) : '0';

        return [
            { id: 'total-disclosures', label: 'Total Disclosures', value: totalDisclosures, unit: '', trend: totalDisclosures > 50 ? 'up' : 'stable', description: 'Number of disclosures on record.', category: 'Regulation' },
            { id: 'pending-filings', label: 'Pending Filings', value: pendingDisclosures, unit: '', trend: pendingDisclosures > 5 ? 'up' : 'down', description: 'Disclosures awaiting submission or approval.', category: 'Workflow' },
            { id: 'overdue-filings', label: 'Overdue Filings', value: overdueFilings, unit: '', trend: overdueFilings > 0 ? 'up' : 'down', description: 'Disclosures past their filing date, requiring urgent attention.', category: 'Critical' },
            { id: 'avg-compliance-risk', label: 'Avg. Compliance Risk', value: avgRiskScore, unit: '/10', trend: parseFloat(avgRiskScore) > 5 ? 'up' : 'down', description: 'Average risk score across related compliance items, reflecting potential exposure.', category: 'Risk Management' },
        ];
    }, [disclosures, riskScores]);

    // Filtered and Sorted Disclosures
    const filteredDisclosures = useMemo(() => {
        let filtered = disclosures;

        if (filterStatus !== 'All') {
            filtered = filtered.filter(d => d.status === filterStatus);
        }
        if (filterType !== 'All') {
            filtered = filtered.filter(d => d.type === filterType);
        }
        if (searchTerm) {
            filtered = filtered.filter(d =>
                d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                d.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
                d.jurisdiction.toLowerCase().includes(searchTerm.toLowerCase()) ||
                d.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
                d.type.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return filtered.sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            }
            // Fallback for non-string types or if types are mixed
            if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [disclosures, filterStatus, filterType, searchTerm, sortKey, sortOrder]);

    // Pagination
    const paginatedDisclosures = useMemo(() => {
        const startIndex = (currentPage - 1) * disclosuresPerPage;
        const endIndex = startIndex + disclosuresPerPage;
        return filteredDisclosures.slice(startIndex, endIndex);
    }, [filteredDisclosures, currentPage, disclosuresPerPage]);

    const totalPages = Math.ceil(filteredDisclosures.length / disclosuresPerPage);

    const handlePageChange = useCallback((page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    }, [totalPages]);


    // Function to simulate filing a disclosure (for demo purposes)
    const handleFileDisclosure = (disclosureId: string) => {
        setDisclosures(prev =>
            prev.map(d => (d.id === disclosureId ? { ...d, status: 'Filed', filingDate: new Date().toISOString().split('T')[0] } : d))
        );
        // Log this action
        const newLog: LogEntry = {
            id: `log-${Date.now()}`,
            timestamp: new Date().toISOString(),
            userId: 'compliance_officer_1', // Replace with actual user ID context
            action: `Filed disclosure: ${disclosureId}`,
            category: 'Regulation',
            details: `Disclosure ID ${disclosureId} successfully moved to 'Filed' status.`,
            severity: 'info',
        };
        setAuditLogs(prev => [newLog, ...prev]);
        alert(`Disclosure ${disclosureId} has been successfully filed.`);
    };

    // Function to simulate reviewing a compliance case related to a disclosure
    const viewComplianceCase = (caseId: string) => {
        const relatedCase = complianceCases.find(c => c.id === caseId);
        if (relatedCase) {
            // In a real app, this would open a modal or navigate to the compliance case view.
            alert(`Viewing Compliance Case: ${relatedCase.title}\nStatus: ${relatedCase.status}\nDescription: ${relatedCase.description}\nSeverity: ${relatedCase.severity}`);
        } else {
            alert('Related compliance case not found.');
        }
    };

    return (
        <>
            <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-white font-sans">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                        Regulatory Disclosures Hub
                    </h1>
                    <FeatureGuard featureKey={FEATURES.ADVANCED_AI_DRAFTING} fallback={
                        <span className="text-sm text-gray-500 bg-gray-800 p-2 rounded-lg border border-gray-700">Upgrade for AI drafting</span>
                    }>
                        <button onClick={() => setDrafterOpen(true)} className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-xl text-lg font-semibold shadow-lg transition duration-300 transform hover:scale-105">
                            AI Disclosure Drafter
                        </button>
                    </FeatureGuard>
                </div>

                {/* KPIs Section */}
                <Card title="Disclosure Overview KPIs" className="bg-gray-800 border border-gray-700 shadow-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {kpiData.map(kpi => (
                            <DashboardTile
                                key={kpi.id}
                                title={kpi.label}
                                value={kpi.value}
                                unit={kpi.unit}
                                trend={kpi.trend}
                                description={kpi.description}
                                KpiButton={AIDynamicKpiButton} // Integrate AI KPI button
                            />
                        ))}
                    </div>
                </Card>

                {/* Main Regulatory Filings Section */}
                <Card title="Regulatory Filings Register" className="bg-gray-800 border border-gray-700 shadow-xl">
                    <div className="mb-4 flex flex-wrap gap-4 items-center">
                        <input
                            type="text"
                            placeholder="Search disclosures..."
                            className="flex-grow p-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <select
                            value={filterStatus}
                            onChange={(e) => { setFilterStatus(e.target.value as DisclosureFilterType); setCurrentPage(1); }}
                            className="p-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Filed">Filed</option>
                            <option value="Pending">Pending</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Draft">Draft</option>
                        </select>
                        <select
                            value={filterType}
                            onChange={(e) => { setFilterType(e.target.value as DisclosureTypeFilter); setCurrentPage(1); }}
                            className="p-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        >
                            <option value="All">All Types</option>
                            <option value="Regulatory Update">Regulatory Update</option>
                            <option value="Incident Report">Incident Report</option>
                            <option value="Financial Statement">Financial Statement</option>
                            <option value="Legal Notice">Legal Notice</option>
                        </select>
                        <select
                            value={sortKey}
                            onChange={(e) => { setSortKey(e.target.value as DisclosureSortKey); setCurrentPage(1); }}
                            className="p-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        >
                            <option value="filingDate">Sort by Date</option>
                            <option value="title">Sort by Title</option>
                            <option value="jurisdiction">Sort by Jurisdiction</option>
                            <option value="status">Sort by Status</option>
                            <option value="type">Sort by Type</option>
                        </select>
                        <button
                            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                            className="p-2 rounded-lg bg-gray-700 border border-gray-600 text-white hover:bg-gray-600 transition duration-200 focus:ring-2 focus:ring-cyan-500 outline-none"
                            title={sortOrder === 'asc' ? 'Sort Descending' : 'Sort Ascending'}
                        >
                            {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
                        </button>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-gray-700">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/40 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Title</th>
                                    <th scope="col" className="px-6 py-3">Type</th>
                                    <th scope="col" className="px-6 py-3">Jurisdiction</th>
                                    <th scope="col" className="px-6 py-3">Filing Date</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Related Case</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedDisclosures.length > 0 ? (
                                    paginatedDisclosures.map(d => (
                                        <tr key={d.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700 transition duration-150">
                                            <td className="px-6 py-4 font-medium text-white">{d.title}</td>
                                            <td className="px-6 py-4">{d.type}</td>
                                            <td className="px-6 py-4">{d.jurisdiction}</td>
                                            <td className="px-6 py-4">{d.filingDate}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                    d.status === 'Filed' ? 'bg-green-600/20 text-green-400' :
                                                    d.status === 'Pending' ? 'bg-yellow-600/20 text-yellow-400' :
                                                    d.status === 'Rejected' ? 'bg-red-600/20 text-red-400' :
                                                    'bg-blue-600/20 text-blue-400'
                                                }`}>
                                                    {d.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {d.relatedComplianceCaseId ? (
                                                    <button
                                                        onClick={() => viewComplianceCase(d.relatedComplianceCaseId!)}
                                                        className="text-cyan-400 hover:text-cyan-300 hover:underline text-xs"
                                                    >
                                                        {d.relatedComplianceCaseId.substring(0, 8)}...
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-500">-</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                {(d.status === 'Pending' || d.status === 'Draft') && (
                                                    <button
                                                        onClick={() => handleFileDisclosure(d.id)}
                                                        className="px-3 py-1 bg-green-700 hover:bg-green-800 text-white rounded-md text-xs font-medium transition duration-200"
                                                    >
                                                        File
                                                    </button>
                                                )}
                                                {d.status === 'Filed' && (
                                                    <span className="text-gray-500 text-xs">Filed</span>
                                                )}
                                                {d.status === 'Rejected' && (
                                                    <span className="text-red-400 text-xs">Rejected</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                                            No disclosures found matching your criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-4">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="px-3 py-1 bg-gray-700 rounded-lg hover:bg-gray-600 disabled:opacity-50 text-white transition duration-200"
                            >
                                Previous
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    className={`px-3 py-1 rounded-lg text-white transition duration-200 ${currentPage === page ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-gray-700 hover:bg-gray-600'}`}
                                >
                                    {page}
                                </button>
                            ))}
                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 bg-gray-700 rounded-lg hover:bg-gray-600 disabled:opacity-50 text-white transition duration-200"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </Card>

                {/* Audit Logs Section */}
                <Card title="Recent Disclosure Audit Logs" className="bg-gray-800 border border-gray-700 shadow-xl">
                    <div className="overflow-x-auto max-h-72 rounded-lg border border-gray-700">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/40 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Timestamp</th>
                                    <th scope="col" className="px-6 py-3">User ID</th>
                                    <th scope="col" className="px-6 py-3">Action</th>
                                    <th scope="col" className="px-6 py-3">Category</th>
                                    <th scope="col" className="px-6 py-3">Severity</th>
                                </tr>
                            </thead>
                            <tbody>
                                {auditLogs.slice(0, 7).map(log => ( // Show recent 7 logs
                                    <tr key={log.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700 transition duration-150">
                                        <td className="px-6 py-4">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4">{log.userId}</td>
                                        <td className="px-6 py-4">{log.action}</td>
                                        <td className="px-6 py-4">{log.category}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                log.severity === 'error' ? 'bg-red-600/20 text-red-400' :
                                                log.severity === 'warning' ? 'bg-yellow-600/20 text-yellow-400' :
                                                'bg-green-600/20 text-green-400'
                                            }`}>
                                                {log.severity}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {auditLogs.length === 0 && <p className="text-center py-4 text-gray-500">No recent audit logs.</p>}
                    <div className="text-right mt-4">
                        <a href="#" className="text-cyan-400 hover:underline text-sm">View All Audit Logs</a>
                    </div>
                </Card>


                {/* AI Insights Section for General Compliance */}
                <FeatureGuard featureKey={FEATURES.DISCLOSURE_ANALYTICS} fallback={
                    <Card title="AI Compliance Insights" className="bg-gray-800 border border-gray-700 shadow-xl">
                        <p className="text-gray-400 text-center py-4">Upgrade to unlock AI-driven compliance insights.</p>
                    </Card>
                }>
                    <AIInsights
                        title="Proactive AI Compliance Insights"
                        description="AI-driven insights to proactively identify potential disclosure obligations, regulatory changes, or emerging risks based on current events and internal data."
                        insights={[
                            { id: 'compliance-tip-1', title: 'Upcoming Regulatory Changes (Q3 2024)', description: 'New data privacy regulations in EU (GDPR 2.0) may require updated data handling disclosures. Begin impact assessment.', category: 'Regulatory Alert', severity: 'high' },
                            { id: 'compliance-tip-2', title: 'Supply Chain Geopolitical Risk', description: 'Escalating tensions in Region Y could impact supply chain resilience. Review relevant disclosures for operational risks.', category: 'Risk Assessment', severity: 'medium' },
                            { id: 'compliance-tip-3', title: 'Financial Reporting Anomalies', description: 'Minor discrepancies detected in Q2 financial data patterns. Investigate for potential disclosure impact.', category: 'Data Anomaly', severity: 'low' },
                        ]}
                    />
                </FeatureGuard>

            </div>

            {/* AI Disclosure Drafter Modal */}
            {isDrafterOpen && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => {
                    if (!isLoading) { // Prevent closing while drafting
                        setDrafterOpen(false);
                        setAiDraftSuggestions([]); // Clear suggestions on close
                        setDraft(''); // Clear draft on close
                        setPrompt("A minor data breach affecting 500 users, no PII exposed. Draft for public release, focusing on transparency and minimal impact."); // Reset prompt
                    }
                }}>
                    <div className="bg-gray-900 rounded-xl shadow-2xl max-w-3xl w-full p-6 border border-gray-700" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-700">
                            <h3 className="text-2xl font-bold text-white">AI Disclosure Drafter</h3>
                            <button onClick={() => {
                                if (!isLoading) {
                                    setDrafterOpen(false);
                                    setAiDraftSuggestions([]);
                                    setDraft('');
                                    setPrompt("A minor data breach affecting 500 users, no PII exposed. Draft for public release, focusing on transparency and minimal impact.");
                                }
                            }} className="text-gray-400 hover:text-white text-3xl leading-none">&times;</button>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label htmlFor="disclosure-prompt" className="block text-gray-300 text-sm font-medium mb-2">Event Description / Drafting Prompt:</label>
                                <textarea
                                    id="disclosure-prompt"
                                    value={prompt}
                                    onChange={e => setPrompt(e.target.value)}
                                    className="w-full h-32 bg-gray-800/50 p-3 rounded-lg border border-gray-700 text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500 outline-none resize-y"
                                    placeholder="e.g., A major data breach affecting 10,000 users with PII exposed. Draft an initial public statement."
                                />
                            </div>
                            <FeatureGuard featureKey={FEATURES.ADVANCED_AI_DRAFTING} fallback={
                                <div className="text-yellow-500 bg-yellow-900/20 p-3 rounded-lg border border-yellow-700 text-center">
                                    Unlock advanced drafting features like multi-scenario generation and real-time compliance checks by upgrading your plan.
                                </div>
                            }>
                                <button
                                    onClick={handleDraft}
                                    disabled={isLoading || !ai}
                                    className="w-full py-3 bg-gradient-to-r from-teal-500 to-green-600 hover:from-teal-600 hover:to-green-700 text-white rounded-lg text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition duration-300 transform hover:scale-105"
                                >
                                    {isLoading ? (
                                        <span className="flex items-center justify-center">
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                            Generating Draft & Insights...
                                        </span>
                                    ) : 'Generate Disclosure Draft & AI Review'}
                                </button>
                            </FeatureGuard>

                            {draft && (
                                <Card title="Generated Draft" className="bg-gray-800 border-gray-700">
                                    <div className="min-h-[10rem] max-h-60 overflow-y-auto text-sm text-gray-300 whitespace-pre-line p-2">
                                        {draft}
                                    </div>
                                    <div className="flex justify-end gap-2 mt-4">
                                        <button
                                            onClick={() => navigator.clipboard.writeText(draft)}
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm transition duration-200"
                                        >
                                            Copy to Clipboard
                                        </button>
                                        <button
                                            // This button would ideally open another modal or a side panel
                                            // for further editing, approval workflow, etc.
                                            onClick={() => alert('This would initiate an internal review process.')}
                                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-sm transition duration-200"
                                        >
                                            Submit for Review
                                        </button>
                                    </div>
                                </Card>
                            )}

                            {aiDraftSuggestions.length > 0 && (
                                <AIInsights
                                    title="AI Review & Suggestions"
                                    description="Refine your draft based on these AI recommendations to enhance clarity, compliance, and impact."
                                    insights={aiDraftSuggestions}
                                />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default DisclosuresView;
```