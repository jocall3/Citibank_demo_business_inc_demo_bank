// components/views/megadashboard/security/AuditLogsView.tsx
import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';

// Core UI Components
import DashboardTile from '../../../DashboardTile';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import AIInsights from '../../../AIInsights';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import GlobalChatbot from '../../../GlobalChatbot';
import ModalView from '../../../ModalView';

// Contexts
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';

// Data Sources (using direct imports for mock data fallback, assuming DataContext provides primary data)
// Centralized data index for potential API calls or combined data
import { getAuditTrails, getAccessLogs, getAnomalies, getFraudCases } from '../../../../data/index';

// Specific mock data imports for direct use or fallback
import { auditTrails as mockAuditTrails } from '../../../../data/admin/auditTrails';
import { accessLogs as mockAccessLogs } from '../../../../data/accessLogs';
import { anomalies as mockAnomalies } from '../../../../data/anomalies';
import { fraudCases as mockFraudCases } from '../../../../data/fraudCases';
// Predictive models for "Predictive Breach Indicators"
import { predictiveModels as mockPredictiveModels } from '../../../../data/megadashboard/analytics/predictiveModels';
import { riskScores as mockRiskScores } from '../../../../data/megadashboard/analytics/riskScores';

// Type Definitions
import { AuditTrail, LogEntry } from '../../../../types/models/audit';
import { AccessLog, FinancialAnomaly, FraudCase } from '../../../../types/models/corporate';
import { AiInsight } from '../../../../types/models/ai';
import { Pagination, SortOrder, Timestamp, UUID } from '../../../../types/models/common';
import { PredictiveModel } from '../../../../types/models/ai/ml-model';

// Related Views for linking (not embedding)
import AccessControlsView from './AccessControlsView';
import FraudDetectionView from './FraudDetectionView';
import RoleManagementView from './RoleManagementView';
import ThreatIntelligenceView from './ThreatIntelligenceView';
import PredictiveModelsView from '../analytics/PredictiveModelsView';
import RiskScoringView from '../analytics/RiskScoringView';

// Define a type for a combined log entry for display
export type CombinedLogEntry = {
    id: UUID;
    timestamp: Timestamp;
    type: string;
    user: string;
    action: string;
    details: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    sourceIp?: string;
    targetResource?: string;
};

