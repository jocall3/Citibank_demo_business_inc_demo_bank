```tsx
// components/views/megadashboard/regulation/ConsentManagementView.tsx
import React, { useContext, useState, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenerativeAI } from "@google/generative-ai"; 
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

// New Component Imports based on the provided tree
import DashboardTile from '../../../DashboardTile';
import FeatureGuard from '../../../FeatureGuard';
import ModalView from '../../../ModalView';
import AIInsights from '../../../AIInsights';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIWrapper from '../../../AIWrapper';

// Sibling/Related Views (for potential navigation or related features, though not explicitly rendered within this component)
import DisclosuresView from './DisclosuresView';
import LegalDocsView from './LegalDocsView';
import LicensingView from './LicensingView';
import RegulatorySandboxView from './RegulatorySandboxView';

// Related Megadashboard Views (for potential cross-linking or data integration)
import AccessControlsView from '../security/AccessControlsView';
import AuditLogsView from '../security/AuditLogsView';
import RoleManagementView from '../security/RoleManagementView';
import KycAmlView from '../userclient/KycAmlView';
import ComplianceView from '../../corporate/ComplianceView'; 
import CorporateCommandView from '../../../CorporateCommandView'; // For high-level corporate actions if needed

// Platform Views
import DemoBankComplianceHubView from '../../platform/DemoBankComplianceHubView';
import DemoBankLegalSuiteView from '../../platform/DemoBankLegalSuiteView';

// Context Imports
import { AIContext } from '../../../../context/AIContext';

// Data Imports (mocking if actual data is not directly from DataContext, or assuming DataContext provides it)
import { complianceCases } from '../../../../data/complianceCases';
import { auditTrails } from '../../../../data/admin/auditTrails';
import { userProfiles } from '../../../../data/admin/userProfiles';
import { rolesAndPermissions } from '../../../../data/admin/rolesAndPermissions';
import { mlModels } from '../../../../data/mlModels'; 
import { accessLogs } from '../../../../data/accessLogs'; 
import { constitutionalArticles } from '../../../../data/constitutionalArticles'; 
import { fraudCases } from '../../../../data/fraudCases'; 

// Type Imports
import { UserProfile } from '../../../../types/models/user/profile';
import { AuditTrail, LogEntry } from '../../../../types/models/audit'; 
import { ComplianceCase, ComplianceRule, FinancialAnomaly, FraudCase, AccessLog } from '../../../../types/models/corporate'; 
import { Permission, Role } from '../../../../types/models/security';
import { AiInsight, AiPlan } from '../../../../types/models/ai';
import { DocumentMetadata } from '../../../../types/models/documents';
import { UUID, Timestamp, ISODateString } from '../../../../types/models/common';
import { DynamicKpi } from '../../../../types/models/dashboard';
import { View } from '../../../../types/ui'; 

// --- New Interfaces and Types for Consent Management ---
// These augment the existing `consentRecords` with more detail
export interface ConsentCategory {
    id: UUID;
    name: string;
    description: string;
    purposes: string[]; // e.g., ['Personalization', 'Analytics', 'Marketing']
    required: boolean; // Is this consent legally required?
    defaultStatus: 'Granted' | 'Revoked';
}

export interface UserConsentSetting {
    userId: UUID;
    consentCategoryId: UUID;
    status: 'Granted' | 'Revoked';
    timestamp: Timestamp;
    // Potentially link to a specific policy version if consent changes with policy updates
    policyVersionId?: UUID;
}

// Mock Data for demonstration purposes (if not provided by DataContext)
export const MOCK_CONSENT_CATEGORIES: ConsentCategory[] = [
    { id: 'cc-1' as UUID, name: 'Marketing Communications', description: 'Receive promotional emails and offers.', purposes: ['Marketing'], required: false, defaultStatus: 'Revoked' },
    { id: 'cc-2' as UUID, name: 'Personalized Experiences', description: 'Allow data processing for tailored content and product recommendations.', purposes: ['Personalization', 'Analytics'], required: false, defaultStatus: 'Granted' },
    { id: 'cc-3' as UUID, name: 'Third-Party Data Sharing', description: 'Share anonymized data with partners for aggregated insights.', purposes: ['Data Sharing', 'Analytics'], required: false, defaultStatus: 'Revoked' },
    { id: 'cc-4' as UUID, name: 'Essential Service Cookies', description: 'Necessary cookies for website functionality.', purposes: ['Essential'], required: true, defaultStatus: 'Granted' },
    { id: 'cc-5' as UUID, name: 'Location Data for Services', description: 'Use your location for specific services like ATM finder or regional offers.', purposes: ['Fraud Prevention', 'Service Delivery'], required: false, defaultStatus: 'Revoked' },
];

export const MOCK_USER_CONSENT_SETTINGS: UserConsentSetting[] = [
    { userId: 'user-001' as UUID, consentCategoryId: 'cc-1' as UUID, status: 'Granted', timestamp: '2023-10-26T10:00:00Z' as Timestamp },
    { userId: 'user-001' as UUID, consentCategoryId: 'cc-2' as UUID, status: 'Granted', timestamp: '2023-10-26T10:00:00Z' as Timestamp },
    { userId: 'user-001' as UUID, consentCategoryId: 'cc-3' as UUID, status: 'Revoked', timestamp: '2023-10-26T10:00:00Z' as Timestamp },
    { userId: 'user-001' as UUID, consentCategoryId: 'cc-4' as UUID, status: 'Granted', timestamp: '2023-10-26T10:00:00Z' as Timestamp },
    { userId: 'user-001' as UUID, consentCategoryId: 'cc-5' as UUID, status: 'Revoked', timestamp: '2023-10-26T10:00:00Z' as Timestamp },
];

export interface ConsentRecord { // Re-defining if not exactly matching DataContext's type
    id: UUID;
    userId: UUID;
    consentType: string; // e.g., 'Marketing', 'Data Sharing'
    status: 'Granted' | 'Revoked';
    timestamp: Timestamp;
    details?: string;
}

const ConsentManagementView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("ConsentManagementView must be within DataProvider");

    const { consentRecords: initialConsentRecords } = context as any; // Cast to 'any' to allow property access

    const [userConsentSettings, setUserConsentSettings] = useState<UserConsentSetting[]>(MOCK_USER_CONSENT_SETTINGS);
    const [consentCategories, setConsentCategories] = useState<ConsentCategory[]>(MOCK_CONSENT_CATEGORIES);
    const [consentAuditLogs, setConsentAuditLogs] = useState<LogEntry[]>(
        (auditTrails || []).filter(log => log.entityType === 'Consent').slice(0, 5) 
    );

    // AI Context usage
    const aiContext = useContext(AIContext);
    const { generateAIResponse, aiLoading, aiError } = aiContext || {}; 

    const [isPiaAssessorOpen, setPiaAssessorOpen] = useState(false); // Renamed for clarity
    const [piaPrompt, setPiaPrompt] = useState("Collecting user location data for fraud prevention."); // Renamed for clarity
    const [piaAssessment, setPiaAssessment] = useState(''); // Renamed for clarity
    const [isPiaLoading, setIsPiaLoading] = useState(false); // Renamed for clarity

    const [isRecommendationsOpen, setRecommendationsOpen] = useState(false);
    const [recommendationPrompt, setRecommendationPrompt] = useState("Suggest improvements for our consent management strategy, focusing on user experience and GDPR compliance.");
    const [aiRecommendations, setAiRecommendations] = useState<AiInsight[]>([]);
    const [isRecommendationsLoading, setIsRecommendationsLoading] = useState(false);

    const updateUserConsentSetting = (userId: UUID, categoryId: UUID, status: 'Granted' | 'Revoked') => {
        setUserConsentSettings(prevSettings => {
            const existingIndex = prevSettings.findIndex(s => s.userId === userId && s.consentCategoryId === categoryId);
            const newTimestamp = new Date().toISOString() as Timestamp;
            let updatedSettings;

            if (existingIndex > -1) {
                updatedSettings = prevSettings.map((s, index) =>
                    index === existingIndex ? { ...s, status, timestamp: newTimestamp } : s
                );
            } else {
                updatedSettings = [...prevSettings, { userId, consentCategoryId: categoryId, status, timestamp: newTimestamp }];
            }

            // Simulate adding an audit log entry
            addAuditLogEntry({
                id: `log-${Date.now()}` as UUID,
                timestamp: newTimestamp,
                actor: 'Admin/User', 
                action: status === 'Granted' ? 'Granted Consent' : 'Revoked Consent',
                entityType: 'Consent',
                entityId: `${userId}-${categoryId}` as UUID,
                details: `User ${userId} ${status} for consent category: ${consentCategories.find(c => c.id === categoryId)?.name || categoryId}`,
                severity: 'Info',
            });
            return updatedSettings;
        });
    };

    const addAuditLogEntry = (newEntry: Partial<LogEntry>) => {
        setConsentAuditLogs(prevLogs => [
            {
                id: newEntry.id || `log-${Date.now()}` as UUID,
                timestamp: newEntry.timestamp || new Date().toISOString() as Timestamp,
                actor: newEntry.actor || 'System',
                action: newEntry.action || 'Unknown',
                entityType: newEntry.entityType || 'General',
                entityId: newEntry.entityId || 'N/A' as UUID,
                details: newEntry.details || 'No details provided',
                severity: newEntry.severity || 'Info',
            },
            ...prevLogs
        ].slice(0, 5)); 
    };

    // Derive chart data from combined (initial + mock) consent records
    const combinedConsentRecords: ConsentRecord[] = [
        ...(initialConsentRecords || []).filter((cr: ConsentRecord) => !MOCK_USER_CONSENT_SETTINGS.some(ucs => ucs.userId === cr.userId && ucs.consentCategoryId === cr.consentType)), 
        ...userConsentSettings.map(ucs => ({
            id: (ucs.userId + ucs.consentCategoryId) as UUID,
            userId: ucs.userId,
            consentType: consentCategories.find(c => c.id === ucs.consentCategoryId)?.name || ucs.consentCategoryId,
            status: ucs.status,
            timestamp: ucs.timestamp,
        }))
    ];

    const chartData = [
        { name: 'Marketing', value: combinedConsentRecords.filter(r => r.consentType === 'Marketing Communications' && r.status === 'Granted').length },
        { name: 'Data Sharing', value: combinedConsentRecords.filter(r => r.consentType === 'Third-Party Data Sharing' && r.status === 'Granted').length },
        { name: 'Personalization', value: combinedConsentRecords.filter(r => r.consentType === 'Personalized Experiences' && r.status === 'Granted').length },
        { name: 'Location Data', value: combinedConsentRecords.filter(r => r.consentType === 'Location Data for Services' && r.status === 'Granted').length },
    ];
    const COLORS = ['#06b6d4', '#8b5cf6', '#ef4444', '#f59e0b'];

    const handlePiaAssess = async () => {
        setIsPiaLoading(true);
        setPiaAssessment('');
        try {
            if (process.env.VITE_GOOGLE_API_KEY) { 
                const genAI = new GoogleGenerativeAI(process.env.VITE_GOOGLE_API_KEY);
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });

                const result = await model.generateContent(`As a privacy expert AI, conduct a brief, high-level privacy impact assessment for this data collection activity: "${piaPrompt}". Highlight potential risks, suggest mitigations, and reference relevant regulations (e.g., GDPR, CCPA). Provide a structured, markdown-formatted response.`);
                const response = await result.response;
                setPiaAssessment(response.text());
            } else if (generateAIResponse) {
                const fullPrompt = `As a privacy expert AI, conduct a brief, high-level privacy impact assessment for this data collection activity: "${piaPrompt}". Highlight potential risks and suggest mitigations.`;
                const aiResponseText = await generateAIResponse(fullPrompt);
                setPiaAssessment(aiResponseText);
            } else {
                setPiaAssessment("AI service not configured. Please set VITE_GOOGLE_API_KEY or ensure AIContext is properly initialized.");
            }
        } catch (err) {
            console.error("AI PIA Error:", err);
            setPiaAssessment("Failed to get assessment. Please try again. Ensure API key is valid and network is available.");
        } finally {
            setIsPiaLoading(false);
        }
    };

    const handleAiRecommendations = async () => {
        setIsRecommendationsLoading(true);
        setAiRecommendations([]);
        try {
            if (process.env.VITE_GOOGLE_API_KEY) {
                const genAI = new GoogleGenerativeAI(process.env.VITE_GOOGLE_API_KEY);
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });

                const result = await model.generateContent(`As a privacy and compliance AI, provide actionable recommendations to improve our consent management strategy based on the prompt: "${recommendationPrompt}". Focus on best practices, user experience, and regulatory adherence. Respond with 3-5 distinct insights, each with a concise title and a detailed description, formatted in markdown.`);
                const response = await result.response;
                const text = response.text();
                
                const insights: AiInsight[] = text.split('\n## ').filter(Boolean).map((block, index) => {
                    const lines = block.split('\n');
                    const title = lines[0].replace('## ', '').trim();
                    const description = lines.slice(1).join('\n').trim();
                    return {
                        id: `ai-rec-${index}` as UUID,
                        title: title,
                        insight: description,
                        category: 'Consent Management',
                        timestamp: new Date().toISOString() as Timestamp,
                        source: 'Gemini AI'
                    };
                });
                setAiRecommendations(insights.length > 0 ? insights : [{id: 'parse-error' as UUID, title: 'Parsing Error', insight: text, category: 'AI', timestamp: new Date().toISOString() as Timestamp, source: 'System'}]);

            } else if (generateAIResponse) {
                const fullPrompt = `Generate AI insights for consent management: "${recommendationPrompt}".`;
                const aiResponseText = await generateAIResponse(fullPrompt);
                setAiRecommendations([{
                    id: 'mock-rec-1' as UUID,
                    title: 'General AI Recommendation',
                    insight: aiResponseText || 'No specific insights generated from AIContext.',
                    category: 'Consent Management',
                    timestamp: new Date().toISOString() as Timestamp,
                    source: 'AIContext'
                }]);
            } else {
                setAiRecommendations([{
                    id: 'no-ai' as UUID,
                    title: 'AI Service Unavailable',
                    insight: 'AI recommendation service is not configured or available.',
                    category: 'Consent Management',
                    timestamp: new Date().toISOString() as Timestamp,
                    source: 'System'
                }]);
            }
        } catch (err) {
            console.error("AI Recommendations Error:", err);
            setAiRecommendations([{
                id: 'error-rec' as UUID,
                title: 'Error Fetching Recommendations',
                insight: 'Failed to fetch AI recommendations. Please check console for details.',
                category: 'Error',
                timestamp: new Date().toISOString() as Timestamp,
                source: 'System'
            }]);
        } finally {
            setIsRecommendationsLoading(false);
        }
    };

    // Calculate aggregated compliance status
    const calculateComplianceStatus = () => {
        const totalCategories = consentCategories.length;
        const requiredCategories = consentCategories.filter(c => c.required).length;
        const grantedRequired = userConsentSettings.filter(ucs => {
            const category = consentCategories.find(c => c.id === ucs.consentCategoryId);
            return category?.required && ucs.status === 'Granted';
        }).length;

        const allRequiredGranted = requiredCategories === grantedRequired;

        const pendingComplianceCases = complianceCases.filter(c => c.status !== 'Closed').length;

        if (!allRequiredGranted) {
            return { status: 'Critical', message: `Action required: ${requiredCategories - grantedRequired} essential consent types are not granted.` };
        }
        if (pendingComplianceCases > 0) {
            return { status: 'Warning', message: `${pendingComplianceCases} open compliance cases related to data privacy.` };
        }
        return { status: 'Compliant', message: 'All essential consent types are granted, and no open compliance issues.' };
    };

    const complianceSummary = calculateComplianceStatus();


    return (
        <AIWrapper> 
            <div className="space-y-6 p-6 bg-gray-900 min-h-screen text-white">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-teal-400 tracking-tight">Consent Management Center</h2>
                    <div className="flex gap-4">
                        <AIDynamicKpiButton kpiName="Consent Opt-in Rate" value="78%" trend="up" description="Overall opt-in rate across all non-essential consent types." />
                        <button onClick={() => setPiaAssessorOpen(true)} className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-lg font-medium shadow-lg transition duration-300">
                            AI Privacy Impact Assessment
                        </button>
                        <button onClick={() => setRecommendationsOpen(true)} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-lg font-medium shadow-lg transition duration-300">
                            AI Consent Strategy Advisor
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    <DashboardTile title="Consent Overview" className="bg-gray-800 border border-gray-700">
                        <p className="text-xl font-semibold mb-2">Total Consent Types: {consentCategories.length}</p>
                        <p className="text-xl font-semibold mb-4">Required Consent Types: {consentCategories.filter(c => c.required).length}</p>
                        <div className={`p-3 rounded-lg text-center ${
                            complianceSummary.status === 'Compliant' ? 'bg-green-700' :
                            complianceSummary.status === 'Warning' ? 'bg-yellow-700' : 'bg-red-700'
                        }`}>
                            <p className="font-bold text-lg">Compliance Status: {complianceSummary.status}</p>
                            <p className="text-sm">{complianceSummary.message}</p>
                        </div>
                    </DashboardTile>

                    <Card title="Consent Distribution" className="bg-gray-800 border border-gray-700 col-span-2">
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ color: 'white' }} />
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', color: 'white' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </Card>

                    <DashboardTile title="Regulatory Sandbox" className="bg-gray-800 border border-gray-700">
                        <p className="text-gray-300 mb-4">Explore hypothetical regulatory changes and their impact on consent strategies.</p>
                        <a href="/megadashboard/regulation/regulatory-sandbox" className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium">
                            Go to Sandbox
                        </a>
                    </DashboardTile>
                </div>

                <Card title="Granular Consent Preferences" className="bg-gray-800 border border-gray-700">
                    <p className="text-gray-300 mb-4">Manage consent settings for individual users and categories.</p>
                    <FeatureGuard featureKey="edit-consent" fallbackComponent={<p className="text-red-400 p-4">You do not have permission to edit consent settings. Please contact an administrator.</p>}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {MOCK_CONSENT_CATEGORIES.map(category => (
                                <div key={category.id} className="p-4 bg-gray-700 rounded-lg shadow-md flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-lg text-white">{category.name}</p>
                                        <p className="text-sm text-gray-400">{category.description}</p>
                                        {category.required && <span className="text-xs text-orange-400"> (Required)</span>}
                                    </div>
                                    <label className="inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={userConsentSettings.some(s => s.consentCategoryId === category.id && s.status === 'Granted')}
                                            onChange={(e) => {
                                                const newStatus = e.target.checked ? 'Granted' : 'Revoked';
                                                updateUserConsentSetting('user-001' as UUID, category.id, newStatus); 
                                            }}
                                            disabled={category.required} 
                                        />
                                        <div className="relative w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300 dark:peer-focus:ring-cyan-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-cyan-600"></div>
                                        <span className="ms-3 text-sm font-medium text-gray-300">{userConsentSettings.some(s => s.consentCategoryId === category.id && s.status === 'Granted') ? 'Granted' : 'Revoked'}</span>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </FeatureGuard>
                </Card>

                <Card title="Recent Consent Audit Log" className="bg-gray-800 border border-gray-700">
                    {consentAuditLogs.length > 0 ? (
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {consentAuditLogs.map(log => (
                                <div key={log.id} className="p-3 bg-gray-700 rounded-md">
                                    <p className="text-sm text-white font-medium">{log.action} by {log.actor}</p>
                                    <p className="text-xs text-gray-400">{log.details}</p>
                                    <p className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-400">No recent consent audit entries.</p>
                    )}
                </Card>

                <AIInsights
                    title="AI-Powered Compliance Insights"
                    insights={aiRecommendations} 
                    loading={isRecommendationsLoading}
                    error={aiError ? aiError.message : ''}
                    className="mt-6"
                />

                {/* AI Privacy Impact Assessment Modal */}
                <ModalView
                    isOpen={isPiaAssessorOpen}
                    onClose={() => setPiaAssessorOpen(false)}
                    title="AI Privacy Impact Assessment"
                >
                    <div className="p-6 space-y-4">
                        <label htmlFor="pia-prompt" className="block text-sm font-medium text-gray-300">Describe the data collection activity:</label>
                        <textarea
                            id="pia-prompt"
                            value={piaPrompt}
                            onChange={e => setPiaPrompt(e.target.value)}
                            className="w-full h-24 bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500"
                            placeholder="e.g., Collecting user behavior data for product improvement."
                        />
                        <button
                            onClick={handlePiaAssess}
                            disabled={isPiaLoading}
                            className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition duration-300"
                        >
                            {isPiaLoading ? 'Assessing...' : 'Assess Privacy Risk'}
                        </button>
                        {piaAssessment && (
                            <Card title="Assessment Report" className="bg-gray-700 mt-4">
                                <div className="min-h-[10rem] max-h-60 overflow-y-auto text-sm text-gray-300 whitespace-pre-line leading-relaxed">
                                    {piaAssessment}
                                </div>
                            </Card>
                        )}
                    </div>
                </ModalView>

                {/* AI Consent Strategy Advisor Modal */}
                <ModalView
                    isOpen={isRecommendationsOpen}
                    onClose={() => setRecommendationsOpen(false)}
                    title="AI Consent Strategy Advisor"
                >
                    <div className="p-6 space-y-4">
                        <label htmlFor="recommendation-prompt" className="block text-sm font-medium text-gray-300">What specific aspect of consent management would you like advice on?</label>
                        <textarea
                            id="recommendation-prompt"
                            value={recommendationPrompt}
                            onChange={e => setRecommendationPrompt(e.target.value)}
                            className="w-full h-24 bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="e.g., How to improve consent clarity on our mobile app."
                        />
                        <button
                            onClick={handleAiRecommendations}
                            disabled={isRecommendationsLoading}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition duration-300"
                        >
                            {isRecommendationsLoading ? 'Generating Recommendations...' : 'Get AI Recommendations'}
                        </button>
                        {aiRecommendations.length > 0 && (
                            <Card title="AI Strategy Recommendations" className="bg-gray-700 mt-4">
                                <div className="min-h-[10rem] max-h-60 overflow-y-auto space-y-4">
                                    {aiRecommendations.map(insight => (
                                        <div key={insight.id} className="p-3 bg-gray-800 rounded-md">
                                            <h4 className="font-semibold text-lg text-teal-300">{insight.title}</h4>
                                            <p className="text-sm text-gray-300 whitespace-pre-line">{insight.insight}</p>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}
                    </div>
                </ModalView>

            </div>
        </AIWrapper>
    );
};

export default ConsentManagementView;
```