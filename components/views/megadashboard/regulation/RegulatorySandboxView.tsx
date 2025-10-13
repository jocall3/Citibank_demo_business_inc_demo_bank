import React, { useContext, useState, useEffect, useCallback } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI } from "@google/genai"; // Retaining existing import as per instruction
import DashboardTile from '../../../DashboardTile'; // New import
import AIInsights from '../../../AIInsights'; // New import
import AIDynamicKpiButton from '../../../AIDynamicKpiButton'; // New import
import ModalView from '../../../ModalView'; // New import for general modal use
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi'; // New import
import { AiInsight } from '../../../../types/models/ai/ai-insight'; // New import
import { Notification } from '../../../../types/models/system/notification'; // New import

// --- New Interfaces/Types ---
interface RegulatorySandboxExperiment {
    id: string;
    name: string;
    description: string;
    status: 'Active' | 'Pending Approval' | 'Completed' | 'Rejected' | 'Monitoring';
    stage: 'Ideation' | 'Prototype' | 'Testing' | 'Deployment Prep';
    startDate: string; // ISO date string
    endDate?: string; // ISO date string
    riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
    owner: string;
    regulatoryImpactSummary?: string; // AI generated summary
    complianceScore?: number; // 0-100
    expectedCompletion: string; // ISO date string
    kpis: {
        date: string;
        transactionsProcessed?: number;
        fraudDetections?: number;
        approvalRate?: number;
        avgLatencyMs?: number;
    }[];
    associatedRegulations: string[];
    potentialIssues?: ComplianceIssue[]; // Aggregated issues
}

interface ComplianceIssue {
    id: string;
    experimentId: string;
    description: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    status: 'Open' | 'Resolved' | 'Under Review';
    detectedDate: string;
    resolutionDate?: string;
    regulatoryArticle: string;
    proposedRemedy?: string;
    aiAnalysis?: string; // AI-generated analysis of the issue
}

interface SandboxAuditLogEntry {
    id: string;
    timestamp: string;
    userId: string;
    action: string;
    experimentId?: string;
    details: string;
}

// --- Mock Data for Regulatory Sandbox ---
const mockRegulatorySandboxExperiments: RegulatorySandboxExperiment[] = [
    {
        id: 'rsx-001',
        name: 'P2P Cross-Border Payments (UK-EU)',
        description: 'Testing a new P2P payment feature enabling instant cross-border transfers between UK and EU users, leveraging blockchain technology for reconciliation.',
        status: 'Active',
        stage: 'Testing',
        startDate: '2023-01-15',
        expectedCompletion: '2024-06-30',
        riskLevel: 'High',
        owner: 'Alice Johnson',
        regulatoryImpactSummary: 'Potential impact on PSD2, AMLD5, and local payment regulations. Requires robust KYC/AML and data privacy controls.',
        complianceScore: 85,
        kpis: [
            { date: '2023-03-01', transactionsProcessed: 1200, fraudDetections: 5, approvalRate: 98.5, avgLatencyMs: 150 },
            { date: '2023-04-01', transactionsProcessed: 1500, fraudDetections: 7, approvalRate: 98.2, avgLatencyMs: 140 },
        ],
        associatedRegulations: ['PSD2', 'AMLD5', 'GDPR', 'FCA Regs'],
    },
    {
        id: 'rsx-002',
        name: 'AI-Powered Robo-Advisor for Micro-Investments',
        description: 'Developing and testing an AI-driven robo-advisor platform designed for retail micro-investment portfolios, providing personalized financial advice.',
        status: 'Monitoring',
        stage: 'Deployment Prep',
        startDate: '2022-11-01',
        endDate: '2024-03-15',
        expectedCompletion: '2024-05-01',
        riskLevel: 'Medium',
        owner: 'Bob Williams',
        regulatoryImpactSummary: 'Implications for MiFID II, investor protection, and AI ethics guidelines. Suitability assessment and transparency are key.',
        complianceScore: 92,
        kpis: [
            { date: '2023-03-01', transactionsProcessed: 800, fraudDetections: 1, approvalRate: 99.9, avgLatencyMs: 80 },
            { date: '2023-04-01', transactionsProcessed: 950, fraudDetections: 0, approvalRate: 99.8, avgLatencyMs: 75 },
        ],
        associatedRegulations: ['MiFID II', 'FCA CONC', 'AI Act (draft)'],
    },
    {
        id: 'rsx-003',
        name: 'Decentralized Identity Verification for Onboarding',
        description: 'Pilot of a new decentralized identity (DID) verification system to streamline customer onboarding while enhancing data privacy and security.',
        status: 'Pending Approval',
        stage: 'Ideation',
        startDate: '2024-04-01',
        expectedCompletion: '2025-01-31',
        riskLevel: 'High',
        owner: 'Carol White',
        regulatoryImpactSummary: 'Significant impact on KYC/AML, data protection (GDPR, CCPA), and digital identity standards. Regulatory acceptance is crucial.',
        associatedRegulations: ['AMLD6', 'GDPR', 'eIDAS'],
    },
];

