// components/views/megadashboard/analytics/RiskScoringView.tsx
import React, { useState, useMemo, useContext, useEffect } from 'react';
import Card from '../../../Card';
// NEW: General purpose components for dashboard layout and AI interactions
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import ViewAnalyticsPreview from '../../../analytics/ViewAnalyticsPreview'; // NEW

import {
    RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend // Added for historical trends
} from 'recharts';
import { GoogleGenAI } from "@google/genai";
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext'; // NEW: AIContext import

// KEEP EXISTING IMPORT as per instruction
import type { RiskProfile } from '../../../../types';

// NEW: More granular type imports based on the provided directory tree
import type { RiskScore, RiskFactorName } from '../../../../types/models/credit/risk-score';
import type { MLModel } from '../../../../types/models/ai/ml-model';
import type { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import type { FraudCase } from '../../../../types/models/corporate/fraud-case';
import type { AuditTrail } from '../../../../types/models/audit/audit-trail';
import type { ComplianceCase } from '../../../../types/models/corporate/compliance-case';
import type { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import type { AIInsight } from '../../../../types/models/ai/ai-insight';

// NEW: Data imports from the provided directory tree
import { riskScores as allRiskScoresData } from '../../../../data/megadashboard/analytics/riskScores';
import { predictiveModels } from '../../../../data/megadashboard/analytics/predictiveModels';
import { anomalies } from '../../../../data/anomalies';
import { fraudCases } from '../../../../data/fraudCases';
import { auditTrails } from '../../../../data/admin/auditTrails';
import { complianceCases } from '../../../../data/complianceCases';
import { mlModels as allMlModels } from '../../../../data/mlModels';


// Helper function for generating mock historical data, exported as top-level feature
export const generateMockHistoricalData = (baseScore: number, months: number = 6): { date: string; score: number }[] => {
    const data = [];
    let currentScore = baseScore;
    for (let i = months - 1; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        // Simulate fluctuations, ensuring scores stay within 0-100
        currentScore = Math.max(0, Math.min(100, currentScore + (Math.random() - 0.5) * 15));
        data.push({ date: date.toISOString().split('T')[0], score: Math.round(currentScore) });
    }
    return data;
};

// Define a map for risk factor descriptions for better UI detail
export const RISK_FACTOR_DESCRIPTIONS: Record<RiskFactorName, string> = {
    transaction: "Assesses risk based on transaction volume, frequency, value, and unusual patterns identified by financial analytics systems.",
    identity: "Evaluates risk associated with identity verification, fraud history, data integrity, and potential impersonation attempts.",
    behavioral: "Analyzes user or entity behavior for deviations from normal patterns, including login anomalies, unusual requests, or atypical financial activities.",
    network: "Measures risk originating from connections within a network, supply chain, third-party integrations, or digital ecosystem vulnerabilities.",
    compliance: "Risk related to adherence to regulatory requirements, internal policies, legal frameworks, and potential for fines or penalties.",
    operational: "Risk associated with internal processes, systems, human error, infrastructure failures, and business continuity disruptions."
};

// Define some static recommendations for risk mitigation
export const RISK_MITIGATION_RECOMMENDATIONS = [
    "Implement multi-factor authentication for all high-value transactions and sensitive data access points.",
    "Deploy real-time anomaly detection systems to identify and alert on unusual behavioral patterns instantly.",
    "Conduct regular security audits and penetration testing on all connected systems and third-party integrations.",
    "Establish clear compliance protocols and provide continuous training to employees on regulatory changes and best practices.",
    "Develop and routinely test incident response plans for operational disruptions and cyber-attacks.",
    "Enhance customer due diligence (CDD) and know-your-customer (KYC) processes to strengthen identity verification.",
    "Utilize AI-driven predictive models to anticipate potential risks before they manifest into critical issues."
];

// Main RiskScoringView component, exported as top-level feature
export const RiskScoringView: React.FC = () => {
    const dataContext = useContext(DataContext);
    // const aiContext = useContext(AIContext); // Could be used for dispatching AI commands or broader state

    if (!dataContext) throw new Error("RiskScoringView must be within DataProvider");
    // if (!aiContext) throw new Error("RiskScoringView must be within AIProvider");

    // Using `riskProfiles` from context, assuming it aligns with `RiskScore` type
    const { riskProfiles } = dataContext;

    const [selectedProfile, setSelectedProfile] = useState<RiskScore | null>(riskProfiles[1] as RiskScore || null);
    const [aiSummary, setAiSummary] = useState('');
    const [isLoadingAI, setIsLoadingAI] = useState(false);
    const [historicalRiskData, setHistoricalRiskData] = useState<{ date: string; score: number }[]>([]);
    const [relatedAnomalies, setRelatedAnomalies] = useState<FinancialAnomaly[]>([]);
    const [relatedFraudCases, setRelatedFraudCases] = useState<FraudCase[]>([]);
    const [predictiveRiskOutput, setPredictiveRiskOutput] = useState('');
    const [aiGeneratedInsights, setAiGeneratedInsights] = useState<AIInsight[]>([]);
    const [isPredicting, setIsPredicting] = useState(false);

    // Memoized data for the Radar Chart
    const radarChartData = useMemo(() => {
        if (!selectedProfile) return [];
        return Object.entries(selectedProfile.factors).map(([name, value]) => ({
            subject: name.charAt(0).toUpperCase() + name.slice(1),
            score: value,
            fullMark: 100,
        }));
    }, [selectedProfile]);

    // Function to generate AI summary and detailed insights for a selected risk profile
    const generateSummaryAndInsights = async (profile: RiskScore) => {
        setSelectedProfile(profile);
        setIsLoadingAI(true);
        setAiSummary('');
        setPredictiveRiskOutput('');
        setAiGeneratedInsights([]);

        // Filter related data based on selected profile ID or associated entities
        setRelatedAnomalies(anomalies.filter(a => a.entityId === profile.id || profile.associatedEntities?.includes(a.entityId)));
        setRelatedFraudCases(fraudCases.filter(f => f.entityId === profile.id || profile.associatedEntities?.includes(f.entityId)));
        
        // Use existing historical data if available, otherwise generate mock data
        setHistoricalRiskData(profile.historicalScores && profile.historicalScores.length > 0 ? profile.historicalScores : generateMockHistoricalData(profile.overallScore));

        try {
            // Using a more robust API key environment variable for Vite
            const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GOOGLE_AI_API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-pro' }); // Using gemini-pro for richer content

            // 1. Generate concise overall AI summary
            const summaryPrompt = `You are a highly skilled risk analyst AI. Analyze the following risk profile for "${profile.name}" (Type: ${profile.type}, ID: ${profile.id}).
            Overall Risk Score: ${profile.overallScore}.
            Detailed Factors:
            ${Object.entries(profile.factors).map(([key, value]) => `${key.charAt(0).toUpperCase() + key.slice(1)} Risk: ${value}`).join(', ')}.
            Based on these details, provide a concise summary of the key risk drivers, potential impacts, and a very brief high-level recommendation in 2-3 sentences.`;

            const summaryResult = await model.generateContent(summaryPrompt);
            const summaryResponse = await summaryResult.response;
            setAiSummary(summaryResponse.text);

            // 2. Generate detailed AI Insights as structured data
            const insightsPrompt = `Generate 3 actionable AI insights for the risk profile of "${profile.name}" (Overall Risk Score: ${profile.overallScore}, Factors: ${JSON.stringify(profile.factors)}). Each insight should include a title, a detailed description (2-3 sentences), and a severity level ('Low'|'Medium'|'High'). Focus on specific risk areas. Format strictly as a JSON array of objects: [{title: string, description: string, severity: 'Low'|'Medium'|'High'}].`;
            const insightsResult = await model.generateContent(insightsPrompt);
            const insightsResponse = await insightsResult.response;
            
            try {
                // Attempt to robustly parse JSON, handling potential extraneous text from the AI
                const jsonMatch = insightsResponse.text.match(/\[.*\]/s);
                if (jsonMatch && jsonMatch[0]) {
                    const parsedInsights: AIInsight[] = JSON.parse(jsonMatch[0]);
                    setAiGeneratedInsights(parsedInsights);
                } else {
                    console.warn("AI did not return a parsable JSON array for insights:", insightsResponse.text);
                    setAiGeneratedInsights([{ title: "AI Insight Generation Failed", description: "The AI could not generate insights in the expected JSON format. Please try again.", severity: "Medium" }]);
                }
            } catch (jsonErr) {
                console.error("Failed to parse AI insights JSON:", jsonErr, insightsResponse.text);
                setAiGeneratedInsights([{ title: "AI Insight Error", description: "An error occurred while processing AI insights. Check console for details.", severity: "High" }]);
            }

            // 3. Perform predictive risk assessment
            await performPredictiveAnalysis(profile, model);

        } catch (err) {
            console.error("Error generating AI content:", err);
            setAiSummary('Failed to generate AI summary due to an error.');
            setAiGeneratedInsights([{ title: "AI System Offline", description: "Could not connect to AI services for detailed insights.", severity: "High" }]);
            setPredictiveRiskOutput('Failed to perform predictive analysis due to an error.');
        } finally {
            setIsLoadingAI(false);
        }
    };

    // Function to simulate predictive risk assessment using a relevant ML model
    const performPredictiveAnalysis = async (profile: RiskScore, aiModel: any) => {
        setIsPredicting(true);
        try {
            // Find a relevant active predictive model or default to the first one
            const relevantModel = allMlModels.find(m => m.name.includes('Risk Prediction') && m.status === 'Active') || predictiveModels[0];
            if (!relevantModel) {
                setPredictiveRiskOutput("No active predictive model found for risk assessment in data sources.");
                return;
            }

            const predictionPrompt = `Based on the risk profile of "${profile.name}" (Overall Score: ${profile.overallScore}, Factors: ${JSON.stringify(profile.factors)}), and considering a predictive model like "${relevantModel.name}" (description: ${relevantModel.description}), provide a hypothetical prediction of their risk score trend in the next 30 days. Specifically, state if the risk is likely to increase, decrease, or remain stable, and provide a brief, plausible justification (1-2 sentences).`;

            const result = await aiModel.generateContent(predictionPrompt);
            const response = await result.response;
            setPredictiveRiskOutput(`Using Model: ${relevantModel.name}. Outlook: ${response.text}`);
        } catch (err) {
            console.error("Error during predictive analysis:", err);
            setPredictiveRiskOutput("Failed to perform predictive analysis using AI model.");
        } finally {
            setIsPredicting(false);
        }
    };

    // Effect to load initial data or when `riskProfiles` changes
    useEffect(() => {
        if (!selectedProfile && riskProfiles.length > 0) {
            generateSummaryAndInsights(riskProfiles[0] as RiskScore);
        } else if (selectedProfile) {
             // Re-run analysis if selected profile already exists (e.g., if data context reloads)
             generateSummaryAndInsights(selectedProfile);
        }
    }, [riskProfiles]); // Depend on riskProfiles to re-initiate if they change

    // Define a sample Dynamic KPI for the AIDynamicKpiButton
    const highRiskEntitiesKpi: DynamicKpi = {
        id: 'kri-high-risk-count',
        name: 'High-Risk Entities',
        value: riskProfiles.filter(p => p.overallScore >= 75).length,
        unit: 'entities',
        change: Math.floor(Math.random() * 5) - 2, // Random change for demo
        changeType: Math.random() > 0.5 ? 'increase' : 'decrease',
        description: 'Number of entities with an overall risk score of 75 or higher.',
        trend: [65, 68, 70, 72, 75, 77, 79].map(score => score + Math.floor(Math.random() * 10 - 5)), // Mock trend
    };

    return (
        <div className="space-y-6 p-4 md:p-6 bg-gray-900 min-h-screen text-gray-100">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-8">Comprehensive Risk Scoring Dashboard</h1>

            {/* Section 1: Entity Risk Scores & Radar Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                     <Card title="Entities & Their Risk Scores" className="h-full">
                         <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Entity Name</th>
                                        <th scope="col" className="px-6 py-3">Type</th>
                                        <th scope="col" className="px-6 py-3">Overall Score</th>
                                        <th scope="col" className="px-6 py-3">Last Updated</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {riskProfiles.map(p => (
                                        <tr key={p.id} onClick={() => generateSummaryAndInsights(p as RiskScore)} className={`border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer ${selectedProfile?.id === p.id ? 'bg-cyan-500/10' : ''}`}>
                                            <td className="px-6 py-4 font-medium text-white">{p.name}</td>
                                            <td className="px-6 py-4">{p.type}</td>
                                            <td className="px-6 py-4 font-mono font-bold" style={{color: p.overallScore > 75 ? '#ef4444' : p.overallScore > 50 ? '#f59e0b' : '#10b981'}}>{p.overallScore}</td>
                                            <td className="px-6 py-4">{new Date(p.lastUpdated).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card title={selectedProfile ? `Detailed Analysis: ${selectedProfile.name}` : 'Select an Entity for Details'} className="h-full flex flex-col">
                         {selectedProfile ? (
                            <>
                            <ResponsiveContainer width="100%" height={200} className="mb-4">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarChartData}>
                                    <PolarGrid stroke="#4a5568" />
                                    <PolarAngleAxis dataKey="subject" fontSize={12} stroke="#a0aec0" />
                                    <Radar name={selectedProfile.name} dataKey="score" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.6} />
                                    <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '5px' }} itemStyle={{ color: '#fff' }} />
                                </RadarChart>
                            </ResponsiveContainer>
                            <div className="mt-2 flex-grow overflow-y-auto">
                                <h4 className="font-semibold text-cyan-300 mb-2">AI Summary:</h4>
                                {isLoadingAI ? <DynamicKpiLoader /> : <p className="text-sm text-gray-300 italic">{aiSummary || 'No AI summary available. Select an entity or wait for analysis.'}</p>}

                                <div className="mt-4">
                                    <AIDynamicKpiButton kpi={highRiskEntitiesKpi} onKpiAction={() => alert(`Initiating action for: ${highRiskEntitiesKpi.description}`)} />
                                </div>
                            </div>
                            </>
                         ) : <div className="h-full flex items-center justify-center text-gray-500">Select an entity from the table to view its detailed risk profile and AI analysis.</div>}
                    </Card>
                </div>
            </div>

            {/* Section 2: Risk Factor Breakdown */}
            {selectedProfile && (
                <Card title={`Risk Factor Breakdown for ${selectedProfile.name}`}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(selectedProfile.factors).map(([factorName, score]) => (
                            <DashboardTile
                                key={factorName}
                                title={`${factorName.charAt(0).toUpperCase() + factorName.slice(1)} Risk`}
                                value={score}
                                unit="/100"
                                description={RISK_FACTOR_DESCRIPTIONS[factorName as RiskFactorName] || "No description available."}
                                valueColor={score >= 75 ? 'text-red-400' : score >= 50 ? 'text-yellow-400' : 'text-green-400'}
                            />
                        ))}
                    </div>
                </Card>
            )}

            {/* Section 3: Historical Risk Trends */}
            {selectedProfile && historicalRiskData.length > 1 && ( // Need at least 2 points for a trend
                <Card title={`Historical Risk Trend for ${selectedProfile.name}`}>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={historicalRiskData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                            <XAxis dataKey="date" stroke="#a0aec0" tickFormatter={(tick) => new Date(tick).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })} />
                            <YAxis stroke="#a0aec0" domain={[0, 100]} />
                            <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '5px' }} itemStyle={{ color: '#fff' }} />
                            <Legend />
                            <Line type="monotone" dataKey="score" stroke="#8884d8" activeDot={{ r: 8 }} name="Overall Risk Score" />
                        </LineChart>
                    </ResponsiveContainer>
                    <p className="text-sm text-gray-400 mt-2">Historical data over the last few months (mock data if not available).</p>
                </Card>
            )}

            {/* Section 4: AI Driven Risk Insights & Predictive Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="AI Driven Insights" className="h-full">
                    {isLoadingAI && aiGeneratedInsights.length === 0 ? <DynamicKpiLoader /> : (
                        aiGeneratedInsights.length > 0 ? (
                            <AIInsights insights={aiGeneratedInsights} />
                        ) : (
                            <p className="text-sm text-gray-400">No detailed AI insights generated for the selected entity.</p>
                        )
                    )}
                </Card>

                <Card title="Predictive Risk Assessment" className="h-full">
                    <h4 className="font-semibold text-cyan-300 mb-2">Future Risk Outlook:</h4>
                    {isPredicting ? (
                        <DynamicKpiLoader />
                    ) : (
                        predictiveRiskOutput ? (
                            <p className="text-sm text-gray-300 italic">{predictiveRiskOutput}</p>
                        ) : (
                            <p className="text-sm text-gray-400">Select an entity to generate a predictive risk assessment.</p>
                        )
                    )}
                    <div className="mt-6">
                        <h4 className="font-semibold text-cyan-300 mb-2">Relevant Predictive Models:</h4>
                        <ul className="list-disc list-inside text-sm text-gray-400 space-y-1">
                            {predictiveModels.slice(0, 3).map(model => ( // Show a few sample models
                                <li key={model.id}>{model.name} ({model.version}) - <span className={`font-medium ${model.status === 'Active' ? 'text-green-500' : 'text-yellow-500'}`}>{model.status}</span></li>
                            ))}
                            {predictiveModels.length === 0 && <li className="text-gray-500">No predictive models found.</li>}
                        </ul>
                    </div>
                </Card>
            </div>

            {/* Section 5: Related Anomalies & Fraud Cases */}
            {(relatedAnomalies.length > 0 || relatedFraudCases.length > 0) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {relatedAnomalies.length > 0 ? (
                        <Card title={`Recent Anomalies for ${selectedProfile?.name || 'Entity'}`}>
                            <ul className="space-y-3 text-sm">
                                {relatedAnomalies.slice(0, 5).map(anomaly => (
                                    <li key={anomaly.id} className="p-3 bg-gray-800 rounded-md border border-gray-700">
                                        <div className="flex justify-between items-center">
                                            <span className="font-medium text-white">{anomaly.type} Anomaly</span>
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${anomaly.severity === 'High' ? 'bg-red-900 text-red-300' : anomaly.severity === 'Medium' ? 'bg-yellow-900 text-yellow-300' : 'bg-green-900 text-green-300'}`}>
                                                {anomaly.severity}
                                            </span>
                                        </div>
                                        <p className="text-gray-400 mt-1 truncate">{anomaly.description}</p>
                                        <p className="text-xs text-gray-500 mt-1">Detected: {new Date(anomaly.timestamp).toLocaleDateString()}</p>
                                    </li>
                                ))}
                                {relatedAnomalies.length > 5 && <li className="text-center text-gray-500 mt-2">... {relatedAnomalies.length - 5} more anomalies</li>}
                            </ul>
                        </Card>
                    ) : (
                        <Card title={`Recent Anomalies for ${selectedProfile?.name || 'Entity'}`}>
                            <p className="text-sm text-gray-400">No recent anomalies detected for this entity.</p>
                        </Card>
                    )}
                    {relatedFraudCases.length > 0 ? (
                        <Card title={`Associated Fraud Cases for ${selectedProfile?.name || 'Entity'}`}>
                             <ul className="space-y-3 text-sm">
                                {relatedFraudCases.slice(0, 5).map(fraud => (
                                    <li key={fraud.id} className="p-3 bg-gray-800 rounded-md border border-gray-700">
                                        <div className="flex justify-between items-center">
                                            <span className="font-medium text-white">{fraud.type} Case</span>
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${fraud.status === 'Open' ? 'bg-red-900 text-red-300' : 'bg-green-900 text-green-300'}`}>
                                                {fraud.status}
                                            </span>
                                        </div>
                                        <p className="text-gray-400 mt-1 truncate">{fraud.description}</p>
                                        <p className="text-xs text-gray-500 mt-1">Reported: {new Date(fraud.reportedDate).toLocaleDateString()}</p>
                                    </li>
                                ))}
                                {relatedFraudCases.length > 5 && <li className="text-center text-gray-500 mt-2">... {relatedFraudCases.length - 5} more fraud cases</li>}
                            </ul>
                        </Card>
                    ) : (
                        <Card title={`Associated Fraud Cases for ${selectedProfile?.name || 'Entity'}`}>
                            <p className="text-sm text-gray-400">No associated fraud cases found for this entity.</p>
                        </Card>
                    )}
                </div>
            )}

            {/* Section 6: Compliance & Audit Status */}
            {selectedProfile && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title={`Compliance Status for ${selectedProfile.name}`}>
                        <ul className="space-y-2 text-sm text-gray-300">
                            {(complianceCases.filter(c => c.entityId === selectedProfile.id).slice(0, 3) || []).map((c, index) => (
                                <li key={c.id} className="flex justify-between items-center p-2 bg-gray-800 rounded-md">
                                    <span>{c.description}</span>
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.status === 'In Progress' ? 'bg-yellow-900 text-yellow-300' : c.status === 'Closed - Compliant' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                                        {c.status}
                                    </span>
                                </li>
                            ))}
                            {complianceCases.filter(c => c.entityId === selectedProfile.id).length === 0 && <p className="text-sm text-gray-400">No specific compliance cases found for this entity.</p>}
                            {/* Example of a general compliance statement */}
                            <li className="flex justify-between items-center p-2 bg-gray-800 rounded-md mt-2">
                                <span>Overall Regulatory Adherence</span>
                                <span className="text-green-500 font-semibold">Good</span>
                            </li>
                        </ul>
                    </Card>
                    <Card title={`Recent Audit Logs for ${selectedProfile.name}`}>
                        <ul className="space-y-2 text-sm text-gray-300">
                            {(auditTrails.filter(a => a.userId === selectedProfile.id || a.entityId === selectedProfile.id).slice(0, 3) || []).map((log, index) => (
                                <li key={log.id} className="flex justify-between items-center p-2 bg-gray-800 rounded-md">
                                    <span>{log.action} on {log.resourceType}</span>
                                    <span className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleDateString()}</span>
                                </li>
                            ))}
                            {auditTrails.filter(a => a.userId === selectedProfile.id || a.entityId === selectedProfile.id).length === 0 && <p className="text-sm text-gray-400">No recent audit activity found for this entity.</p>}
                        </ul>
                    </Card>
                </div>
            )}

            {/* Section 7: Risk Mitigation Recommendations */}
            {selectedProfile && (
                <Card title="Risk Mitigation Recommendations">
                    <ul className="list-disc list-inside text-gray-300 space-y-2">
                        {RISK_MITIGATION_RECOMMENDATIONS.map((rec, index) => (
                            <li key={index}>{rec}</li>
                        ))}
                    </ul>
                </Card>
            )}

            {/* NEW: Related Analytics Previews - demonstrating interaction with other parts of the megadashboard */}
            <h3 className="text-2xl font-bold text-white mt-8 mb-4 tracking-wide">Related Megadashboard Analytics</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <ViewAnalyticsPreview
                    title="Data Catalog Explorer"
                    description="Explore the underlying data sources and schemas contributing to risk models and analytics."
                    link="/megadashboard/analytics/data-catalog"
                />
                <ViewAnalyticsPreview
                    title="Data Lakes Overview"
                    description="Access raw and processed data in the data lakes for deeper, ad-hoc risk investigations."
                    link="/megadashboard/analytics/data-lakes"
                />
                <ViewAnalyticsPreview
                    title="Sentiment Analysis Link"
                    description="Analyze public and internal sentiment data to identify potential reputational or behavioral risks."
                    link="/megadashboard/analytics/sentiment-analysis"
                />
            </div>
        </div>
    );
};

export default RiskScoringView;