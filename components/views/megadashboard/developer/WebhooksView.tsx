import React, { useState, useEffect, useContext, useCallback } from 'react';
import Card from '../../../Card';
import DashboardTile from '../../../DashboardTile';
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // For potential dynamic KPIs
import { GoogleGenAI } from "@google/genai";

// Import types from the provided tree
import { WebhookSubscription, WebhookEvent, WebhookPayload } from '../../../../types/models/webhooks';
import { ApiStatus, ApiProvider } from '../../../../types/models/system';
import { CodeSnippet, IntegrationPlatform } from '../../../../types/models/integration';
import { DynamicKpi } from '../../../../types/models/dashboard';
import { UUID, URL, IsoDateString, Timestamp } from '../../../../types/models/common';
import { SdkVersion } from '../../../../types/models/sdk'; // Potentially related if SDKs interact with webhooks

// Import mock data from the provided tree
import { webhooksData } from '../../../../data/platform/webhooks'; // Assuming this provides subscription data
import { apiStatusData } from '../../../../data/apiStatus';
import { sdkVersions } from '../../../../data/sdkVersions';
import { integrationData } from '../../../../data/integrationData'; // For potential code snippets

// Assuming DataContext might provide some of this data
import { DataContext } from '../../../../context/DataContext';

// Extended Mock Data to match imported types for now, will integrate DataContext
const MOCK_WEBHOOK_SUBSCRIPTIONS: WebhookSubscription[] = webhooksData.map(wh => ({
    ...wh,
    id: wh.id as UUID,
    url: wh.url as URL,
    status: wh.status as 'active' | 'disabled' | 'pending',
    createdAt: wh.createdAt as Timestamp,
    lastModifiedAt: wh.lastModifiedAt as Timestamp,
}));

const MOCK_WEBHOOK_EVENTS: WebhookEvent[] = [
    { id: 'evt-1' as UUID, webhookSubscriptionId: 'wh-1' as UUID, type: 'transaction.created', status: 'delivered', payload: { id: 'txn_123', amount: 50.00, currency: 'USD' }, timestamp: '2023-10-26T10:00:00Z' as Timestamp, deliveryAttempts: 1, responseStatusCode: 200, responseTimeMs: 120 },
    { id: 'evt-2' as UUID, webhookSubscriptionId: 'wh-2' as UUID, type: 'user.updated', status: 'delivered', payload: { id: 'user_abc', name: 'John Doe' }, timestamp: '2023-10-26T10:05:00Z' as Timestamp, deliveryAttempts: 1, responseStatusCode: 200, responseTimeMs: 95 },
    { id: 'evt-3' as UUID, webhookSubscriptionId: 'wh-1' as UUID, type: 'payment.updated', status: 'failed', payload: { id: 'pay_456', status: 'failed', amount: 100.00 }, timestamp: '2023-10-26T10:10:00Z' as Timestamp, deliveryAttempts: 3, responseStatusCode: 504, errorMessage: 'Connection timed out after 10000ms', responseTimeMs: 10005 },
    { id: 'evt-4' as UUID, webhookSubscriptionId: 'wh-1' as UUID, type: 'transaction.created', status: 'pending', payload: { id: 'txn_124', amount: 25.00, currency: 'EUR' }, timestamp: '2023-10-26T10:15:00Z' as Timestamp, deliveryAttempts: 0 },
    { id: 'evt-5' as UUID, webhookSubscriptionId: 'wh-3' as UUID, type: 'user.created', status: 'delivered', payload: { id: 'user_def', email: 'def@example.com' }, timestamp: '2023-10-26T10:20:00Z' as Timestamp, deliveryAttempts: 1, responseStatusCode: 200, responseTimeMs: 80 },
];

