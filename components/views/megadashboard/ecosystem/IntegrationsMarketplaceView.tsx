```tsx
// components/views/megadashboard/ecosystem/IntegrationsMarketplaceView.tsx
import React, { useState, useEffect, useContext, useMemo } from 'react';
// Existing imports - DO NOT CHANGE OR REMOVE
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";

// === NEW IMPORTS START ===

// UI Components from components/
import AppCard from '../../../AppCard';
import DashboardTile from '../../../DashboardTile'; // Potentially useful for individual integration highlights
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import Paywall from '../../../Paywall';
import ModalView from '../../../ModalView';
import AIInsights from '../../../AIInsights';
import GlobalChatbot from '../../../GlobalChatbot'; // For potential integration support chat
import IntegrationCodex from '../../../IntegrationCodex'; // For displaying detailed integration information
import ViewAnalyticsPreview from '../../../analytics/ViewAnalyticsPreview'; // For analytics related to integrations

// Views from components/views/
import AIAdvisorView from '../../platform/AIAdvisorView'; // For broader AI advice or suggestions
import PartnerHubView from './PartnerHubView'; // Sibling view, useful for linking or embedding partner info

// Data Context and Hooks
import { DataContext } from '../../../../context/DataContext';

// Data Mockups or direct data imports from data/
// Specific data for megadashboard/ecosystem
import { marketplaceProducts as mockMarketplaceProductsData } from '../../../../data/megadashboard/ecosystem/index';
// General data
import { apiStatus as mockApiStatusData } from '../../../../data/apiStatus';
import { mlModels as mockMlModelsData } from '../../../../data/platform/mlModels';
import { paywallData as mockPaywallFeaturesData } from '../../../../data/paywallData';
import { reports as mockReportsData } from '../../../../data/platform/reports';
import { sdkVersions as mockSdkVersionsData } from '../../../../data/platform/sdkVersions';
import { webhooks as mockWebhooksData } from '../../../../data/platform/webhooks';


// Types from types/models/
import { MarketplaceProduct } from '../../../../types/models/ai/marketplace-product';
import { AIInsight } from '../../../../types/models/ai/ai-insight';
import { MLModel } from '../../../../types/models/ai/ml-model';
import { IntegrationPlatform, UseCase, CodeSnippet } from '../../../../types/models/integration/index'; // Assuming index exports these
import { ApiStatus } from '../../../../types/models/system/api-status';
import { FeatureDetails } from '../../../../types/models/paywall/feature-details';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { UserProfile } from '../../../../types/models/user/profile';
import { Report } from '../../../../types/models/reporting/report'; // If we add reporting features
import { SdkVersion } from '../../../../types/models/sdk/sdk-version';
import { WebhookSubscription } from '../../../../types/models/webhooks/webhook-subscription';

// Icons for better UI (assuming a library like react-icons)
import { FiSearch, FiFilter, FiRefreshCcw, FiExternalLink, FiDollarSign, FiZap, FiDownload, FiSettings, FiBarChart2 } from 'react-icons/fi';

// === NEW IMPORTS END ===

// Export new types or interfaces if they are top-level
export interface IntegrationInsight {
    id: string;
    title: string;
    description: string;
    type: 'recommendation' | 'alert' | 'opportunity';
    relatedIntegrationId?: string;
}

export const IntegrationsMarketplaceView: React.FC = () => {
    // Assuming DataContext is structured to provide data fetching functions
    const dataContext = useContext(DataContext);

    // State for AI Integration Ideator
    const [isIdeaModalOpen, setIdeaModalOpen] = useState(false);
    const [prompt, setPrompt] = useState("an integration that syncs customer data with our CRM, and how to get started");
    const [idea, setIdea] = useState('');
    const [isLoadingAI, setIsLoadingAI] = useState(false);

    // State for Marketplace features
    const [integrations, setIntegrations] = useState<MarketplaceProduct[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<string>('All');
    const [selectedIntegration, setSelectedIntegration] = useState<MarketplaceProduct | null>(null);
    const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);
    const [dynamicKpis, setDynamicKpis] = useState<DynamicKpi[]>([]);
    const [apiStatuses, setApiStatuses] = useState<ApiStatus[]>([]);
    const [aiRecommendations, setAiRecommendations] = useState<AIInsight[]>([]);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [paywallFeatures, setPaywallFeatures] = useState<FeatureDetails[]>([]);
    const [popularIntegrations, setPopularIntegrations] = useState<MarketplaceProduct[]>([]);

    useEffect(() => {
        // Fetch data from DataContext or use mock data if DataContext is not fully implemented
        if (dataContext) {
            setIntegrations(dataContext.getIntegrationsMarketplace());
            setApiStatuses(dataContext.getApiStatus());
            setUserProfile(dataContext.getUserProfile());
            setPaywallFeatures(dataContext.getPaywallFeatures());
        } else {
            // Fallback to direct mock data if DataContext is not available/fully mocked
            setIntegrations(mockMarketplaceProductsData);
            setApiStatuses(mockApiStatusData);
            setUserProfile({ id: 'user-123', name: 'Jane Doe', preferences: {}, subscriptionLevel: 'premium' });
            setPaywallFeatures(mockPaywallFeaturesData);
        }

        // Simulate fetching dynamic KPIs for the marketplace
        const fetchKpis = async () => {
            // In a real application, these would come from an analytics service
            const kpis: DynamicKpi[] = [
                { id: 'total-integrations', name: 'Total Integrations', value: integrations.length, unit: '', trend: 'up', trendValue: 5, description: 'Number of available integrations.' },
                { id: 'active-installations', name: 'Active Installations', value: 1250, unit: '', trend: 'up', trendValue: 120, description: 'Current active integrations across all users.' },
                { id: 'new-integrations-month', name: 'New Last Month', value: 3, unit: '', trend: 'up', trendValue: 1, description: 'New integrations added in the last 30 days.' },
                { id: 'top-category', name: 'Top Category', value: 'CRM', unit: 'Category', trend: 'stable', trendValue: 0, description: 'Most popular integration category.' },
            ];
            setDynamicKpis(kpis);
        };
        fetchKpis();

        // Simulate fetching AI-powered recommendations
        const fetchAiRecommendations = async () => {
            const recommendations: AIInsight[] = [
                { id: 'ai-rec-1', title: 'Enhance Sales Pipeline with Advanced CRM', description: 'Your current sales workflow could benefit from a deeper CRM integration like "Salesforce CRM Sync Pro" to automate lead nurturing and forecasting.', type: 'recommendation', severity: 'info', relatedEntityId: 'crm-sync-pro' },
                { id: 'ai-rec-2', title: 'Automate Accounting with Xero Integration', description: 'Based on your transaction volume, integrating with "Xero Accounting Sync" could save up to 10 hours/month on bookkeeping.', type: 'opportunity', severity: 'success', relatedEntityId: 'xero-accounting-sync' },
            ];
            setAiRecommendations(recommendations);
        };
        fetchAiRecommendations();

        // Determine popular integrations (e.g., by install count, rating, etc.)
        const sorted = [...integrations].sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
        setPopularIntegrations(sorted.slice(0, 4)); // Top 4 popular integrations
    }, [integrations.length, dataContext]); // Re-run if integrations length changes or dataContext updates

    // AI Integration Ideator logic
    const handleGenerate = async () => {
        setIsLoadingAI(true);
        setIdea('');
        try {
            // Use Gemini 1.5 Flash for quicker responses
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
            const fullPrompt = `You are an expert in financial technology integrations. Brainstorm a brief, high-level implementation plan for the following integration idea: "${prompt}". Suggest the key API endpoints that would be needed from Demo Bank (e.g., /api/transactions, /api/accounts). Also, suggest a few "getting started" steps. Format the response using markdown.`;
            const result = await model.generateContent(fullPrompt);
            const responseText = result.response.text();
            setIdea(responseText);
        } catch (err) {
            console.error("AI integration idea generation error:", err);
            setIdea("Error generating idea. Please ensure your API key is valid and try again.");
        } finally {
            setIsLoadingAI(false);
        }
    };

    // Filtered integrations based on search term and category
    const filteredIntegrations = useMemo(() => {
        return integrations.filter(integration => {
            const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  integration.shortDescription.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = filterCategory === 'All' || integration.category === filterCategory;
            return matchesSearch && matchesCategory;
        });
    }, [integrations, searchTerm, filterCategory]);

    // Get unique categories for filtering
    const categories = useMemo(() => {
        const uniqueCategories = Array.from(new Set(integrations.map(int => int.category)));
        return ['All', ...uniqueCategories].sort();
    }, [integrations]);

    const handleIntegrationClick = (integration: MarketplaceProduct) => {
        setSelectedIntegration(integration);
        setDetailsModalOpen(true);
    };

    const getApiStatusForIntegration = (integrationId: string) => {
        return apiStatuses.find(status => status.serviceId === integrationId)?.status || 'unknown';
    };

    const isFeaturePremium = (featureId: string) => {
        return paywallFeatures.some(f => f.id === featureId && f.isPremium);
    };

    return (
        <>
            <div className="space-y-8 p-6 md:p-10 bg-gray-900 min-h-screen text-gray-100">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-500 tracking-tight">
                        Integrations Marketplace
                    </h2>
                    <div className="flex space-x-3 mt-4 md:mt-0">
                        <button
                            onClick={() => setIdeaModalOpen(true)}
                            className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-lg text-base font-medium shadow-md transition-all duration-200 ease-in-out flex items-center justify-center"
                        >
                            <FiZap className="inline-block mr-2" /> AI Integration Ideator
                        </button>
                        <a href="/megadashboard/ecosystem/partner-hub"
                           className="px-5 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-base font-medium shadow-md transition-all duration-200 ease-in-out flex items-center justify-center">
                            <FiExternalLink className="inline-block mr-2" /> Partner Hub
                        </a>
                    </div>
                </div>

                {/* Dynamic KPIs */}
                <Card title="Integration Metrics" className="mb-8 border border-gray-700 bg-gray-800/50">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {dynamicKpis.length > 0 ? (
                            dynamicKpis.map(kpi => (
                                <AIDynamicKpiButton key={kpi.id} kpi={kpi} />
                            ))
                        ) : (
                            // Show a loader while KPIs are being fetched or calculated
                            Array.from({ length: 4 }).map((_, i) => <DynamicKpiLoader key={i} />)
                        )}
                    </div>
                </Card>

                {/* AI Insights/Recommendations Section */}
                {aiRecommendations.length > 0 && (
                    <Card title="AI Powered Recommendations" className="mb-8 bg-purple-900/20 border-purple-800">
                        <div className="space-y-4">
                            {aiRecommendations.map(insight => (
                                <AIInsights
                                    key={insight.id}
                                    title={insight.title}
                                    description={insight.description}
                                    type={insight.type}
                                    severity={insight.severity}
                                    relatedEntityId={insight.relatedEntityId}
                                    onClick={() => insight.relatedEntityId && handleIntegrationClick(integrations.find(int => int.id === insight.relatedEntityId) as MarketplaceProduct)}
                                />
                            ))}
                        </div>
                    </Card>
                )}

                {/* Featured Integrations Section */}
                {popularIntegrations.length > 0 && (
                    <Card title="Popular Integrations" className="mb-8 border border-gray-700 bg-gray-800/50">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {popularIntegrations.map(integration => (
                                <AppCard
                                    key={integration.id}
                                    title={integration.name}
                                    description={integration.shortDescription}
                                    icon={integration.iconUrl || '🌐'}
                                    onClick={() => handleIntegrationClick(integration)}
                                    footerText={`Rating: ${integration.rating?.toFixed(1) || 'N/A'}`}
                                    footerVariant="default"
                                    isPremium={isFeaturePremium(integration.id)}
                                />
                            ))}
                        </div>
                    </Card>
                )}

                {/* Browse All Integrations Section */}
                <Card title="Browse All Integrations" className="mb-8 border border-gray-700 bg-gray-800/50">
                    <div className="flex flex-col md:flex-row gap-4 mb-6">
                        <div className="relative flex-grow">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search integrations..."
                                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="relative">
                            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <select
                                className="w-full md:w-auto bg-gray-700/50 border border-gray-600 rounded-lg py-2 pl-10 pr-4 text-white focus:ring-cyan-500 focus:border-cyan-500 appearance-none"
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                            >
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredIntegrations.length > 0 ? (
                            filteredIntegrations.map(integration => (
                                <AppCard
                                    key={integration.id}
                                    title={integration.name}
                                    description={integration.shortDescription}
                                    icon={integration.iconUrl || '🌐'}
                                    onClick={() => handleIntegrationClick(integration)}
                                    footerText={getApiStatusForIntegration(integration.id) === 'operational' ? 'Operational' : 'Maintenance'}
                                    footerVariant={getApiStatusForIntegration(integration.id) === 'operational' ? 'success' : 'warning'}
                                    isPremium={isFeaturePremium(integration.id)}
                                />
                            ))
                        ) : (
                            <p className="text-gray-400 col-span-full text-center py-8">No integrations found matching your criteria.</p>
                        )}
                    </div>
                </Card>

                {/* AI Integration Ideator Modal */}
                {isIdeaModalOpen && (
                    <ModalView isOpen={isIdeaModalOpen} onClose={() => setIdeaModalOpen(false)} title="AI Integration Ideator">
                        <div className="p-6 space-y-4">
                            <p className="text-gray-300 text-sm">Describe your integration idea and our AI will suggest a high-level implementation plan, including necessary API endpoints from Demo Bank and getting started steps.</p>
                            <textarea
                                value={prompt}
                                onChange={e => setPrompt(e.target.value)}
                                placeholder="e.g., 'An integration to automatically categorize expenses from my bank account into my accounting software using AI, and how to set it up.'"
                                className="w-full h-32 bg-gray-700/50 p-3 rounded-md text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500 resize-y"
                            />
                            <button
                                onClick={handleGenerate}
                                disabled={isLoadingAI}
                                className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:from-cyan-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center"
                            >
                                {isLoadingAI ? (
                                    <><FiRefreshCcw className="animate-spin mr-2" /> Generating...</>
                                ) : (
                                    'Generate Plan'
                                )}
                            </button>
                            {idea && (
                                <Card title="Generated Plan" className="bg-gray-700/30 border-gray-600 mt-4">
                                    <div className="min-h-[8rem] max-h-60 overflow-y-auto text-sm text-gray-300 whitespace-pre-line leading-relaxed prose prose-invert">
                                        {/* Using 'prose' for better markdown rendering if tailwind/typography is available */}
                                        {idea}
                                    </div>
                                </Card>
                            )}
                        </div>
                    </ModalView>
                )}

                {/* Integration Details Modal */}
                {isDetailsModalOpen && selectedIntegration && (
                    <ModalView isOpen={isDetailsModalOpen} onClose={() => setDetailsModalOpen(false)} title={selectedIntegration.name}>
                        <div className="p-6 space-y-4 text-gray-300">
                            <div className="flex items-center space-x-4 mb-4">
                                {selectedIntegration.iconUrl && <img src={selectedIntegration.iconUrl} alt={selectedIntegration.name} className="w-12 h-12 rounded-lg" />}
                                <h3 className="text-2xl font-bold text-white">{selectedIntegration.name}</h3>
                            </div>

                            <p className="text-gray-200">{selectedIntegration.longDescription || selectedIntegration.shortDescription}</p>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <h4 className="font-semibold text-white">Category:</h4>
                                    <p>{selectedIntegration.category}</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white">Developer:</h4>
                                    <p>{selectedIntegration.developer}</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white">Version:</h4>
                                    <p>{selectedIntegration.version}</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white">Last Updated:</h4>
                                    <p>{new Date(selectedIntegration.lastUpdated).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white">Rating:</h4>
                                    <p>{selectedIntegration.rating?.toFixed(1)} ({selectedIntegration.reviewCount} reviews)</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white">API Status:</h4>
                                    <p className={`font-medium ${getApiStatusForIntegration(selectedIntegration.id) === 'operational' ? 'text-green-400' : 'text-yellow-400'}`}>
                                        {getApiStatusForIntegration(selectedIntegration.id)}
                                    </p>
                                </div>
                            </div>

                            <h4 className="font-semibold text-white mt-4">Pricing:</h4>
                            <p className="flex items-center">
                                {selectedIntegration.pricingModel === 'free' ? 'Free' : selectedIntegration.pricingModel === 'premium' ? <><FiDollarSign className="inline mr-1 text-green-400" />Premium</> : 'Contact for pricing'}
                            </p>

                            {/* Feature Guard for premium features */}
                            {selectedIntegration.pricingModel === 'premium' && (
                                <FeatureGuard featureId={selectedIntegration.id} requiresPremium={true} userSubscriptionLevel={userProfile?.subscriptionLevel}>
                                    <Paywall featureId={selectedIntegration.id} />
                                </FeatureGuard>
                            )}

                            {/* Use Cases */}
                            {selectedIntegration.useCases && selectedIntegration.useCases.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="font-semibold text-white">Key Use Cases:</h4>
                                    <ul className="list-disc list-inside space-y-1 ml-4">
                                        {selectedIntegration.useCases.map(uc => (
                                            <li key={uc.id}><span className="font-medium text-white">{uc.name}:</span> {uc.description}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Example of integration specific details that might come from IntegrationCodex */}
                            {selectedIntegration.documentationUrl && (
                                <div className="mt-4">
                                    <h4 className="font-semibold text-white">Documentation:</h4>
                                    <a href={selectedIntegration.documentationUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline flex items-center">
                                        View Documentation <FiExternalLink className="ml-1 text-sm" />
                                    </a>
                                </div>
                            )}

                            {/* Integration Codex can provide richer details if available */}
                            {/* This is a placeholder demonstrating how IntegrationCodex could be used if it provides a detailed view for a specific ID */}
                            {/* <div className="mt-4">
                                <h4 className="font-semibold text-white">Advanced Details:</h4>
                                <IntegrationCodex integrationId={selectedIntegration.id} />
                            </div> */}


                            <div className="mt-8 flex justify-end space-x-3">
                                <button className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium flex items-center justify-center transition-all duration-200">
                                    <FiDownload className="mr-2" /> Install Integration
                                </button>
                                <button onClick={() => setDetailsModalOpen(false)} className="px-5 py-2.5 bg-gray-600 hover:bg-gray-700 text-white rounded-md font-medium transition-all duration-200">
                                    Close
                                </button>
                            </div>
                        </div>
                    </ModalView>
                )}
            </div>
            {/* GlobalChatbot could be persistently available for support */}
            {/* <GlobalChatbot /> */}
        </>
    );
};

export default IntegrationsMarketplaceView;
```