const mockComplianceIssues: ComplianceIssue[] = [
    {
        id: 'issue-001',
        experimentId: 'rsx-001',
        description: 'Cross-border transaction data logging inconsistencies observed, potential GDPR violation.',
        severity: 'High',
        status: 'Open',
        detectedDate: '2024-03-20',
        regulatoryArticle: 'GDPR Article 5, 30',
        aiAnalysis: 'AI detected anomalies in data retention policies not aligning with specified regional regulations. Suggests review of data flow architecture and logging mechanisms.',
    },
    {
        id: 'issue-002',
        experimentId: 'rsx-002',
        description: 'AI robo-advisor disclosure language is unclear regarding investment risks.',
        severity: 'Medium',
        status: 'Under Review',
        detectedDate: '2024-02-10',
        regulatoryArticle: 'MiFID II Article 24',
        aiAnalysis: 'AI identified ambiguous phrasing in risk disclaimers, potentially leading to misinterpretation by retail investors. Recommends simplifying language and providing clear examples.',
    },
];

const mockAuditLogs: SandboxAuditLogEntry[] = [
    {
        id: 'log-001',
        timestamp: '2024-04-10T10:00:00Z',
        userId: 'admin_123',
        action: 'Experiment Created',
        experimentId: 'rsx-003',
        details: 'New experiment "Decentralized Identity Verification for Onboarding" submitted by Carol White.',
    },
    {
        id: 'log-002',
        timestamp: '2024-04-09T15:30:00Z',
        userId: 'alice_j',
        action: 'Experiment Status Update',
        experimentId: 'rsx-001',
        details: 'Status updated from "Prototype" to "Testing".',
    },
    {
        id: 'log-003',
        timestamp: '2024-04-08T09:15:00Z',
        userId: 'bob_w',
        action: 'Compliance Issue Added',
        experimentId: 'rsx-002',
        details: 'Issue "AI robo-advisor disclosure language is unclear" added by Bob Williams.',
    },
];

const mockAiInsights: AiInsight[] = [
    {
        id: 'ai-insight-rs-001',
        title: 'Emerging Regulatory Landscape for AI in Finance',
        summary: 'Analysis indicates an accelerating trend in regulatory frameworks targeting AI applications in financial services, particularly concerning ethics, transparency, and consumer protection. Proactive compliance strategies are advised for AI-powered sandbox experiments.',
        type: 'Regulatory Trend',
        timestamp: '2024-04-11T09:00:00Z',
        source: 'AI Compliance Engine',
        relatedEntities: ['AI-Powered Robo-Advisor for Micro-Investments'],
        actionableRecommendations: ['Integrate AI ethics review into all stages of sandbox experiments.', 'Develop robust explainability frameworks for AI models.', 'Monitor EU AI Act developments closely.']
    },
    {
        id: 'ai-insight-rs-002',
        title: 'Cross-Border Data Flow Challenges Post-Brexit',
        summary: 'Identified increasing complexities and legal uncertainties surrounding cross-border data transfers between UK and EU for financial services. This poses a significant risk for the P2P Cross-Border Payments experiment.',
        type: 'Risk Alert',
        timestamp: '2024-04-10T14:30:00Z',
        source: 'AI Risk Engine',
        relatedEntities: ['P2P Cross-Border Payments (UK-EU)'],
        actionableRecommendations: ['Consult with legal counsel on latest data adequacy agreements.', 'Explore data localization options or anonymization techniques.', 'Ensure explicit user consent for data transfer.']
    }
];

