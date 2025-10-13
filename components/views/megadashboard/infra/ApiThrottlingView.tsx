```typescript
// components/views/megadashboard/infra/ApiThrottlingView.tsx
import React, { useContext, useState, useEffect } from 'react'; // Added useState, useEffect
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, CartesianGrid } from 'recharts'; // Added BarChart, Bar, CartesianGrid, CartesianGrid
import DashboardTile from '../../../DashboardTile'; // Feature from tree
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // Feature from tree
import { AccessLog } from '../../../../types/models/corporate/access-log'; // Feature from tree
import { MlModel } from '../../../../types/models/ai/ml-model'; // Feature from tree
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi'; // Feature from tree
import { ApiStatus } from '../../../../types/models/system/api-status'; // Feature from tree
import { accessLogs } from '../../../../data/accessLogs'; // Feature from tree
import { mlModels } from '../../../../data/mlModels'; // Feature from tree
import { apiStatus } from '../../../../data/apiStatus'; // Feature from tree
import { Link } from 'react-router-dom'; // Assuming react-router-dom is available for navigation

// --- New Interfaces/Types relevant to API Throttling, derived or extended from tree types ---

/**
 * Represents detailed metrics for a specific API endpoint.
 * This would typically come from a more granular API monitoring system.
 */
interface ApiEndpointMetrics {
    endpoint: string;
    configuredLimit: number; // requests per minute
    currentRpm: number; // actual requests per minute
    throttledCount: number;
    errorRate: number; // percentage
}

/**
 * Represents a recorded incident where API throttling occurred due to specific criteria.
 */
interface ThrottlingIncident {
    id: string;
    timestamp: string;
    endpoint: string;
    ipAddress: string;
    reason: string;
    severity: 'low' | 'medium' | 'high';
    blockedRequests: number;
}

/**
 * Defines a specific rate limiting policy applied to the API.
 */
interface RateLimitPolicy {
    id: string;
    name: string;
    type: 'global' | 'endpoint' | 'user' | 'ip';
    limit: number; // requests per time unit
    unit: 'second' | 'minute' | 'hour';
    active: boolean;
    description?: string;
}

// --- Mock Data (would typically come from DataContext, APIs, or dedicated data files) ---
// These mocks simulate real-world data points for API throttling management.

const mockThrottlingMetrics: ApiEndpointMetrics[] = [
    { endpoint: '/api/v1/data', configuredLimit: 100, currentRpm: 85, throttledCount: 2, errorRate: 0.5 },
    { endpoint: '/api/v1/transactions', configuredLimit: 50, currentRpm: 60, throttledCount: 15, errorRate: 15.0 },
    { endpoint: '/api/v1/users', configuredLimit: 200, currentRpm: 180, throttledCount: 0, errorRate: 0.1 },
    { endpoint: '/api/v2/reports', configuredLimit: 20, currentRpm: 25, throttledCount: 7, errorRate: 20.0 },
];

const mockThrottlingIncidents: ThrottlingIncident[] = [
    { id: 'inc001', timestamp: '2023-10-26T10:00:00Z', endpoint: '/api/v1/transactions', ipAddress: '192.168.1.100', reason: 'Exceeded rate limit', severity: 'high', blockedRequests: 10 },
    { id: 'inc002', timestamp: '2023-10-26T09:45:30Z', endpoint: '/api/v2/reports', ipAddress: '203.0.113.45', reason: 'Abnormal burst traffic', severity: 'medium', blockedRequests: 5 },
    { id: 'inc003', timestamp: '2023-10-26T08:15:00Z', endpoint: '/api/v1/data', ipAddress: '172.16.0.2', reason: 'Brief spike, self-corrected', severity: 'low', blockedRequests: 2 },
    { id: 'inc004', timestamp: '2023-10-26T07:30:15Z', endpoint: '/api/v1/healthcheck', ipAddress: '10.0.0.5', reason: 'Configuration test', severity: 'low', blockedRequests: 0 },
    { id: 'inc005', timestamp: '2023-10-25T23:55:00Z', endpoint: '/api/v1/data', ipAddress: '192.168.1.101', reason: 'Exceeded rate limit', severity: 'medium', blockedRequests: 3 },
];

const mockRateLimitPolicies: RateLimitPolicy[] = [
    { id: 'pol001', name: 'Global Default', type: 'global', limit: 5000, unit: 'minute', active: true, description: 'Default global rate limit for all API calls.' },
    { id: 'pol002', name: 'Transactions Endpoint', type: 'endpoint', limit: 50, unit: 'minute', active: true, description: 'High-value transaction endpoint, stricter limits.' },
    { id: 'pol003', name: 'User-Specific Tier 1', type: 'user', limit: 100, unit: 'minute', active: true, description: 'Rate limit for standard users.' },
    { id: 'pol004', name: 'Admin Endpoint Access', type: 'endpoint', limit: 5, unit: 'second', active: true, description: 'Highly sensitive admin APIs with tight limits.' },
    { id: 'pol005', name: 'New User Onboarding', type: 'user', limit: 10, unit: 'second', active: false, description: 'Temporarily disabled for new user campaign.' },
];

// Mock AI Throttling Model details, using the MlModel type from the tree structure
const aiThrottlingModel: MlModel = mlModels.find(model => model.name === 'Adaptive Throttling AI') || {
    id: 'ml_at001',
    name: 'Adaptive Throttling AI',
    version: '1.2.3',
    status: 'active',
    accuracy: 0.98,
    lastTrained: '2023-10-20T14:30:00Z',
    description: 'Predicts traffic patterns and adjusts API rate limits dynamically to prevent abuse and ensure service availability.',
    features: ['request_rate', 'ip_reputation', 'user_behavior_score', 'time_of_day', 'geographic_origin'],
    modelType: 'Reinforcement Learning',
    trainingDataSize: 1000000,
    deploymentDate: '2023-09-15T10:00:00Z',
    framework: 'TensorFlow',
    endpoint: 'https://ai.demobank.com/adaptive-throttling'
};

// Mock KPIs for the view, using the DynamicKpi type from the tree structure
const apiThrottlingKpis: DynamicKpi[] = [
    { id: 'kpi-tt', name: 'Total Throttled Requests (24h)', value: 450, unit: '', trend: 'up', trendMagnitude: 15, isGood: false, description: 'Number of requests blocked due to rate limits in the last 24 hours.' },
    { id: 'kpi-tr', name: 'Current Throttled Rate', value: 2.3, unit: '%', trend: 'down', trendMagnitude: 0.5, isGood: true, description: 'Percentage of requests currently being throttled.' },
    { id: 'kpi-ar', name: 'Active Rate Limits', value: mockRateLimitPolicies.filter(p => p.active).length, unit: '', trend: 'stable', trendMagnitude: 0, isGood: true, description: 'Number of active rate limiting policies.' },
    { id: 'kpi-as', name: 'AI Adaptivity Score', value: 9.2, unit: '/10', trend: 'up', trendMagnitude: 0.1, isGood: true, description: 'Score indicating the effectiveness and responsiveness of the AI adaptive throttling.' },
];

// Filtering existing accessLogs data to simulate recent blocked requests (HTTP 429 Too Many Requests)
const recentBlockedRequests: AccessLog[] = accessLogs
    .filter(log => log.status === 429)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) // Sort by most recent
    .slice(0, 5); // Show top 5 recent blocked requests

export const ApiThrottlingView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("ApiThrottlingView must be within DataProvider");

    const { apiUsage } = context;

    // Extend chart data for a stacked bar chart to show successful, other errors, and throttled calls
    const chartData = apiUsage.map(a => {
        const throttledM = a.calls24h * (a.errorRate / 100) * (Math.random() * 0.1 + 0.05); // More realistic mock of throttled
        const errorsM = (a.calls24h * (a.errorRate / 100)) - throttledM; // non-throttling errors
        const successfulM = a.calls24h - throttledM - errorsM; // successful calls

        return {
            name: a.endpoint.split('/').pop(), // Shorten endpoint name for chart clarity
            total: a.calls24h,
            successful: Math.max(0, successfulM), // Ensure non-negative
            errors: Math.max(0, errorsM),       // Ensure non-negative
            throttled: Math.max(0, throttledM), // Ensure non-negative
        };
    });

    const [simulatedSpike, setSimulatedSpike] = useState(false);

    const handleSimulateSpike = () => {
        setSimulatedSpike(true);
        // In a real application, this would trigger an API call to a simulation endpoint
        console.log("Simulating a traffic spike...");
        setTimeout(() => {
            setSimulatedSpike(false);
            console.log("Traffic spike simulation ended.");
            // Optionally, trigger a refresh of data here
        }, 5000); // Simulate spike for 5 seconds
    };

    return (
        <div className="space-y-8 p-4 md:p-6 lg:p-8 bg-gray-900 min-h-screen text-gray-100 font-sans">
            <h2 className="text-4xl font-extrabold text-teal-400 tracking-tight border-b-2 border-teal-500 pb-3 mb-6">
                API Throttling & Rate Limiting Management
            </h2>

            {/* Overview KPIs Section */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {apiThrottlingKpis.map(kpi => (
                    <DashboardTile
                        key={kpi.id}
                        title={kpi.name}
                        value={kpi.value.toFixed(kpi.unit === '%' ? 1 : 0)}
                        unit={kpi.unit}
                        trend={kpi.trend}
                        trendMagnitude={kpi.trendMagnitude}
                        isGood={kpi.isGood}
                        description={kpi.description}
                    />
                ))}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* API Traffic & Throttled Requests Chart */}
                <Card title="API Traffic & Throttled Requests (24h)" className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                            <XAxis dataKey="name" stroke="#9ca3af" tickLine={false} />
                            <YAxis stroke="#9ca3af" tickLine={false} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.1)' }}
                                contentStyle={{ backgroundColor: '#1a202c', border: '1px solid #4a5568', borderRadius: '4px' }}
                                itemStyle={{ color: '#e2e8f0' }}
                                labelStyle={{ color: '#a0aec0', fontWeight: 'bold' }}
                            />
                            <Legend wrapperStyle={{ color: '#e2e8f0', paddingTop: '15px' }} />
                            <Bar dataKey="successful" stackId="a" fill="#38a169" name="Successful Calls" />
                            <Bar dataKey="errors" stackId="a" fill="#f6ad55" name="Other Errors" />
                            <Bar dataKey="throttled" stackId="a" fill="#ef4444" name="Throttled Calls" />
                        </BarChart>
                    </ResponsiveContainer>
                    <p className="text-gray-400 text-sm mt-4">
                        Aggregate API call metrics across different endpoints, highlighting successful, other errored, and throttled requests in a stacked view.
                    </p>
                </Card>

                {/* AI Adaptive Throttling System Details */}
                <Card title="AI Adaptive Throttling System" className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
                    <div className="space-y-4">
                        <p className="text-gray-300 leading-relaxed">
                            Our system utilizes the <strong>{aiThrottlingModel.name}</strong> (Version: {aiThrottlingModel.version}) machine learning model to dynamically adjust rate limits.
                            It analyzes real-time traffic patterns, user behavior, and historical data to distinguish legitimate spikes from potential abuse.
                            This ensures optimal service availability for valid users while proactively protecting against DDoS attacks, brute-force attempts, and other malicious activities.
                        </p>
                        <ul className="list-disc list-inside text-gray-400 space-y-1">
                            <li><strong>Model Status:</strong> <span className={`font-semibold ${aiThrottlingModel.status === 'active' ? 'text-green-400' : 'text-yellow-400'}`}>{aiThrottlingModel.status}</span></li>
                            <li><strong>Accuracy:</strong> {(aiThrottlingModel.accuracy * 100).toFixed(2)}%</li>
                            <li><strong>Last Trained:</strong> {new Date(aiThrottlingModel.lastTrained).toLocaleString()}</li>
                            <li><strong>Deployment Date:</strong> {new Date(aiThrottlingModel.deploymentDate).toLocaleDateString()}</li>
                            <li><strong>Key Features Analyzed:</strong> <span className="text-sm italic">{aiThrottlingModel.features.join(', ')}</span></li>
                            <li><strong>Model Type:</strong> {aiThrottlingModel.modelType}</li>
                        </ul>
                        <div className="flex justify-end mt-6">
                            <button
                                onClick={handleSimulateSpike}
                                className={`px-5 py-2 rounded-lg font-medium transition-all duration-200 text-lg
                                ${simulatedSpike ? 'bg-orange-700 text-white cursor-not-allowed animate-pulse' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
                                disabled={simulatedSpike}
                            >
                                {simulatedSpike ? 'Simulating Traffic Spike...' : 'Simulate Traffic Spike'}
                            </button>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Current Rate Limit Policies Section */}
            <Card title="Configured Rate Limit Policies" className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Policy Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Type</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Limit</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Description</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {mockRateLimitPolicies.map((policy) => (
                                <tr key={policy.id} className="hover:bg-gray-700 transition-colors duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{policy.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 capitalize">{policy.type}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{policy.limit} requests/{policy.unit}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                                            ${policy.active ? 'bg-green-600 bg-opacity-20 text-green-300' : 'bg-red-600 bg-opacity-20 text-red-300'}`}>
                                            {policy.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-400">{policy.description || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="text-right mt-6">
                    {/* Placeholder for a button to manage policies */}
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                        Manage Rate Limit Policies
                    </button>
                </div>
            </Card>

            {/* Recent Throttling Incidents Section */}
            <Card title="Recent Throttling Incidents" className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Timestamp</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Endpoint</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">IP Address</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Reason</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Severity</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Blocked Requests</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {mockThrottlingIncidents.map((incident) => (
                                <tr key={incident.id} className="hover:bg-gray-700 transition-colors duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{new Date(incident.timestamp).toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{incident.endpoint}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{incident.ipAddress}</td>
                                    <td className="px-6 py-4 text-sm text-gray-400">{incident.reason}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                                            ${incident.severity === 'high' ? 'bg-red-600 bg-opacity-20 text-red-300' :
                                              incident.severity === 'medium' ? 'bg-yellow-600 bg-opacity-20 text-yellow-300' :
                                              'bg-blue-600 bg-opacity-20 text-blue-300'}`}>
                                            {incident.severity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{incident.blockedRequests}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="text-right mt-6">
                    <Link to="/megadashboard/infra/incident-response" className="text-blue-400 hover:text-blue-300 text-sm underline">
                        View all incidents &rarr;
                    </Link>
                </div>
            </Card>

            {/* Recent Blocked Access Logs Section */}
            <Card title="Recent Blocked API Requests (HTTP 429)" className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Timestamp</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Endpoint</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User/IP</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Method</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {recentBlockedRequests.length > 0 ? (
                                recentBlockedRequests.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-700 transition-colors duration-150">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{log.endpoint}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.userId || log.ipAddress || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-600 bg-opacity-20 text-red-300">
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.method}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-400">No recent blocked requests (HTTP 429) found in mock data.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="text-right mt-6">
                    <Link to="/corporate/access-logs" className="text-blue-400 hover:text-blue-300 text-sm underline">
                        View all access logs &rarr;
                    </Link>
                </div>
            </Card>

            {/* Integration with other infra views */}
            <section className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
                <h3 className="text-2xl font-bold text-teal-400 mb-4">Related Infrastructure Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-300">
                    <p>
                        For a comprehensive view of overall system health and performance metrics, please visit the{' '}
                        <Link to="/megadashboard/infra/observability" className="text-blue-400 hover:text-blue-300 underline font-medium">Observability View</Link>.
                    </p>
                    <p>
                        In the event of critical API performance degradation or security threats, detailed procedures are outlined in the{' '}
                        <Link to="/megadashboard/infra/incident-response" className="text-blue-400 hover:text-blue-300 underline font-medium">Incident Response View</Link>.
                    </p>
                    <p>
                        Review API operational status and service uptime on the{' '}
                        <Link to="/platform/api-status" className="text-blue-400 hover:text-blue-300 underline font-medium">API Status View</Link>.
                    </p>
                    <p>
                        Manage and monitor containerized API gateway services through the{' '}
                        <Link to="/megadashboard/infra/container-registry" className="text-blue-400 hover:text-blue-300 underline font-medium">Container Registry View</Link>.
                    </p>
                </div>
            </section>
        </div>
    );
};

export default ApiThrottlingView;
```