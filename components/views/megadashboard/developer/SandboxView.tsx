```tsx
// components/views/megadashboard/developer/SandboxView.tsx
import React, { useState, useContext, useEffect, useCallback } from 'react';
import Card from '../../../Card';
import { GoogleGenAI, Type } from "@google/genai";
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import AIInsights from '../../../AIInsights';
import AIAdvisorView from '../../platform/AIAdvisorView'; // Assuming this might be used for sandbox AI guidance
import GlobalChatbot from '../../../GlobalChatbot'; // For sandbox assistant chatbot
import IntegrationCodex from '../../../IntegrationCodex'; // For integration snippets
import PlaidLinkButton from '../../../PlaidLinkButton'; // For testing financial integrations
import AppCard from '../../../AppCard'; // To list sandbox applications
import { DataContext } from '../../../../context/DataContext'; // To access mock data
import { getSDKVersions, getWebhooks, getApiStatus, getPredictiveModels, getRiskScores, getAnomalies, getMLModels } from '../../../../data/index'; // Consolidated data imports
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { SdkVersion } from '../../../../types/models/sdk/sdk-version';
import { WebhookSubscription, WebhookEvent } from '../../../../types/models/webhooks';
import { ApiStatus } from '../../../../types/models/system/api-status';
import { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import { MLModel } from '../../../../types/models/ai/ml-model';
import { AiInsight, AiPlan, AiGoalPlan } from '../../../../types/models/ai';
import { Transaction } from '../../../../types/models/personal';
import { CorporateTransaction } from '../../../../types/models/corporate';
import { UserProfile } from '../../../../types/models/user/profile';
import ApiKeysView from './ApiKeysView'; // For dedicated API key management
import CliToolsView from './CliToolsView'; // For CLI tools
import ExtensionsView from './ExtensionsView'; // For extensions
import SdkDownloadsView from './SdkDownloadsView'; // For SDK downloads
import WebhooksView from './WebhooksView'; // For detailed webhook management
import APIStatusView from '../../platform/APIStatusView'; // To monitor sandbox API status
import DemoBankDevOpsView from '../../platform/DemoBankDevOpsView'; // For DevOps insights in sandbox
import DemoBankExperimentationPlatformView from '../../platform/DemoBankExperimentationPlatformView'; // For A/B testing sandbox
import DemoBankFeatureManagementView from '../../platform/DemoBankFeatureManagementView'; // For feature flag management
import DemoBankMachineLearningView from '../../platform/DemoBankMachineLearningView'; // For ML model testing
import DemoBankObservabilityPlatformView from '../../platform/DemoBankObservabilityPlatformView'; // For sandbox observability
import QuantumOracleView from '../../platform/QuantumOracleView'; // For quantum simulations
import QuantumWeaverView from '../../../QuantumWeaverView'; // Already used, but adding for completeness
import SmartContractsView from '../digitalassets/SmartContractsView'; // For smart contract testing
import PredictiveModelsView from '../analytics/PredictiveModelsView'; // For testing predictive models

interface SandboxEnvironment {
    id: string;
    name: string;
    status: 'Active' | 'Stopped' | 'Archived';
    apiKey: string;
    createdAt: string;
    lastActivity: string;
    description?: string;
}

interface FeatureToggle {
    id: string;
    name: string;
    enabled: boolean;
    description: string;
}

interface MockApiCall {
    id: string;
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    status: number;
    responseTime: number; // ms
    payload?: string;
    response: string;
    timestamp: string;
}

const MOCK_ENVIRONMENTS: SandboxEnvironment[] = [
    { id: 'env-1', name: 'Staging-WebApp-Test', status: 'Active', apiKey: 'sk_test_...aBcDeF', createdAt: '2024-07-20', lastActivity: '2024-08-01 10:30' },
    { id: 'env-2', name: 'Mobile-iOS-Integration', status: 'Active', apiKey: 'sk_test_...xYz123', createdAt: '2024-07-18', lastActivity: '2024-07-31 15:45' },
    { id: 'env-3', name: 'Archived-Q2-Tests', status: 'Stopped', apiKey: 'sk_test_...pQr456', createdAt: '2024-06-30', lastActivity: '2024-07-15 09:00', description: 'Tests for Q2 sprint features' },
];

const INITIAL_FEATURE_TOGGLES: FeatureToggle[] = [
    { id: 'ft-1', name: 'NewUserOnboardingFlow', enabled: false, description: 'Enables the revamped user onboarding experience.' },
    { id: 'ft-2', name: 'AI_CreditScoringModel', enabled: true, description: 'Activates the experimental AI-driven credit scoring model.' },
    { id: 'ft-3', name: 'PlaidLinkV2Integration', enabled: false, description: 'Switches to the new Plaid Link API version 2.' },
];

const SANDBOX_KPIS: DynamicKpi[] = [
    { id: 'kpi-1', title: 'API Success Rate', value: '99.8%', trend: 'up', description: 'Overall API call success rate in sandbox.', delta: '+0.1%' },
    { id: 'kpi-2', title: 'Webhook Delivery', value: '98%', trend: 'up', description: 'Percentage of successfully delivered webhooks.', delta: '+0.5%' },
    { id: 'kpi-3', title: 'Avg. Latency', value: '55ms', trend: 'down', description: 'Average API response time across all sandbox endpoints.', delta: '-5ms' },
    { id: 'kpi-4', title: 'Daily Builds', value: '12', trend: 'up', description: 'Number of successful daily builds in CI/CD pipeline.', delta: '+2' },
];

const MOCK_API_CALLS: MockApiCall[] = [
    { id: 'api-call-1', endpoint: '/users/me', method: 'GET', status: 200, responseTime: 30, response: '{"id":"user-123","name":"Test User"}', timestamp: '2024-08-01T10:30:00Z' },
    { id: 'api-call-2', endpoint: '/transactions', method: 'POST', status: 201, responseTime: 75, payload: '{"amount":100,"currency":"USD"}', response: '{"id":"txn-abc","status":"created"}', timestamp: '2024-08-01T10:31:15Z' },
    { id: 'api-call-3', endpoint: '/webhooks/subscribe', method: 'PUT', status: 400, responseTime: 40, payload: '{"event":"payment.failed"}', response: '{"error":"missing_callback_url"}', timestamp: '2024-08-01T10:32:30Z' },
];

export const SandboxView: React.FC = () => {
    const {
        sdkVersions, webhooks, apiStatus, predictiveModels, riskScores,
        anomalies, mlModels, transactions, corporateTransactions, userProfiles,
    } = useContext(DataContext);

    const [environments, setEnvironments] = useState<SandboxEnvironment[]>(MOCK_ENVIRONMENTS);
    const [isDataGenOpen, setDataGenOpen] = useState(false);
    const [prompt, setPrompt] = useState('a user with 5 recent transactions of varying amounts');
    const [generatedData, setGeneratedData] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [featureToggles, setFeatureToggles] = useState<FeatureToggle[]>(INITIAL_FEATURE_TOGGLES);
    const [activeEnvironment, setActiveEnvironment] = useState<SandboxEnvironment | null>(environments[0] || null);
    const [selectedSchema, setSelectedSchema] = useState<string>('Freeform JSON');
    const [generationCount, setGenerationCount] = useState<number>(1);
    const [mockApiCalls, setMockApiCalls] = useState<MockApiCall[]>(MOCK_API_CALLS);

    const dataSchemas: { [key: string]: string } = {
        'Freeform JSON': 'Generate a realistic mock JSON object based on this request: "${prompt}". The JSON should be well-formed.',
        'Transaction': 'Generate a single mock JSON object for a financial transaction with typical fields like id, amount, currency, description, date, type, category, status. Ensure valid types for each field. Respond only with the JSON object.',
        'CorporateTransaction': 'Generate a single mock JSON object for a corporate financial transaction with fields like transactionId, corporateCardId, amount, currency, description, vendor, department, employeeId, approvalStatus. Respond only with the JSON object.',
        'UserProfile': 'Generate a single mock JSON object for a user profile with fields like userId, firstName, lastName, email, registrationDate, isActive, preferences. Respond only with the JSON object.',
        'AiInsight': 'Generate a single mock JSON object representing an AI insight, including fields like id, title, description, category, severity, relatedTransactions (array of strings), suggestedAction. Respond only with the JSON object.',
        'MLModel': 'Generate a single mock JSON object for a machine learning model, including fields like id, name, version, status, accuracy, lastTrained, description, type (e.g., "fraud_detection", "credit_scoring"). Respond only with the JSON object.',
        'FinancialAnomaly': 'Generate a single mock JSON object for a financial anomaly detected, including fields like anomalyId, transactionId, type (e.g., "unusual_spending", "large_transaction"), severity, detectionDate, status, description. Respond only with the JSON object.',
        'DynamicKpi': 'Generate a single mock JSON object for a dynamic KPI, including fields like id, title, value, trend, description, delta. Respond only with the JSON object.',
        'WebhookSubscription': 'Generate a single mock JSON object for a webhook subscription, including fields like id, eventType, callbackUrl, isActive, createdAt, lastTriggered. Respond only with the JSON object.',
        'SdkVersion': 'Generate a single mock JSON object for an SDK version, including fields like name, version, releaseDate, changelogUrl, downloadUrl. Respond only with the JSON object.',
    };

    const handleGenerate = async () => {
        setIsLoading(true);
        setGeneratedData('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            let specificPrompt = '';
            if (selectedSchema === 'Freeform JSON') {
                specificPrompt = `Generate a realistic mock JSON object based on this request: "${prompt}". The JSON should be well-formed.`;
            } else {
                specificPrompt = dataSchemas[selectedSchema];
                if (generationCount > 1) {
                    specificPrompt = `Generate an array of ${generationCount} realistic mock JSON objects, where each object represents a ${selectedSchema} with typical fields. Ensure each object is distinct and the overall JSON is well-formed. Respond only with the JSON array.`;
                }
            }
            const response = await ai.models.generateContent({ model: 'gemini-1.5-flash-latest', contents: specificPrompt });
            const cleanedResponse = response.text.replace(/```json\n|```/g, '').trim();

            // Attempt to parse JSON. If it's an array, stringify it. If it's a single object, stringify it.
            const parsed = JSON.parse(cleanedResponse);
            setGeneratedData(JSON.stringify(parsed, null, 2));
        } catch (error) {
            console.error("AI Data Generation Error:", error);
            setGeneratedData("Error: Could not generate valid JSON data. Please refine your prompt or select a different schema.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEnvironmentAction = (id: string, action: 'start' | 'stop' | 'reset' | 'delete') => {
        setEnvironments(prevEnvs =>
            prevEnvs.map(env => {
                if (env.id === id) {
                    switch (action) {
                        case 'start': return { ...env, status: 'Active', lastActivity: new Date().toLocaleString() };
                        case 'stop': return { ...env, status: 'Stopped', lastActivity: new Date().toLocaleString() };
                        case 'reset': return { ...env, lastActivity: new Date().toLocaleString(), description: 'Environment reset' }; // Simulate reset
                        default: return env;
                    }
                }
                return env;
            }).filter(env => !(env.id === id && action === 'delete'))
        );
    };

    const handleFeatureToggle = (id: string) => {
        setFeatureToggles(prevToggles =>
            prevToggles.map(toggle =>
                toggle.id === id ? { ...toggle, enabled: !toggle.enabled } : toggle
            )
        );
    };

    const simulateApiCall = useCallback((endpoint: string, method: MockApiCall['method'], payload?: string, status?: number, response?: string) => {
        const newCall: MockApiCall = {
            id: `api-call-${Date.now()}`,
            endpoint,
            method,
            status: status || (Math.random() < 0.9 ? 200 : 500), // 90% success rate
            responseTime: Math.floor(Math.random() * (200 - 20 + 1)) + 20, // 20-200ms
            payload,
            response: response || (status === 200 || status === 201 ? '{"message":"success"}' : '{"error":"simulation_failed"}'),
            timestamp: new Date().toISOString(),
        };
        setMockApiCalls(prevCalls => [newCall, ...prevCalls].slice(0, 10)); // Keep last 10 calls
    }, []);

    // Effect to update current environment if MOCK_ENVIRONMENTS changes (e.g., creation/deletion)
    useEffect(() => {
        if (!activeEnvironment || !environments.some(env => env.id === activeEnvironment.id)) {
            setActiveEnvironment(environments[0] || null);
        }
    }, [environments, activeEnvironment]);

    const renderDataCatalog = () => (
        <div className="space-y-4">
            <h4 className="text-xl font-semibold text-white">Data Catalog Explorer</h4>
            <p className="text-gray-400">Browse available mock data schemas for generation.</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.keys(dataSchemas).filter(s => s !== 'Freeform JSON').map(schema => (
                    <button
                        key={schema}
                        onClick={() => {
                            setSelectedSchema(schema);
                            setPrompt(''); // Clear prompt when selecting schema
                            setGenerationCount(1);
                        }}
                        className={`p-3 border rounded-lg text-sm text-center ${
                            selectedSchema === schema ? 'border-cyan-500 bg-cyan-900/30 text-cyan-300' : 'border-gray-700 bg-gray-800 hover:border-cyan-600 hover:bg-gray-700/50 text-white'
                        }`}
                    >
                        {schema}
                    </button>
                ))}
            </div>
            <div className="mt-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">Generation Count:</label>
                <input
                    type="number"
                    min="1"
                    max="10"
                    value={generationCount}
                    onChange={(e) => setGenerationCount(parseInt(e.target.value))}
                    className="w-24 bg-gray-700/50 p-2 rounded text-white"
                    disabled={selectedSchema === 'Freeform JSON'}
                />
            </div>
            {selectedSchema !== 'Freeform JSON' && (
                <p className="text-sm text-gray-500 mt-2">Generating {generationCount} object(s) of type: <span className="text-cyan-400">{selectedSchema}</span></p>
            )}
        </div>
    );


    return (
        <>
            <div className="space-y-6">
                 <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold text-white tracking-wider">Developer Sandbox</h2>
                    <div className="flex gap-4">
                        <button onClick={() => setDataGenOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">AI Test Data Generator</button>
                        <button onClick={() => { /* Logic to create new environment */ alert("Create New Environment functionality coming soon!"); }} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">New Environment</button>
                    </div>
                </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DashboardTile title="Active Environments" value={environments.filter(e => e.status === 'Active').length.toString()} unit="" trend="up" description="Number of currently running sandboxes." />
                    <DashboardTile title="API Calls (24h)" value="1.2M" unit="" trend="up" description="Total API requests to sandbox endpoints." />
                    <DashboardTile title="Avg. Response Time" value="45ms" unit="" trend="down" description="Average latency across all sandbox APIs." />
                    <DashboardTile title="Error Rate" value="0.01%" unit="" trend="down" description="Percentage of failed API requests." />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Sandbox Environments">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Name</th>
                                        <th scope="col" className="px-6 py-3">Status</th>
                                        <th scope="col" className="px-6 py-3">API Key</th>
                                        <th scope="col" className="px-6 py-3">Created</th>
                                        <th scope="col" className="px-6 py-3">Last Activity</th>
                                        <th scope="col" className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {environments.map(env => (
                                        <tr key={env.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                            <td className="px-6 py-4 font-medium text-white">{env.name}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-xs rounded-full ${
                                                    env.status === 'Active' ? 'bg-green-500/20 text-green-300' :
                                                    env.status === 'Stopped' ? 'bg-orange-500/20 text-orange-300' :
                                                    'bg-gray-500/20 text-gray-300'
                                                }`}>
                                                    {env.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-mono truncate max-w-xs">{env.apiKey}</td>
                                            <td className="px-6 py-4">{env.createdAt}</td>
                                            <td className="px-6 py-4 text-xs">{env.lastActivity}</td>
                                            <td className="px-6 py-4 flex gap-2">
                                                {env.status === 'Stopped' ? (
                                                    <button onClick={() => handleEnvironmentAction(env.id, 'start')} className="text-xs text-green-400 hover:underline">Start</button>
                                                ) : (
                                                    <button onClick={() => handleEnvironmentAction(env.id, 'stop')} className="text-xs text-orange-400 hover:underline">Stop</button>
                                                )}
                                                <button onClick={() => handleEnvironmentAction(env.id, 'reset')} className="text-xs text-cyan-400 hover:underline">Reset</button>
                                                <button onClick={() => handleEnvironmentAction(env.id, 'delete')} className="text-xs text-red-400 hover:underline">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    <Card title="Dynamic Sandbox KPIs">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {SANDBOX_KPIS.map(kpi => (
                                <AIDynamicKpiButton key={kpi.id} kpi={kpi} onClick={() => alert(`Showing details for ${kpi.title}`)} />
                            ))}
                            <DynamicKpiLoader loadingText="Loading more KPIs..." />
                        </div>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Feature Toggles (Sandbox)">
                        <p className="text-gray-400 mb-4">Control experimental features within your sandbox environments.</p>
                        <div className="space-y-3">
                            {featureToggles.map(toggle => (
                                <div key={toggle.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-white">{toggle.name}</p>
                                        <p className="text-xs text-gray-500">{toggle.description}</p>
                                    </div>
                                    <button
                                        onClick={() => handleFeatureToggle(toggle.id)}
                                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            toggle.enabled ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                                        }`}
                                    >
                                        {toggle.enabled ? 'Enabled' : 'Disabled'}
                                    </button>
                                </div>
                            ))}
                        </div>
                        <p className="text-sm text-gray-500 mt-4">This section demonstrates the capabilities of <span className="text-cyan-400">DemoBankFeatureManagementView</span> and <span className="text-cyan-400">FeatureGuard</span>.</p>
                    </Card>

                    <Card title="Mock API Call Console">
                        <p className="text-gray-400 mb-4">Simulate API calls and observe responses for quick testing.</p>
                        <div className="flex flex-col md:flex-row gap-2 mb-4">
                            <input
                                type="text"
                                placeholder="Endpoint (e.g., /transactions)"
                                className="flex-grow bg-gray-700/50 p-2 rounded text-white text-sm"
                                onKeyPress={(e) => { if (e.key === 'Enter') simulateApiCall((e.target as HTMLInputElement).value, 'GET'); }}
                            />
                            <select
                                className="bg-gray-700/50 p-2 rounded text-white text-sm"
                                onChange={(e) => {
                                    // This is a simplified demo. In a real scenario, you'd trigger a specific mock.
                                    alert(`Simulating a ${e.target.value} call to /test-endpoint`);
                                    simulateApiCall('/test-endpoint', e.target.value as MockApiCall['method']);
                                }}
                            >
                                <option value="GET">GET</option>
                                <option value="POST">POST</option>
                                <option value="PUT">PUT</option>
                                <option value="DELETE">DELETE</option>
                            </select>
                            <button onClick={() => simulateApiCall('/status', 'GET')} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Test API</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                    <tr>
                                        <th scope="col" className="px-4 py-2">Time</th>
                                        <th scope="col" className="px-4 py-2">Method</th>
                                        <th scope="col" className="px-4 py-2">Endpoint</th>
                                        <th scope="col" className="px-4 py-2">Status</th>
                                        <th scope="col" className="px-4 py-2">Latency</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {mockApiCalls.map(call => (
                                        <tr key={call.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                            <td className="px-4 py-2 text-xs">{new Date(call.timestamp).toLocaleTimeString()}</td>
                                            <td className="px-4 py-2 font-mono text-xs">{call.method}</td>
                                            <td className="px-4 py-2 font-mono text-xs">{call.endpoint}</td>
                                            <td className="px-4 py-2">
                                                <span className={`px-2 py-1 text-xs rounded-full ${
                                                    call.status >= 200 && call.status < 300 ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                                                }`}>
                                                    {call.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2 text-xs">{call.responseTime}ms</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="text-sm text-gray-500 mt-4">Integrating insights from <span className="text-cyan-400">APIStatusView</span> and <span className="text-cyan-400">DemoBankObservabilityPlatformView</span>.</p>
                    </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card title="Developer Tools Hub">
                        <ul className="space-y-3 text-gray-300">
                            <li><a href="#" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300" onClick={() => alert("Navigating to API Keys View...")}><span className="icon">🔑</span>API Keys <span className="text-gray-500 text-xs">(<ApiKeysView /> concept)</span></a></li>
                            <li><a href="#" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300" onClick={() => alert("Navigating to Webhooks View...")}><span className="icon">🎣</span>Webhooks <span className="text-gray-500 text-xs">(<WebhooksView /> concept)</span></a></li>
                            <li><a href="#" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300" onClick={() => alert("Navigating to SDK Downloads...")}><span className="icon">📦</span>SDK Downloads <span className="text-gray-500 text-xs">(<SdkDownloadsView /> concept)</span></a></li>
                            <li><a href="#" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300" onClick={() => alert("Navigating to CLI Tools...")}><span className="icon">💻</span>CLI Tools <span className="text-gray-500 text-xs">(<CliToolsView /> concept)</span></a></li>
                            <li><a href="#" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300" onClick={() => alert("Navigating to Extensions...")}><span className="icon">🔌</span>Extensions <span className="text-gray-500 text-xs">(<ExtensionsView /> concept)</span></a></li>
                            <li><a href="#" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300" onClick={() => alert("Navigating to Integration Codex...")}><span className="icon">📚</span>Integration Codex <span className="text-gray-500 text-xs">(<IntegrationCodex /> concept)</span></a></li>
                        </ul>
                    </Card>

                    <Card title="AI Integration Sandbox">
                        <p className="text-gray-400 mb-4">Test AI models and retrieve insights in a controlled environment.</p>
                        <div className="space-y-3">
                            <AppCard title="AI Advisor Test" description="Simulate scenarios for the AI Advisor." onClick={() => alert("Launching AI Advisor simulation...")} />
                            <AppCard title="Predictive Model Tester" description="Evaluate custom predictive models." onClick={() => alert("Launching Predictive Model Tester...")} />
                            <AppCard title="Quantum Weaver Playground" description="Experiment with Quantum Weaver functionalities." onClick={() => alert("Launching Quantum Weaver Playground...")} />
                            <PlaidLinkButton className="w-full text-center" label="Test Plaid Integration" />
                        </div>
                        <p className="text-sm text-gray-500 mt-4">Features leveraging <span className="text-cyan-400">AIAdvisorView</span>, <span className="text-cyan-400">PredictiveModelsView</span>, <span className="text-cyan-400">QuantumWeaverView</span>, <span className="text-cyan-400">PlaidLinkButton</span>.</p>
                    </Card>

                    <Card title="Smart Contract Testing">
                        <p className="text-gray-400 mb-4">Deploy and test mock smart contracts on a simulated blockchain.</p>
                        <div className="space-y-3">
                            <AppCard title="Deploy Token Contract" description="Deploy a mock ERC-20 token contract." onClick={() => alert("Deploying mock token contract...")} />
                            <AppCard title="Test DAO Governance" description="Simulate governance proposals and voting." onClick={() => alert("Testing DAO governance...")} />
                            <AppCard title="Audit Smart Contract" description="Run static analysis tools on contract code." onClick={() => alert("Running contract audit...")} />
                        </div>
                        <p className="text-sm text-gray-500 mt-4">Utilizing concepts from <span className="text-cyan-400">SmartContractsView</span> and <span className="text-cyan-400">QuantumOracleView</span>.</p>
                    </Card>
                </div>
            </div>

             {isDataGenOpen && (
                 <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setDataGenOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full border border-gray-700" onClick={e=>e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-white">AI Test Data Generator</h3>
                            <button onClick={() => setDataGenOpen(false)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                        </div>
                        <div className="p-6 space-y-6">
                            {renderDataCatalog()}
                            <div className="space-y-4">
                                <label htmlFor="prompt-textarea" className="block text-sm font-medium text-gray-300">Prompt / Custom Request:</label>
                                <textarea
                                    id="prompt-textarea"
                                    value={prompt}
                                    onChange={e => setPrompt(e.target.value)}
                                    placeholder="Describe the mock data you need, e.g., 'a user with 5 recent transactions of varying amounts' or 'a list of 3 high-severity financial anomalies'."
                                    className="w-full h-24 bg-gray-700/50 p-3 rounded text-white text-sm focus:ring-cyan-500 focus:border-cyan-500"
                                    disabled={selectedSchema !== 'Freeform JSON'}
                                />
                            </div>
                            <button onClick={handleGenerate} disabled={isLoading} className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 rounded disabled:opacity-50 font-medium transition-colors">
                                {isLoading ? 'Generating...' : 'Generate JSON Data'}
                            </button>
                            <Card title="Generated Data" className="bg-gray-900/50">
                                <pre className="text-xs text-gray-300 whitespace-pre-wrap font-mono p-4 rounded max-h-80 overflow-auto bg-gray-900/70 border border-gray-700">
                                    {isLoading ? 'Generating...' : generatedData || 'Generated data will appear here...'}
                                </pre>
                            </Card>
                        </div>
                    </div>
                 </div>
            )}
            <GlobalChatbot /> {/* Include the chatbot for sandbox assistance */}
        </>
    );
};

export default SandboxView;
```