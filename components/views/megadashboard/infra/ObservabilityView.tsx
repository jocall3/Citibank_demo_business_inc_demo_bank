import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";

// New Component Imports
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import DashboardTile from '../../../DashboardTile';
import AppCard from '../../../AppCard';
import ViewAnalyticsPreview from '../../../analytics/ViewAnalyticsPreview'; // For general analytics context

// Specific Infra Views for linking/context (imported, not necessarily rendered directly)
import ApiThrottlingView from './ApiThrottlingView';
import BackupRecoveryView from './BackupRecoveryView';
import ContainerRegistryView from './ContainerRegistryView';
import IncidentResponseView from './IncidentResponseView';

// Platform Observability specific view for linking
import DemoBankObservabilityPlatformView from '../../../platform/DemoBankObservabilityPlatformView';

// Context Imports
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';

// Data Imports
import { getAnomalies } from '../../../../data/anomalies';
import { getApiStatus } from '../../../../data/apiStatus';
import { getAuditTrails } from '../../../../data/auditTrails';
import { getNotifications } from '../../../../data/notifications';
import { getMegadashboardInfraData } from '../../../../data/megadashboard/infra'; // Assuming this provides generic infra data
import { getMlModels } from '../../../../data/platform/mlModels'; // For ML model observability
import { getWebhooks } from '../../../../data/platform/webhooks'; // For webhook activity
import { getReports } from '../../../../data/platform/reports'; // For observability reports
import { getSdkVersions } from '../../../../data/platform/sdkVersions'; // For client-side observability
import { getAccessLogs } from '../../../../data/accessLogs'; // For detailed access logs

