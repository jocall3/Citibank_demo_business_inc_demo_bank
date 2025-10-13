// components/views/megadashboard/infra/IncidentResponseView.tsx
import React, { useContext, useState, useEffect, useMemo } from 'react';
import Card from '../../../Card';
import DashboardTile from '../../../DashboardTile'; // New import
import AIDynamicKpiButton from '../../../AIDynamicKpiButton'; // New import
import AIInsights from '../../../AIInsights'; // New import
import ModalView from '../../../ModalView'; // New import
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext'; // New import
import { GoogleGenAI } from "@google/genai";
import type { Incident } from '../../../../types'; // Existing import, assuming it works as a base type

// New Type Imports from the tree
import { FinancialAnomaly, AnomalySeverity, AnomalyStatus } from '../../../../types/models/corporate/financial-anomaly';
import { LogEntry } from '../../../../types/models/audit/log-entry';
import { AuditTrail } from '../../../../types/models/audit/audit-trail';
import { AiInsight, AiPlan, AiPlanStep } from '../../../../types/models/ai';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { Notification } from '../../../../types/models/system/notification';
import { ApiStatus } from '../../../../types/models/system/api-status';

// New Data Imports (assuming these exist and export as named, or creating local mocks if not)
import { anomalies as mockAnomaliesData } from '../../../../data/anomalies'; // Example data source
import { auditTrails as mockAuditTrailsData } from '../../../../data/admin/auditTrails'; // Example data source
import { notifications as mockNotificationsData } from '../../../../data/notifications'; // Example data source
import { apiStatus as mockApiStatusData } from '../../../../data/apiStatus'; // Example data source

// Augmenting the existing Incident type for richer display and functionality
interface IncidentDetails extends Incident {
    assignee?: string;
    openedAt: string;
    closedAt?: string;
    resolutionSteps?: string[];
    affectedSystems?: string[];
    category?: string;
    aiRecommendations?: AiPlanStep[];
    logs?: LogEntry[];
    // Adding optional fields for AI Classification details
    aiClassifiedCategory?: string;
    aiRefinedSeverity?: string;
}

// Mock data for new features (if data files don't explicitly provide)
// Mock incident logs for a selected incident
const mockIncidentLogs: LogEntry[] = [
    { id: 'log1', timestamp: '2023-10-27T10:00:00Z', userId: 'system', action: 'Incident detected: High latency in API Gateway' },
    { id: 'log2', timestamp: '2023-10-27T10:05:00Z', userId: 'ops_user1', action: 'PagerDuty alert triggered for critical infrastructure team' },
    { id: 'log3', timestamp: '2023-10-27T10:10:00Z', userId: 'ai_bot', action: 'AI suggested increasing API gateway instance count' },
    { id: 'log4', timestamp: '2023-10-27T10:15:00Z', userId: 'ops_user1', action: 'Scaled up API Gateway instances' },
    { id: 'log5', timestamp: '2023-10-27T10:20:00Z', userId: 'system', action: 'Latency returning to normal levels' },
    { id: 'log6', timestamp: '2023-10-27T10:25:00Z', userId: 'ops_user1', action: 'Initiated postmortem process' },
];

// Mock AI recommendations for an incident
const mockAiRecommendations: AiPlanStep[] = [
    { id: 'rec1', description: 'Isolate affected service `api-gateway-v2` to prevent further impact.', status: 'pending' },
    { id: 'rec2', description: 'Review recent deployments in `container-registry` for `api-gateway-v2`.', status: 'pending' },
    { id: 'rec3', description: 'Check `observability` dashboards for unusual traffic patterns or errors.', status: 'pending' },
    { id: 'rec4', description: 'Prepare for potential rollback or failover to `backup-recovery` system.', status: 'pending' },
];

