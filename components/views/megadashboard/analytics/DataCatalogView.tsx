```typescript
// components/views/megadashboard/analytics/DataCatalogView.tsx
import React, { useState, useContext, useEffect, useCallback } from 'react';
import Card from '../../../Card';
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot';
import ModalView from '../../../ModalView';
// Siblings in the same directory (Megadashboard Analytics)
import DataLakesView from './DataLakesView';
import PredictiveModelsView from './PredictiveModelsView';
import RiskScoringView from './RiskScoringView';
import SentimentAnalysisView from './SentimentAnalysisView';
// Contexts
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';
// AI library
import { GoogleGenAI } from "@google/genai";
// Data sources
import { mlModels } from '../../../../data/mlModels'; // Generic mlModels
import { predictiveModels as allPredictiveModels } from '../../../../data/megadashboard/analytics/predictiveModels'; // Specific predictive models data
import { riskScores as allRiskScores } from '../../../../data/megadashboard/analytics/riskScores'; // Specific risk scores data
import { anomalies } from '../../../../data/anomalies';
import { reports } from '../../../../data/platform/reports';
import { complianceCases } from '../../../../data/complianceCases';
import { userProfiles } from '../../../../data/admin/userProfiles'; // For data owners
import { auditTrails } from '../../../../data/admin/auditTrails'; // For data governance logs
// Types
import type { DataSet } from '../../../../types';
import type { MLModel } from '../../../../types/models/ai/ml-model';
import type { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import type { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import type { Report } from '../../../../types/models/reporting/report';
import type { ComplianceCase } from '../../../../types/models/corporate/compliance-case';
// Assuming types for PredictiveModel and RiskScore are exported alongside their data or defined in megadashboard.ts
import type { PredictiveModel } from '../../../../data/megadashboard/analytics/predictiveModels'; // Assuming type export from data file
import type { RiskScore } from '../../../../data/megadashboard/analytics/riskScores'; // Assuming type export from data file
import type { ApiProvider, MarketMover, Notification } from '../../../../types/models/system';
import type { AccessLog } from '../../../../types/models/corporate/access-log';
import type { AuditTrail, LogEntry } from '../../../../types/models/audit'; // From index export
import type { Profile, Session } from '../../../../types/models/user'; // From index export
import type { View } from '../../../../types/ui'; // For general view type


// --- New Feature: Enhanced Data Catalog Entry Type ---
/**
 * Represents a dataset entry in the AI Data Catalog, enriched with metadata,
 * AI insights, and relationships to other entities.
 */
export interface DataCatalogEntry extends DataSet {
    owner: Profile | null;
    lastUpdated: string;
    sensitivityLevel: 'public' | 'internal' | 'confidential' | 'restricted';
    refreshRate: 'daily' | 'hourly' | 'real-time' | 'weekly' | 'monthly';
    tags: string[];
    relatedModels?: MLModel[]; // ML Models that use or are related to this dataset
    relatedReports?: Report[]; // Reports generated from this dataset
    potentialKpis?: DynamicKpi[]; // KPIs that can be derived or enhanced by this dataset
    dataQualityScore?: number; // AI-evaluated data quality score
    anomaliesDetected?: FinancialAnomaly[]; // Detected anomalies within the dataset
    complianceInfo?: ComplianceCase[]; // Related compliance cases
    linkedViews?: { name: string; path: string; }[]; // Suggestions for further exploration in other views
    sampleData?: Record<string, any>[]; // Small preview of the data content
    sizeInGB?: number; // Estimated size of the dataset
    sourceSystem?: string; // Originating system (e.g., CRM, ERP, Core Banking)
    descriptionLong?: string; // More detailed description for the dataset
}

// --- Placeholder for Sentiment Analysis Result Type ---
// This type is not found in the provided directory tree, so defining it locally.
export interface SentimentAnalysisResult {
    id: string;
    entity: string;
    sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
    score: number; // e.g., -1 to 1
    source: string; // e.g., 'Customer Feedback', 'Social Media'
    timestamp: string;
}

// --- Mock Data and AI Helper Functions ---

/**
 * Enriches a basic DataSet array with additional metadata to create DataCatalogEntry objects.
 * This simulates a more complete data catalog with governance, quality, and relationships.
 * @param baseDataSets The initial array of DataSet objects from DataContext.
 * @param allProfiles An array of user profiles to assign as data owners.
 * @returns An array of DataCatalogEntry objects.
 */
const getEnhancedDataCatalog = (baseDataSets: DataSet[], allProfiles: Profile[]): DataCatalogEntry[] => {
    return baseDataSets.map((ds, index) => {
        const owner = allProfiles[index % allProfiles.length] || { id: 'unknown', name: 'Unknown', email: 'unknown@example.com' };
        const lastUpdatedDate = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000); // Up to 90 days old
        const sensitivity = ['public', 'internal', 'confidential', 'restricted'][Math.floor(Math.random() * 4)];
        const refresh = ['daily', 'hourly', 'real-time', 'weekly', 'monthly'][Math.floor(Math.random() * 5)];
        const tagsList = ['financial', 'customer', 'transactions', 'marketing', 'risk', 'fraud', 'operations', 'user behavior', 'analytics', 'compliance', 'credit'];
        const numTags = Math.floor(Math.random() * 3) + 1; // 1 to 3 tags
        const tags = Array.from({ length: numTags }, () => tagsList[Math.floor(Math.random() * tagsList.length)]);

        // Simulate sample data based on schema
        const sampleData: Record<string, any>[] = ds.schema.length > 0 ? Array.from({ length: 3 }).map(() =>
            Object.fromEntries(ds.schema.map(col => {
                let value;
                switch (col.type.toLowerCase()) {
                    case 'string': value = `Sample ${col.name} ${Math.random().toString(36).substring(7)}`; break;
                    case 'number': value = parseFloat((Math.random() * 1000).toFixed(2)); break;
                    case 'boolean': value = Math.random() > 0.5; break;
                    case 'date': value = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; break;
                    default: value = 'N/A';
                }
                return [col.name, value];
            }))
        ) : [];

        return {
            ...ds,
            owner,
            lastUpdated: lastUpdatedDate.toISOString().split('T')[0],
            sensitivityLevel: sensitivity as DataCatalogEntry['sensitivityLevel'],
            refreshRate: refresh as DataCatalogEntry['refreshRate'],
            tags: Array.from(new Set(tags)), // Ensure unique tags
            relatedModels: mlModels.slice(0, Math.floor(Math.random() * mlModels.length / 2)),
            relatedReports: reports.slice(0, Math.floor(Math.random() * reports.length / 2)),
            potentialKpis: generateKpiSuggestions(ds as DataCatalogEntry), // Initial KPI suggestions
            dataQualityScore: parseFloat((Math.random() * (100 - 65) + 65).toFixed(1)), // 65-100 score
            anomaliesDetected: anomalies.slice(0, Math.floor(Math.random() * 3)),
            complianceInfo: complianceCases.slice(0, Math.floor(Math.random() * 2)),
            linkedViews: [
                { name: 'Data Lakes', path: '/megadashboard/analytics/data-lakes' },
                { name: 'Predictive Models', path: '/megadashboard/analytics/predictive-models' },
                { name: 'Risk Scoring', path: '/megadashboard/analytics/risk-scoring' },
                { name: 'Sentiment Analysis', path: '/megadashboard/analytics/sentiment-analysis' },
            ],
            sampleData: sampleData,
            sizeInGB: parseFloat((Math.random() * 100 + 0.5).toFixed(2)), // 0.5 to 100 GB
            sourceSystem: ['CRM', 'ERP', 'Core Banking', 'Marketing Automation', 'Analytics Platform', 'Data Warehouse'][Math.floor(Math.random() * 6)],
            descriptionLong: `This dataset, "${ds.name}", captures a comprehensive view of ${ds.description.toLowerCase()}. It is crucial for driving ${tags[0] || 'various'} insights and supports advanced analytical models within the ${refresh}-updated data environment, originating from the ${owner?.name || 'Unknown'} team.`,
        };
    });
};

/**
 * Simulates AI-driven KPI suggestions based on dataset characteristics.
 * @param dataset The DataCatalogEntry to analyze.
 * @returns An array of suggested DynamicKpi objects.
 */
const generateKpiSuggestions = (dataset: DataCatalogEntry): DynamicKpi[] => {
    const kpis: DynamicKpi[] = [];
    const nameLower = dataset.name.toLowerCase();
    const tagsLower = dataset.tags.map(tag => tag.toLowerCase());

    if (nameLower.includes('customer') || tagsLower.includes('customer')) {
        kpis.push({ id: 'kpi-clv', name: 'Customer Lifetime Value', value: 'AI-Calculated', unit: '$', description: 'Predicted total revenue a customer will generate over their relationship with the business.', type: 'currency', trend: 'up' });
        kpis.push({ id: 'kpi-churn-rate', name: 'Customer Churn Rate', value: 'AI-Calculated', unit: '%', description: 'Percentage of customers who stopped using a product or service over a given period.', type: 'percentage', trend: 'down' });
    }
    if (nameLower.includes('transaction') || tagsLower.includes('transactions') || tagsLower.includes('financial')) {
        kpis.push({ id: 'kpi-avg-tx-value', name: 'Average Transaction Value', value: 'AI-Calculated', unit: '$', description: 'Average monetary value of transactions recorded in this dataset.', type: 'currency', trend: 'stable' });
        kpis.push({ id: 'kpi-tx-frequency', name: 'Transaction Frequency', value: 'AI-Calculated', unit: 'per customer', description: 'Average number of transactions per customer in a given period.', type: 'number', trend: 'up' });
    }
    if (nameLower.includes('risk') || nameLower.includes('fraud') || tagsLower.includes('risk') || tagsLower.includes('fraud')) {
        kpis.push({ id: 'kpi-fraud-detection-rate', name: 'Fraud Detection Rate', value: 'AI-Calculated', unit: '%', description: 'Effectiveness of fraud detection systems in identifying fraudulent activities.', type: 'percentage', trend: 'up' });
        kpis.push({ id: 'kpi-risk-exposure', name: 'Overall Risk Exposure', value: 'AI-Calculated', unit: 'Score', description: 'Aggregate score representing the potential financial risk associated with activities in this dataset.', type: 'number', trend: 'stable' });
    }
    return kpis;
};

/**
 * Simulates AI analysis for data quality and usage insights.
 * @param dataset The DataCatalogEntry to analyze.
 * @returns A promise resolving to an array of AI-generated insights.
 */
const getAIDataQualityInsights = async (dataset: DataCatalogEntry): Promise<string[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const insights: string[] = [];
            if (dataset.dataQualityScore && dataset.dataQualityScore < 80) {
                insights.push(`Potential data quality issues detected (Score: ${dataset.dataQualityScore}%). Consider reviewing completeness and accuracy for critical columns.`);
            }
            if (dataset.anomaliesDetected && dataset.anomaliesDetected.length > 0) {
                insights.push(`Several anomalies identified (${dataset.anomaliesDetected.length}), indicating potential outliers or suspicious patterns that warrant investigation.`);
            }
            if (!dataset.owner || dataset.owner.name === 'Unknown') {
                insights.push(`Data owner is not clearly defined, which may impact data governance, accountability, and contact for issues.`);
            }
            if (dataset.refreshRate === 'daily' && dataset.tags.some(tag => tag.includes('real-time'))) {
                insights.push(`For a dataset tagged as real-time, a daily refresh rate might be insufficient. Consider increasing frequency for critical use cases.`);
            }
            if (dataset.sensitivityLevel === 'restricted' && (!dataset.complianceInfo || dataset.complianceInfo.length === 0)) {
                insights.push(`Highly restricted data found with no explicit compliance cases linked. Ensure all regulatory requirements are met and documented.`);
            }
            if (!dataset.sampleData || dataset.sampleData.length === 0) {
                insights.push(`No sample data available for preview, which could hinder quick understanding and validation.`);
            }
            if (insights.length === 0) {
                insights.push("AI review suggests this dataset is of high quality with no immediate concerns detected.");
            }
            resolve(insights);
        }, 1200); // Simulate API call delay
    });
};

// --- Exported Sub-Components for Data Catalog View ---

/**
 * Component for filtering and searching the data catalog.
 * It is exported for potential reuse or testing, though primarily used internally.
 */
export const DataCatalogFilter: React.FC<{
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    onSearch: () => void;
    isLoading: boolean;
    onReset: () => void;
}> = ({ searchTerm, setSearchTerm, onSearch, isLoading, onReset }) => {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            onSearch();
        }
    };

    return (
        <Card className="bg-gray-800/60 border border-gray-700">
            <div className="flex flex-col sm:flex-row gap-3">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search for datasets, e.g., 'customer churn data' or 'transactions in 2023'"
                    className="flex-grow bg-gray-700/50 p-3 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 border border-gray-600"
                    aria-label="Search data catalog"
                />
                <button
                    onClick={onSearch}
                    disabled={isLoading}
                    className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 shadow-md"
                >
                    {isLoading ? 'Searching...' : 'Search'}
                </button>
                <button
                    onClick={onReset}
                    className="px-6 py-3 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-semibold transition-colors duration-200 shadow-md"
                >
                    Reset
                </button>
            </div>
        </Card>
    );
};

/**
 * Component for displaying a list of data catalog search results.
 * It is exported for potential reuse or testing, though primarily used internally.
 */
export const DataCatalogResultsList: React.FC<{
    results: DataCatalogEntry[];
    selectedDataset: DataCatalogEntry | null;
    setSelectedDataset: (dataset: DataCatalogEntry) => void;
    isLoading: boolean;
}> = ({ results, selectedDataset, setSelectedDataset, isLoading }) => {
    return (
        <div className="md:col-span-2">
            <h3 className="text-xl font-semibold text-white mb-3">Search Results ({results.length})</h3>
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                {results.length === 0 && !isLoading && (
                    <p className="text-gray-400 italic p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                        No datasets found matching your criteria. Try a different search term or reset.
                    </p>
                )}
                {results.map(ds => (
                    <div
                        key={ds.id}
                        onClick={() => setSelectedDataset(ds)}
                        className={`p-4 rounded-lg cursor-pointer transition-colors duration-200 border ${selectedDataset?.id === ds.id ? 'bg-cyan-700/40 border-cyan-500 shadow-lg' : 'bg-gray-800/50 hover:bg-gray-700/50 border-gray-700'}`}
                        role="button"
                        tabIndex={0}
                        aria-pressed={selectedDataset?.id === ds.id}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedDataset(ds); }}
                    >
                        <h4 className="font-semibold text-white text-lg">{ds.name}</h4>
                        <p className="text-sm text-gray-400 mt-1 line-clamp-2">{ds.description}</p>
                        <div className="flex flex-wrap gap-2 text-xs mt-3">
                            {ds.tags.map(tag => (
                                <span key={tag} className="px-2 py-1 bg-blue-700/40 text-blue-200 rounded-full">{tag}</span>
                            ))}
                            <span className="px-2 py-1 bg-purple-700/40 text-purple-200 rounded-full">{ds.refreshRate}</span>
                            <span className="px-2 py-1 bg-green-700/40 text-green-200 rounded-full">DQ: {ds.dataQualityScore}%</span>
                        </div>
                    </div>
                ))}
                {isLoading && <p className="text-gray-400 animate-pulse p-4 bg-gray-800/50 rounded-lg border border-gray-700">Loading datasets...</p>}
            </div>
        </div>
    );
};

/**
 * Component for displaying detailed information about a selected dataset.
 * Includes AI explanations, quality insights, related assets, and navigation links.
 * It is exported for potential reuse or testing, though primarily used internally.
 */
export const DataCatalogItemDetail: React.FC<{
    selectedDataset: DataCatalogEntry | null;
    explainColumn: (column: { name: string; type: string; description: string }) => Promise<void>;
    aiExplanation: string;
    isExplaining: boolean;
    aiInsights: string[];
    isAIAnalyzing: boolean;
}> = ({ selectedDataset, explainColumn, aiExplanation, isExplaining, aiInsights, isAIAnalyzing }) => {
    if (!selectedDataset) {
        return (
            <div className="flex items-center justify-center h-full min-h-[500px] text-gray-500 text-lg p-6 bg-gray-800/60 rounded-lg border border-gray-700 shadow-inner">
                Select a dataset from the left panel to view its comprehensive details and AI insights.
            </div>
        );
    }

    return (
        <Card title={`Details: ${selectedDataset.name}`} className="bg-gray-800/60 border border-gray-700 shadow-lg">
            <div className="space-y-6">
                {/* General Information */}
                <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-700">
                    <h4 className="font-semibold text-xl text-cyan-300 mb-3">Overview</h4>
                    <p className="text-gray-300 text-sm leading-relaxed">{selectedDataset.descriptionLong || selectedDataset.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm mt-4 text-gray-400">
                        <div><strong className="text-white">Owner:</strong> {selectedDataset.owner?.name || 'N/A'}</div>
                        <div><strong className="text-white">Last Updated:</strong> {selectedDataset.lastUpdated}</div>
                        <div><strong className="text-white">Sensitivity:</strong> <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${selectedDataset.sensitivityLevel === 'restricted' ? 'bg-red-700/50 text-red-200' : selectedDataset.sensitivityLevel === 'confidential' ? 'bg-orange-700/50 text-orange-200' : 'bg-gray-700/50 text-gray-300'}`}>{selectedDataset.sensitivityLevel}</span></div>
                        <div><strong className="text-white">Refresh Rate:</strong> {selectedDataset.refreshRate}</div>
                        <div><strong className="text-white">Size:</strong> {selectedDataset.sizeInGB ? `${selectedDataset.sizeInGB} GB` : 'N/A'}</div>
                        <div><strong className="text-white">Source System:</strong> {selectedDataset.sourceSystem || 'Unknown'}</div>
                    </div>
                    <div className="mt-4">
                        <strong className="text-white text-sm">Tags:</strong>
                        <div className="flex flex-wrap gap-2 text-xs mt-2">
                            {selectedDataset.tags.map(tag => (
                                <span key={tag} className="px-3 py-1 bg-blue-700/40 text-blue-200 rounded-full shadow-sm">{tag}</span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Schema */}
                <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-700">
                    <h4 className="font-semibold text-xl text-cyan-300 mb-3">Schema ({selectedDataset.schema.length} Columns)</h4>
                    <ul className="text-sm space-y-3 max-h-[25vh] overflow-y-auto pr-2 custom-scrollbar">
                        {selectedDataset.schema.map(col => (
                            <li key={col.name} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-3 bg-gray-900/60 rounded-md border border-gray-700 shadow-sm">
                                <span className="text-white flex-grow mr-4">
                                    <span className="font-medium">{col.name}</span> <em className="text-gray-500">({col.type})</em>
                                    <p className="text-xs text-gray-500 mt-1 italic">{col.description}</p>
                                </span>
                                <button
                                    onClick={() => explainColumn(col)}
                                    className="text-xs text-cyan-400 hover:underline mt-2 sm:mt-0 ml-0 sm:ml-4 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={isExplaining}
                                >
                                    {isExplaining ? 'AI Thinking...' : 'Explain with AI'}
                                </button>
                            </li>
                        ))}
                    </ul>
                    {(isExplaining || aiExplanation) && (
                        <div className="mt-4 p-3 bg-gray-900/70 rounded-lg text-xs text-gray-300 italic animate-fade-in border border-gray-700">
                            {isExplaining ? 'AI is generating an explanation for the column...' : `AI Explanation: "${aiExplanation}"`}
                        </div>
                    )}
                </div>

                {/* Sample Data */}
                {selectedDataset.sampleData && selectedDataset.sampleData.length > 0 && (
                    <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-700">
                        <h4 className="font-semibold text-xl text-cyan-300 mb-3">Sample Data Preview</h4>
                        <div className="overflow-x-auto rounded-md custom-scrollbar border border-gray-700">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-700/60">
                                    <tr>
                                        {Object.keys(selectedDataset.sampleData[0]).map(key => (
                                            <th key={key} scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                                {key}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-gray-800/50 divide-y divide-gray-700">
                                    {selectedDataset.sampleData.map((row, rowIndex) => (
                                        <tr key={rowIndex} className="hover:bg-gray-700/50">
                                            {Object.values(row).map((value, colIndex) => (
                                                <td key={colIndex} className="px-4 py-2 whitespace-nowrap text-sm text-gray-400">
                                                    {String(value).length > 50 ? `${String(value).substring(0, 47)}...` : String(value)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* AI-Driven Data Insights */}
                <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-700">
                    <h4 className="font-semibold text-xl text-cyan-300 mb-3 flex items-center">
                        AI Data Quality & Usage Insights
                        {isAIAnalyzing && <span className="ml-3 text-sm text-gray-500 animate-pulse">(Analyzing...)</span>}
                    </h4>
                    <AIInsights
                        title="AI Data Insights"
                        insights={aiInsights}
                        isLoading={isAIAnalyzing}
                        emptyMessage="AI will provide insights here after analyzing the selected dataset."
                        className="bg-gray-900/50 border border-gray-800"
                        insightClassName="text-gray-300 text-sm"
                    />
                </div>

                {/* Related Assets (Models, Reports, KPIs) */}
                <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-700">
                    <h4 className="font-semibold text-xl text-cyan-300 mb-3">Related Assets</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                        <div>
                            <p className="text-white font-medium mb-2 text-base">Potential KPIs:</p>
                            <div className="space-y-3">
                                {selectedDataset.potentialKpis && selectedDataset.potentialKpis.length > 0 ? (
                                    selectedDataset.potentialKpis.map(kpi => (
                                        <AIDynamicKpiButton key={kpi.id} kpi={kpi} />
                                    ))
                                ) : (
                                    <p className="text-gray-500 italic">No specific KPIs suggested by AI for this dataset.</p>
                                )}
                            </div>
                        </div>
                        <div>
                            <p className="text-white font-medium mb-2 text-base">Related ML Models:</p>
                            <ul className="list-disc list-inside text-gray-400 space-y-1">
                                {selectedDataset.relatedModels && selectedDataset.relatedModels.length > 0 ? (
                                    selectedDataset.relatedModels.map(model => (
                                        <li key={model.id} className="hover:text-cyan-400 transition-colors">
                                            <a href="#" className="text-cyan-400 hover:underline">{model.name}</a> (v{model.version})
                                        </li>
                                    ))
                                ) : (
                                    <li className="text-gray-500 italic">No direct ML models linked to this dataset.</li>
                                )}
                            </ul>
                            <p className="text-white font-medium mb-2 mt-4 text-base">Related Reports:</p>
                            <ul className="list-disc list-inside text-gray-400 space-y-1">
                                {selectedDataset.relatedReports && selectedDataset.relatedReports.length > 0 ? (
                                    selectedDataset.relatedReports.map(report => (
                                        <li key={report.id} className="hover:text-cyan-400 transition-colors">
                                            <a href="#" className="text-cyan-400 hover:underline">{report.title}</a> ({new Date(report.date).toLocaleDateString()})
                                        </li>
                                    ))
                                ) : (
                                    <li className="text-gray-500 italic">No direct reports generated from this dataset.</li>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Compliance & Anomalies */}
                {(selectedDataset.anomaliesDetected && selectedDataset.anomaliesDetected.length > 0) || (selectedDataset.complianceInfo && selectedDataset.complianceInfo.length > 0) ? (
                    <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-700">
                        <h4 className="font-semibold text-xl text-cyan-300 mb-3">Risk & Compliance</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                            {selectedDataset.anomaliesDetected && selectedDataset.anomaliesDetected.length > 0 && (
                                <div>
                                    <p className="text-white font-medium mb-2 text-base">Detected Anomalies:</p>
                                    <ul className="list-disc list-inside text-gray-300 space-y-1">
                                        {selectedDataset.anomaliesDetected.map(anomaly => (
                                            <li key={anomaly.id} className="text-red-300">
                                                {anomaly.description} <span className="font-semibold">(Severity: {anomaly.severity})</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {selectedDataset.complianceInfo && selectedDataset.complianceInfo.length > 0 && (
                                <div>
                                    <p className="text-white font-medium mb-2 text-base">Compliance Cases:</p>
                                    <ul className="list-disc list-inside text-gray-300 space-y-1">
                                        {selectedDataset.complianceInfo.map(cc => (
                                            <li key={cc.id} className="text-yellow-300">
                                                {cc.description} <span className="font-semibold">(Status: {cc.status})</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ) : null}

                {/* Related MegaDashboard Views */}
                <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-700">
                    <h4 className="font-semibold text-xl text-cyan-300 mb-3">Explore Further</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {selectedDataset.linkedViews?.map(view => (
                            <DashboardTile
                                key={view.name}
                                title={view.name}
                                description={`Go to ${view.name} for deeper analysis related to this dataset.`}
                                icon="🔗" // Placeholder icon
                                onClick={() => { /* In a real app, use react-router-dom or similar for navigation */ alert(`Navigating to ${view.path}`); }}
                                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 shadow-md text-white transition-colors duration-200"
                            />
                        ))}
                    </div>
                </div>
            </div>
        </Card>
    );
};


// --- Main DataCatalogView Component ---
const DataCatalogView: React.FC = () => {
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext); // Assuming AIContext provides AI functions/state
    if (!dataContext) throw new Error("DataCatalogView must be within DataProvider");
    if (!aiContext) throw new Error("DataCatalogView must be within AIProvider");

    const { dataCatalogItems } = dataContext;
    const { aiLoading, generateAIResponse } = aiContext; // Assuming these are available from AIContext

    const [enhancedCatalogItems, setEnhancedCatalogItems] = useState<DataCatalogEntry[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [results, setResults] = useState<DataCatalogEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedDataset, setSelectedDataset] = useState<DataCatalogEntry | null>(null);
    const [aiExplanation, setAiExplanation] = useState('');
    const [isExplaining, setIsExplaining] = useState(false);
    const [aiInsights, setAiInsights] = useState<string[]>([]);
    const [isAIAnalyzing, setIsAIAnalyzing] = useState(false);

    // Initialize enhanced catalog items when dataCatalogItems or userProfiles change
    useEffect(() => {
        if (dataCatalogItems.length > 0 && userProfiles.length > 0) {
            const initialEnhancedItems = getEnhancedDataCatalog(dataCatalogItems, userProfiles);
            setEnhancedCatalogItems(initialEnhancedItems);
            // Set initial results to all items if no search term or if searchTerm was empty
            if (!searchTerm) {
                setResults(initialEnhancedItems);
            }
        }
    }, [dataCatalogItems, userProfiles, searchTerm]); // Added searchTerm to trigger re-evaluation if it changes from non-empty to empty

    // Effect to run AI analysis when a dataset is selected
    useEffect(() => {
        if (selectedDataset) {
            setIsAIAnalyzing(true);
            setAiInsights([]); // Clear previous insights
            getAIDataQualityInsights(selectedDataset).then(insights => {
                setAiInsights(insights);
            }).finally(() => {
                setIsAIAnalyzing(false);
            });
        }
    }, [selectedDataset]); // Depend on selectedDataset

    const handleSearch = useCallback(async () => {
        setIsLoading(true);
        setResults([]);
        // Keep selectedDataset as is if we want to retain context after search, or set null:
        // setSelectedDataset(null);
        setAiExplanation('');
        setAiInsights([]);

        try {
            // Using AIContext's generateAIResponse for consistency
            // In a real scenario, this would involve a backend call to an AI search service
            const prompt = `Given the following dataset metadata (name, description, tags, owner, sensitivity, refresh rate) for multiple datasets: ${JSON.stringify(enhancedCatalogItems.map(d => ({ name: d.name, description: d.description, tags: d.tags, owner: d.owner?.name, sensitivity: d.sensitivityLevel, refreshRate: d.refreshRate })))}. Find datasets that best match the query: "${searchTerm}". Return a comma-separated list of EXACT dataset names that are most relevant, with no extra text or explanations. If no specific datasets are found, return 'none'.`;
            const aiSearchResult = await generateAIResponse(prompt, 'gemini-pro');

            if (aiSearchResult.toLowerCase().trim() === 'none' || !aiSearchResult.trim()) {
                // Fallback to keyword search if AI returns nothing or 'none'
                setResults(
                    enhancedCatalogItems.filter(
                        d => d.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             d.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
                             d.owner?.name.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                );
            } else {
                const matchedNames = aiSearchResult.split(',').map(name => name.trim().toLowerCase());
                const filteredResults = enhancedCatalogItems.filter(ds =>
                    matchedNames.includes(ds.name.toLowerCase())
                );
                setResults(filteredResults);
            }
        } catch (error) {
            console.error("AI search failed, falling back to keyword search:", error);
            // Fallback to keyword search on error
            setResults(
                enhancedCatalogItems.filter(
                    d => d.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         d.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         d.owner?.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
            );
        } finally {
            setIsLoading(false);
        }
    }, [searchTerm, enhancedCatalogItems, generateAIResponse]); // Added generateAIResponse to dependencies

    const handleResetSearch = useCallback(() => {
        setSearchTerm("");
        setResults(enhancedCatalogItems); // Show all enhanced items on reset
        setSelectedDataset(null);
        setAiExplanation('');
        setIsExplaining(false);
        setAiInsights([]);
        setIsAIAnalyzing(false);
    }, [enhancedCatalogItems]);

    // Initial search on component mount or whenever enhancedCatalogItems are ready if searchTerm is preset
    useEffect(() => {
        if (enhancedCatalogItems.length > 0 && searchTerm) {
            handleSearch();
        } else if (enhancedCatalogItems.length > 0 && !searchTerm && results.length === 0) {
            // Only set results to all items if they are currently empty and no search term
            setResults(enhancedCatalogItems);
        }
    }, [enhancedCatalogItems, searchTerm, handleSearch, results.length]);


    const explainColumn = async (column: { name: string; type: string; description: string }) => {
        setIsExplaining(true);
        setAiExplanation('');
        try {
            // Using AIContext's generateAIResponse for consistency
            const prompt = `In simple terms, explain what the data column "${column.name}" (type: ${column.type}) with description "${column.description}" likely represents and how it might be used in a financial analytics context. Provide a concise explanation, maximum 3 sentences.`;
            const response = await generateAIResponse(prompt, 'gemini-pro'); // Use gemini-pro for more detailed explanations
            setAiExplanation(response);
        } catch (err) {
            console.error("Failed to get AI explanation:", err);
            setAiExplanation('Could not generate AI explanation at this time.');
        } finally {
            setIsExplaining(false);
        }
    };

    return (
        <AIWrapper> {/* Wrap the entire view with AIWrapper if AIContext depends on it */}
            <div className="space-y-8 p-4 md:p-8 bg-gray-900 min-h-screen text-gray-100 font-sans">
                <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6 text-center">AI-Powered Data Catalog</h2>
                <p className="text-gray-400 text-lg text-center max-w-3xl mx-auto mb-10">
                    Discover, understand, and leverage your data assets with intelligent search, AI-driven insights,
                    and detailed metadata.
                </p>

                <DataCatalogFilter
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    onSearch={handleSearch}
                    isLoading={isLoading || aiLoading} // Include AI loading for overall search status
                    onReset={handleResetSearch}
                />

                <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                    <DataCatalogResultsList
                        results={results}
                        selectedDataset={selectedDataset}
                        setSelectedDataset={setSelectedDataset}
                        isLoading={isLoading}
                    />
                    <div className="md:col-span-3">
                        <DataCatalogItemDetail
                            selectedDataset={selectedDataset}
                            explainColumn={explainColumn}
                            aiExplanation={aiExplanation}
                            isExplaining={isExplaining || aiLoading} // Include AI loading for column explanation
                            aiInsights={aiInsights}
                            isAIAnalyzing={isAIAnalyzing}
                        />
                    </div>
                </div>

                {/* Potentially add DynamicKpiLoader or other global AI features here */}
                {/* <DynamicKpiLoader /> */}
                <GlobalChatbot />
            </div>
        </AIWrapper>
    );
};

export default DataCatalogView;
```