export const WebhooksView: React.FC = () => {
    const { webhooks, apiStatus, sdks, integrations } = useContext(DataContext);

    // Use data from context if available, otherwise fallback to mock data
    const currentWebhooks = webhooks.length > 0 ? webhooks : MOCK_WEBHOOK_SUBSCRIPTIONS;
    const currentEvents = MOCK_WEBHOOK_EVENTS; // For now, assuming events are always local mock
    const currentApiStatus = apiStatus.length > 0 ? apiStatus : apiStatusData;
    const currentSdks = sdks.length > 0 ? sdks : sdkVersions;
    const currentIntegrations = integrations.length > 0 ? integrations : integrationData;

    const [selectedEvent, setSelectedEvent] = useState<WebhookEvent | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isAddingWebhook, setIsAddingWebhook] = useState(false);
    const [newWebhookUrl, setNewWebhookUrl] = useState('');
    const [newWebhookEvents, setNewWebhookEvents] = useState<string[]>([]);
    const [newWebhookSecret, setNewWebhookSecret] = useState('');
    const [webhookAddError, setWebhookAddError] = useState<string | null>(null);

    // KPIs calculation
    const totalEndpoints = currentWebhooks.length;
    const activeEndpoints = currentWebhooks.filter(wh => wh.status === 'active').length;
    const totalEventsDeliveredToday = currentEvents.filter(evt => evt.status === 'delivered' && new Date(evt.timestamp).toDateString() === new Date().toDateString()).length;
    const failedEventsToday = currentEvents.filter(evt => evt.status === 'failed' && new Date(evt.timestamp).toDateString() === new Date().toDateString()).length;
    const totalEventsToday = currentEvents.filter(evt => new Date(evt.timestamp).toDateString() === new Date().toDateString()).length;
    const failureRateToday = totalEventsToday > 0 ? ((failedEventsToday / totalEventsToday) * 100).toFixed(2) : '0.00';
    const avgLatency = currentEvents
        .filter(evt => evt.responseTimeMs !== undefined)
        .reduce((sum, evt) => sum + evt.responseTimeMs!, 0) / currentEvents.filter(evt => evt.responseTimeMs !== undefined).length || 0;

    const handleAnalyze = async (event: WebhookEvent) => {
        setSelectedEvent(event);
        setIsLoading(true);
        setAiAnalysis('');
        try {
            // Note: In a real application, API_KEY should be loaded securely
            // The GoogleGenAI import is already present, assuming it's correctly configured
            const ai = new GoogleGenAI({ apiKey: process.env.VITE_GOOGLE_API_KEY as string || 'YOUR_GOOGLE_API_KEY' });
            const model = ai.getGenerativeModel({ model: 'gemini-pro' }); // Using gemini-pro for more detailed analysis

            const prompt = `I have a failed webhook delivery. The error message was "${event.errorMessage || 'No specific error message provided.'}". The payload was ${JSON.stringify(event.payload, null, 2)}. The response status code was ${event.responseStatusCode || 'N/A'}. What is the likely cause of this failure and how can I fix it? Provide actionable steps for a developer.`;
            const result = await model.generateContent(prompt);
            const response = await result.response;
            setAiAnalysis(response.text());
        } catch (error) {
            console.error("AI Analysis Error:", error);
            setAiAnalysis("Error generating analysis. Please check API key and network connection. (Detailed error: " + (error as Error).message + ")");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddWebhook = () => {
        setIsAddingWebhook(true);
        setNewWebhookUrl('');
        setNewWebhookEvents([]);
        setNewWebhookSecret('');
        setWebhookAddError(null);
    };

    const submitNewWebhook = () => {
        if (!newWebhookUrl) {
            setWebhookAddError('Webhook URL is required.');
            return;
        }
        if (newWebhookEvents.length === 0) {
            setWebhookAddError('At least one event type is required.');
            return;
        }

        const newId = `wh-${Math.random().toString(36).substr(2, 9)}` as UUID;
        const now = new Date().toISOString() as Timestamp;

        const newWebhook: WebhookSubscription = {
            id: newId,
            url: newWebhookUrl as URL,
            status: 'active',
            events: newWebhookEvents,
            secret: newWebhookSecret || undefined,
            createdAt: now,
            lastModifiedAt: now,
            deliveryAttempts: 0,
        };

        // In a real application, you'd dispatch an action to DataContext or call an API
        // For this demo, we'll just log it.
        console.log('New Webhook to add:', newWebhook);
        alert('Webhook added successfully (mock action)! Check console for details.');

        setIsAddingWebhook(false);
        setNewWebhookUrl('');
        setNewWebhookEvents([]);
        setNewWebhookSecret('');
        setWebhookAddError(null);
        // Optionally, if DataContext had an `addWebhook` method:
        // addWebhook(newWebhook);
    };

    const handleResendEvent = (event: WebhookEvent) => {
        console.log(`Resending event ${event.id} to webhook ${event.webhookSubscriptionId}`);
        alert(`Event ${event.id} resent (mock action)!`);
        // In a real app, this would trigger an API call to re-queue the event.
    };

    const handleEditWebhook = (webhookId: UUID) => {
        alert(`Edit functionality for webhook ${webhookId} (mock action)`);
        // Implement a modal or form for editing webhook details
    };

    const handleDeleteWebhook = (webhookId: UUID) => {
        if (window.confirm(`Are you sure you want to delete webhook ${webhookId}?`)) {
            alert(`Webhook ${webhookId} deleted (mock action)`);
            // In a real app, dispatch an action to remove the webhook
        }
    };

    const getIntegrationSnippet = (platformId: string): CodeSnippet | undefined => {
        const platform = currentIntegrations.find(p => p.id === platformId);
        return platform?.codeSnippets ? platform.codeSnippets[0] : undefined; // Get the first snippet
    };

    // Example code snippet for a webhook listener
    const webhookListenerSnippet: CodeSnippet = {
        id: 'snippet-1' as UUID,
        language: 'Node.js',
        title: 'Basic Node.js Webhook Listener',
        code: `
const express = require('express');
const bodyParser = require('body-parser');
const app = express();

app.use(bodyParser.json());

app.post('/webhook', (req, res) => {
    console.log('Received webhook:', req.body);
    // Process the webhook event here
    // Verify signature if a secret is configured:
    // const signature = req.headers['x-my-webhook-signature'];
    // if (!isValidSignature(req.body, signature, YOUR_WEBHOOK_SECRET)) {
    //     return res.status(401).send('Unauthorized');
    // }
    res.status(200).send('Event received successfully');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(\`Webhook listener running on port \${PORT}\`));
        `,
        description: 'A simple Node.js Express server to listen for and process incoming webhook events.',
    };


    return (
        <>
            <div className="space-y-6">
                <h2 className="text-3xl font-bold text-white tracking-wider">Webhooks & API Gateway</h2>

                {/* Developer-focused KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DashboardTile title="Active Subscriptions" value={activeEndpoints} trend="up" period="today" />
                    <DashboardTile title="Events Delivered (24h)" value={`${totalEventsDeliveredToday}M`} trend="up" period="today" />
                    <DashboardTile title="Failed Events (24h)" value={failedEventsToday} trend="down" period="today" status="critical" />
                    <DashboardTile title="Avg. Latency" value={`${avgLatency.toFixed(0)}ms`} trend="stable" period="realtime" />
                </div>

                {/* API Status Overview */}
                <Card title="API Health Status">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {currentApiStatus.map((api: ApiStatus) => (
                            <div key={api.id} className="p-4 bg-gray-900 rounded-lg flex items-center justify-between shadow">
                                <div>
                                    <h4 className="text-sm font-semibold text-white">{api.name}</h4>
                                    <p className="text-xs text-gray-400">{api.description}</p>
                                </div>
                                <span className={`text-sm font-medium ${api.status === 'operational' ? 'text-green-500' : api.status === 'degraded_performance' ? 'text-yellow-500' : 'text-red-500'}`}>
                                    {api.status.replace(/_/g, ' ').toUpperCase()}
                                </span>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Registered Webhook Subscriptions */}
                <Card title="Registered Webhook Endpoints">
                    <div className="flex justify-end mb-4">
                        <button
                            onClick={handleAddWebhook}
                            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded transition duration-200"
                        >
                            + Add New Webhook
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3">URL</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Subscribed Events</th>
                                    <th scope="col" className="px-6 py-3">Created At</th>
                                    <th scope="col" className="px-6 py-3">Last Delivery</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentWebhooks.map(wh => (
                                    <tr key={wh.id} className="border-b border-gray-700 hover:bg-gray-800">
                                        <td className="px-6 py-4 font-mono text-white max-w-xs truncate">{wh.url}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${wh.status === 'active' ? 'bg-green-500/20 text-green-400' : wh.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-500/20 text-gray-500'}`}>
                                                {wh.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 flex flex-wrap gap-1">
                                            {wh.events.map(e => (
                                                <span key={e} className="text-xs bg-gray-700 px-2 py-0.5 rounded-full">{e}</span>
                                            ))}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-xs">{new Date(wh.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-gray-500 text-xs">
                                            {wh.lastSuccessfulDelivery ? new Date(wh.lastSuccessfulDelivery).toLocaleString() : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button onClick={() => handleEditWebhook(wh.id)} className="text-xs text-blue-400 hover:underline mr-2">Edit</button>
                                            <button onClick={() => handleDeleteWebhook(wh.id)} className="text-xs text-red-400 hover:underline">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Recent Webhook Events */}
                <Card title="Recent Webhook Events">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Webhook ID</th>
                                    <th scope="col" className="px-6 py-3">Type</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Timestamp</th>
                                    <th scope="col" className="px-6 py-3">Response</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentEvents.map(evt => (
                                    <tr key={evt.id} className="border-b border-gray-700 hover:bg-gray-800">
                                        <td className="px-6 py-4 font-mono text-gray-300 text-xs">{evt.webhookSubscriptionId}</td>
                                        <td className="px-6 py-4 font-mono text-white">{evt.type}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${evt.status === 'delivered' ? 'bg-green-500/20 text-green-400' : evt.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                                                {evt.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-xs">{new Date(evt.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4 text-gray-500">
                                            {evt.responseStatusCode && <span className={`mr-2 ${evt.responseStatusCode >= 200 && evt.responseStatusCode < 300 ? 'text-green-400' : 'text-red-400'}`}>{evt.responseStatusCode}</span>}
                                            {evt.responseTimeMs && <span className="text-xs">({evt.responseTimeMs}ms)</span>}
                                        </td>
                                        <td className="px-6 py-4">
                                            {evt.status === 'failed' && (
                                                <button onClick={() => handleAnalyze(evt)} className="text-xs text-cyan-400 hover:underline mr-2">AI Debug</button>
                                            )}
                                            <button onClick={() => handleResendEvent(evt)} className="text-xs text-indigo-400 hover:underline">Resend</button>
                                            <button onClick={() => setSelectedEvent(evt)} className="text-xs text-gray-400 hover:underline ml-2">View Payload</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Webhook Listener Code Snippet */}
                <Card title="Webhook Listener Example">
                    <h3 className="text-lg font-semibold text-white mb-2">{webhookListenerSnippet.title} ({webhookListenerSnippet.language})</h3>
                    <p className="text-sm text-gray-400 mb-4">{webhookListenerSnippet.description}</p>
                    <pre className="bg-gray-900 p-4 rounded-md overflow-x-auto text-xs text-green-300">
                        <code>{webhookListenerSnippet.code}</code>
                    </pre>
                </Card>

            </div>

            {/* AI Webhook Debugger / Event Payload Modal */}
            {selectedEvent && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setSelectedEvent(null)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full border border-gray-700" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-white">Webhook Event Details {selectedEvent.status === 'failed' && '(AI Debugger)'}</h3>
                            <button onClick={() => setSelectedEvent(null)} className="text-gray-400 hover:text-white">&times;</button>
                        </div>
                        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            <Card title="Event Metadata">
                                <ul className="text-sm text-gray-300 grid grid-cols-2 gap-2">
                                    <li><strong>ID:</strong> {selectedEvent.id}</li>
                                    <li><strong>Webhook ID:</strong> {selectedEvent.webhookSubscriptionId}</li>
                                    <li><strong>Type:</strong> {selectedEvent.type}</li>
                                    <li><strong>Status:</strong> <span className={`${selectedEvent.status === 'delivered' ? 'text-green-400' : 'text-red-400'}`}>{selectedEvent.status.toUpperCase()}</span></li>
                                    <li><strong>Timestamp:</strong> {new Date(selectedEvent.timestamp).toLocaleString()}</li>
                                    <li><strong>Attempts:</strong> {selectedEvent.deliveryAttempts}</li>
                                    {selectedEvent.responseStatusCode && <li><strong>Response Code:</strong> {selectedEvent.responseStatusCode}</li>}
                                    {selectedEvent.responseTimeMs && <li><strong>Response Time:</strong> {selectedEvent.responseTimeMs}ms</li>}
                                </ul>
                            </Card>
                            {selectedEvent.errorMessage && (
                                <Card title="Error Message"><pre className="text-sm text-red-300 whitespace-pre-wrap">{selectedEvent.errorMessage}</pre></Card>
                            )}
                            <Card title="Event Payload"><pre className="text-xs bg-gray-900 p-3 rounded-md">{JSON.stringify(selectedEvent.payload, null, 2)}</pre></Card>

                            {selectedEvent.status === 'failed' && (
                                <Card title="AI Analysis">
                                    <p className="text-sm text-gray-300 whitespace-pre-line">
                                        {isLoading ? (
                                            <div className="flex items-center space-x-2">
                                                <svg className="animate-spin h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                <span>Analyzing...</span>
                                            </div>
                                        ) : aiAnalysis || 'Click "AI Debug" to get an analysis for failed events.'}
                                    </p>
                                    <div className="mt-4 flex justify-end">
                                        <button onClick={() => handleResendEvent(selectedEvent)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition duration-200">
                                            Resend Event
                                        </button>
                                    </div>
                                </Card>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Add New Webhook Modal */}
            {isAddingWebhook && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setIsAddingWebhook(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-xl w-full border border-gray-700" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-white">Add New Webhook Subscription</h3>
                            <button onClick={() => setIsAddingWebhook(false)} className="text-gray-400 hover:text-white">&times;</button>
                        </div>
                        <div className="p-6 space-y-4">
                            {webhookAddError && (
                                <div className="p-3 bg-red-900/30 text-red-300 rounded-md text-sm">{webhookAddError}</div>
                            )}
                            <div>
                                <label htmlFor="webhookUrl" className="block text-sm font-medium text-gray-300">Endpoint URL</label>
                                <input
                                    type="url"
                                    id="webhookUrl"
                                    value={newWebhookUrl}
                                    onChange={(e) => setNewWebhookUrl(e.target.value)}
                                    placeholder="https://your-app.com/webhook-listener"
                                    className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="webhookEvents" className="block text-sm font-medium text-gray-300">Subscribed Events (comma-separated)</label>
                                <input
                                    type="text"
                                    id="webhookEvents"
                                    value={newWebhookEvents.join(', ')}
                                    onChange={(e) => setNewWebhookEvents(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                                    placeholder="transaction.created, user.updated"
                                    className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="webhookSecret" className="block text-sm font-medium text-gray-300">Secret (Optional)</label>
                                <input
                                    type="text"
                                    id="webhookSecret"
                                    value={newWebhookSecret}
                                    onChange={(e) => setNewWebhookSecret(e.target.value)}
                                    placeholder="your-webhook-secret-key"
                                    className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm"
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    onClick={() => setIsAddingWebhook(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={submitNewWebhook}
                                    className="px-4 py-2 text-sm font-medium text-white bg-cyan-600 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                                >
                                    Create Webhook
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default WebhooksView;