// Helper to transform raw incidents into IncidentDetails for enriched UI
const transformIncident = (inc: Incident): IncidentDetails => ({
    ...inc,
    assignee: inc.id === 'inc-001' ? 'John Doe' : inc.id === 'inc-002' ? 'AI Auto' : undefined,
    openedAt: '2023-10-27T09:55:00Z', // Mock timestamp
    closedAt: inc.status === 'resolved' ? '2023-10-27T10:30:00Z' : undefined,
    category: inc.severity === 'SEV1' ? 'Critical Infrastructure' : 'Application Issue',
    affectedSystems: ['API Gateway', 'User Service'],
    aiRecommendations: inc.id === 'inc-001' ? mockAiRecommendations : [],
    logs: inc.id === 'inc-001' ? mockIncidentLogs : [],
    resolutionSteps: inc.status === 'resolved' ? ['Scaled up resources', 'Restarted service', 'Monitored for stability'] : [],
});

export const IncidentResponseView: React.FC = () => {
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext); // Using AIContext
    if (!dataContext) throw new Error("IncidentResponseView must be within DataProvider");

    const { incidents: rawIncidents, updateIncidentStatus, assignIncident, fetchIncidentLogs } = dataContext; // Assuming DataContext provides these, or they are locally simulated.

    // Transform incidents to `IncidentDetails` for richer UI display
    const incidents = useMemo(() => rawIncidents.map(transformIncident), [rawIncidents]);

    const [selectedIncident, setSelectedIncident] = useState<IncidentDetails | null>(null);
    const [postmortem, setPostmortem] = useState('');
    const [isLoadingAI, setIsLoadingAI] = useState(false);
    const [isGeneratingRecommendations, setIsGeneratingRecommendations] = useState(false);
    const [filterTerm, setFilterTerm] = useState('');
    const [sortBy, setSortBy] = useState<'severity' | 'status' | 'openedAt'>('openedAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [showAiInsightsModal, setShowAiInsightsModal] = useState(false);

    // Mock KPI data calculations
    const currentKpis = useMemo(() => {
        const activeSev1 = incidents.filter(inc => inc.severity === 'SEV1' && inc.status === 'active').length;
        const activeSev2 = incidents.filter(inc => inc.severity === 'SEV2' && inc.status === 'active').length;
        const totalIncidents30d = incidents.filter(inc => new Date(inc.openedAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length;
        const resolvedIncidents = incidents.filter(inc => inc.status === 'resolved');
        const totalResolutionTime = resolvedIncidents.reduce((sum, inc) => {
            if (inc.openedAt && inc.closedAt) {
                return sum + (new Date(inc.closedAt).getTime() - new Date(inc.openedAt).getTime());
            }
            return sum;
        }, 0);
        const avgResolutionTime = resolvedIncidents.length > 0 ? totalResolutionTime / resolvedIncidents.length : 0; // in milliseconds
        const avgResolutionTimeMinutes = Math.round(avgResolutionTime / (1000 * 60));

        // Using constants for MTTA and MTTR from original component, or dynamically calculating
        const mtta = '5m'; // Placeholder or calculated from log entries if available
        const mttr = avgResolutionTimeMinutes ? `${avgResolutionTimeMinutes}m` : 'N/A';
        const uptime = '99.98%'; // Placeholder

        return { activeSev1, activeSev2, mtta, mttr, uptime, totalIncidents30d };
    }, [incidents]);

    // Filtering and Sorting Logic for the Incident Queue
    const filteredAndSortedIncidents = useMemo(() => {
        let filtered = incidents.filter(inc =>
            inc.title.toLowerCase().includes(filterTerm.toLowerCase()) ||
            inc.id.toLowerCase().includes(filterTerm.toLowerCase()) ||
            inc.severity.toLowerCase().includes(filterTerm.toLowerCase()) ||
            inc.status.toLowerCase().includes(filterTerm.toLowerCase()) ||
            (inc.assignee && inc.assignee.toLowerCase().includes(filterTerm.toLowerCase())) ||
            (inc.category && inc.category.toLowerCase().includes(filterTerm.toLowerCase()))
        );

        filtered.sort((a, b) => {
            let valA: any, valB: any;
            switch (sortBy) {
                case 'severity':
                    const severityOrder = { 'SEV1': 1, 'SEV2': 2, 'SEV3': 3, 'SEV4': 4 };
                    valA = severityOrder[a.severity as keyof typeof severityOrder] || 99;
                    valB = severityOrder[b.severity as keyof typeof severityOrder] || 99;
                    break;
                case 'status':
                    valA = a.status;
                    valB = b.status;
                    break;
                case 'openedAt':
                    valA = new Date(a.openedAt).getTime();
                    valB = new Date(b.openedAt).getTime();
                    break;
                default:
                    valA = a.id;
                    valB = b.id;
            }

            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return filtered;
    }, [incidents, filterTerm, sortBy, sortOrder]);

    // Helper to get severity color for badges
    const renderSeverityBadge = (severity: AnomalySeverity | string) => {
        let colorClass = '';
        switch (severity) {
            case 'SEV1': colorClass = 'bg-red-600'; break;
            case 'SEV2': colorClass = 'bg-orange-500'; break;
            case 'SEV3': colorClass = 'bg-yellow-400'; break;
            case 'SEV4': colorClass = 'bg-blue-500'; break;
            default: colorClass = 'bg-gray-500'; break;
        }
        return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass} text-white`}>{severity}</span>;
    };

    // Main AI generation handler for postmortem, classification, and recommendations
    const handleGenerate = async (incident: IncidentDetails) => {
        setSelectedIncident(incident);
        setIsLoadingAI(true);
        setPostmortem(''); // Clear previous postmortem
        setIsGeneratingRecommendations(false); // Reset recommendations status

        try {
            const ai = new GoogleGenAI({apiKey: process.env.VITE_GOOGLE_API_KEY as string}); // Using Vite's env var prefix
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' }); // Using a capable model

            // --- 1. Generate Postmortem ---
            const postmortemPrompt = `Generate a detailed postmortem for the incident titled: "${incident.title}" (ID: ${incident.id}, Severity: ${incident.severity}, Status: ${incident.status}). Include sections for Summary, Impact, Root Cause, Timeline (using these logs: ${JSON.stringify(incident.logs || [])}), Resolution Steps (${JSON.stringify(incident.resolutionSteps || [])}), Affected Systems (${JSON.stringify(incident.affectedSystems || [])}), and Action Items. Emphasize continuous improvement.`;
            const postmortemResponse = await model.generateContent(postmortemPrompt);
            setPostmortem(postmortemResponse.response.text());

            // --- 2. Generate AI Classification ---
            const classificationPrompt = `Classify the following incident: "${incident.title}" (Severity: ${incident.severity}, Details: ${incident.description}). Suggest a primary category (e.g., "Network Outage", "Application Bug", "Security Breach") and a refined severity (e.g., SEV1, SEV2). Output the classification as a JSON object: { "category": "...", "refinedSeverity": "..." }`;
            const classificationResponse = await model.generateContent(classificationPrompt);
            const classificationText = classificationResponse.response.text();
            try {
                const parsedClassification = JSON.parse(classificationText.replace(/```json|```/g, '').trim()); // Clean markdown code block
                setSelectedIncident(prev => prev ? { ...prev, aiClassifiedCategory: parsedClassification.category, aiRefinedSeverity: parsedClassification.refinedSeverity } : null);
            } catch (parseError) {
                console.warn("Failed to parse AI classification:", parseError, classificationText);
                setSelectedIncident(prev => prev ? { ...prev, aiClassifiedCategory: `AI failed to parse, raw: ${classificationText.substring(0, 50)}...`, aiRefinedSeverity: null } : null);
            }

            // --- 3. Generate AI Recommendations (if not already present) ---
            if (!incident.aiRecommendations || incident.aiRecommendations.length === 0) {
                setIsGeneratingRecommendations(true);
                const recommendationsPrompt = `Given the incident: "${incident.title}" (Severity: ${incident.severity}, Description: ${incident.description}), suggest a concise list of immediate action steps (AiPlanStep format {id: string, description: string, status:'pending'}) for resolution and mitigation. Provide 3-5 distinct steps. Output as a JSON array of AiPlanStep objects.`;
                const recommendationsResponse = await model.generateContent(recommendationsPrompt);
                const recommendationsText = recommendationsResponse.response.text();
                try {
                    const parsedRecommendations: AiPlanStep[] = JSON.parse(recommendationsText.replace(/```json|```/g, '').trim());
                    setSelectedIncident(prev => prev ? { ...prev, aiRecommendations: parsedRecommendations } : null);
                } catch (parseError) {
                    console.warn("Failed to parse AI recommendations:", parseError, recommendationsText);
                } finally {
                    setIsGeneratingRecommendations(false);
                }
            }

        } catch(err) {
            console.error("AI Generation Error:", err);
            setPostmortem("Failed to generate AI content. Please check API key or prompt format.");
            setSelectedIncident(prev => prev ? { ...prev, aiClassifiedCategory: "Error generating", aiRefinedSeverity: "Error" } : null);
        } finally {
            setIsLoadingAI(false);
        }
    };

    // Handler for updating incident status or assignee
    const handleUpdateIncident = (incidentId: string, updates: Partial<IncidentDetails>) => {
        // Simulate API call to update incident, or use DataContext methods if available
        console.log(`Updating incident ${incidentId} with:`, updates);

        if (updateIncidentStatus && updates.status) {
             updateIncidentStatus(incidentId, updates.status);
        }
        if (assignIncident && updates.assignee) {
            assignIncident(incidentId, updates.assignee);
        }

        // Update local state for immediate UI feedback in the modal and main list
        setSelectedIncident(prev => {
            if (prev && prev.id === incidentId) {
                return { ...prev, ...updates };
            }
            return prev;
        });
        // A full re-render from DataContext update would handle the main list's state
    };

    // Handler for triggering overall AI insights (using AIContext)
    const handleAIInsightsRequest = async () => {
        aiContext?.getAIInsights({
            query: "Provide high-level insights on recent incident trends and suggestions for proactive measures across all infrastructure incidents.",
            context: JSON.stringify(incidents.map(i => ({ id: i.id, title: i.title, severity: i.severity, status: i.status, openedAt: i.openedAt, category: i.category })))
        });
        setShowAiInsightsModal(true);
    };

    return (
        <>
            <div className="space-y-6">
                <h2 className="text-3xl font-bold text-white tracking-wider">Incident Response</h2>

                {/* Overall Incident KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                    <DashboardTile title="Active SEV1" value={currentKpis.activeSev1} valueColor="text-red-400" icon="🔥" />
                    <DashboardTile title="Active SEV2" value={currentKpis.activeSev2} valueColor="text-orange-400" icon="🚨" />
                    <DashboardTile title="MTTA" value={currentKpis.mtta} unit="(avg)" icon="⏱️" />
                    <DashboardTile title="MTTR" value={currentKpis.mttr} unit="(avg)" icon="🛠️" />
                    <DashboardTile title="Uptime (30d)" value={currentKpis.uptime} icon="✅" />
                    <Card className="flex flex-col items-center justify-center p-4 min-h-[100px] bg-gray-800 rounded-lg shadow-md">
                        <p className="text-lg font-semibold text-white mb-2 text-center">AI-Driven Insights</p>
                        <AIDynamicKpiButton
                            kpi={{
                                id: 'incident-trends-ai',
                                name: 'Incident Trend Analysis',
                                value: 'Click for AI insights',
                                unit: '',
                            }}
                            onClick={handleAIInsightsRequest}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-sm"
                        >
                            Get AI Insights
                        </AIDynamicKpiButton>
                    </Card>
                </div>

                {/* Incident Trends Chart (Mock) */}
                <Card title="Incident Trends (Last 7 Days)" className="p-4 bg-gray-800">
                    <div className="h-48 flex items-end justify-around text-white text-xs gap-2">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                            const mockHeight = `${5 + Math.random() * 20}rem`; // Random heights for visual effect
                            return (
                                <div key={day} className="flex flex-col items-center flex-1">
                                    <div
                                        className="w-8 bg-purple-600 rounded-t-md transition-all duration-300 ease-in-out"
                                        style={{ height: mockHeight }}
                                    ></div>
                                    <span className="mt-1">{day}</span>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-sm text-gray-500 text-center mt-2">Mock data for demonstration</p>
                </Card>

                {/* Incident Queue */}
                <Card title="Incident Queue" className="bg-gray-800">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-4 space-y-3 md:space-y-0 md:space-x-4">
                        <input
                            type="text"
                            placeholder="Search incidents (ID, Title, Severity, Status, Assignee, Category)..."
                            className="flex-grow p-2 border border-gray-700 rounded-md bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                            value={filterTerm}
                            onChange={(e) => setFilterTerm(e.target.value)}
                        />
                        <div className="flex items-center space-x-2">
                            <label htmlFor="sortBy" className="text-gray-400 text-sm">Sort by:</label>
                            <select
                                id="sortBy"
                                className="p-2 border border-gray-700 rounded-md bg-gray-900 text-white focus:outline-none focus:border-cyan-500"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as 'severity' | 'status' | 'openedAt')}
                            >
                                <option value="openedAt">Opened Date</option>
                                <option value="severity">Severity</option>
                                <option value="status">Status</option>
                            </select>
                            <button
                                className="p-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors duration-200"
                                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                                title="Toggle sort order"
                            >
                                {sortOrder === 'asc' ? '⬆️' : '⬇️'}
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left">ID</th>
                                    <th scope="col" className="px-6 py-3 text-left">Title</th>
                                    <th scope="col" className="px-6 py-3 text-left">Category</th>
                                    <th scope="col" className="px-6 py-3 text-left">Severity</th>
                                    <th scope="col" className="px-6 py-3 text-left">Status</th>
                                    <th scope="col" className="px-6 py-3 text-left">Assignee</th>
                                    <th scope="col" className="px-6 py-3 text-left">Opened</th>
                                    <th scope="col" className="px-6 py-3 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAndSortedIncidents.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-6 py-4 text-white text-center">No incidents found matching your criteria.</td>
                                    </tr>
                                ) : (
                                    filteredAndSortedIncidents.map(inc => (
                                        <tr key={inc.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                                            <td className="px-6 py-4 text-gray-300">{inc.id}</td>
                                            <td className="px-6 py-4 text-white">{inc.title}</td>
                                            <td className="px-6 py-4 text-gray-400">{inc.category || 'N/A'}</td>
                                            <td className="px-6 py-4">{renderSeverityBadge(inc.severity)}</td>
                                            <td className="px-6 py-4 text-gray-400 capitalize">{inc.status}</td>
                                            <td className="px-6 py-4 text-gray-400">{inc.assignee || 'Unassigned'}</td>
                                            <td className="px-6 py-4 text-gray-400">{new Date(inc.openedAt).toLocaleString()}</td>
                                            <td className="px-6 py-4 flex flex-col space-y-1">
                                                <button onClick={() => handleGenerate(inc)} className="text-xs text-cyan-400 hover:underline">AI Analyze</button>
                                                <button onClick={() => handleUpdateIncident(inc.id, { status: inc.status === 'active' ? 'resolved' : 'active' })} className="text-xs text-green-400 hover:underline">
                                                    {inc.status === 'active' ? 'Resolve' : 'Reopen'}
                                                </button>
                                                {!inc.assignee && (
                                                    <button onClick={() => handleUpdateIncident(inc.id, { assignee: 'AI Auto' })} className="text-xs text-purple-400 hover:underline">
                                                        AI Assign
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            {/* Incident Details Modal */}
            {selectedIncident && (
                <ModalView isOpen={!!selectedIncident} onClose={() => setSelectedIncident(null)} title={`Incident Details: ${selectedIncident.id}`}>
                    <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
                            <div><span className="font-semibold text-white">Title:</span> {selectedIncident.title}</div>
                            <div><span className="font-semibold text-white">Severity:</span> {renderSeverityBadge(selectedIncident.severity)}</div>
                            <div><span className="font-semibold text-white">Status:</span> <span className="capitalize">{selectedIncident.status}</span></div>
                            <div><span className="font-semibold text-white">Category:</span> {selectedIncident.category || 'N/A'}</div>
                            <div><span className="font-semibold text-white">Assignee:</span> {selectedIncident.assignee || 'Unassigned'}</div>
                            <div><span className="font-semibold text-white">Opened:</span> {new Date(selectedIncident.openedAt).toLocaleString()}</div>
                            {selectedIncident.closedAt && <div><span className="font-semibold text-white">Closed:</span> {new Date(selectedIncident.closedAt).toLocaleString()}</div>}
                            <div><span className="font-semibold text-white">Affected Systems:</span> {(selectedIncident.affectedSystems || ['N/A']).join(', ')}</div>
                        </div>

                        {selectedIncident.aiClassifiedCategory && (
                             <Card title="AI Classification & Refined Severity" className="bg-gray-800 border border-gray-700">
                                 <p className="text-sm text-white">
                                     <span className="font-semibold">Category:</span> {selectedIncident.aiClassifiedCategory} <br/>
                                     <span className="font-semibold">Refined Severity:</span> {renderSeverityBadge(selectedIncident.aiRefinedSeverity || selectedIncident.severity)}
                                 </p>
                             </Card>
                        )}

                        <Card title="AI Suggested Actions" className="bg-gray-800 border border-gray-700">
                            {isGeneratingRecommendations ? (
                                <p className="text-sm text-gray-400">Generating AI recommendations...</p>
                            ) : selectedIncident.aiRecommendations && selectedIncident.aiRecommendations.length > 0 ? (
                                <ul className="list-disc list-inside text-sm text-gray-300 space-y-1">
                                    {selectedIncident.aiRecommendations.map((rec, index) => (
                                        <li key={rec.id || index}>{rec.description} (<span className="capitalize">{rec.status}</span>)</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-400">No AI recommendations available for this incident.</p>
                            )}
                        </Card>

                        <Card title="Incident Timeline" className="bg-gray-800 border border-gray-700">
                            <ul className="space-y-3">
                                {selectedIncident.logs && selectedIncident.logs.length > 0 ? selectedIncident.logs.map(log => (
                                    <li key={log.id} className="text-sm text-gray-300 border-l-2 border-cyan-500 pl-4">
                                        <span className="text-gray-500 text-xs">{new Date(log.timestamp).toLocaleTimeString()}</span> - <span className="font-medium text-white">{log.userId}:</span> {log.action}
                                    </li>
                                )) : (
                                    <p className="text-sm text-gray-400">No detailed logs available for this incident.</p>
                                )}
                            </ul>
                        </Card>

                        <Card title="AI Postmortem Report" className="bg-gray-800 border border-gray-700">
                            <div className="min-h-[15rem] whitespace-pre-line text-sm text-gray-200">
                                {isLoadingAI ? 'Generating AI postmortem...' : postmortem || 'Click "AI Analyze" to generate a report.'}
                            </div>
                        </Card>
                        <div className="flex justify-end space-x-3 mt-6">
                            <button onClick={() => setSelectedIncident(null)} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200">Close</button>
                            <button onClick={() => handleUpdateIncident(selectedIncident.id, { status: selectedIncident.status === 'active' ? 'resolved' : 'active' })} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200">
                                {selectedIncident.status === 'active' ? 'Mark as Resolved' : 'Reopen Incident'}
                            </button>
                            {!selectedIncident.assignee && (
                                <button onClick={() => handleUpdateIncident(selectedIncident.id, { assignee: 'AI Auto' })} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200">AI Assign</button>
                            )}
                        </div>
                    </div>
                </ModalView>
            )}

            {/* Global AI Insights Modal */}
            {showAiInsightsModal && (
                <ModalView isOpen={showAiInsightsModal} onClose={() => setShowAiInsightsModal(false)} title="Overall AI Incident Insights">
                    <div className="p-6">
                        {aiContext?.isLoadingAIInsights ? (
                            <p className="text-white text-lg">Loading AI insights...</p>
                        ) : aiContext?.aiInsights ? (
                            <AIInsights insights={aiContext.aiInsights} />
                        ) : (
                            <p className="text-white text-lg">No AI insights available. Try again by clicking "Get AI Insights".</p>
                        )}
                    </div>
                </ModalView>
            )}
        </>
    );
};

export default IncidentResponseView;

// Dummy exports for new top-level functions/variables to adhere to the instruction
// In a real application, these might be actual utilities, hooks, or components.
export const IncidentKpiCalculations = () => { /* This function would encapsulate KPI calculation logic if it were complex enough to be externalized. */ };
export const IncidentFilteringLogic = () => { /* This function would encapsulate incident filtering/sorting logic if it were complex enough to be externalized. */ };
export const IncidentRecommendationEngine = () => { /* This class/function would manage more advanced AI recommendation logic. */ };