// --- AI Prompts ---
const AI_PROMPT_TEMPLATE = {
    TEST_PLAN: (prompt: string) => `You are a compliance AI expert. Create a detailed test plan for a regulatory sandbox experiment. Experiment: "${prompt}". Include:
    1. Objectives: What regulatory aspects are being tested?
    2. Scope: Which regulations, markets, and user groups are involved?
    3. Test Scenarios: Specific actions to test compliance and potential breaches.
    4. Data Requirements: What data needs to be collected during testing?
    5. Key Success Metrics: How will regulatory compliance and operational readiness be measured?
    6. Potential Risks & Mitigations: Regulatory, operational, and reputational risks.
    7. Reporting Structure: How often and to whom should results be reported?
    Format as a structured markdown document.`,
    COMPLIANCE_ANALYSIS: (experiment: RegulatorySandboxExperiment) => `You are a regulatory compliance AI. Analyze the following regulatory sandbox experiment for potential compliance issues.
    Experiment Name: ${experiment.name}
    Description: ${experiment.description}
    Risk Level: ${experiment.riskLevel}
    Associated Regulations: ${experiment.associatedRegulations.join(', ')}
    Current KPIs (latest): Transactions Processed: ${experiment.kpis.at(-1)?.transactionsProcessed}, Fraud Detections: ${experiment.kpis.at(-1)?.fraudDetections}, Approval Rate: ${experiment.kpis.at(-1)?.approvalRate}%, Avg Latency: ${experiment.kpis.at(-1)?.avgLatencyMs}ms.
    Summarize potential compliance risks and suggest areas for deeper investigation, referencing relevant regulatory articles where possible.
    `,
    RISK_ASSESSMENT: (experiment: RegulatorySandboxExperiment) => `You are a risk management AI. Based on the following regulatory sandbox experiment, identify and categorize key regulatory, operational, and reputational risks.
    Experiment Name: ${experiment.name}
    Description: ${experiment.description}
    Status: ${experiment.status}
    Stage: ${experiment.stage}
    Risk Level (self-declared): ${experiment.riskLevel}
    Associated Regulations: ${experiment.associatedRegulations.join(', ')}
    Current KPIs (latest): Transactions Processed: ${experiment.kpis.at(-1)?.transactionsProcessed}, Fraud Detections: ${experiment.kpis.at(-1)?.fraudDetections}, Approval Rate: ${experiment.kpis.at(-1)?.approvalRate}%, Avg Latency: ${experiment.kpis.at(-1)?.avgLatencyMs}ms.
    Current Compliance Score: ${experiment.complianceScore || 'N/A'}
    Generate a risk report including:
    1. Identified Risks (categorized: Regulatory, Operational, Reputational)
    2. Potential Impact for each risk
    3. Likelihood for each risk (Low/Medium/High)
    4. Recommended Mitigations
    Format as a structured markdown document.`,
    ISSUE_REMEDY: (issue: ComplianceIssue) => `You are a regulatory compliance AI. For the following compliance issue, propose a remedy plan and provide an AI-generated analysis.
    Issue ID: ${issue.id}
    Experiment ID: ${issue.experimentId}
    Description: ${issue.description}
    Severity: ${issue.severity}
    Status: ${issue.status}
    Regulatory Article: ${issue.regulatoryArticle}
    Generate:
    1. AI Analysis: A detailed explanation of the issue and its root causes.
    2. Proposed Remedy Steps: A step-by-step plan to resolve the issue, including responsible parties and expected outcomes.
    Format as a structured markdown document.`,
};

