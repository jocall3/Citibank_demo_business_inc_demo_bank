import React, { useState, useMemo } from 'react';
import Card from '../../../Card';
import DashboardTile from '../../../DashboardTile';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import ModalView from '../../../ModalView';
import AIInsights from '../../../AIInsights'; // For AI-powered recommendations/insights
import { FaSearch, FaFilter, FaStar, FaDownload, FaCog, FaCheckCircle, FaExclamationTriangle, FaPuzzlePiece, FaCode, FaChartLine, FaCogs, FaShieldAlt, FaDollarSign, FaRobot, FaMagic } from 'react-icons/fa';
import { AiInsight } from '../../../../types/models/ai/ai-insight';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { SdkVersion } from '../../../../types/models/sdk/sdk-version';
import { WebhookSubscription } from '../../../../types/models/webhooks/webhook-subscription';
import { MOCK_SDK_VERSIONS } from '../../../../data/platform/sdkVersions'; // Assuming mock data for SDKs
import { MOCK_WEBHOOK_SUBSCRIPTIONS } from '../../../../data/webhooks'; // Assuming mock data for webhooks

/**
 * Interface representing an Extension available in the marketplace.
 */
export interface Extension {
    id: string;
    name: string;
    publisher: string;
    description: string;
    longDescription?: string; // More detailed description
    icon: React.ReactNode;
    recommended?: boolean;
    category: 'Development Tools' | 'Analytics & Reporting' | 'Productivity' | 'Security & Compliance' | 'Finance & Operations' | 'AI & Machine Learning' | 'Ecosystem Integration';
    status: 'Installed' | 'Available' | 'Update Available'; // Current status for the user
    installationCount: number;
    rating: number; // 0-5
    reviewCount: number;
    compatibility: string; // e.g., 'Demo Bank API v1.0.0+'
    version: string;
    lastUpdated: string; // ISO date string
    apiScopes?: string[]; // Permissions/scopes required by the extension
    supportedEvents?: string[]; // Webhook events the extension can subscribe to
    configSchema?: Record<string, any>; // JSON schema for extension-specific configuration
    screenshots?: string[]; // URLs to screenshots
    documentationUrl?: string;
    developerInfo?: {
        contact: string;
        website: string;
    };
}

/**
 * Mock data for Extensions. In a real application, this would come from an API.
 */
