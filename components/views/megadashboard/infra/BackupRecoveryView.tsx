```tsx
// components/views/megadashboard/infra/BackupRecoveryView.tsx
import React, { useContext, useState, useCallback, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI } from "@google/genai"; // Retaining original import for GoogleGenAI

// NEW IMPORTS: UI Components & Context
import { AIContext } from '../../../../context/AIContext'; // Assuming AIContext exists in the context directory
import DashboardTile from '../../../DashboardTile'; // From components
import FeatureGuard from '../../../FeatureGuard'; // From components
import AIDynamicKpiButton from '../../../AIDynamicKpiButton'; // From components
import AIInsights from '../../../AIInsights'; // From components
import AIWrapper from '../../../AIWrapper'; // From components
import GlobalChatbot from '../../../GlobalChatbot'; // From components

// NEW IMPORTS: Specific megadashboard/infra views (if they are meant to be referenced or embedded)
// These are linked via routes, but imported here as per "add all the following imports" instruction.
import IncidentResponseView from './IncidentResponseView';
import ObservabilityView from './ObservabilityView';

// NEW IMPORTS: Types from 'types/models' based on tree and introduced features
import { Timestamp } from '../../../../types/models/common/timestamp'; // From types/models/common
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi'; // From types/models/dashboard
import { ApiStatus } from '../../../../types/models/system/api-status'; // From types/models/system
import { Notification } from '../../../../types/models/system/notification'; // From types/models/system
import { AuditTrail } from '../../../../types/models/audit/audit-trail'; // From types/models/audit
import { LogEntry } from '../../../../types/models/audit/log-entry'; // From types/models/audit
import { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly'; // From types/models/corporate
import { AIInsight } from '../../../../types/models/ai/ai-insight'; // From types/models/ai
import { AIPlan } from '../../../../types/models/ai/ai-plan'; // From types/models/ai (assuming DRP is an AIPlan type)
import { UserProfile } from '../../../../types/models/user/profile'; // From types/models/user

// Mock data for new features (if not provided by DataContext)
// These interfaces are exported as top-level variables as per instruction
export interface RecoveryOperation {
    id: string;
    target: string;
    status: 'Success' | 'Failed' | 'InProgress';
    startTime: Timestamp;
    endTime: Timestamp | null;
    duration: string;
    rtoActual: string;
    rpoActual: string;
    recoveryPoint: Timestamp;
}

export interface BackupAnomaly extends FinancialAnomaly { // Extending FinancialAnomaly for type consistency
    relatedService: string;
    anomalyType: 'size_deviation' | 'duration_spike' | 'failure_pattern' | 'data_integrity_issue';
}

// Mock data for new features
export const mockRecoveryOperations: RecoveryOperation[] = [
    { id: 'rec-001', target: 'Production DB', status: 'Success', startTime: '2023-10-26T10:00:00Z', endTime: '2023-10-26T10:30:00Z', duration: '30m', rtoActual: '25m', rpoActual: '5m', recoveryPoint: '2023-10-26T09:55:00Z' },
    { id: 'rec-002', target: 'User Fileshare', status: 'Failed', startTime: '2023-10-20T08:00:00Z', endTime: '2023-10-20T08:15:00Z', duration: '15m', rtoActual: 'N/A', rpoActual: 'N/A', recoveryPoint: 'N/A' as Timestamp }, // N/A for failed recovery
    { id: 'rec-003', target: 'Reporting Service', status: 'Success', startTime: '2023-09-15T14:00:00Z', endTime: '2023-09-15T14:45:00Z', duration: '45m', rtoActual: '40m', rpoActual: '10m', recoveryPoint: '2023-09-15T13:50:00Z' },
];

export const mockBackupAnomalies: BackupAnomaly[] = [
    {
        id: 'anom-001',
        description: 'Unusually large backup size detected for "User Profiles DB". Possible data corruption or unexpected volume.',
        severity: 'High',
        status: 'Open',
        timestamp: '2023-10-27T03:00:00Z',
        relatedService: 'User Profiles DB',
        anomalyType: 'size_deviation',
        details: 'Backup size was 500GB, typically 100GB. Initiating integrity check.'
    },
    {
        id: 'anom-002',
        description: 'Backup job for "Marketing Data" took significantly longer than usual. Performance degradation suspected.',
        severity: 'Medium',
        status: 'Acknowledged',
        timestamp: '2023-10-26T23:45:00Z',
        relatedService: 'Marketing Data',
        anomalyType: 'duration_spike',
        details: 'Job duration 3 hours, expected 30 minutes. Investigating network/storage.'
    },
];

export const mockAIInsights: AIInsight[] = [
    {
        id: 'ai-insight-001',
        title: 'Optimize Backup Window',
        summary: 'AI analysis suggests shifting non-critical backups to off-peak hours to reduce load and improve success rates by 5%.',
        recommendation: 'Implement dynamic backup scheduling based on predicted system load. Consider moving Marketing Data backup to 2 AM UTC.',
        status: 'New',
        timestamp: '2023-10-27T09:00:00Z',
        category: 'Optimization',
        severity: 'Low'
    },
    {
        id: 'ai-insight-002',
        title: 'Proactive Storage Exhaustion Warning',
        summary: 'Predicted storage exhaustion for backup repository "Archive-01" in 14 days. Suggests immediate action to avoid critical failures.',
        recommendation: 'Review retention policies for Archive-01, provision additional storage capacity, or migrate older backups to colder storage tiers.',
        status: 'New',
        timestamp: '2023-10-26T18:00:00Z',
        category: 'Alert',
        severity: 'High'
    }
];

export const mockBackupRecoveryKpis: DynamicKpi[] = [
    { id: 'kpi-001', name: 'Avg Recovery Time', value: '28m', unit: '', trend: 'down', change: '-5%', description: 'Average time taken for recovery operations in the last 30 days.' },
    { id: 'kpi-002', name: 'Time to Last Backup', value: '2 hours ago', unit: '', trend: 'neutral', change: '0%', description: 'Time elapsed since the last completed backup across all critical services.' },
    { id: 'kpi-003', name: 'Data Loss Exposure', value: '5 minutes', unit: '', trend: 'up', change: '+2m', description: 'Calculated potential data loss based on current RPO vs. last successful backup.' },
    { id: 'kpi-004', name: 'Recovery Success Rate', value: '88%', unit: '', trend: 'up', change: '+3%', description: 'Percentage of successful recovery operations in the last quarter.' },
];

export const BackupRecoveryView: React.FC = () => {
    const dataContext = useContext(DataContext);
    if (!dataContext) throw new Error("BackupRecoveryView must be within DataProvider");

    const { backupJobs } = dataContext; // Using existing backupJobs from DataContext

    const aiContext = useContext(AIContext);
    const { generateAIResponse } = aiContext || {}; // Safely destructure generateAIResponse

    const [isSimulatorOpen, setSimulatorOpen] = useState(false);
    const [scenario, setScenario] = useState("Primary database corruption leading to data loss");
    const [plan, setPlan] = useState<string | AIPlan['plan'] | null>(null); // Plan can be string or AIPlan type
    const [isLoading, setIsLoading] = useState(false);
    const [recoveryOperations, setRecoveryOperations] = useState<RecoveryOperation[]>(mockRecoveryOperations);
    const [backupAnomalies, setBackupAnomalies] = useState<BackupAnomaly[]>(mockBackupAnomalies);
    const [aiInsights, setAiInsights] = useState<AIInsight[]>(mockAIInsights);
    const [rtoTarget, setRtoTarget] = useState("1 hour");
    const [rpoTarget, setRpoTarget] = useState("4 hours");
    const [isConfigSaving, setIsConfigSaving] = useState(false);

    const handleSimulate = async () => {
        setIsLoading(true);
        setPlan(null); // Clear previous plan
        try {
            const prompt = `Generate a high-level disaster recovery plan (DRP) for this scenario: "${scenario}". Include steps for failover, data restoration, and post-recovery validation. Format the output as a clear, step-by-step plan, numbering each major step.`;

            let aiResponseContent: string | AIPlan['plan'];

            if (generateAIResponse) {
                // Prioritize AIContext's centralized AI interaction
                const aiPlan: AIPlan = await generateAIResponse(prompt, 'DR_PLAN_GENERATION');
                aiResponseContent = aiPlan.plan;
            } else {
                // Fallback to direct GoogleGenAI call if AIContext not available or function not provided
                // Adhering to the original usage pattern for GoogleGenAI
                // Using VITE_GOOGLE_API_KEY as standard for client-side environment variables in Vite
                const ai = new GoogleGenAI({apiKey: process.env.VITE_GOOGLE_API_KEY as string});
                const response = await ai.models.generateContent({model: 'gemini-2.5-flash', contents: prompt});
                aiResponseContent = response.text;
            }
            setPlan(aiResponseContent);
        } catch(err) {
            console.error("Failed to simulate DRP:", err);
            setPlan("Failed to generate DRP. Please check the API key and try again, or consult AI support.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAIOptimizationRequest = useCallback(async (prompt: string) => {
        if (!generateAIResponse) return "AI advisor not available. Please ensure AIContext is configured.";
        setIsLoading(true);
        try {
            // Assuming generateAIResponse can return an AIInsight type for optimization requests
            const newInsight: AIInsight = await generateAIResponse(prompt, 'BACKUP_OPTIMIZATION_REQUEST');
            setAiInsights(prev => [...prev, newInsight]);
            return newInsight.summary;
        } catch (error) {
            console.error("AI Optimization Request Failed:", error);
            return "Failed to get AI optimization advice. An error occurred.";
        } finally {
            setIsLoading(false);
        }
    }, [generateAIResponse]);

    const handleSaveConfiguration = async () => {
        setIsConfigSaving(true);
        // Simulate API call to save RTO/RPO targets
        await new Promise(resolve => setTimeout(resolve, 1500));
        console.log(`Saved RTO: ${rtoTarget}, RPO: ${rpoTarget}`);
        // In a real app, update DataContext or trigger a backend save
        setIsConfigSaving(false);
        alert('Configuration saved successfully!');
    };

    // Derived metrics for Dashboard Tiles
    const lastBackupTimestamp = backupJobs.length > 0
        ? backupJobs.reduce((latest, job) => new Date(job.timestamp) > new Date(latest) ? job.timestamp : latest, backupJobs[0].timestamp)
        : null;

    const timeSinceLastBackup = lastBackupTimestamp
        ? `${Math.floor((new Date().getTime() - new Date(lastBackupTimestamp).getTime()) / (1000 * 60 * 60))} hours ago`
        : 'N/A';

    const latestSuccessfulRecovery = recoveryOperations
        .filter(op => op.status === 'Success')
        .sort((a, b) => new Date(b.endTime || 0).getTime() - new Date(a.endTime || 0).getTime())[0];


    return (
        <AIWrapper> {/* Wrap the view with AIWrapper for potential AI features like integrated chat */}
            <div className="space-y-6 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white tracking-wider">Backup & Recovery</h2>
                    <div className="flex space-x-3">
                        <button onClick={() => setSimulatorOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors">AI DR Plan Simulator</button>
                        <FeatureGuard featureKey="advancedRecoveryModes">
                            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">Advanced Recovery Modes</button>
                        </FeatureGuard>
                    </div>
                </div>

                {/* Key Performance Indicators Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    <DashboardTile
                        title="Backup Success Rate"
                        value="100%"
                        change="+0%"
                        trend="neutral"
                        description="Past 24 hours"
                        colorClass="text-green-400"
                    />
                    <DashboardTile
                        title="Recovery Time Objective (RTO)"
                        value={rtoTarget}
                        change=""
                        trend="neutral"
                        description="Configured Target"
                    />
                    <DashboardTile
                        title="Recovery Point Objective (RPO)"
                        value={rpoTarget}
                        change=""
                        trend="neutral"
                        description="Configured Target"
                    />
                    <DashboardTile
                        title="Last Successful Recovery"
                        value={latestSuccessfulRecovery?.endTime ? new Date(latestSuccessfulRecovery.endTime).toLocaleString() : 'N/A'}
                        change=""
                        trend="neutral"
                        description="Timestamp of last successful recovery"
                    />
                </div>

                {/* Backup Jobs & Recovery History */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Recent Backup Jobs">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3 rounded-tl-lg">Service</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Timestamp</th>
                                    <th scope="col" className="px-6 py-3 rounded-tr-lg">Duration</th>
                                </tr>
                            </thead>
                            <tbody>
                                {backupJobs.length > 0 ? backupJobs.map(job => (
                                    <tr key={job.id} className="border-b border-gray-700 hover:bg-gray-800 transition-colors">
                                        <td className="px-6 py-4 font-medium text-white">{job.service}</td>
                                        <td className="px-6 py-4">
                                            <span className={job.status === 'Success' ? 'text-green-400' : job.status === 'Failed' ? 'text-red-400' : 'text-yellow-400'}>
                                                {job.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-300">{new Date(job.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4">{job.duration}</td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-500">No recent backup jobs found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </Card>

                    <Card title="Recovery Operations History">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3 rounded-tl-lg">Target</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">RTO/RPO Actuals</th>
                                    <th scope="col" className="px-6 py-3">Recovery Point</th>
                                    <th scope="col" className="px-6 py-3 rounded-tr-lg">Duration</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recoveryOperations.length > 0 ? recoveryOperations.map(op => (
                                    <tr key={op.id} className="border-b border-gray-700 hover:bg-gray-800 transition-colors">
                                        <td className="px-6 py-4 font-medium text-white">{op.target}</td>
                                        <td className="px-6 py-4">
                                            <span className={op.status === 'Success' ? 'text-green-400' : op.status === 'Failed' ? 'text-red-400' : 'text-yellow-400'}>
                                                {op.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-300">{op.rtoActual} / {op.rpoActual}</td>
                                        <td className="px-6 py-4 text-gray-300">{op.recoveryPoint !== 'N/A' ? new Date(op.recoveryPoint).toLocaleString() : 'N/A'}</td>
                                        <td className="px-6 py-4">{op.duration}</td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500">No recent recovery operations.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </Card>
                </div>

                {/* AI-Driven Insights and Anomalies */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="AI Backup & Recovery Insights">
                        <div className="space-y-4">
                            {aiInsights.length > 0 ? aiInsights.map(insight => (
                                <AIInsights key={insight.id} insight={insight} />
                            )) : (
                                <p className="text-gray-500 text-sm">No new AI insights available for Backup & Recovery at this moment.</p>
                            )}
                            <div className="pt-2">
                                <AIDynamicKpiButton
                                    kpi={mockBackupRecoveryKpis[0]} // Using a mock KPI to trigger AI
                                    onClick={() => handleAIOptimizationRequest("Analyze current backup job configurations for potential cost savings and efficiency improvements. Provide a summarized plan.")}
                                    label="Request AI Backup Optimization"
                                    isLoading={isLoading}
                                />
                            </div>
                        </div>
                    </Card>

                    <Card title="Backup & Recovery Anomalies">
                        <div className="space-y-4">
                            {backupAnomalies.length > 0 ? backupAnomalies.map(anomaly => (
                                <div key={anomaly.id} className="border border-gray-700 p-3 rounded-md">
                                    <div className="flex justify-between items-start">
                                        <p className={`text-sm font-semibold ${anomaly.severity === 'High' ? 'text-red-400' : 'text-yellow-400'}`}>
                                            [{anomaly.anomalyType.toUpperCase().replace(/_/g, ' ')}] in {anomaly.relatedService}
                                        </p>
                                        <span className={`text-xs px-2 py-1 rounded-full ${anomaly.status === 'Open' ? 'bg-red-800 text-red-100' : 'bg-green-800 text-green-100'}`}>
                                            {anomaly.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-300 mt-1">{anomaly.description}</p>
                                    <p className="text-xs text-gray-500 mt-1">Detected: {new Date(anomaly.timestamp).toLocaleString()}</p>
                                    {anomaly.details && <p className="text-xs text-gray-400 mt-1">Details: {anomaly.details}</p>}
                                </div>
                            )) : (
                                <p className="text-gray-500 text-sm">No backup-related anomalies detected recently. System operating normally.</p>
                            )}
                            <div className="flex justify-end pt-2">
                                <a href="/megadashboard/analytics/anomaly-detection" className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors">View All Anomalies</a>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Configuration Section */}
                <Card title="Backup & Recovery Configuration">
                    <div className="space-y-4 text-sm text-gray-300">
                        <div>
                            <label className="block text-white text-sm font-medium mb-1" htmlFor="rtoTarget">Recovery Time Objective (RTO)</label>
                            <input
                                id="rtoTarget"
                                type="text"
                                value={rtoTarget}
                                onChange={(e) => setRtoTarget(e.target.value)}
                                className="w-full bg-gray-700/50 p-2 rounded-md border border-gray-700 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                                placeholder="e.g., 1 hour"
                            />
                            <p className="text-xs text-gray-500 mt-1">The maximum allowable time to recover IT systems and functions after a disaster or outage.</p>
                        </div>
                        <div>
                            <label className="block text-white text-sm font-medium mb-1" htmlFor="rpoTarget">Recovery Point Objective (RPO)</label>
                            <input
                                id="rpoTarget"
                                type="text"
                                value={rpoTarget}
                                onChange={(e) => setRpoTarget(e.target.value)}
                                className="w-full bg-gray-700/50 p-2 rounded-md border border-gray-700 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                                placeholder="e.g., 4 hours"
                            />
                            <p className="text-xs text-gray-500 mt-1">The maximum allowable data loss measured in time from a disaster event back to the last valid data backup.</p>
                        </div>
                        <div className="flex justify-end pt-2">
                            <button onClick={handleSaveConfiguration} disabled={isConfigSaving} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                                {isConfigSaving ? 'Saving...' : 'Save Configuration'}
                            </button>
                        </div>
                    </div>
                </Card>

                {/* Related Infrastructure Views Section */}
                <Card title="Related Infrastructure Views">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-800 rounded-lg flex items-center justify-between border border-gray-700 hover:border-purple-500 transition-colors">
                            <h4 className="text-white text-lg font-semibold">Incident Response</h4>
                            {/* Linking to the IncidentResponseView route */}
                            <a href="/megadashboard/infra/incident-response" className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors">Go to View</a>
                        </div>
                        <div className="p-4 bg-gray-800 rounded-lg flex items-center justify-between border border-gray-700 hover:border-purple-500 transition-colors">
                            <h4 className="text-white text-lg font-semibold">Observability</h4>
                            {/* Linking to the ObservabilityView route */}
                            <a href="/megadashboard/infra/observability" className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors">Go to View</a>
                        </div>
                    </div>
                </Card>

                {/* AI Chatbot Integration hint */}
                <div className="mt-8 text-center text-gray-500 text-sm">
                    <p>Need further assistance? Try asking the <GlobalChatbot mentionText="AI Assistant" /> about backup policies, recovery best practices, or specific incident procedures.</p>
                </div>

            </div>

            {/* AI DR Plan Simulator Modal */}
            {isSimulatorOpen && (
                 <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setSimulatorOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full mx-4 border border-gray-700" onClick={e=>e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700">
                            <h3 className="text-lg font-semibold text-white">AI DR Plan Simulator</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <label htmlFor="dr-scenario" className="block text-white text-sm font-medium mb-1">Enter Disaster Scenario:</label>
                            <input
                                id="dr-scenario"
                                type="text"
                                value={scenario}
                                onChange={e => setScenario(e.target.value)}
                                className="w-full bg-gray-700/50 p-2 rounded-md border border-gray-700 focus:ring-cyan-500 focus:border-cyan-500"
                                placeholder="e.g., 'Major data center outage affecting all services'"
                            />
                            <button
                                onClick={handleSimulate}
                                disabled={isLoading || !scenario.trim()}
                                className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isLoading ? 'Simulating...' : 'Simulate DR Plan'}
                            </button>
                            {plan && (
                                <Card title="Simulated Plan">
                                    <div className="min-h-[10rem] max-h-60 overflow-y-auto text-sm text-gray-300 whitespace-pre-line p-2 bg-gray-900/40 rounded-md border border-gray-700">
                                        {typeof plan === 'string' ? plan : plan} {/* Assuming AIPlan.plan is already a string */}
                                    </div>
                                </Card>
                            )}
                        </div>
                        <div className="p-4 border-t border-gray-700 flex justify-end">
                            <button onClick={() => setSimulatorOpen(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-colors">Close</button>
                        </div>
                    </div>
                 </div>
            )}
        </AIWrapper>
    );
};

export default BackupRecoveryView;
```