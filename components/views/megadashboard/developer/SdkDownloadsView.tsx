```tsx
// components/views/megadashboard/developer/SdkDownloadsView.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";

// --- NEW IMPORTS BASED ON THE PROVIDED TREE ---

// Contexts
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext'; // Assuming AIContext might provide model info or chat capabilities

// Data Sources (import specific relevant data if needed, or rely on DataContext)
import { sdkVersions as allSdkVersionsData } from '../../../../data/sdkVersions'; // Renamed to avoid conflict
import { notifications as mockNotifications } from '../../../../data/notifications';
import { mockData } from '../../../../data/mockData';
import { auditTrails } from '../../../../data/admin/auditTrails'; // Example, if audit for SDK actions is relevant

// Types from models
import { SdkVersion, SdkConfig } from '../../../../types/models/sdk/sdk-version';
import { CodeSnippet } from '../../../../types/models/integration/code-snippet';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { Notification } from '../../../../types/models/system/notification';
import { AiInsight } from '../../../../types/models/ai/ai-insight';
import { UUID } from '../../../../types/models/common/uuid';
import { ApiStatus } from '../../../../types/models/system/api-status'; // Potentially show API status related to SDKs
import { AuditTrail } from '../../../../types/models/audit/audit-trail'; // For logging SDK actions
import { IntegrationPlatform } from '../../../../types/models/integration/integration-platform'; // If SDKs relate to platforms
import { FeatureDetails } from '../../../../types/models/paywall/feature-details'; // If some SDKs are paywalled

// General UI Components
import DashboardTile from '../../../DashboardTile';
import AIInsights from '../../../AIInsights';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import FeatureGuard from '../../../FeatureGuard';
import ModalView from '../../../ModalView';
import GlobalChatbot from '../../../GlobalChatbot'; // Assuming a global chatbot for general help
import DynamicKpiLoader from '../../../DynamicKpiLoader'; // For loading KPIs
import AppCard from '../../../AppCard'; // Generic card for app features
import Header from '../../../Header'; // If a specific header for this section is needed
import Paywall from '../../../Paywall'; // For feature gating SDKs
import Sidebar from '../../../Sidebar'; // If sidebar integration is needed within the view
import AIWrapper from '../../../AIWrapper'; // To wrap AI-related content

// AI-specific views (potentially embedded or linked)
import AIAdvisorView from '../../platform/AIAdvisorView'; // General AI Advisor component

// Megadashboard Developer sub-views (for linking/context, not direct embedding)
import ApiKeysView from './ApiKeysView';
import CliToolsView from './CliToolsView';
import ExtensionsView from './ExtensionsView';
import SandboxView from './SandboxView';
import WebhooksView from './WebhooksView';

// Constants
import { API_BASE_URL, UI_CONFIG } from '../../../../constants'; // Assuming these exist


// --- END OF NEW IMPORTS ---


// Enhanced Sdk interface, using SdkVersion from types/models/sdk/sdk-version.ts as base
// This ensures consistency with the defined types in the codebase.
interface Sdk extends SdkVersion {
    // Add any view-specific properties here if needed, otherwise SdkVersion is sufficient.
    // For example, a `downloadUrl` that might differ from `docsUrl`.
    downloadUrl: string;
    popularityScore: number;
    supportedPlatforms: string[];
}

// Mock SDK data, now aligning with the Sdk interface extending SdkVersion
const MOCK_SDKS: Sdk[] = [
    {
        id: 'ts-sdk-1',
        language: 'TypeScript',
        version: '3.5.1',
        docsUrl: 'https://docs.demobank.com/typescript/v3',
        description: 'Official TypeScript SDK for interacting with Demo Bank APIs, ideal for Node.js and browser environments.',
        downloadCount: 15230,
        lastUpdated: '2023-11-15T10:00:00Z',
        downloadUrl: '/downloads/demobank-ts-sdk-v3.5.1.zip',
        popularityScore: 9.2,
        supportedPlatforms: ['Node.js', 'Browser', 'Deno']
    },
    {
        id: 'py-sdk-1',
        language: 'Python',
        version: '2.8.0',
        docsUrl: 'https://docs.demobank.com/python/v2',
        description: 'Official Python SDK for backend services, data processing, and machine learning integrations.',
        downloadCount: 8900,
        lastUpdated: '2023-10-20T14:30:00Z',
        downloadUrl: '/downloads/demobank-py-sdk-v2.8.0.tar.gz',
        popularityScore: 8.5,
        supportedPlatforms: ['Python 3.8+', 'Flask', 'Django']
    },
    {
        id: 'go-sdk-1',
        language: 'Go',
        version: '1.12.3',
        docsUrl: 'https://docs.demobank.com/go/v1',
        description: 'High-performance Go SDK for building fast microservices and concurrent applications.',
        downloadCount: 4500,
        lastUpdated: '2023-11-01T08:00:00Z',
        downloadUrl: '/downloads/demobank-go-sdk-v1.12.3.zip',
        popularityScore: 7.8,
        supportedPlatforms: ['Go 1.16+', 'Gorilla Mux']
    },
    {
        id: 'rb-sdk-1',
        language: 'Ruby',
        version: '2.2.0',
        docsUrl: 'https://docs.demobank.com/ruby/v2',
        description: 'Ruby SDK for rapid prototyping and web application integration with Ruby on Rails.',
        downloadCount: 2100,
        lastUpdated: '2023-09-05T11:00:00Z',
        downloadUrl: '/downloads/demobank-rb-sdk-v2.2.0.gem',
        popularityScore: 6.9,
        supportedPlatforms: ['Ruby 2.7+', 'Rails']
    },
    {
        id: 'java-sdk-1',
        language: 'Java',
        version: '4.0.0',
        docsUrl: 'https://docs.demobank.com/java/v4',
        description: 'Enterprise-grade Java SDK for robust and scalable applications.',
        downloadCount: 6700,
        lastUpdated: '2023-11-20T09:00:00Z',
        downloadUrl: '/downloads/demobank-java-sdk-v4.0.0.jar',
        popularityScore: 8.9,
        supportedPlatforms: ['Java 11+', 'Spring Boot', 'Maven']
    },
];

// Define some example dynamic KPIs related to SDKs
const SDK_KPIS: DynamicKpi[] = [
    { id: 'kpi-sdk-downloads', name: 'Total SDK Downloads (Lifetime)', value: '37,430', unit: '', trend: 'up', trendChange: '12%', description: 'Overall SDK downloads across all languages. Represents cumulative downloads.' },
    { id: 'kpi-active-integrations', name: 'Active SDK Integrations', value: '4,120', unit: '', trend: 'up', trendChange: '5%', description: 'Number of unique applications actively using our SDKs in production.' },
    { id: 'kpi-support-tickets', name: 'SDK Support Tickets (Monthly)', value: '85', unit: '', trend: 'down', trendChange: '10%', description: 'Volume of support tickets related to SDK usage and integration issues.' },
    { id: 'kpi-avg-integration-time', name: 'Avg. Integration Time', value: '2.5', unit: 'days', trend: 'down', trendChange: '7%', description: 'Average time taken for developers to integrate an SDK and make their first successful API call.' },
];

// Mock AI Insights related to SDKs
const MOCK_SDK_INSIGHTS: AiInsight[] = [
    { id: 'insight-sdk-1', title: 'Python SDK Leads in API Usage', description: 'Our AI analysis indicates that the Python SDK accounts for 40% of all API calls, primarily in data analytics and financial modeling. Consider providing more advanced Python examples.', sentiment: 'positive' },
    { id: 'insight-sdk-2', title: 'High Demand for Mobile SDKs', description: 'User feedback and market trends suggest increasing demand for native iOS/Android SDKs. Prioritizing development in this area could significantly boost adoption.', sentiment: 'neutral' },
    { id: 'insight-sdk-3', title: 'TypeScript SDK Adoption Growth', description: 'The TypeScript SDK has seen a 25% increase in downloads and active users over the last quarter, likely due to its strong type safety and modern tooling.', sentiment: 'info' },
    { id: 'insight-sdk-4', title: 'Common Integration Pitfalls Detected', description: 'AI detected a recurring pattern of errors related to authentication token handling in the Go SDK. Update documentation with clearer examples.', sentiment: 'negative' },
];

const SdkDownloadsView: React.FC = () => {
    // Use DataContext to potentially fetch SDK data dynamically
    const { data, loading, error, fetchData } = useContext(DataContext);
    const { aiState, dispatchAI } = useContext(AIContext); // To interact with AI context if needed

    // Use data?.sdkVersions from DataContext if available, else MOCK_SDKS
    const availableSdks: Sdk[] = (data?.sdkVersions as Sdk[] | undefined) || MOCK_SDKS;

    const [prompt, setPrompt] = useState<string>('create a new payment order for $100 for user "jane.doe" with amount "USD 100" and description "monthly subscription"');
    const [generatedCode, setGeneratedCode] = useState<CodeSnippet | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [selectedSdk, setSelectedSdk] = useState<SdkVersion | null>(null);
    const [showDocsModal, setShowDocsModal] = useState<boolean>(false);
    const [selectedDocsUrl, setSelectedDocsUrl] = useState<string>('');
    const [sdkInsights, setSdkInsights] = useState<AiInsight[]>(MOCK_SDK_INSIGHTS);
    const [searchTerm, setSearchTerm] = useState<string>('');

    // Filtered SDKs based on search term
    const filteredSdks = availableSdks.filter(sdk =>
        sdk.language.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sdk.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        // Example: If data context supports fetching specific data, trigger it here.
        // If data.sdkVersions is undefined, try to fetch it.
        if (!data?.sdkVersions && fetchData) {
            fetchData('sdkVersions');
        }
    }, [data?.sdkVersions, fetchData]);

    // Handle AI code generation
    const handleGenerate = useCallback(async () => {
        if (!selectedSdk || !prompt.trim()) return; // Ensure prompt is not empty
        setIsLoading(true);
        setGeneratedCode(null);
        try {
            // Environment variable for API key (better practice than hardcoding or using `process.env.API_KEY` directly)
            const googleApiKey = import.meta.env.VITE_GOOGLE_GEN_AI_API_KEY || process.env.GOOGLE_GEN_AI_API_KEY;
            if (!googleApiKey) {
                throw new Error("Google GenAI API key is not configured. Please set VITE_GOOGLE_GEN_AI_API_KEY.");
            }
            const ai = new GoogleGenAI({ apiKey: googleApiKey });
            // Using a specific model for code generation
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

            const fullPrompt = `Generate a concise, idiomatic, and functional code snippet in ${selectedSdk.language} using a hypothetical 'demobank' SDK. Focus on readability and best practices for the following task: "${prompt}". Assume the SDK is initialized as 'demobank'. Include necessary imports/dependencies if applicable. The response should be only the code, no introductory or concluding sentences, and ideally wrapped in a markdown code block if applicable for the language.`;

            const result = await model.generateContent(fullPrompt);
            const response = result.response;
            let text = response.text();

            // Clean the generated text to extract only the code block, handle markdown fences
            text = text.replace(/```[a-zA-Z]*\n|```/g, '').trim();

            const newCodeSnippet: CodeSnippet = {
                id: crypto.randomUUID() as UUID,
                language: selectedSdk.language,
                code: text,
                timestamp: new Date().toISOString(),
                description: prompt,
            };
            setGeneratedCode(newCodeSnippet);

            // Dispatch an AI insight for the generated code, if AIContext is active
            if (dispatchAI) {
                dispatchAI({
                    type: 'ADD_INSIGHT',
                    payload: {
                        id: crypto.randomUUID() as UUID,
                        title: `Generated ${selectedSdk.language} code for "${prompt.substring(0, 50)}..."`,
                        description: `Successfully generated a code snippet. Remember to review and test thoroughly.`,
                        sentiment: 'info',
                        timestamp: newCodeSnippet.timestamp
                    }
                });
            }

            // Log this action to audit trails (mocking for now)
            const auditEntry: AuditTrail = {
                id: crypto.randomUUID() as UUID,
                userId: 'dev-user-123', // Replace with actual user ID
                action: `Generated SDK code in ${selectedSdk.language}`,
                timestamp: new Date().toISOString(),
                details: { sdkId: selectedSdk.id, prompt: prompt, generatedCodePreview: text.substring(0, 100) + '...' }
            };
            console.log("Audit Log:", auditEntry); // In a real app, send to backend/analytics

        } catch (error) {
            console.error("AI Code Generation Error:", error);
            setGeneratedCode({
                id: crypto.randomUUID() as UUID,
                language: selectedSdk.language,
                code: `Error generating code: ${(error as Error).message}. Please ensure your API key is valid and try again.`,
                timestamp: new Date().toISOString(),
                description: prompt,
                error: true
            });
            if (dispatchAI) {
                dispatchAI({
                    type: 'ADD_INSIGHT',
                    payload: {
                        id: crypto.randomUUID() as UUID,
                        title: `Code generation failed for ${selectedSdk.language}`,
                        description: `Encountered an error: ${(error as Error).message}. Check API key and network.`,
                        sentiment: 'negative',
                        timestamp: new Date().toISOString()
                    }
                });
            }
        } finally {
            setIsLoading(false);
        }
    }, [selectedSdk, prompt, dispatchAI]); // Dependencies for useCallback

    const handleOpenDocs = (url: string) => {
        setSelectedDocsUrl(url);
        setShowDocsModal(true);
    };

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        // Using a simple alert for feedback, could be a toast notification
        alert('Code copied to clipboard!');
    };

    const FeatureCard: React.FC<{ title: string; description: string; icon: string; link: string; color: string }> = ({ title, description, icon, link, color }) => (
        <a href={link} className={`group p-4 bg-gray-700/50 rounded-lg hover:bg-gray-600/70 transition-colors duration-200 flex items-center space-x-3 border-l-4 border-${color}-500`}>
            <span className={`text-${color}-400 text-xl`}>{icon}</span>
            <div>
                <h4 className="font-semibold text-white group-hover:text-cyan-300">{title}</h4>
                <p className="text-sm text-gray-400">{description}</p>
            </div>
        </a>
    );


    return (
        <div className="space-y-8 p-4">
            <Header title="Developer SDK & Tools Hub" description="Access our comprehensive SDKs and developer resources to build powerful integrations." />

            {/* Overall SDK KPIs */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {SDK_KPIS.map(kpi => (
                    <DynamicKpiLoader key={kpi.id} kpi={kpi} />
                ))}
                <AIDynamicKpiButton
                    kpi={{ id: 'kpi-ai-sdk-guide', name: 'AI Integration Guide', value: 'Personalized Help', unit: '', trend: 'neutral', trendChange: '', description: 'Get AI-driven recommendations and best practices for your specific integration needs.' }}
                    onClick={() => dispatchAI && dispatchAI({ type: 'SET_CHAT_VISIBLE', payload: true })}
                />
            </section>

            {/* AI Insights for SDKs */}
            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">AI Insights on SDK Usage</h2>
                <AIInsights insights={sdkInsights} />
            </section>

            {/* SDK Listings */}
            <Card title="Available SDKs" className="bg-gray-800 border border-gray-700">
                <p className="text-gray-400 mb-6 text-lg">Integrate Demo Bank into your application with our official SDKs. Find your language and get started.</p>

                {/* Search/Filter functionality */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search SDKs by language or description..."
                        className="w-full p-3 bg-gray-700/50 rounded-lg text-white placeholder-gray-500 border border-gray-600 focus:ring-2 focus:ring-cyan-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {loading && <p className="text-cyan-400">Loading SDKs...</p>}
                {error && <p className="text-red-500">Error loading SDKs: {error.message}</p>}
                {!loading && filteredSdks.length === 0 && <p className="text-gray-500">No SDKs found matching your search.</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredSdks.map(sdk => (
                        // FeatureGuard for premium SDKs or specific features
                        <FeatureGuard key={sdk.id} featureKey={`sdk-${sdk.id}`} fallback={
                            <Paywall
                                featureName={`${sdk.language} SDK`}
                                featureDescription={`Access to the ${sdk.language} SDK requires a premium developer plan.`}
                                upgradeLink="/settings/subscription"
                            >
                                <AppCard className="text-center opacity-50 cursor-not-allowed">
                                    <h3 className="text-xl font-semibold text-gray-500">{sdk.language} (Premium)</h3>
                                    <p className="text-sm text-gray-500">v{sdk.version}</p>
                                    <p className="text-xs text-gray-600 mt-2">Upgrade to download</p>
                                </AppCard>
                            </Paywall>
                        }>
                            <Card variant="interactive" className="text-center flex flex-col justify-between h-full hover:bg-gray-700 transition-colors duration-200">
                                <div className="flex-grow p-4">
                                    <h3 className="text-2xl font-bold text-white mb-1">{sdk.language}</h3>
                                    <p className="text-md text-gray-400">Version: {sdk.version}</p>
                                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">{sdk.description}</p>
                                    <div className="mt-3 text-xs text-gray-600">
                                        Downloads: {sdk.downloadCount.toLocaleString()} | Last Updated: {new Date(sdk.lastUpdated).toLocaleDateString()}
                                        <p>Popularity: {sdk.popularityScore}/10</p>
                                        <p>Platforms: {sdk.supportedPlatforms.join(', ')}</p>
                                    </div>
                                </div>
                                <div className="mt-4 p-4 border-t border-gray-700 flex flex-col gap-2">
                                    <a
                                        href={sdk.downloadUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors duration-200 flex items-center justify-center gap-2"
                                        onClick={() => console.log(`Downloading ${sdk.language} SDK v${sdk.version}`)} // Log download
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H5a2 2 0 01-2-2v-2a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 01-2 2z" /></svg>
                                        Download
                                    </a>
                                    <button
                                        className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm transition-colors duration-200 flex items-center justify-center gap-2"
                                        onClick={() => handleOpenDocs(sdk.docsUrl)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4-4m4 4l-4-4m4 4v1h1l3-3M6 20v-1h-1l-3-3M6 20h-1" /></svg>
                                        View Docs
                                    </button>
                                    <button
                                        onClick={() => setSelectedSdk(sdk)}
                                        className="w-full py-2 bg-gray-600/50 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors duration-200 flex items-center justify-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 7h14a2 2 0 002-2V3a2 2 0 00-2-2H5a2 2 0 00-2 2v2a2 2 0 002 2zm0 14h14a2 2 0 002-2v-2a2 2 0 00-2-2H5a2 2 0 00-2 2v2a2 2 0 002 2zM5 11h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v2a2 2 0 002 2z" /></svg>
                                        AI Code Gen
                                    </button>
                                </div>
                            </Card>
                        </FeatureGuard>
                    ))}
                </div>
            </Card>

            {/* AI Code Generator */}
            {selectedSdk && (
                <AIWrapper title={`AI Code Generator for ${selectedSdk.language}`} onClose={() => setSelectedSdk(null)}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <label htmlFor="prompt-input" className="text-sm font-medium text-gray-300 block">
                                Describe the task for the AI to generate code:
                            </label>
                            <textarea
                                id="prompt-input"
                                value={prompt}
                                onChange={e => setPrompt(e.target.value)}
                                className="w-full bg-gray-700/50 p-3 rounded-lg text-white placeholder-gray-500 border border-gray-600 focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-y min-h-[120px]"
                                placeholder="e.g., Create a function to fetch user balance, process a refund, integrate with webhooks. Be specific for better results."
                            />
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || !prompt.trim()} // Disable if loading or prompt is empty
                                className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Generating...
                                    </span>
                                ) : (
                                    'Generate Code'
                                )}
                            </button>
                            <p className="text-xs text-gray-500 mt-2">AI-generated code may require review and adjustments. Always test in a sandbox environment.</p>
                        </div>
                        <div className="bg-gray-900/50 p-4 rounded-lg max-h-96 overflow-y-auto relative border border-gray-700">
                            {generatedCode ? (
                                <>
                                    <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
                                        <code>{generatedCode.code}</code>
                                    </pre>
                                    <button
                                        onClick={() => handleCopyCode(generatedCode.code)}
                                        className="absolute top-2 right-2 px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white text-xs rounded-md transition-colors duration-200"
                                    >
                                        Copy Code
                                    </button>
                                </>
                            ) : (
                                <p className="text-gray-500">
                                    {isLoading ? 'Generating code snippet...' : 'Your AI-generated code will appear here. Select an SDK and describe your task to get started.'}
                                </p>
                            )}
                        </div>
                    </div>
                </AIWrapper>
            )}

            {/* Quick Links to Other Developer Tools */}
            <Card title="Related Developer Tools" className="bg-gray-800 border border-gray-700">
                <p className="text-gray-400 mb-4">Explore other essential tools for integrating with Demo Bank.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    <FeatureCard title="API Keys" description="Manage your authentication credentials and security settings." icon="🔑" link="/megadashboard/developer/api-keys" color="cyan" />
                    <FeatureCard title="Webhooks" description="Configure event-driven notifications for real-time updates." icon="🔗" link="/megadashboard/developer/webhooks" color="purple" />
                    <FeatureCard title="Sandbox" description="Test your integrations in a secure, isolated development environment." icon="🧪" link="/megadashboard/developer/sandbox" color="green" />
                    <FeatureCard title="CLI Tools" description="Command-line interfaces for automating tasks and rapid development." icon="💻" link="/megadashboard/developer/cli-tools" color="yellow" />
                    <FeatureCard title="Extensions" description="Browse and manage extensions for enhanced developer workflows." icon="🔌" link="/megadashboard/developer/extensions" color="pink" />
                    <FeatureCard title="API Contracts" description="View and manage OpenAPI specifications and API documentation." icon="📝" link="/megadashboard/developer/api-contracts" color="blue" />
                </div>
            </Card>

            {/* Embedded AI Advisor (Optional - for more advanced, persistent help) */}
            <FeatureGuard featureKey="ai-advisor-sdk-pro" fallback={<Paywall featureName="AI SDK Assistant" featureDescription="Unlock personalized AI assistance for SDK integration, troubleshooting, and optimization."><Card className="text-center bg-gray-800 border border-gray-700"><p className="text-gray-500">Upgrade to unlock personalized AI assistance for SDK integration.</p></Card></Paywall>}>
                <AIAdvisorView
                    title="AI SDK Assistant"
                    contextDescription="Get personalized help, troubleshooting, and best practices for integrating and optimizing your use of Demo Bank SDKs. Ask me anything about SDKs!"
                    initialPrompt="What are the best practices for handling errors with the TypeScript SDK?"
                />
            </FeatureGuard>


            {/* Docs Modal */}
            <ModalView isOpen={showDocsModal} onClose={() => setShowDocsModal(false)} title="SDK Documentation">
                <div className="p-4 bg-gray-800 rounded-lg max-h-[70vh] overflow-auto">
                    {selectedDocsUrl ? (
                        <iframe
                            src={selectedDocsUrl}
                            title="SDK Documentation"
                            className="w-full h-[60vh] border border-gray-700 rounded-md bg-white text-gray-900" // Added bg-white and text-gray-900 for iframe content visibility
                        ></iframe>
                    ) : (
                        <p className="text-gray-400">No documentation URL provided. Please select an SDK.</p>
                    )}
                    <div className="mt-4 text-right">
                        <button
                            onClick={() => window.open(selectedDocsUrl, '_blank')}
                            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm transition-colors duration-200"
                        >
                            Open in New Tab
                        </button>
                    </div>
                </div>
            </ModalView>

            {/* Global Chatbot for general support, if not already present globally */}
            {/* If GlobalChatbot is a global overlay, it shouldn't be rendered here.
                If it's a component that can be placed, uncomment and use it. */}
            {/* <GlobalChatbot initialMessage="Hi there! How can I help you with our SDKs today?" /> */}
        </div>
    );
};

export default SdkDownloadsView;
```