export const MOCK_EXTENSIONS: Extension[] = [
    {
        id: 'ext-vscode',
        name: 'Demo Bank for VS Code',
        publisher: 'Demo Bank',
        description: 'Manage your API resources and test webhooks directly from your editor.',
        longDescription: 'This official VS Code extension provides powerful tools for developers, including API key management, webhook event simulation, SDK snippet generation, and direct access to Demo Bank documentation. Streamline your development workflow without leaving your IDE.',
        icon: <FaCode />,
        recommended: true,
        category: 'Development Tools',
        status: 'Installed',
        installationCount: 15230,
        rating: 4.8,
        reviewCount: 350,
        compatibility: 'Demo Bank API v2.0.0+',
        version: '1.2.5',
        lastUpdated: '2023-10-26',
        apiScopes: ['api_keys:read', 'webhooks:manage', 'transactions:read'],
        documentationUrl: 'https://docs.demobank.com/vscode-extension',
        developerInfo: { contact: 'support@demobank.com', website: 'https://demobank.com' }
    },
    {
        id: 'ext-jira',
        name: 'Jira Integration',
        publisher: 'Atlassian',
        description: 'Create and link Demo Bank transactions to Jira issues automatically.',
        longDescription: 'Automate your financial operations by integrating Demo Bank with Jira. Automatically create Jira issues for failed transactions, compliance alerts, or large payment approvals. Link Demo Bank transaction IDs to Jira issues for seamless tracking and resolution.',
        icon: <FaPuzzlePiece />,
        recommended: false,
        category: 'Ecosystem Integration',
        status: 'Available',
        installationCount: 8900,
        rating: 4.5,
        reviewCount: 210,
        compatibility: 'Demo Bank API v1.5.0+',
        version: '2.0.1',
        lastUpdated: '2023-09-15',
        apiScopes: ['transactions:read', 'compliance:read'],
        supportedEvents: ['transaction.failed', 'compliance.alert'],
        documentationUrl: 'https://docs.atlassian.com/jira-demobank-integration',
        developerInfo: { contact: 'contact@atlassian.com', website: 'https://www.atlassian.com' }
    },
    {
        id: 'ext-slack',
        name: 'Slack Notifications',
        publisher: 'Slack',
        description: 'Get real-time alerts for payment approvals, compliance cases, and more.',
        longDescription: 'Stay informed with real-time notifications pushed directly to your Slack channels. Configure custom alerts for critical financial events like high-value transactions, fraud detections, new compliance cases, or API key rotations. Keep your team in sync and react quickly to important updates.',
        icon: <FaCogs />,
        recommended: true,
        category: 'Productivity',
        status: 'Installed',
        installationCount: 18700,
        rating: 4.7,
        reviewCount: 480,
        compatibility: 'Demo Bank API v2.0.0+',
        version: '3.1.0',
        lastUpdated: '2023-11-01',
        apiScopes: ['notifications:manage'],
        supportedEvents: ['transaction.approved', 'fraud.detected', 'api_key.rotated'],
        documentationUrl: 'https://slack.com/integrations/demobank',
        developerInfo: { contact: 'support@slack.com', website: 'https://slack.com' }
    },
    {
        id: 'ext-figma',
        name: 'Figma Card Designer Sync',
        publisher: 'Figma',
        description: 'Sync your card designs from Figma directly to the Card Customization forge.',
        longDescription: 'For product and design teams, this extension allows you to seamlessly push your virtual and physical card designs from Figma directly into the Demo Bank Card Customization platform. Ensure brand consistency and accelerate your design-to-production pipeline.',
        icon: <FaMagic />,
        recommended: false,
        category: 'Development Tools',
        status: 'Available',
        installationCount: 3200,
        rating: 4.2,
        reviewCount: 110,
        compatibility: 'Card Management API v1.0.0+',
        version: '0.9.0',
        lastUpdated: '2023-08-01',
        apiScopes: ['card_designs:manage'],
        documentationUrl: 'https://www.figma.com/demobank-plugin',
        developerInfo: { contact: 'dev-relations@figma.com', website: 'https://www.figma.com' }
    },
    {
        id: 'ext-sheets',
        name: 'Google Sheets Exporter',
        publisher: 'Google',
        description: 'Export transaction and report data to Google Sheets on a schedule.',
        longDescription: 'Gain better control over your data by exporting financial transactions, audit logs, and custom reports directly to Google Sheets. Set up automated schedules for daily, weekly, or monthly exports to keep your spreadsheets up-to-date for analysis and record-keeping.',
        icon: <FaChartLine />,
        recommended: false,
        category: 'Analytics & Reporting',
        status: 'Available',
        installationCount: 7800,
        rating: 4.6,
        reviewCount: 190,
        compatibility: 'Demo Bank API v1.0.0+',
        version: '1.1.2',
        lastUpdated: '2023-10-10',
        apiScopes: ['transactions:read', 'reports:read', 'audit_logs:read'],
        documentationUrl: 'https://support.google.com/sheets/demobank-addon',
        developerInfo: { contact: 'cloud-support@google.com', website: 'https://cloud.google.com' }
    },
    {
        id: 'ext-security-scanner',
        name: 'API Security Scanner',
        publisher: 'Demo Bank Security',
        description: 'Proactively scan your custom API integrations for common vulnerabilities.',
        longDescription: 'This essential security extension helps you identify potential vulnerabilities in your custom API integrations. It scans your code for common security flaws, insecure configurations, and advises on best practices to keep your financial data safe. Integrates with your CI/CD pipeline.',
        icon: <FaShieldAlt />,
        recommended: true,
        category: 'Security & Compliance',
        status: 'Available',
        installationCount: 4500,
        rating: 4.9,
        reviewCount: 150,
        compatibility: 'Demo Bank API v2.1.0+',
        version: '1.0.0',
        lastUpdated: '2023-11-20',
        apiScopes: ['api_integrations:scan'],
        documentationUrl: 'https://docs.demobank.com/security-scanner',
        developerInfo: { contact: 'security@demobank.com', website: 'https://demobank.com/security' }
    },
    {
        id: 'ext-ai-kpi-creator',
        name: 'AI KPI Generator',
        publisher: 'Demo Bank AI Labs',
        description: 'Generate custom KPIs and dashboards using natural language prompts.',
        longDescription: 'Leverage the power of AI to create custom Key Performance Indicators and interactive dashboard widgets. Simply describe the metrics you want to track in plain English, and our AI will generate the necessary data queries and visualization configurations for you.',
        icon: <FaRobot />,
        recommended: true,
        category: 'AI & Machine Learning',
        status: 'Available',
        installationCount: 6100,
        rating: 4.7,
        reviewCount: 280,
        compatibility: 'Demo Bank AI Platform v1.0.0+',
        version: '1.0.0',
        lastUpdated: '2023-11-25',
        apiScopes: ['data:read', 'dashboards:manage'],
        configSchema: {
            type: 'object',
            properties: {
                aiModel: { type: 'string', enum: ['GPT-4', 'Bard'], default: 'GPT-4' },
                dataSources: { type: 'array', items: { type: 'string' } }
            }
        },
        documentationUrl: 'https://docs.demobank.com/ai-kpi-generator',
        developerInfo: { contact: 'ai-labs@demobank.com', website: 'https://demobank.com/ai' }
    },
    {
        id: 'ext-fraud-shield',
        name: 'Advanced Fraud Shield',
        publisher: 'SecurTech Inc.',
        description: 'Enhance fraud detection with third-party anomaly detection algorithms.',
        longDescription: 'Integrate SecurTech Inc.\'s advanced machine learning models for real-time fraud detection. This extension augments Demo Bank\'s native fraud capabilities, providing an additional layer of security and reducing false positives/negatives through adaptive algorithms and behavioral analysis.',
        icon: <FaShieldAlt />,
        recommended: false,
        category: 'Security & Compliance',
        status: 'Available',
        installationCount: 2800,
        rating: 4.4,
        reviewCount: 90,
        compatibility: 'Fraud Detection API v1.0.0+',
        version: '1.0.0',
        lastUpdated: '2023-11-10',
        apiScopes: ['transactions:read', 'fraud:manage'],
        supportedEvents: ['transaction.pre_auth', 'transaction.post_auth'],
        documentationUrl: 'https://securtech.com/demobank-integration',
        developerInfo: { contact: 'sales@securtech.com', website: 'https://securtech.com' }
    },
    {
        id: 'ext-cost-optimizer',
        name: 'Cloud Cost Optimizer',
        publisher: 'FinOps Solutions',
        description: 'Monitor and optimize your cloud spending linked to Demo Bank services.',
        longDescription: 'For businesses leveraging cloud resources for their Demo Bank integrations, this extension provides real-time cost analytics and optimization recommendations. Identify underutilized resources, track spending trends, and receive alerts on budget overruns, directly within your MegaDashboard.',
        icon: <FaDollarSign />,
        recommended: false,
        category: 'Finance & Operations',
        status: 'Available',
        installationCount: 1900,
        rating: 4.3,
        reviewCount: 75,
        compatibility: 'Infra Management API v1.0.0+',
        version: '0.8.0',
        lastUpdated: '2023-10-05',
        apiScopes: ['infra:read', 'billing:read'],
        documentationUrl: 'https://finops-solutions.com/demobank-integration',
        developerInfo: { contact: 'support@finops-solutions.com', website: 'https://finops-solutions.com' }
    },
    {
        id: 'ext-ml-model-deployer',
        name: 'ML Model Deployer',
        publisher: 'Demo Bank AI Labs',
        description: 'Deploy custom machine learning models to the Demo Bank AI Platform.',
        longDescription: 'This extension simplifies the deployment of your proprietary machine learning models to the Demo Bank AI Platform. Whether it\'s for custom fraud detection, predictive analytics, or personalized user experiences, you can now containerize and deploy your models with ease, managing their lifecycle and performance.',
        icon: <FaRobot />,
        recommended: true,
        category: 'AI & Machine Learning',
        status: 'Available',
        installationCount: 4100,
        rating: 4.6,
        reviewCount: 180,
        compatibility: 'Demo Bank AI Platform v1.1.0+',
        version: '1.0.0',
        lastUpdated: '2023-11-18',
        apiScopes: ['ml_models:manage', 'container_registry:manage'],
        documentationUrl: 'https://docs.demobank.com/ml-deployer',
        developerInfo: { contact: 'ai-labs@demobank.com', website: 'https://demobank.com/ai' }
    }
];