const AuditLogsView: React.FC = () => {
    // Assuming DataContext provides a `data` object with various fetched data arrays
    const { data, loading, error } = useContext(DataContext);
    // Assuming AIContext provides functions for AI interactions
    const { generateAIInsight } = useContext(AIContext);

    // State for logs and filters
    const [auditLogs, setAuditLogs] = useState<CombinedLogEntry[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSeverity, setFilterSeverity] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [logsPerPage] = useState(10);
    const [aiSummaries, setAiSummaries] = useState<AiInsight[]>([]);
    const [nlqQuery, setNlqQuery] = useState('');
    const [nlqResults, setNlqResults] = useState<CombinedLogEntry[]>([]);
    const [showLogDetailModal, setShowLogDetailModal] = useState(false);
    const [selectedLog, setSelectedLog] = useState<CombinedLogEntry | null>(null);

    // State for KPIs and related data
    const [totalLogEntries, setTotalLogEntries] = useState(0);
    const [highSeverityAnomalies, setHighSeverityAnomalies] = useState(0);
    const [averageInvestigationTime, setAverageInvestigationTime] = useState('N/A'); // Mocked KPI
    const [predictiveThreats, setPredictiveThreats] = useState<{ id: string; threat: string; likelihood: number }[]>([]);

    useEffect(() => {
        // Combine and normalize audit trails and access logs from DataContext or mock data
        const currentAuditTrails: AuditTrail[] = data?.auditTrails || mockAuditTrails;
        const currentAccessLogs: AccessLog[] = data?.accessLogs || mockAccessLogs;
        const currentAnomalies: FinancialAnomaly[] = data?.anomalies || mockAnomalies;
        const currentPredictiveModels: PredictiveModel[] = data?.predictiveModels || mockPredictiveModels; // Assuming predictiveModels can also be from DataContext

        const combined: CombinedLogEntry[] = [
            ...currentAuditTrails.map(log => ({
                id: log.id,
                timestamp: log.timestamp,
                type: log.eventType,
                user: log.userId,
                action: log.action,
                details: log.details,
                severity: log.severity,
                sourceIp: log.ipAddress,
                targetResource: log.targetResource,
            })),
            ...currentAccessLogs.map(log => ({
                id: log.id,
                timestamp: log.timestamp,
                type: 'Access',
                user: log.userId,
                action: log.action, // e.g., "Login Attempt"
                details: log.status, // e.g., "Success" or "Failed"
                severity: log.status === 'Failed' ? 'high' : 'low',
                sourceIp: log.ipAddress,
                targetResource: 'Authentication Service',
            })),
        ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // Sort by most recent first

        setAuditLogs(combined);
        setTotalLogEntries(combined.length);

        // Calculate high severity anomalies KPI
        setHighSeverityAnomalies(currentAnomalies.filter(a => a.severity === 'critical' || a.severity === 'high').length);

        // Simulate AI summaries for top anomalies
        const generateInitialSummaries = async () => {
            const anomaliesToSummarize = currentAnomalies.slice(0, 3); // Take top 3 for initial display
            if (anomaliesToSummarize.length > 0) {
                const insights: AiInsight[] = anomaliesToSummarize.map((anomaly) => {
                    // In a real application, `generateAIInsight` would perform a more complex AI operation.
                    // Here, we simulate a basic summary based on the anomaly data.
                    const summaryText = `Anomaly detected: '${anomaly.type}' (Severity: ${anomaly.severity.toUpperCase()}). ${anomaly.description.substring(0, 100)}${anomaly.description.length > 100 ? '...' : ''} Occurred on ${new Date(anomaly.timestamp).toLocaleString()}.`;
                    return {
                        id: anomaly.id,
                        type: 'Anomaly Summary',
                        title: `AI Summary: ${anomaly.type} Anomaly`,
                        summary: summaryText,
                        timestamp: anomaly.timestamp,
                        relevanceScore: Math.random() * 0.5 + 0.5, // Simulate relevance
                        relatedEntities: [{ type: 'Anomaly', id: anomaly.id }],
                    };
                });
                setAiSummaries(insights);
            }
        };
        generateInitialSummaries();

        // Simulate predictive threats from predictive models
        setPredictiveThreats(currentPredictiveModels.slice(0, 3).map(model => ({
            id: model.id,
            threat: `Potential security event pattern matching '${model.name}' model detected.`,
            likelihood: parseFloat((Math.random() * 0.4 + 0.6).toFixed(2)), // Simulate 60-100% likelihood
        })));

        // Mock average investigation time
        setAverageInvestigationTime(`${Math.floor(Math.random() * 20) + 5} min`);

    }, [data, generateAIInsight]); // Re-run effect if data context or AI context function changes

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
        setCurrentPage(1); // Reset to first page on search
    };

    const handleFilterSeverityChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setFilterSeverity(event.target.value);
        setCurrentPage(1); // Reset to first page on filter change
    };

    const handleNLQSubmit = async () => {
        if (!nlqQuery.trim()) return;
        console.log(`Processing NLQ: ${nlqQuery}`);

        // In a real application, this would involve an API call to an AI service
        // that processes the natural language query and returns filtered/relevant logs.
        // For this demo, we'll simulate a simple text-based filter.
        const simulatedResults = auditLogs.filter(log =>
            log.details.toLowerCase().includes(nlqQuery.toLowerCase()) ||
            log.action.toLowerCase().includes(nlqQuery.toLowerCase()) ||
            log.user.toLowerCase().includes(nlqQuery.toLowerCase()) ||
            (log.sourceIp && log.sourceIp.includes(nlqQuery.toLowerCase())) ||
            log.type.toLowerCase().includes(nlqQuery.toLowerCase())
        );
        setNlqResults(simulatedResults.slice(0, 5)); // Show top 5 simulated results
    };

    const filteredLogs = auditLogs.filter(log => {
        const matchesSearch = searchTerm === '' ||
                              log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              (log.sourceIp && log.sourceIp.toLowerCase().includes(searchTerm.toLowerCase())) ||
                              log.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSeverity = filterSeverity === '' || log.severity === filterSeverity;
        return matchesSearch && matchesSeverity;
    });

    // Pagination logic
    const indexOfLastLog = currentPage * logsPerPage;
    const indexOfFirstLog = indexOfLastLog - logsPerPage;
    const currentLogs = filteredLogs.slice(indexOfFirstLog, indexOfLastLog);
    const totalPages = Math.ceil(filteredLogs.length / logsPerPage);

    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    const viewLogDetails = (log: CombinedLogEntry) => {
        setSelectedLog(log);
        setShowLogDetailModal(true);
    };

    if (loading) {
        return (
            <div className="space-y-6 text-center text-gray-400 p-6 bg-gray-900 min-h-screen">
                <h2 className="text-3xl font-bold text-white tracking-wider">Immutable Audit Logs</h2>
                <p>Loading audit log data and AI insights...</p>
                <DynamicKpiLoader />
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-6 text-center text-red-400 p-6 bg-gray-900 min-h-screen">
                <h2 className="text-3xl font-bold text-white tracking-wider">Immutable Audit Logs</h2>
                <p>Error loading data: {error.message || 'An unknown error occurred.'}</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100">
            <h1 className="text-4xl font-extrabold text-teal-400 tracking-tight">Audit Log Command Center</h1>

            <Card title="Mission Brief" className="bg-gray-800 border border-gray-700">
                <p className="text-gray-400 text-lg">
                    Dive deep into the immutable, cryptographically-secured log of all critical activities within the Demo Bank platform.
                    Leverage AI-powered natural language queries, proactive anomaly detection, and predictive insights to maintain an ironclad security posture.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                    <AIDynamicKpiButton kpiName="AuditLogActivityVolume" />
                    <AIDynamicKpiButton kpiName="SecurityIncidentResolutionTime" />
                </div>
            </Card>

            {/* Key Performance Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardTile title="Total Log Entries" value={totalLogEntries.toLocaleString()} change="+5% last 24h" trend="up" />
                <DashboardTile title="High Severity Anomalies" value={highSeverityAnomalies.toLocaleString()} change="+2 last 7d" trend="up" isCritical={highSeverityAnomalies > 0} />
                <DashboardTile title="Avg. Investigation Time" value={averageInvestigationTime} change="-10% this month" trend="down" />
                <DashboardTile title="Predictive Threats Active" value={predictiveThreats.length.toLocaleString()} change="New: 1" trend="up" isCritical={predictiveThreats.length > 0}/>
            </div>

            {/* AI-Powered Features Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Natural Language Query */}
                <Card title="Natural Language Query (NLQ)" className="bg-gray-800 border border-gray-700">
                    <p className="text-gray-400 mb-4">
                        Ask a question in plain English to investigate security and system events. Our AI translates your intent into a precise query.
                    </p>
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            className="flex-grow p-3 rounded-lg bg-gray-700 border border-gray-600 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
                            placeholder="e.g., 'Show all failed login attempts from IP 192.168.1.10 between yesterday and now'"
                            value={nlqQuery}
                            onChange={(e) => setNlqQuery(e.target.value)}
                        />
                        <button
                            onClick={handleNLQSubmit}
                            className="px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition duration-200"
                        >
                            Query
                        </button>
                    </div>
                    {nlqResults.length > 0 && (
                        <div className="mt-4 p-4 bg-gray-700 rounded-lg">
                            <h4 className="font-semibold text-gray-200 mb-2">NLQ Results:</h4>
                            <ul className="list-disc list-inside text-gray-300 space-y-1">
                                {nlqResults.map((log) => (
                                    <li key={log.id}>
                                        <span className="font-medium text-teal-300">{new Date(log.timestamp).toLocaleString()}</span> - {log.user}: {log.action} - <span className={`font-semibold ${log.severity === 'high' || log.severity === 'critical' ? 'text-red-400' : 'text-green-400'}`}>{log.severity.toUpperCase()}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </Card>

                {/* AI Anomaly Summarization */}
                <Card title="AI Anomaly Summarization" className="bg-gray-800 border border-gray-700">
                    <p className="text-gray-400 mb-4">
                        Automatically receive AI-generated summaries of suspicious or anomalous event clusters, cutting down investigation time by up to 90%.
                    </p>
                    <div className="space-y-3">
                        {aiSummaries.length > 0 ? (
                            aiSummaries.map((insight) => (
                                <AIInsights
                                    key={insight.id}
                                    insight={insight}
                                    onViewDetails={() => console.log('View AI Insight Details:', insight.id)}
                                />
                            ))
                        ) : (
                            <p className="text-gray-500">No AI summaries available or loading...</p>
                        )}
                    </div>
                </Card>
            </div>

            {/* Predictive Breach Indicators */}
            <Card title="Predictive Breach Indicators" className="bg-gray-800 border border-gray-700">
                <p className="text-gray-400 mb-4">
                    Our system continuously analyzes audit log patterns against global threat intelligence and historical breach data
                    to predict potential security breaches before they fully manifest.
                </p>
                {predictiveThreats.length > 0 ? (
                    <ul className="space-y-2">
                        {predictiveThreats.map((threat) => (
                            <li key={threat.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg shadow-sm">
                                <span className="font-medium text-red-400">🔴 {threat.threat}</span>
                                <span className="text-sm text-gray-300">Likelihood: <span className="font-semibold text-orange-300">{(threat.likelihood * 100).toFixed(0)}%</span></span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500">No active predictive threats detected. System operating normally.</p>
                )}
                <p className="text-sm text-gray-500 mt-4">
                    <a href={`/megadashboard/analytics/PredictiveModelsView`} className="text-teal-400 hover:underline">Manage Predictive Models</a>
                </p>
            </Card>

            {/* Audit Logs Table */}
            <Card title="Comprehensive Audit & Access Logs" className="bg-gray-800 border border-gray-700">
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-6">
                    <input
                        type="text"
                        className="flex-grow p-2 rounded-lg bg-gray-700 border border-gray-600 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        placeholder="Search logs (user, action, details, IP, type)"
                        value={searchTerm}
                        onChange={handleSearchChange}
                    />
                    <select
                        className="p-2 rounded-lg bg-gray-700 border border-gray-600 text-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        value={filterSeverity}
                        onChange={handleFilterSeverityChange}
                    >
                        <option value="">All Severities</option>
                        <option value="critical">Critical</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                </div>

                {currentLogs.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-700">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Timestamp</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Type</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User/ID</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Action</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Severity</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Source IP</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Details</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-gray-800 divide-y divide-gray-700">
                                {currentLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-700 transition-colors duration-150">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.type}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-teal-300">{log.user}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.action}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                log.severity === 'critical' ? 'bg-red-800 text-red-200' :
                                                log.severity === 'high' ? 'bg-orange-800 text-orange-200' :
                                                log.severity === 'medium' ? 'bg-yellow-800 text-yellow-200' :
                                                'bg-green-800 text-green-200'
                                            }`}>
                                                {log.severity.charAt(0).toUpperCase() + log.severity.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.sourceIp || 'N/A'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-400 max-w-xs truncate">{log.details}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => viewLogDetails(log)}
                                                className="text-teal-400 hover:text-teal-600 ml-2"
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-gray-500">No audit logs found matching your criteria.</p>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <nav className="mt-4 flex justify-center" aria-label="Pagination">
                        <ul className="flex items-center -space-x-px h-10 text-base">
                            <li>
                                <button
                                    onClick={() => paginate(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="flex items-center justify-center px-4 h-10 ml-0 leading-tight bg-gray-700 border border-gray-600 rounded-l-lg hover:bg-gray-600 hover:text-white text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="sr-only">Previous</span>
                                    <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 1 1 5l4 4"/>
                                    </svg>
                                </button>
                            </li>
                            {[...Array(totalPages)].map((_, index) => (
                                <li key={index}>
                                    <button
                                        onClick={() => paginate(index + 1)}
                                        className={`flex items-center justify-center px-4 h-10 leading-tight border border-gray-600 ${
                                            currentPage === index + 1 ? 'text-white bg-teal-600 hover:bg-teal-700' : 'text-gray-300 bg-gray-700 hover:bg-gray-600 hover:text-white'
                                        }`}
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            ))}
                            <li>
                                <button
                                    onClick={() => paginate(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="flex items-center justify-center px-4 h-10 leading-tight bg-gray-700 border border-gray-600 rounded-r-lg hover:bg-gray-600 hover:text-white text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="sr-only">Next</span>
                                    <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                                    </svg>
                                </button>
                            </li>
                        </ul>
                    </nav>
                )}
            </Card>

            {/* Related Security Views for Quick Navigation */}
            <Card title="Related Security Modules" className="bg-gray-800 border border-gray-700">
                <p className="text-gray-400 mb-4">Explore other integrated security features:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <a href="/megadashboard/security/AccessControlsView" className="bg-gray-700 p-4 rounded-lg hover:bg-gray-600 transition duration-200 block">
                        <h4 className="font-semibold text-teal-300">Access Controls</h4>
                        <p className="text-gray-400 text-sm">Manage user permissions and roles efficiently.</p>
                    </a>
                    <a href="/megadashboard/security/FraudDetectionView" className="bg-gray-700 p-4 rounded-lg hover:bg-gray-600 transition duration-200 block">
                        <h4 className="font-semibold text-teal-300">Fraud Detection</h4>
                        <p className="text-gray-400 text-sm">Review, investigate, and manage fraud alerts and cases.</p>
                    </a>
                    <a href="/megadashboard/security/ThreatIntelligenceView" className="bg-gray-700 p-4 rounded-lg hover:bg-gray-600 transition duration-200 block">
                        <h4 className="font-semibold text-teal-300">Threat Intelligence</h4>
                        <p className="text-gray-400 text-sm">Stay updated on emerging threats and vulnerabilities.</p>
                    </a>
                    <a href="/megadashboard/analytics/RiskScoringView" className="bg-gray-700 p-4 rounded-lg hover:bg-gray-600 transition duration-200 block">
                        <h4 className="font-semibold text-teal-300">Risk Scoring</h4>
                        <p className="text-gray-400 text-sm">Analyze risk scores for users, transactions, and systems.</p>
                    </a>
                </div>
            </Card>

            {/* Log Detail Modal */}
            {showLogDetailModal && selectedLog && (
                <ModalView title="Log Entry Details" onClose={() => setShowLogDetailModal(false)}>
                    <div className="text-gray-200 space-y-3">
                        <p><strong className="text-teal-300">ID:</strong> {selectedLog.id}</p>
                        <p><strong className="text-teal-300">Timestamp:</strong> {new Date(selectedLog.timestamp).toLocaleString()}</p>
                        <p><strong className="text-teal-300">Type:</strong> {selectedLog.type}</p>
                        <p><strong className="text-teal-300">User/ID:</strong> {selectedLog.user}</p>
                        <p><strong className="text-teal-300">Action:</strong> {selectedLog.action}</p>
                        <p><strong className="text-teal-300">Severity:</strong> <span className={`font-semibold ${
                            selectedLog.severity === 'critical' ? 'text-red-400' :
                            selectedLog.severity === 'high' ? 'text-orange-400' :
                            selectedLog.severity === 'medium' ? 'text-yellow-400' :
                            'text-green-400'
                        }`}>{selectedLog.severity.charAt(0).toUpperCase() + selectedLog.severity.slice(1)}</span></p>
                        <p><strong className="text-teal-300">Source IP:</strong> {selectedLog.sourceIp || 'N/A'}</p>
                        <p><strong className="text-teal-300">Target Resource:</strong> {selectedLog.targetResource || 'N/A'}</p>
                        <p><strong className="text-teal-300">Details:</strong> <pre className="whitespace-pre-wrap font-sans text-gray-300">{selectedLog.details}</pre></p>
                    </div>
                </ModalView>
            )}
        </div>
    );
};

export default AuditLogsView;