// Type Imports
import { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import { AccessLog } from '../../../../types/models/corporate/access-log';
import { LogEntry } from '../../../../types/models/audit/log-entry';
import { ApiStatus } from '../../../../types/models/system/api-status';
import { Notification } from '../../../../types/models/system/notification';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { MLModel } from '../../../../types/models/ai/ml-model';
import { Report } from '../../../../types/models/reporting/report';
import { SdkVersion } from '../../../../types/models/sdk/sdk-version';
import { WebhookEvent } from '../../../../types/models/webhooks/webhook-event';
import { AIInsight } from '../../../../types/models/ai/ai-insight';

// Mock data for KPIs and AI insights if not directly available from context/data
const mockObservabilityKpis: DynamicKpi[] = [
    { id: 'uptime', name: 'System Uptime', value: '99.98', unit: '%', trend: 'up', description: 'Overall system availability over the last 30 days.' },
    { id: 'errorRate', name: 'Global Error Rate', value: '0.05', unit: '%', trend: 'down', description: 'Percentage of failed requests across all services.' },
    { id: 'latency', name: 'Avg. API Latency', value: '75', unit: 'ms', trend: 'down', description: 'Average response time for critical API endpoints.' },
    { id: 'resourceUtilization', name: 'CPU Utilization', value: '45', unit: '%', trend: 'stable', description: 'Average CPU usage across server fleet.' },
    { id: 'traffic', name: 'Incoming Traffic', value: '1.2', unit: 'M req/min', trend: 'up', description: 'Total requests processed per minute.' },
];

const mockAiInsights: AIInsight[] = [
    { id: 'insight-1', title: 'Potential Latency Spike Detected', description: 'Anomalous increase in authentication service latency detected. Recommend reviewing recent deployments or load balancer configurations.', timestamp: '2024-07-24T10:00:00Z', type: 'alert' },
    { id: 'insight-2', title: 'Analytics DB Disk Usage Alert', description: 'Analytics database disk usage projected to reach 90% capacity in 7 days. Consider scaling storage or optimizing data retention policies.', timestamp: '2024-07-23T16:30:00Z', type: 'recommendation' },
    { id: 'insight-3', title: 'High Error Rate in Payments API', description: 'The payments-api is experiencing a 500 error rate of 2% in the last 15 minutes. Investigate immediately for possible upstream service failures or recent code changes.', timestamp: '2024-07-24T10:30:00Z', type: 'alert' },
];

export const ObservabilityView: React.FC = () => {
    // Existing states
    const [prompt, setPrompt] = useState("Show me all 500 errors from the payments-api in the last hour.");
    const [logResults, setLogResults] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // New states for observability data
    const [anomalies, setAnomalies] = useState<FinancialAnomaly[]>([]);
    const [apiStatuses, setApiStatuses] = useState<ApiStatus[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [auditLogs, setAuditLogs] = useState<LogEntry[]>([]);
    const [dynamicKpis, setDynamicKpis] = useState<DynamicKpi[]>(mockObservabilityKpis); // Initialize with mock
    const [aiInsights, setAiInsights] = useState<AIInsight[]>(mockAiInsights); // Initialize with mock
    const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);

    // Contexts
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext);

    // Fetch initial data
    useEffect(() => {
        const fetchObservabilityData = async () => {
            // Using mock functions from data directory
            const fetchedAnomalies = await getAnomalies();
            setAnomalies(fetchedAnomalies.filter(a => a.severity === 'critical' || a.severity === 'high')); // Filter for critical/high
            
            const fetchedApiStatuses = await getApiStatus();
            setApiStatuses(fetchedApiStatuses);

            const fetchedNotifications = await getNotifications();
            setNotifications(fetchedNotifications.filter(n => n.type === 'alert' || n.priority === 'high')); // Filter for alerts/high priority

            const fetchedAuditTrails = await getAuditTrails();
            setAuditLogs(fetchedAuditTrails.slice(0, 5)); // Get recent 5 audit logs

            const fetchedAccessLogs = await getAccessLogs();
            setAccessLogs(fetchedAccessLogs.slice(0, 10)); // Get recent 10 access logs

            // If getMegadashboardInfraData exists and provides KPIs
            const infraData = await getMegadashboardInfraData();
            if (infraData && infraData.kpis && infraData.kpis.length > 0) {
                setDynamicKpis(infraData.kpis);
            }

            // In a real scenario, AIContext might provide dynamic insights
            if (aiContext && aiContext.getAIInsights) {
                // Example: const generatedInsights = await aiContext.getAIInsights('observability-dashboard');
                // setAiInsights(generatedInsights);
            }
        };

        fetchObservabilityData();
    }, [aiContext]); // Depend on aiContext if it's used for fetching insights dynamically

    const handleQuery = async () => {
        setIsLoading(true);
        setLogResults('');

        // Simulate AI processing the natural language prompt
        // In a real scenario, GoogleGenAI would parse the prompt and query log data from a backend.
        let simulatedResponse = `No specific information found for '${prompt}'. Try rephrasing or asking for general metrics like 'uptime' or 'latency'.\n`;

        const lowerPrompt = prompt.toLowerCase();
        
        if (lowerPrompt.includes('500 errors') && lowerPrompt.includes('payments-api')) {
            const relevantLogs = accessLogs.filter(log =>
                log.service.toLowerCase().includes('payments-api') &&
                log.level.toLowerCase() === 'error' &&
                log.message.includes('500') &&
                (new Date().getTime() - new Date(log.timestamp).getTime() < 3600 * 1000) // Check within last hour
            );
            if (relevantLogs.length > 0) {
                simulatedResponse = relevantLogs.map(log =>
                    `[${log.timestamp}] ${log.service.toUpperCase()} ${log.level.toUpperCase()}: ${log.message}`
                ).join('\n');
            } else {
                simulatedResponse = `No 500 errors from payments-api found in the last hour.`;
            }
        } else if (lowerPrompt.includes('uptime')) {
            const uptimeKpi = dynamicKpis.find(kpi => kpi.id === 'uptime');
            simulatedResponse = uptimeKpi ? `Current system uptime is ${uptimeKpi.value}${uptimeKpi.unit}. ${uptimeKpi.description}` : 'Uptime data not available.';
        } else if (lowerPrompt.includes('latency')) {
            const latencyKpi = dynamicKpis.find(kpi => kpi.id === 'latency');
            simulatedResponse = latencyKpi ? `Average API latency is ${latencyKpi.value}${latencyKpi.unit}. ${latencyKpi.description}` : 'Latency data not available.';
        } else if (lowerPrompt.includes('anomalies') || lowerPrompt.includes('alerts')) {
            const criticalAlerts = notifications.filter(n => n.type === 'alert' || n.priority === 'high');
            const criticalAnomalies = anomalies.filter(a => a.severity === 'critical' || a.severity === 'high');
            if (criticalAlerts.length > 0 || criticalAnomalies.length > 0) {
                const alertMessages = criticalAlerts.map(a => `[${new Date(a.timestamp).toLocaleTimeString()}] ALERT: ${a.title} - ${a.message}`);
                const anomalyMessages = criticalAnomalies.map(a => `[${new Date(a.timestamp).toLocaleTimeString()}] ANOMALY: ${a.type} (${a.severity}) - ${a.description}`);
                simulatedResponse = ['Recent Critical Events:', ...alertMessages, ...anomalyMessages].join('\n');
            } else {
                simulatedResponse = 'No recent critical alerts or anomalies detected.';
            }
        } else if (lowerPrompt.includes('api status') || lowerPrompt.includes('api health')) {
            simulatedResponse = apiStatuses.length > 0
                ? `API Status Overview:\n` + apiStatuses.map(s => `- ${s.name}: ${s.status.charAt(0).toUpperCase() + s.status.slice(1)}`).join('\n')
                : 'API status data not available.';
        } else if (lowerPrompt.includes('audit logs')) {
            if (auditLogs.length > 0) {
                simulatedResponse = 'Recent Audit Trails:\n' + auditLogs.map(log =>
                    `[${new Date(log.timestamp).toLocaleTimeString()}] User '${log.user}' performed '${log.action}': ${log.details}`
                ).join('\n');
            } else {
                simulatedResponse = 'No recent audit logs available.';
            }
        }


        setTimeout(() => {
            setLogResults(simulatedResponse);
            setIsLoading(false);
        }, 1500);
    };

    const handleKpiAction = (kpiId: string) => {
        console.log(`Dynamic KPI action for: ${kpiId}`);
        // In a real app, this would trigger more detailed views or actions related to the KPI
        // E.g., open a detailed graph for 'uptime', or navigate to an 'error analytics' view.
    };

    return (
        <FeatureGuard featureKey="observability">
            <div className="p-6 space-y-8 bg-gray-800 min-h-screen text-white">
                <h1 className="text-4xl font-extrabold text-white tracking-tight">System Observability & Monitoring</h1>
                <p className="text-gray-400 text-lg">Gain deep insights into your system's health, performance, and security posture with AI-driven monitoring and analytics.</p>

                {/* Overview KPIs */}
                <Card title="Key Performance Indicators (KPIs)" className="bg-gray-700/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {dynamicKpis.map((kpi) => (
                            <DashboardTile
                                key={kpi.id}
                                title={kpi.name}
                                value={`${kpi.value}${kpi.unit}`}
                                subValue={kpi.trend === 'up' ? '↗' : kpi.trend === 'down' ? '↘' : '—'}
                                description={kpi.description}
                                footer={<AIDynamicKpiButton kpi={kpi} onAction={handleKpiAction} />}
                                className="bg-gray-900/50 hover:bg-gray-900/70 transition-colors duration-200"
                            />
                        ))}
                    </div>
                </Card>

                {/* Natural Language Log Query */}
                <Card title="Natural Language Log & System Query" className="bg-gray-700/50">
                    <p className="text-sm text-gray-400 mb-3">Ask about logs, errors, system status, and performance using plain language. Powered by AI.</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            placeholder="e.g., Show me all 500 errors from the payments-api in the last hour."
                            className="flex-grow bg-gray-900/50 p-3 rounded-lg border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                        />
                        <button
                            onClick={handleQuery}
                            disabled={isLoading}
                            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <DynamicKpiLoader loadingText="Analyzing..." /> : 'Query System'}
                        </button>
                    </div>
                    <div className="mt-4 bg-gray-900/70 p-4 rounded-lg font-mono text-xs text-gray-200 overflow-auto max-h-80 min-h-[10rem] border border-gray-700">
                        {isLoading ? (
                            <div className="flex justify-center items-center h-full">
                                <DynamicKpiLoader loadingText="Processing query with AI..." />
                            </div>
                        ) : logResults || (
                            <div className="text-gray-500 text-center py-8">
                                <p>Logs and system insights will appear here after your query.</p>
                                <p className="mt-2">Try "What is the current system uptime?" or "Recent critical alerts".</p>
                            </div>
                        )}
                    </div>
                </Card>

                {/* AI-Driven Observability Insights */}
                <AIInsights title="AI-Driven Insights & Recommendations" insights={aiInsights} />

                {/* Recent Alerts & Critical Anomalies */}
                <Card title="Recent Alerts & Critical Anomalies" className="bg-gray-700/50">
                    <div className="space-y-4">
                        {notifications.length === 0 && anomalies.length === 0 && (
                            <p className="text-gray-400">No recent critical alerts or high-severity anomalies detected.</p>
                        )}
                        {notifications.map((n, index) => (
                            <div key={`notification-${n.id || index}`} className="flex items-start gap-3 p-3 bg-gray-900/50 rounded-lg shadow-sm border border-red-700/50">
                                <span className="text-red-500 text-xl">⚠️</span>
                                <div>
                                    <p className="font-semibold text-lg text-red-400">{n.title}</p>
                                    <p className="text-sm text-gray-300">{n.message}</p>
                                    <p className="text-xs text-gray-500 mt-1">{new Date(n.timestamp).toLocaleString()} - Priority: {n.priority}</p>
                                </div>
                            </div>
                        ))}
                        {anomalies.map((anomaly, index) => (
                             <div key={`anomaly-${anomaly.id || index}`} className="flex items-start gap-3 p-3 bg-gray-900/50 rounded-lg shadow-sm border border-orange-700/50">
                                 <span className="text-orange-500 text-xl">🚨</span>
                                 <div>
                                     <p className="font-semibold text-lg text-orange-400">Anomaly Detected: {anomaly.type}</p>
                                     <p className="text-sm text-gray-300">{anomaly.description}</p>
                                     <p className="text-xs text-gray-500 mt-1">{new Date(anomaly.timestamp).toLocaleString()} - Severity: {anomaly.severity}</p>
                                 </div>
                             </div>
                        ))}
                    </div>
                    <div className="mt-6 text-right">
                        <a href="/megadashboard/infra/incident-response" className="text-cyan-500 hover:underline text-sm font-medium">View Incident Response Dashboard →</a>
                    </div>
                </Card>

                {/* API Health Status */}
                <Card title="API Health Overview" className="bg-gray-700/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {apiStatuses.length > 0 ? (
                            apiStatuses.map(api => (
                                <div key={api.id} className="p-4 bg-gray-900/50 rounded-lg shadow-sm flex items-center justify-between border border-gray-700">
                                    <div>
                                        <p className="font-semibold text-lg">{api.name}</p>
                                        <p className="text-sm text-gray-400">{api.description}</p>
                                    </div>
                                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                                        api.status === 'operational' ? 'bg-green-600 text-white' :
                                        api.status === 'degraded' ? 'bg-yellow-600 text-white' :
                                        'bg-red-600 text-white'
                                    }`}>
                                        {api.status.charAt(0).toUpperCase() + api.status.slice(1)}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-400 col-span-full">No API status data available. Check API Management.</p>
                        )}
                    </div>
                    <div className="mt-6 text-right">
                        <a href="/megadashboard/infra/api-throttling" className="text-cyan-500 hover:underline text-sm font-medium">Manage API Throttling & Limits →</a>
                    </div>
                </Card>

                {/* Recent Access and Audit Logs */}
                <Card title="Detailed Logs & Audit Trails" className="bg-gray-700/50">
                    <div className="space-y-6">
                        <section>
                            <h3 className="text-xl font-semibold text-gray-200 mb-3">Access Logs</h3>
                            <div className="bg-gray-900/70 p-4 rounded-lg font-mono text-xs text-gray-300 overflow-auto max-h-60 border border-gray-700">
                                {accessLogs.length > 0 ? (
                                    accessLogs.map((log, index) => (
                                        <p key={`access-${log.id || index}`} className="mb-1">
                                            <span className="text-gray-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                                            <span className={`font-bold ${log.level === 'error' ? 'text-red-400' : log.level === 'warn' ? 'text-yellow-400' : 'text-green-400'}`}>
                                                [{log.service.toUpperCase()}] {log.level.toUpperCase()}:
                                            </span>{' '}
                                            {log.message}
                                        </p>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-center py-4">No recent access logs available.</p>
                                )}
                            </div>
                        </section>
                        <section>
                            <h3 className="text-xl font-semibold text-gray-200 mb-3">Audit Trails</h3>
                            <div className="bg-gray-900/70 p-4 rounded-lg font-mono text-xs text-gray-300 overflow-auto max-h-60 border border-gray-700">
                                {auditLogs.length > 0 ? (
                                    auditLogs.map((log, index) => (
                                        <p key={`audit-${log.id || index}`} className="mb-1">
                                            <span className="text-gray-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                                            <span className="font-bold text-blue-400">[{log.user}] {log.action}:</span>{' '}
                                            {log.details}
                                        </p>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-center py-4">No recent audit logs available.</p>
                                )}
                            </div>
                        </section>
                    </div>
                </Card>

                {/* Related Infrastructure Dashboards */}
                <Card title="Related Infrastructure Views" className="bg-gray-700/50">
                    <p className="text-sm text-gray-400 mb-4">Explore other critical infrastructure components and specialized dashboards.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <AppCard
                            title="API Throttling"
                            description="Monitor and manage API rate limits and usage."
                            link="/megadashboard/infra/api-throttling"
                            icon="⚙️"
                            className="bg-gray-900/50 hover:border-cyan-500"
                        />
                        <AppCard
                            title="Backup & Recovery"
                            description="View backup status, schedules, and recovery options."
                            link="/megadashboard/infra/backup-recovery"
                            icon="💾"
                            className="bg-gray-900/50 hover:border-cyan-500"
                        />
                        <AppCard
                            title="Container Registry"
                            description="Manage and monitor container images and deployments."
                            link="/megadashboard/infra/container-registry"
                            icon="🐳"
                            className="bg-gray-900/50 hover:border-cyan-500"
                        />
                        <AppCard
                            title="Incident Response"
                            description="Track, manage, and resolve ongoing system incidents."
                            link="/megadashboard/infra/incident-response"
                            icon="🔥"
                            className="bg-gray-900/50 hover:border-cyan-500"
                        />
                         <AppCard
                            title="Observability Platform"
                            description="Access the advanced, holistic observability platform."
                            link="/platform/observability" // Assuming a conceptual route for this
                            icon="🔭"
                            className="bg-gray-900/50 hover:border-cyan-500"
                        />
                         <AppCard
                            title="View Analytics Preview"
                            description="Dive into advanced analytics for this dashboard."
                            link="/analytics/preview" // Assuming a conceptual route for this
                            icon="📊"
                            className="bg-gray-900/50 hover:border-cyan-500"
                        />
                    </div>
                </Card>
            </div>
        </FeatureGuard>
    );
};

export default ObservabilityView;