/**
 * Mock AI Insights for extensions.
 */
export const MOCK_EXTENSION_AI_INSIGHTS: AiInsight[] = [
    {
        id: 'ai-ext-001',
        title: 'High Correlation: VS Code Extension usage & faster integration times',
        description: 'Developers using the "Demo Bank for VS Code" extension report a 25% faster average time-to-integration for new features. Consider promoting its use across your team.',
        category: 'Efficiency',
        severity: 'info',
        timestamp: '2023-11-28T10:00:00Z',
        actionable: true,
        action: { label: 'View Extension', link: '#ext-vscode' }
    },
    {
        id: 'ai-ext-002',
        title: 'Security Alert: Outdated Jira Integration version detected in 2 teams',
        description: 'Two development teams are still using an outdated version of the Jira Integration, which has known security vulnerabilities. Recommend upgrading to the latest version immediately.',
        category: 'Security',
        severity: 'critical',
        timestamp: '2023-11-27T14:30:00Z',
        actionable: true,
        action: { label: 'View Jira Extension', link: '#ext-jira' }
    },
    {
        id: 'ai-ext-003',
        title: 'Opportunity: AI KPI Generator could streamline analytics for new project',
        description: 'Your upcoming project "Project Phoenix" has a high demand for custom financial metrics. The "AI KPI Generator" extension could significantly accelerate dashboard creation. Recommended installation.',
        category: 'Innovation',
        severity: 'warning',
        timestamp: '2023-11-27T09:00:00Z',
        actionable: true,
        action: { label: 'Install AI KPI Generator', link: '#ext-ai-kpi-creator' }
    }
];