const RegulatorySandboxView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("RegulatorySandboxView must be within DataProvider");
    
    // Using destructured assignments from context for easier access, adding new ones
    const {
        sandboxExperiments: contextSandboxExperiments, // Renaming to avoid conflict with local mock data
        // Other context data can be used here if needed, e.g., context.complianceCases, context.auditTrails
    } = context;

    // --- State Management ---
    const [localSandboxExperiments, setLocalSandboxExperiments] = useState<RegulatorySandboxExperiment[]>(
        contextSandboxExperiments || mockRegulatorySandboxExperiments
    );
    const [localComplianceIssues, setLocalComplianceIssues] = useState<ComplianceIssue[]>(
        mockComplianceIssues // For now, using mock issues specific to sandbox
    );
    const [localAuditLogs, setLocalAuditLogs] = useState<SandboxAuditLogEntry[]>(
        mockAuditLogs // For now, using mock audit logs specific to sandbox
    );

    const [isPlannerOpen, setPlannerOpen] = useState(false); // Retained from original
    const [isAIAssistantOpen, setAIAssistantOpen] = useState(false);
    const [aiAssistantMode, setAiAssistantMode] = useState<'plan' | 'compliance' | 'risk' | 'remedy'>('plan');
    const [prompt, setPrompt] = useState("Testing a new P2P payment feature in the UK market.");
    const [aiResponse, setAiResponse] = useState(''); // General AI response for different modes
    const [isLoading, setIsLoading] = useState(false);
    const [selectedExperiment, setSelectedExperiment] = useState<RegulatorySandboxExperiment | null>(null);
    const [selectedIssue, setSelectedIssue] = useState<ComplianceIssue | null>(null);

    // --- KPIs for Regulatory Sandbox ---
    const [totalActiveExperiments, setTotalActiveExperiments] = useState(0);
    const [avgComplianceScore, setAvgComplianceScore] = useState(0);
    const [pendingApprovals, setPendingApprovals] = useState(0);
    const [openHighSeverityIssues, setOpenHighSeverityIssues] = useState(0);

    // AI Initialization - Using the existing GoogleGenAI import as per instruction
    const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
    // Assuming ai.models.generateContent works directly with the imported GoogleGenAI
    const generativeModel = ai.models; // Using models directly as per original code structure

    // --- AI Interaction Functions ---

    const handleGenerateAIResponse = useCallback(async (mode: 'plan' | 'compliance' | 'risk' | 'remedy', input: string | RegulatorySandboxExperiment | ComplianceIssue) => {
        setIsLoading(true);
        setAiResponse('');
        let fullPrompt = '';

        try {
            switch (mode) {
                case 'plan':
                    fullPrompt = AI_PROMPT_TEMPLATE.TEST_PLAN(input as string);
                    break;
                case 'compliance':
                    fullPrompt = AI_PROMPT_TEMPLATE.COMPLIANCE_ANALYSIS(input as RegulatorySandboxExperiment);
                    break;
                case 'risk':
                    fullPrompt = AI_PROMPT_TEMPLATE.RISK_ASSESSMENT(input as RegulatorySandboxExperiment);
                    break;
                case 'remedy':
                    fullPrompt = AI_PROMPT_TEMPLATE.ISSUE_REMEDY(input as ComplianceIssue);
                    break;
                default:
                    console.error("Unknown AI assistant mode:", mode);
                    setIsLoading(false);
                    return;
            }

            // Using the existing ai.models.generateContent structure
            const response = await generativeModel.generateContent({model: 'gemini-2.5-flash', contents: fullPrompt});
            const generatedText = response.text; // Accessing text property directly from the response

            setAiResponse(generatedText);

            // If it's a remedy plan, update the issue
            if (mode === 'remedy' && selectedIssue) {
                const aiAnalysisMatch = generatedText.match(/1\. AI Analysis:([\s\S]*?)(?=2\. Proposed Remedy Steps:|$)/);
                const proposedRemedyMatch = generatedText.match(/2\. Proposed Remedy Steps:([\s\S]*)/);

                const aiAnalysisContent = aiAnalysisMatch ? aiAnalysisMatch[1].trim() : '';
                const proposedRemedyContent = proposedRemedyMatch ? proposedRemedyMatch[1].trim() : '';

                setLocalComplianceIssues(prev =>
                    prev.map(issue =>
                        issue.id === selectedIssue.id
                            ? { ...issue, proposedRemedy: proposedRemedyContent, aiAnalysis: aiAnalysisContent }
                            : issue
                    )
                );
            }

        } catch (err) {
            console.error(`Error generating AI response for ${mode}:`, err);
            setAiResponse("Error generating response. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }, [generativeModel, selectedIssue]); // Dependency on generativeModel (which comes from ai.models)

    const openAIAssistant = (mode: 'plan' | 'compliance' | 'risk' | 'remedy', experiment?: RegulatorySandboxExperiment, issue?: ComplianceIssue) => {
        setAiAssistantMode(mode);
        setSelectedExperiment(experiment || null);
        setSelectedIssue(issue || null);
        setAiResponse(''); // Clear previous response
        // Set initial prompt for 'plan' mode, otherwise clear for other modes expecting structured input/selection
        setPrompt(mode === 'plan' ? "Testing a new P2P payment feature in the UK market." : ''); 
        setAIAssistantOpen(true);
        setPlannerOpen(false); // Close the old planner if it was open
    };

    // Original handlePlan for the old modal, keeping it for instructional compliance
    const handlePlan = async () => {
        setIsLoading(true); setAiResponse(''); // Use aiResponse for consistency
        try {
            const fullPrompt = AI_PROMPT_TEMPLATE.TEST_PLAN(prompt);
            const response = await generativeModel.generateContent({model: 'gemini-2.5-flash', contents: fullPrompt});
            setAiResponse(response.text);
        } catch(err) { console.error(err); } finally { setIsLoading(false); }
    };

    // --- KPI Calculation Effect ---
    useEffect(() => {
        setTotalActiveExperiments(localSandboxExperiments.filter(e => e.status === 'Active').length);
        const scores = localSandboxExperiments.map(e => e.complianceScore).filter(score => score !== undefined);
        setAvgComplianceScore(scores.length > 0 ? scores.reduce((a, b) => a + b!, 0) / scores.length : 0);
        setPendingApprovals(localSandboxExperiments.filter(e => e.status === 'Pending Approval').length);
        setOpenHighSeverityIssues(localComplianceIssues.filter(issue => issue.status === 'Open' && (issue.severity === 'High' || issue.severity === 'Critical')).length);
    }, [localSandboxExperiments, localComplianceIssues]);


    return (
        <>
            <div className="space-y-6 p-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold text-white tracking-wider">Regulatory Sandbox Dashboard</h2>
                    <div className="flex space-x-2">
                        {/* Old button, kept for strict compliance, but better to use new AI Assistant */}
                        <button onClick={() => setPlannerOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">AI Test Plan (Old)</button>
                        <button onClick={() => openAIAssistant('plan')} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">AI Regulatory Assistant</button>
                    </div>
                </div>

                {/* KPI Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <DashboardTile title="Active Experiments" value={totalActiveExperiments} change="+2 last month" changeType="positive" />
                    <DashboardTile title="Avg. Compliance Score" value={`${avgComplianceScore.toFixed(1)}%`} change="↑ 1.5%" changeType="positive" />
                    <DashboardTile title="Pending Approvals" value={pendingApprovals} change="New: 1" changeType="neutral" />
                    <DashboardTile title="High Severity Issues" value={openHighSeverityIssues} change="↑ 1" changeType="negative" />
                </div>

                {/* AI Insights Section */}
                {mockAiInsights.length > 0 && <AIInsights title="Regulatory AI Insights" insights={mockAiInsights} />}

                {/* Active Experiments */}
                <Card title="Sandbox Experiments" className="!bg-gray-800">
                    <table className="min-w-full text-sm text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left">Experiment Name</th>
                                <th scope="col" className="px-6 py-3 text-left">Status</th>
                                <th scope="col" className="px-6 py-3 text-left">Stage</th>
                                <th scope="col" className="px-6 py-3 text-left">Risk Level</th>
                                <th scope="col" className="px-6 py-3 text-left">Owner</th>
                                <th scope="col" className="px-6 py-3 text-left">Compliance Score</th>
                                <th scope="col" className="px-6 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {localSandboxExperiments.map(e => (
                                <tr key={e.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-6 py-4 font-medium text-white">{e.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            e.status === 'Active' ? 'bg-green-600/20 text-green-400' :
                                            e.status === 'Pending Approval' ? 'bg-yellow-600/20 text-yellow-400' :
                                            e.status === 'Monitoring' ? 'bg-blue-600/20 text-blue-400' :
                                            'bg-gray-600/20 text-gray-400'
                                        }`}>{e.status}</span>
                                    </td>
                                    <td className="px-6 py-4">{e.stage}</td>
                                    <td className="px-6 py-4">
                                        <span className={`font-semibold ${
                                            e.riskLevel === 'High' || e.riskLevel === 'Critical' ? 'text-red-400' :
                                            e.riskLevel === 'Medium' ? 'text-orange-400' : 'text-green-400'
                                        }`}>{e.riskLevel}</span>
                                    </td>
                                    <td className="px-6 py-4">{e.owner}</td>
                                    <td className="px-6 py-4">{e.complianceScore ? `${e.complianceScore}%` : 'N/A'}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex space-x-2">
                                            <button onClick={() => openAIAssistant('compliance', e)} className="text-blue-400 hover:text-blue-300 text-xs">Analyze</button>
                                            <button onClick={() => openAIAssistant('risk', e)} className="text-orange-400 hover:text-orange-300 text-xs">Risk</button>
                                            <button className="text-gray-400 hover:text-gray-300 text-xs">Details</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>

                {/* Compliance Issues */}
                <Card title="Compliance Issues" className="!bg-gray-800">
                    <table className="min-w-full text-sm text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left">Experiment</th>
                                <th scope="col" className="px-6 py-3 text-left">Description</th>
                                <th scope="col" className="px-6 py-3 text-left">Severity</th>
                                <th scope="col" className="px-6 py-3 text-left">Status</th>
                                <th scope="col" className="px-6 py-3 text-left">Detected</th>
                                <th scope="col" className="px-6 py-3 text-left">Regulatory Article</th>
                                <th scope="col" className="px-6 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {localComplianceIssues.map(issue => (
                                <tr key={issue.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-6 py-4 font-medium text-white">
                                        {localSandboxExperiments.find(e => e.id === issue.experimentId)?.name || issue.experimentId}
                                    </td>
                                    <td className="px-6 py-4">{issue.description}</td>
                                    <td className="px-6 py-4">
                                        <span className={`font-semibold ${
                                            issue.severity === 'High' || issue.severity === 'Critical' ? 'text-red-400' :
                                            issue.severity === 'Medium' ? 'text-orange-400' : 'text-green-400'
                                        }`}>{issue.severity}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            issue.status === 'Open' ? 'bg-red-600/20 text-red-400' :
                                            issue.status === 'Under Review' ? 'bg-yellow-600/20 text-yellow-400' :
                                            'bg-green-600/20 text-green-400'
                                        }`}>{issue.status}</span>
                                    </td>
                                    <td className="px-6 py-4">{issue.detectedDate}</td>
                                    <td className="px-6 py-4">{issue.regulatoryArticle}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex space-x-2">
                                            <button onClick={() => openAIAssistant('remedy', undefined, issue)} className="text-purple-400 hover:text-purple-300 text-xs">Propose Remedy</button>
                                            <button className="text-gray-400 hover:text-gray-300 text-xs">Resolve</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>

                {/* Sandbox Audit Log */}
                <Card title="Sandbox Audit Log" className="!bg-gray-800">
                    <table className="min-w-full text-sm text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left">Timestamp</th>
                                <th scope="col" className="px-6 py-3 text-left">User</th>
                                <th scope="col" className="px-6 py-3 text-left">Action</th>
                                <th scope="col" className="px-6 py-3 text-left">Experiment</th>
                                <th scope="col" className="px-6 py-3 text-left">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {localAuditLogs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5).map(log => (
                                <tr key={log.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-6 py-4">{new Date(log.timestamp).toLocaleString()}</td>
                                    <td className="px-6 py-4">{log.userId}</td>
                                    <td className="px-6 py-4">{log.action}</td>
                                    <td className="px-6 py-4">
                                        {log.experimentId ? localSandboxExperiments.find(e => e.id === log.experimentId)?.name || log.experimentId : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 max-w-xs truncate">{log.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>

            </div>

            {/* Original AI Test Plan Generator Modal - Kept for strict compliance */}
            {isPlannerOpen && (
                 <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setPlannerOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full" onClick={e=>e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700"><h3 className="text-lg font-semibold text-white">AI Test Plan Generator (Original)</h3></div>
                        <div className="p-6 space-y-4">
                            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full h-24 bg-gray-700/50 p-2 rounded" />
                            <button onClick={handlePlan} disabled={isLoading} className="w-full py-2 bg-cyan-600 rounded disabled:opacity-50">{isLoading ? 'Generating...' : 'Generate Plan'}</button>
                            {aiResponse && <Card title="Generated Plan"><div className="min-h-[10rem] max-h-60 overflow-y-auto text-sm text-gray-300 whitespace-pre-line">{aiResponse}</div></Card>}
                        </div>
                    </div>
                 </div>
            )}

            {/* Enhanced AI Assistant Modal */}
            {isAIAssistantOpen && (
                <ModalView isOpen={isAIAssistantOpen} onClose={() => setAIAssistantOpen(false)} title="AI Regulatory Assistant" className="max-w-3xl">
                    <div className="p-6 space-y-4">
                        <div className="flex justify-center space-x-2 mb-4">
                            <button onClick={() => setAiAssistantMode('plan')} className={`px-4 py-2 rounded-lg text-sm font-medium ${aiAssistantMode === 'plan' ? 'bg-cyan-600 text-white' : 'bg-gray-700 text-gray-300'}`}>Test Plan</button>
                            <button onClick={() => setAiAssistantMode('compliance')} className={`px-4 py-2 rounded-lg text-sm font-medium ${aiAssistantMode === 'compliance' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>Compliance Analysis</button>
                            <button onClick={() => setAiAssistantMode('risk')} className={`px-4 py-2 rounded-lg text-sm font-medium ${aiAssistantMode === 'risk' ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'}`}>Risk Assessment</button>
                            <button onClick={() => setAiAssistantMode('remedy')} className={`px-4 py-2 rounded-lg text-sm font-medium ${aiAssistantMode === 'remedy' ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}>Issue Remedy</button>
                        </div>

                        {aiAssistantMode === 'plan' && (
                            <>
                                <label className="block text-gray-300 text-sm font-bold mb-2">Describe the experiment for a test plan:</label>
                                <textarea
                                    value={prompt}
                                    onChange={e => setPrompt(e.target.value)}
                                    className="w-full h-24 bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500"
                                    placeholder="e.g., Testing a new P2P payment feature in the UK market..."
                                />
                                <button
                                    onClick={() => handleGenerateAIResponse('plan', prompt)}
                                    disabled={isLoading || !prompt}
                                    className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 font-medium"
                                >
                                    {isLoading ? 'Generating Plan...' : 'Generate Test Plan'}
                                </button>
                            </>
                        )}

                        {(aiAssistantMode === 'compliance' || aiAssistantMode === 'risk') && selectedExperiment && (
                            <>
                                <label className="block text-gray-300 text-sm font-bold mb-2">Experiment: <span className="text-white">{selectedExperiment.name}</span></label>
                                <p className="text-gray-400 text-sm mb-4">{selectedExperiment.description}</p>
                                <button
                                    onClick={() => handleGenerateAIResponse(aiAssistantMode, selectedExperiment)}
                                    disabled={isLoading}
                                    className={`w-full py-2 rounded-lg disabled:opacity-50 font-medium ${
                                        aiAssistantMode === 'compliance' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-orange-600 hover:bg-orange-700 text-white'
                                    }`}
                                >
                                    {isLoading ? `Analyzing ${aiAssistantMode === 'compliance' ? 'Compliance' : 'Risk'}...` : `Run ${aiAssistantMode === 'compliance' ? 'Compliance Analysis' : 'Risk Assessment'}`}
                                </button>
                            </>
                        )}

                        {aiAssistantMode === 'remedy' && selectedIssue && (
                            <>
                                <label className="block text-gray-300 text-sm font-bold mb-2">Compliance Issue: <span className="text-white">{selectedIssue.description}</span></label>
                                <p className="text-gray-400 text-sm mb-4">Regulatory Article: {selectedIssue.regulatoryArticle}</p>
                                {selectedIssue.aiAnalysis && <Card title="AI Analysis"><div className="text-sm text-gray-300 whitespace-pre-line">{selectedIssue.aiAnalysis}</div></Card>}
                                {selectedIssue.proposedRemedy && <Card title="Existing Proposed Remedy"><div className="text-sm text-gray-300 whitespace-pre-line">{selectedIssue.proposedRemedy}</div></Card>}
                                <button
                                    onClick={() => handleGenerateAIResponse('remedy', selectedIssue)}
                                    disabled={isLoading}
                                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg disabled:opacity-50 font-medium"
                                >
                                    {isLoading ? 'Proposing Remedy...' : 'Generate Remedy Plan'}
                                </button>
                            </>
                        )}

                        {aiResponse && (
                            <Card title="AI Generated Response" className="!bg-gray-700/50 border border-gray-600">
                                <div className="min-h-[10rem] max-h-80 overflow-y-auto text-sm text-gray-300 whitespace-pre-line leading-relaxed">
                                    {aiResponse}
                                </div>
                            </Card>
                        )}
                    </div>
                </ModalView>
            )}
        </>
    );
};

export default RegulatorySandboxView;