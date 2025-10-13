import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';
import AppCard from '../../../AppCard';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import AIInsights from '../../../AIInsights';
import FeatureGuard from '../../../FeatureGuard';

import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';

import { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import { AuditTrail } from '../../../../types/models/audit/audit-trail';
import { LogEntry } from '../../../../types/models/audit/log-entry';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { AIInsight } from '../../../../types/models/ai/ai-insight';
import { Timestamp } from '../../../../types/models/common/timestamp';
import { UUID } from '../../../../types/models/common/uuid';

// Define interfaces for threat intelligence specific entities
export interface ThreatIntelligenceReport {
    id: UUID;
    type: 'phishing' | 'malware' | 'ddos' | 'ransomware' | 'insider' | 'zero-day' | 'supply-chain';
    severity: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    source: string;
    detectedAt: Timestamp;
    status: 'active' | 'mitigated' | 'investigating' | 'closed';
    impact?: string;
    mitigationSteps?: string[];
    relatedCVEs?: string[];
}

export interface Vulnerability {
    id: UUID;
    name: string;
    cve: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    affectedSystems: string[];
    patchStatus: 'available' | 'pending' | 'applied' | 'not-applicable';
    discoveredAt: Timestamp;
    dueDate?: Timestamp;
    remediationGuide?: string;
}

export interface ThreatActor {
    id: UUID;
    name: string;
    aliases?: string[];
    origin: string;
    motives: string[];
    tactics: string[];
    knownTargets: string[];
    lastActivity: Timestamp;
    threatLevel: 'severe' | 'elevated' | 'moderate' | 'low';
    description: string;
}

// Mock Data for Threat Intelligence
const mockThreatReports: ThreatIntelligenceReport[] = [
    {
        id: 'tir-001',
        type: 'zero-day',
        severity: 'critical',
        description: 'New zero-day exploit targeting financial APIs detected in dark web forums. Active exploitation attempts observed.',
        source: 'ThreatHunter Global',
        detectedAt: '2023-10-26T10:00:00Z',
        status: 'investigating',
        impact: 'Potential widespread data breach and significant financial loss across the banking sector.',
        mitigationSteps: ['Isolate affected API gateways', 'Deploy emergency WAF rules', 'Initiate incident response protocol'],
        relatedCVEs: ['CVE-2023-98765']
    },
    {
        id: 'tir-002',
        type: 'phishing',
        severity: 'high',
        description: 'Sophisticated phishing campaign impersonating corporate IT, targeting employee credentials and internal system access.',
        source: 'InternalSecurityTeam',
        detectedAt: '2023-10-25T14:30:00Z',
        status: 'active',
        impact: 'Risk of internal network compromise and intellectual property theft.',
        mitigationSteps: ['Issue company-wide alert', 'Block malicious domains', 'Enhance email security filters', 'Mandatory security awareness training'],
    },
    {
        id: 'tir-003',
        type: 'ddos',
        severity: 'medium',
        description: 'Distributed Denial of Service attack attempt on public facing bank website. Successfully mitigated by CDN.',
        source: 'CDNProvider',
        detectedAt: '2023-10-24T08:15:00Z',
        status: 'mitigated',
        impact: 'Temporary service disruption, no data compromise.',
    },
    {
        id: 'tir-004',
        type: 'ransomware',
        severity: 'high',
        description: 'Alert on new variant of "CryptoLocker" ransomware actively targeting financial services. Increased threat of data encryption.',
        source: 'CyberDefense Alliance',
        detectedAt: '2023-10-23T11:00:00Z',
        status: 'active',
        impact: 'Potential operational disruption and data loss.',
        mitigationSteps: ['Review backup integrity', 'Patch vulnerable systems', 'Educate staff on suspicious attachments'],
    },
    {
        id: 'tir-005',
        type: 'supply-chain',
        severity: 'medium',
        description: 'Vulnerability discovered in a third-party payment processing library. Patch released by vendor.',
        source: 'Vendor Security Advisory',
        detectedAt: '2023-10-22T16:00:00Z',
        status: 'closed',
        impact: 'Potential for payment fraud if not patched.',
        mitigationSteps: ['Apply vendor patch', 'Verify integrity of payment systems'],
    },
];

const mockVulnerabilities: Vulnerability[] = [
    {
        id: 'vuln-001',
        name: 'SQL Injection in Legacy Reporting Service',
        cve: 'CVE-2023-12345',
        severity: 'critical',
        description: 'Unpatched SQL injection vulnerability found in the deprecated reporting service endpoint, allowing unauthorized database access.',
        affectedSystems: ['LegacyReportingDB', 'AnalyticsService-v1', 'DataWarehouse-ETL'],
        patchStatus: 'pending',
        discoveredAt: '2023-10-20T09:00:00Z',
        dueDate: '2023-10-27T00:00:00Z',
        remediationGuide: 'Apply hotfix `patch-legacy-report-sql-v1.0.1` and restrict network access to service.'
    },
    {
        id: 'vuln-002',
        name: 'Cross-Site Scripting (XSS) in User Feedback Portal',
        cve: 'CVE-2023-54321',
        severity: 'medium',
        description: 'Reflected XSS vulnerability identified in the public feedback submission form, could lead to session hijacking.',
        affectedSystems: ['FeedbackPortal-FE', 'CustomerServiceApp'],
        patchStatus: 'available',
        discoveredAt: '2023-10-22T11:00:00Z',
        remediationGuide: 'Update feedback portal to version 2.1.3 and sanitize all user inputs.'
    },
    {
        id: 'vuln-003',
        name: 'Outdated Authentication Library',
        cve: 'CVE-2023-09876',
        severity: 'high',
        description: 'Authentication library v1.2.0 used in mobile app is vulnerable to known bypasses. Update is required.',
        affectedSystems: ['MobileApp-AuthService'],
        patchStatus: 'pending',
        discoveredAt: '2023-10-18T15:00:00Z',
        dueDate: '2023-11-10T00:00:00Z',
        remediationGuide: 'Upgrade authentication library to latest stable version (v1.3.5) and re-test all authentication flows.'
    },
];

const mockThreatActors: ThreatActor[] = [
    {
        id: 'ta-001',
        name: 'APT-XYZ (Shadow Brokers)',
        aliases: ['Equation Group'],
        origin: 'State-Sponsored',
        motives: ['Espionage', 'Financial Gain', 'Infrastructure Disruption'],
        tactics: ['Supply Chain Attacks', 'Zero-Day Exploits', 'Custom Malware', 'Lateral Movement'],
        knownTargets: ['Global Financial Institutions', 'Defense Contractors', 'Critical Infrastructure'],
        lastActivity: '2023-10-20T18:00:00Z',
        threatLevel: 'severe',
        description: 'Highly sophisticated and well-resourced state-sponsored group known for espionage and long-term infiltration.',
    },
    {
        id: 'ta-002',
        name: 'Lazarus Group',
        aliases: ['Guardians of Peace', 'Hidden Cobra'],
        origin: 'North Korea',
        motives: ['Financial Gain', 'Sabotage', 'Political Objectives'],
        tactics: ['Ransomware', 'SWIFT Attacks', 'Cryptocurrency Theft', 'DDoS', 'Spear Phishing'],
        knownTargets: ['Banks', 'Cryptocurrency Exchanges', 'Media Companies'],
        lastActivity: '2023-10-24T09:00:00Z',
        threatLevel: 'elevated',
        description: 'Financially motivated group notorious for large-scale cyber heists and destructive attacks.',
    },
    {
        id: 'ta-003',
        name: 'DarkSide',
        aliases: ['BlackMatter'],
        origin: 'Eastern Europe',
        motives: ['Extortion', 'Financial Gain'],
        tactics: ['Ransomware-as-a-Service (RaaS)', 'Double Extortion', 'Vulnerability Exploitation'],
        knownTargets: ['Energy Sector', 'Manufacturing', 'Financial Services'],
        lastActivity: '2023-10-15T12:00:00Z',
        threatLevel: 'elevated',
        description: 'Prolific ransomware group known for high-profile attacks and demanding large ransoms.',
    },
];

const securityKpis: DynamicKpi[] = [
    {
        id: 'kpi-threat-level',
        name: 'Overall Threat Level',
        value: 'Elevated',
        unit: '',
        change: '▲ 1',
        changeType: 'increase',
        description: 'Current security threat posture based on global and internal indicators.',
        type: 'string',
        category: 'security',
        lastUpdated: '2023-10-26T12:00:00Z'
    },
    {
        id: 'kpi-incidents-24h',
        name: 'Incidents Detected (24h)',
        value: 5,
        unit: '',
        change: '▲ 2',
        changeType: 'increase',
        description: 'Number of security incidents detected in the last 24 hours.',
        type: 'number',
        category: 'security',
        lastUpdated: '2023-10-26T12:00:00Z'
    },
    {
        id: 'kpi-mitigation-rate',
        name: 'Automated Mitigation Rate',
        value: 92.5,
        unit: '%',
        change: '▲ 0.3',
        changeType: 'increase',
        description: 'Percentage of detected threats automatically mitigated by security systems.',
        type: 'number',
        category: 'security',
        lastUpdated: '2023-10-26T12:00:00Z'
    },
    {
        id: 'kpi-vulnerabilities',
        name: 'Unpatched Critical Vulnerabilities',
        value: 3,
        unit: '',
        change: '0',
        changeType: 'neutral',
        description: 'Number of critical vulnerabilities awaiting patch deployment.',
        type: 'number',
        category: 'security',
        lastUpdated: '2023-10-26T12:00:00Z'
    },
    {
        id: 'kpi-mean-time-to-detect',
        name: 'Mean Time To Detect (MTTD)',
        value: 15,
        unit: 'min',
        change: '▼ 2',
        changeType: 'decrease',
        description: 'Average time taken to detect a security incident.',
        type: 'number',
        category: 'security',
        lastUpdated: '2023-10-26T12:00:00Z'
    },
];

const ThreatIntelligenceView: React.FC = () => {
    const { state, dispatch } = useContext(DataContext);
    const { aiState, aiDispatch } = useContext(AIContext);

    const [threatReports, setThreatReports] = useState<ThreatIntelligenceReport[]>([]);
    const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
    const [threatActors, setThreatActors] = useState<ThreatActor[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate fetching data
        const fetchData = async () => {
            setLoading(true);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
            setThreatReports(mockThreatReports);
            setVulnerabilities(mockVulnerabilities);
            setThreatActors(mockThreatActors);
            setLoading(false);
        };
        fetchData();
    }, []);

    const renderThreatReportCard = (report: ThreatIntelligenceReport) => (
        <div key={report.id} className="mb-4 p-4 border border-gray-700 rounded-lg">
            <h4 className="font-semibold text-lg text-white flex justify-between items-center">
                {report.description}
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    report.severity === 'critical' ? 'bg-red-700 text-white' :
                    report.severity === 'high' ? 'bg-orange-500 text-white' :
                    report.severity === 'medium' ? 'bg-yellow-500 text-black' :
                    'bg-green-500 text-black'
                }`}>{report.severity.toUpperCase()}</span>
            </h4>
            <p className="text-gray-400 text-sm mt-1">Type: {report.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} | Source: {report.source} | Status: {report.status}</p>
            {report.impact && <p className="text-gray-500 text-sm">Impact: {report.impact}</p>}
            {report.mitigationSteps && (
                <div className="mt-2">
                    <h5 className="font-medium text-gray-300">Mitigation Steps:</h5>
                    <ul className="list-disc list-inside text-gray-400 text-sm ml-2">
                        {report.mitigationSteps.map((step, i) => <li key={i}>{step}</li>)}
                    </ul>
                </div>
            )}
            <p className="text-right text-xs text-gray-500 mt-2">Detected: {new Date(report.detectedAt).toLocaleString()}</p>
        </div>
    );

    const renderVulnerabilityCard = (vuln: Vulnerability) => (
        <div key={vuln.id} className="mb-4 p-4 border border-gray-700 rounded-lg">
            <h4 className="font-semibold text-lg text-white flex justify-between items-center">
                {vuln.name}
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    vuln.severity === 'critical' ? 'bg-red-700 text-white' :
                    vuln.severity === 'high' ? 'bg-orange-500 text-white' :
                    vuln.severity === 'medium' ? 'bg-yellow-500 text-black' :
                    'bg-green-500 text-black'
                }`}>{vuln.severity.toUpperCase()}</span>
            </h4>
            <p className="text-gray-400 text-sm mt-1">CVE: {vuln.cve} | Patch Status: {vuln.patchStatus.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
            <p className="text-gray-500 text-sm">Description: {vuln.description}</p>
            <p className="text-gray-500 text-sm">Affected: {vuln.affectedSystems.join(', ')}</p>
            {vuln.dueDate && <p className="text-gray-300 text-sm">Remediation Due: {new Date(vuln.dueDate).toLocaleDateString()}</p>}
            <p className="text-right text-xs text-gray-500 mt-2">Discovered: {new Date(vuln.discoveredAt).toLocaleString()}</p>
        </div>
    );

    const renderThreatActorCard = (actor: ThreatActor) => (
        <div key={actor.id} className="mb-4 p-4 border border-gray-700 rounded-lg">
            <h4 className="font-semibold text-lg text-white flex justify-between items-center">
                {actor.name}
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    actor.threatLevel === 'severe' ? 'bg-red-700 text-white' :
                    actor.threatLevel === 'elevated' ? 'bg-orange-500 text-white' :
                    'bg-yellow-500 text-black'
                }`}>{actor.threatLevel.toUpperCase()}</span>
            </h4>
            {actor.aliases && actor.aliases.length > 0 && (
                <p className="text-gray-400 text-sm mt-1">Aliases: {actor.aliases.join(', ')}</p>
            )}
            <p className="text-gray-500 text-sm">Origin: {actor.origin}</p>
            <p className="text-gray-500 text-sm">Motives: {actor.motives.join(', ')}</p>
            <p className="text-gray-500 text-sm">Tactics: {actor.tactics.join(', ')}</p>
            <p className="text-gray-500 text-sm">Known Targets: {actor.knownTargets.join(', ')}</p>
            <p className="text-right text-xs text-gray-500 mt-2">Last Activity: {new Date(actor.lastActivity).toLocaleDateString()}</p>
        </div>
    );

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Threat Intelligence Matrix</h2>

            <Card title="Mission Brief">
                <p className="text-gray-400">A proactive security command center that aggregates threat intelligence from global sources and uses our proprietary AI to predict and mitigate potential attacks against the platform before they are launched.</p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <AppCard title="Global Threat Forecasting" description="Our AI models predict emerging global cyber threats and their potential impact on the financial sector, allowing you to prepare defenses in advance.">
                    <FeatureGuard feature="advanced-threat-forecasting">
                        <p className="text-green-400 text-sm">Real-time predictive models active.</p>
                    </FeatureGuard>
                 </AppCard>
                 <AppCard title="Automated Attack Surface Scans" description="Continuously scan the platform for new vulnerabilities and misconfigurations using AI that thinks like an attacker.">
                    <p className="text-yellow-400 text-sm">Last scan: 2 hours ago. 2 new findings.</p>
                 </AppCard>
                 <AppCard title="Generative Red-Team Simulations" description="Use AI to generate and execute sophisticated, novel adversary attack simulations to continuously test and validate your defenses.">
                    <FeatureGuard feature="generative-red-team">
                        <button className="mt-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded">
                            Launch Simulation
                        </button>
                    </FeatureGuard>
                 </AppCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
                {securityKpis.map(kpi => (
                    <AIDynamicKpiButton key={kpi.id} kpi={kpi} isLoading={loading} onClick={() => console.log(`KPI ${kpi.name} clicked`)} />
                ))}
            </div>
            {loading && <DynamicKpiLoader />}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Latest Threat Alerts">
                    {loading ? (
                        <p className="text-gray-400">Loading latest threats...</p>
                    ) : (
                        threatReports.length > 0 ? (
                            threatReports.map(renderThreatReportCard)
                        ) : (
                            <p className="text-gray-400">No active threat alerts.</p>
                        )
                    )}
                </Card>

                <Card title="Vulnerability Management">
                    {loading ? (
                        <p className="text-gray-400">Loading vulnerabilities...</p>
                    ) : (
                        vulnerabilities.length > 0 ? (
                            vulnerabilities.map(renderVulnerabilityCard)
                        ) : (
                            <p className="text-gray-400">No open vulnerabilities.</p>
                        )
                    )}
                </Card>
            </div>

            <Card title="Active Threat Actors">
                {loading ? (
                    <p className="text-gray-400">Loading threat actor profiles...</p>
                ) : (
                    threatActors.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {threatActors.map(renderThreatActorCard)}
                        </div>
                    ) : (
                        <p className="text-gray-400">No active threat actor intelligence available.</p>
                    )
                )}
            </Card>

            <AIInsights insights={securityAIInsights} title="AI-Driven Security Insights" loading={loading} />

            <Card title="Security Automation & Orchestration">
                <p className="text-gray-400 mb-4">Integrate with our Security Orchestration, Automation, and Response (SOAR) platform to automate incident handling and response workflows.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-800 p-4 rounded-lg">
                        <h4 className="font-semibold text-white">Automated Incident Response</h4>
                        <p className="text-gray-400 text-sm">Define playbooks for common incidents to ensure rapid and consistent response.</p>
                        <button className="mt-2 text-blue-400 hover:text-blue-300 text-sm">View Playbooks</button>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg">
                        <h4 className="font-semibold text-white">Security Policy Enforcement</h4>
                        <p className="text-gray-400 text-sm">Automatically detect and remediate policy violations across your infrastructure.</p>
                        <button className="mt-2 text-blue-400 hover:text-blue-300 text-sm">Manage Policies</button>
                    </div>
                </div>
            </Card>

            <FeatureGuard feature="advanced-compliance-reporting">
                <Card title="Compliance & Regulatory Alignment">
                    <p className="text-gray-400">Ensure your security posture aligns with global financial regulations (e.g., GDPR, PCI DSS, SOX) with automated compliance checks and reporting.</p>
                    <button className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded">
                        Generate Compliance Report
                    </button>
                </Card>
            </FeatureGuard>
        </div>
    );
};

export default ThreatIntelligenceView;