/**
 * Mock KPIs for the Extensions View.
 */
export const MOCK_EXTENSION_KPIS: DynamicKpi[] = [
    {
        id: 'kpi-total-extensions',
        name: 'Total Extensions Available',
        value: MOCK_EXTENSIONS.length,
        unit: '',
        change: '+2',
        changeType: 'positive',
        period: 'last month',
        description: 'Number of unique extensions in the marketplace.'
    },
    {
        id: 'kpi-installed-extensions',
        name: 'Your Installed Extensions',
        value: MOCK_EXTENSIONS.filter(e => e.status === 'Installed').length,
        unit: '',
        change: '+1',
        changeType: 'positive',
        period: 'last month',
        description: 'Extensions actively used by your team.'
    },
    {
        id: 'kpi-avg-rating',
        name: 'Average Extension Rating',
        value: (MOCK_EXTENSIONS.reduce((sum, e) => sum + e.rating, 0) / MOCK_EXTENSIONS.length).toFixed(1),
        unit: '/5',
        change: '0.1',
        changeType: 'positive',
        period: 'since launch',
        description: 'Overall satisfaction rating across all extensions.'
    },
    {
        id: 'kpi-top-category',
        name: 'Most Popular Category',
        value: 'Development Tools',
        unit: '',
        description: 'Category with the highest cumulative installations.',
        sparkline: [100, 120, 150, 130, 180, 200]
    }
];

/**
 * `ExtensionCard` component displays a summarized view of an extension.
 */
export const ExtensionCard: React.FC<{ extension: Extension; onInstallToggle: (id: string) => void; onViewDetails: (ext: Extension) => void; isInstalled: boolean }> = ({ extension, onInstallToggle, onViewDetails, isInstalled }) => {
    const isUpdateAvailable = extension.status === 'Update Available';

    return (
        <Card variant="interactive" className="flex flex-col h-full hover:shadow-lg transition-shadow duration-200 ease-in-out">
            <div className="flex-grow">
                <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 bg-gray-700/50 rounded-lg flex items-center justify-center text-xl font-bold text-cyan-300">
                        {extension.icon}
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">{extension.name}</h3>
                        <p className="text-xs text-gray-400">by {extension.publisher}</p>
                    </div>
                </div>
                <p className="text-sm text-gray-400 mb-2 line-clamp-2">{extension.description}</p>
                <div className="flex items-center text-xs text-gray-500 mb-2">
                    <div className="flex items-center mr-3">
                        {Array.from({ length: 5 }, (_, i) => (
                            <FaStar key={i} className={i < extension.rating ? 'text-yellow-400' : 'text-gray-600'} />
                        ))}
                        <span className="ml-1 text-gray-400">{extension.rating.toFixed(1)} ({extension.reviewCount})</span>
                    </div>
                    <span className="mr-3 text-gray-400">{extension.installationCount.toLocaleString()} installs</span>
                    {extension.recommended && (
                        <span className="bg-blue-600/30 text-blue-300 px-2 py-0.5 rounded-full text-xs">Recommended</span>
                    )}
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700/50 flex justify-between items-center gap-2">
                <button
                    onClick={() => onViewDetails(extension)}
                    className="flex-grow py-2 px-3 bg-gray-600/50 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors duration-200"
                >
                    Details
                </button>
                <button
                    onClick={() => onInstallToggle(extension.id)}
                    className={`flex-grow py-2 px-3 rounded-lg text-sm transition-colors duration-200
                        ${isInstalled
                            ? 'bg-red-700/50 hover:bg-red-700 text-white'
                            : (isUpdateAvailable ? 'bg-orange-600/50 hover:bg-orange-600 text-white' : 'bg-cyan-600/50 hover:bg-cyan-600 text-white')
                        }`}
                >
                    {isInstalled ? 'Uninstall' : (isUpdateAvailable ? 'Update' : 'Install')}
                </button>
            </div>
        </Card>
    );
};

/**
 * `ExtensionDetailModal` component displays comprehensive details of a selected extension.
 */
export const ExtensionDetailModal: React.FC<{
    extension: Extension;
    onClose: () => void;
    onInstallToggle: (id: string) => void;
    isInstalled: boolean;
}> = ({ extension, onClose, onInstallToggle, isInstalled }) => {
    if (!extension) return null;

    const {
        name, publisher, longDescription, icon, category, status,
        installationCount, rating, reviewCount, compatibility,
        version, lastUpdated, apiScopes, supportedEvents,
        documentationUrl, developerInfo, screenshots
    } = extension;

    const handleAction = () => {
        onInstallToggle(extension.id);
        // Optionally close modal after action or show a success message
    };

    return (
        <ModalView isOpen={true} onClose={onClose} title={name}>
            <div className="p-6 text-gray-200">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gray-700/50 rounded-lg flex items-center justify-center text-3xl font-bold text-cyan-300">
                        {icon}
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-white">{name}</h3>
                        <p className="text-sm text-gray-400">by {publisher} &bull; Category: {category}</p>
                        <div className="flex items-center text-sm mt-1">
                            {Array.from({ length: 5 }, (_, i) => (
                                <FaStar key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-600'} />
                            ))}
                            <span className="ml-1 text-gray-400">{rating.toFixed(1)} ({reviewCount} reviews)</span>
                        </div>
                    </div>
                </div>

                <p className="text-base text-gray-300 mb-4">{longDescription || description}</p>

                <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                    <div>
                        <p className="font-semibold text-white">Version:</p>
                        <p className="text-gray-400">{version}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-white">Last Updated:</p>
                        <p className="text-gray-400">{new Date(lastUpdated).toLocaleDateString()}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-white">Compatibility:</p>
                        <p className="text-gray-400">{compatibility}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-white">Installations:</p>
                        <p className="text-gray-400">{installationCount.toLocaleString()}</p>
                    </div>
                </div>

                {apiScopes && apiScopes.length > 0 && (
                    <div className="mb-4">
                        <h4 className="font-semibold text-white mb-2">Required API Scopes:</h4>
                        <ul className="list-disc list-inside text-sm text-gray-400">
                            {apiScopes.map((scope, i) => <li key={i}>{scope}</li>)}
                        </ul>
                    </div>
                )}

                {supportedEvents && supportedEvents.length > 0 && (
                    <div className="mb-4">
                        <h4 className="font-semibold text-white mb-2">Supported Webhook Events:</h4>
                        <ul className="list-disc list-inside text-sm text-gray-400">
                            {supportedEvents.map((event, i) => <li key={i}>{event}</li>)}
                        </ul>
                    </div>
                )}

                {documentationUrl && (
                    <div className="mb-4">
                        <h4 className="font-semibold text-white mb-2">Documentation:</h4>
                        <a href={documentationUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline text-sm">
                            View Documentation
                        </a>
                    </div>
                )}

                {developerInfo && (
                    <div className="mb-4">
                        <h4 className="font-semibold text-white mb-2">Developer Info:</h4>
                        <p className="text-sm text-gray-400">Contact: {developerInfo.contact}</p>
                        <a href={developerInfo.website} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline text-sm">
                            Website
                        </a>
                    </div>
                )}

                {screenshots && screenshots.length > 0 && (
                    <div className="mb-6">
                        <h4 className="font-semibold text-white mb-2">Screenshots:</h4>
                        <div className="flex space-x-2 overflow-x-auto pb-2">
                            {screenshots.map((src, i) => (
                                <img key={i} src={src} alt={`${name} screenshot ${i + 1}`} className="w-48 h-auto rounded-lg shadow-md" />
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-700/50">
                    <button
                        onClick={onClose}
                        className="py-2 px-4 bg-gray-600/50 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors duration-200"
                    >
                        Close
                    </button>
                    <button
                        onClick={handleAction}
                        className={`py-2 px-4 rounded-lg text-sm transition-colors duration-200
                            ${isInstalled
                                ? 'bg-red-700/50 hover:bg-red-700 text-white'
                                : (status === 'Update Available' ? 'bg-orange-600/50 hover:bg-orange-600 text-white' : 'bg-cyan-600/50 hover:bg-cyan-600 text-white')
                            }`}
                    >
                        {isInstalled ? 'Uninstall' : (status === 'Update Available' ? 'Update' : 'Install')}
                    </button>
                </div>
            </div>
        </ModalView>
    );
};

/**
 * `ExtensionsView` component for managing and discovering developer extensions.
 */
const ExtensionsView: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedExtension, setSelectedExtension] = useState<Extension | null>(null);

    // Use a state for installed extensions to simulate installation/uninstallation
    const [installedExtensionIds, setInstalledExtensionIds] = useState<string[]>(
        MOCK_EXTENSIONS.filter(e => e.status === 'Installed').map(e => e.id)
    );

    const availableCategories = useMemo(() => {
        const categories = new Set(MOCK_EXTENSIONS.map(ext => ext.category));
        return ['All', ...Array.from(categories)].sort();
    }, []);

    const extensionsWithCurrentStatus = useMemo(() => {
        return MOCK_EXTENSIONS.map(ext => ({
            ...ext,
            status: installedExtensionIds.includes(ext.id) ? 'Installed' : (ext.status === 'Update Available' ? 'Update Available' : 'Available')
        }));
    }, [installedExtensionIds]);

    const handleInstallToggle = (id: string) => {
        setInstalledExtensionIds(prev =>
            prev.includes(id) ? prev.filter(extId => extId !== id) : [...prev, id]
        );
        // In a real app, this would trigger an API call to install/uninstall
    };

    const viewExtensionDetails = (ext: Extension) => {
        setSelectedExtension(ext);
        setShowDetailModal(true);
    };

    const closeDetailModal = () => {
        setShowDetailModal(false);
        setSelectedExtension(null);
    };

    const recommendedExtensions = useMemo(() => {
        return extensionsWithCurrentStatus.filter(e => e.recommended);
    }, [extensionsWithCurrentStatus]);

    const installedExtensions = useMemo(() => {
        return extensionsWithCurrentStatus.filter(e => e.status === 'Installed');
    }, [extensionsWithCurrentStatus]);

    const filteredExtensions = useMemo(() => {
        let filtered = extensionsWithCurrentStatus;

        if (selectedCategory !== 'All') {
            filtered = filtered.filter(ext => ext.category === selectedCategory);
        }

        if (searchTerm) {
            filtered = filtered.filter(ext =>
                ext.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                ext.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                ext.publisher.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Sort: Recommended first, then by name
        filtered.sort((a, b) => {
            if (a.recommended && !b.recommended) return -1;
            if (!a.recommended && b.recommended) return 1;
            return a.name.localeCompare(b.name);
        });

        return filtered;
    }, [searchTerm, selectedCategory, extensionsWithCurrentStatus]);

    return (
        <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-6">Extensions Marketplace</h1>
            <p className="text-lg text-gray-400 max-w-2xl">
                Discover and manage powerful extensions to enhance your Demo Bank developer experience. From IDE integrations to advanced analytics, find tools to supercharge your workflow.
            </p>

            {/* KPIs Section */}
            <Card title="Extension Key Performance Indicators" className="mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {MOCK_EXTENSION_KPIS.map(kpi => (
                        <DashboardTile key={kpi.id} kpi={kpi} />
                    ))}
                    {/* Example of dynamic KPI from loader */}
                    <DynamicKpiLoader
                        kpiId="kpi-new-releases"
                        name="New Releases (Last 30 Days)"
                        description="New extensions added to the marketplace recently."
                        mockValue={3}
                        unit=""
                        changeType="positive"
                        change="+1"
                        period="last month"
                    />
                </div>
            </Card>

            {/* AI Insights Section */}
            <Card title="AI-Powered Extension Insights" className="mb-8">
                <AIInsights insights={MOCK_EXTENSION_AI_INSIGHTS} />
            </Card>

            {/* Search and Filter */}
            <Card className="mb-8">
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                    <div className="relative flex-grow">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search extensions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-white placeholder-gray-400"
                        />
                    </div>
                    <div className="relative">
                        <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full md:w-48 pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-white appearance-none"
                        >
                            {availableCategories.map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                    </div>
                </div>
            </Card>

            {/* My Installed Extensions */}
            {installedExtensions.length > 0 && (
                <Card title="My Installed Extensions">
                    <p className="text-sm text-gray-400 mb-4">Extensions currently active in your environment.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {installedExtensions.map(ext => (
                            <ExtensionCard
                                key={ext.id}
                                extension={ext}
                                onInstallToggle={handleInstallToggle}
                                onViewDetails={viewExtensionDetails}
                                isInstalled={true}
                            />
                        ))}
                    </div>
                </Card>
            )}

            {/* Recommended for You */}
            {recommendedExtensions.length > 0 && (
                <Card title="Recommended for You">
                    <p className="text-sm text-gray-400 mb-4">Based on your role as a developer, our AI suggests these extensions.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {recommendedExtensions.map(ext => (
                            <ExtensionCard
                                key={ext.id}
                                extension={ext}
                                onInstallToggle={handleInstallToggle}
                                onViewDetails={viewExtensionDetails}
                                isInstalled={installedExtensionIds.includes(ext.id)}
                            />
                        ))}
                    </div>
                </Card>
            )}

            {/* All Extensions */}
            <Card title="Browse All Extensions">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredExtensions.map(ext => (
                        <ExtensionCard
                            key={ext.id}
                            extension={ext}
                            onInstallToggle={handleInstallToggle}
                            onViewDetails={viewExtensionDetails}
                            isInstalled={installedExtensionIds.includes(ext.id)}
                        />
                    ))}
                </div>
            </Card>

            {selectedExtension && (
                <ExtensionDetailModal
                    extension={selectedExtension}
                    onClose={closeDetailModal}
                    onInstallToggle={handleInstallToggle}
                    isInstalled={installedExtensionIds.includes(selectedExtension.id)}
                />
            )}
        </div>
    );
};

export default ExtensionsView;