```typescript
// components/views/megadashboard/infra/ContainerRegistryView.tsx
import React, { useContext, useState, useEffect } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI } from "@google/genai";

// BEGIN NEW IMPORTS
// UI Components
import DashboardTile from '../../../../components/DashboardTile';
import DynamicKpiLoader from '../../../../components/DynamicKpiLoader';
import FeatureGuard from '../../../../components/FeatureGuard';
import AIInsights from '../../../../components/AIInsights';
import AIDynamicKpiButton from '../../../../components/AIDynamicKpiButton';
import GlobalChatbot from '../../../../components/GlobalChatbot';

// Types
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { Notification } from '../../../../types/models/system/notification';
import { AuditTrail } from '../../../../types/models/audit/audit-trail';
import { Role } from '../../../../types/models/security/role'; 
import { Permission } from '../../../../types/models/security/permission'; 
import { MLModel } from '../../../../types/models/ai/ml-model';
import { AccessLog } from '../../../../types/models/corporate/access-log';
import { ApiStatus } from '../../../../types/models/system/api-status';
import { ContainerImage } from '../../../../types/megadashboard'; // Assuming this defines a base ContainerImage type

// Data
import { auditTrails } from '../../../../data/admin/auditTrails';
import { anomalies } from '../../../../data/anomalies';
import { rolesAndPermissions } from '../../../../data/admin/rolesAndPermissions';
import { predictiveModels } from '../../../../data/megadashboard/analytics/predictiveModels';
import { apiStatus } from '../../../../data/apiStatus';
import { notifications } from '../../../../data/notifications';
// END NEW IMPORTS

// Extending existing types or defining new ones for richer data
// Assuming the imported ContainerImage has properties like { id, repository, tag, size, lastPush }
interface ContainerImageExtended extends ContainerImage {
    vulnerabilities: {
        critical: number;
        high: number;
        medium: number;
        low: number;
    };
    lastScanned: string;
    baseImage: string;
    exposedPorts: string[];
    status: 'active' | 'deprecated' | 'quarantined';
    scanHistory: { timestamp: string; findings: number; severity: 'critical' | 'high' | 'medium' | 'low' }[];
}

// Mock Data (if not fully available in DataContext or external data files)
// This will override or augment the DataContext's containerImages for demo purposes.
const mockContainerImages: ContainerImageExtended[] = [
    {
        id: 'img-001', repository: 'frontend/webapp', tag: 'v1.2.0', size: '250MB', lastPush: '2023-10-26T10:00:00Z',
        vulnerabilities: { critical: 1, high: 3, medium: 5, low: 10 }, lastScanned: '2023-10-25', baseImage: 'node:18-alpine', exposedPorts: ['3000'], status: 'active',
        scanHistory: [{ timestamp: '2023-10-25', findings: 19, severity: 'high' }, { timestamp: '2023-09-20', findings: 25, severity: 'critical' }]
    },
    {
        id: 'img-002', repository: 'backend/api-service', tag: 'latest', size: '400MB', lastPush: '2023-10-27T14:30:00Z',
        vulnerabilities: { critical: 0, high: 1, medium: 2, low: 8 }, lastScanned: '2023-10-27', baseImage: 'openjdk:17-jdk-slim', exposedPorts: ['8080'], status: 'active',
        scanHistory: [{ timestamp: '2023-10-27', findings: 11, severity: 'medium' }, { timestamp: '2023-10-01', findings: 15, severity: 'high' }]
    },
    {
        id: 'img-003', repository: 'data/etl-job', tag: '20231020', size: '1.2GB', lastPush: '2023-10-20T08:00:00Z',
        vulnerabilities: { critical: 0, high: 0, medium: 1, low: 2 }, lastScanned: '2023-10-20', baseImage: 'python:3.9-slim', exposedPorts: [], status: 'deprecated',
        scanHistory: [{ timestamp: '2023-10-20', findings: 3, severity: 'low' }]
    },
    {
        id: 'img-004', repository: 'infra/proxy', tag: 'nginx-1.25', size: '150MB', lastPush: '2023-09-15T11:00:00Z',
        vulnerabilities: { critical: 0, high: 0, medium: 0, low: 0 }, lastScanned: '2023-09-15', baseImage: 'nginx:alpine', exposedPorts: ['80', '443'], status: 'active',
        scanHistory: [{ timestamp: '2023-09-15', findings: 0, severity: 'low' }]
    },
];

// Mock Kpis for Container Registry
const registryKpis: DynamicKpi[] = [
    { id: 'total-images', name: 'Total Images', value: '420', unit: '', trend: 'up', trendPercentage: 2.5, description: 'Total number of container images in the registry.' },
    { id: 'vulnerable-images', name: 'Vulnerable Images', value: '65', unit: '', trend: 'down', trendPercentage: 5.0, description: 'Number of images with critical/high vulnerabilities.' },
    { id: 'recent-pushes', name: 'Recent Pushes (24h)', value: '18', unit: '', trend: 'up', trendPercentage: 10.2, description: 'Images pushed in the last 24 hours.' },
    { id: 'storage-used', name: 'Storage Used', value: '2.3', unit: 'TB', trend: 'up', trendPercentage: 1.1, description: 'Total storage consumed by container images.' },
];

export const ContainerRegistryView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("ContainerRegistryView must be within DataProvider");
    
    // Using mock data for richer features, assuming context.containerImages is a simpler array
    // If context.containerImages already has these fields, it would be preferred.
    // For this example, we'll cast context.containerImages to our extended type for consistency
    // with added features, or primarily use mock data.
    // const containerImages = (context.containerImages || []) as ContainerImageExtended[]; 
    // To ensure demo, I'll keep using the rich mock data:
    const containerImages: ContainerImageExtended[] = mockContainerImages; 

    const [isOptimizerOpen, setOptimizerOpen] = useState(false);
    const [dockerfile, setDockerfile] = useState("FROM node:18-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install\nCOPY . .\nCMD [\"npm\", \"start\"]");
    const [optimized, setOptimized] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState<ContainerImageExtended | null>(null);
    const [vulnerabilityReport, setVulnerabilityReport] = useState<string>('');
    const [isVulnerabilityModalOpen, setVulnerabilityModalOpen] = useState(false);

    const handleOptimize = async () => {
        setIsLoading(true); setOptimized('');
        try {
            const ai = new GoogleGenAI({apiKey: process.env.VITE_GOOGLE_API_KEY as string}); // Use VITE_ prefix for client-side env vars
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash-latest'}); // Using a more advanced model if available

            const prompt = `You are a DevOps expert. Analyze this Dockerfile and suggest optimizations for smaller size, better security, and faster build times. Provide specific changes and explain your reasoning, focusing on multi-stage builds, smaller base images, and minimizing layers:\n\`\`\`dockerfile\n${dockerfile}\n\`\`\``;
            const result = await model.generateContent(prompt);
            const response = await result.response;
            setOptimized(response.text());
        } catch(err) { 
            console.error("Error optimizing Dockerfile:", err); 
            setOptimized("Failed to optimize Dockerfile. Please check API key and try again.");
        } finally { setIsLoading(false); }
    };

    const handleImageScan = async (image: ContainerImageExtended) => {
        setSelectedImage(image);
        setVulnerabilityModalOpen(true);
        setVulnerabilityReport('Scanning for vulnerabilities... This might take a moment.');
        try {
            const ai = new GoogleGenAI({apiKey: process.env.VITE_GOOGLE_API_KEY as string});
            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash-latest'});

            const prompt = `You are a cybersecurity expert specializing in container security. Analyze the following details for a container image and generate a vulnerability report, including potential risks, severity (Critical, High, Medium, Low), and remediation steps. Focus on its base image, exposed ports, and reported vulnerabilities.
            
            Image: ${image.repository}:${image.tag}
            Base Image: ${image.baseImage}
            Exposed Ports: ${image.exposedPorts.join(', ') || 'None'}
            Reported Vulnerabilities (Summary): Critical: ${image.vulnerabilities.critical}, High: ${image.vulnerabilities.high}, Medium: ${image.vulnerabilities.medium}, Low: ${image.vulnerabilities.low}.
            Scan History: ${JSON.stringify(image.scanHistory)}

            Provide a concise summary, detailed findings, and actionable recommendations.`;
            
            const result = await model.generateContent(prompt);
            const response = await result.response;
            setVulnerabilityReport(response.text());
        } catch (error) {
            console.error("Error generating vulnerability report:", error);
            setVulnerabilityReport("Failed to generate vulnerability report. Please try again later.");
        }
    };

    // Helper to determine vulnerability class for styling
    const getVulnerabilityClass = (image: ContainerImageExtended) => {
        if (image.vulnerabilities.critical > 0) return 'text-red-500 font-bold';
        if (image.vulnerabilities.high > 0) return 'text-orange-500 font-semibold';
        if (image.vulnerabilities.medium > 0) return 'text-yellow-500';
        return 'text-green-500';
    };

    // Simulate AI insight for overall registry health
    const [registryHealthInsight, setRegistryHealthInsight] = useState<string>('Analyzing registry health...');
    useEffect(() => {
        const fetchRegistryHealth = async () => {
            try {
                const ai = new GoogleGenAI({apiKey: process.env.VITE_GOOGLE_API_KEY as string});
                const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash-latest'});

                const prompt = `Given the following container registry KPIs:
                Total Images: ${registryKpis[0].value}
                Vulnerable Images (Critical/High): ${registryKpis[1].value}
                Recent Pushes (24h): ${registryKpis[2].value}
                Storage Used: ${registryKpis[3].value} ${registryKpis[3].unit}

                Provide a brief, actionable insight into the overall health and security posture of the container registry. Highlight any potential concerns and suggest proactive measures.`;

                const result = await model.generateContent(prompt);
                const response = await result.response;
                setRegistryHealthInsight(response.text());
            } catch (error) {
                console.error("Error generating registry health insight:", error);
                setRegistryHealthInsight("Could not fetch AI insight for registry health.");
            }
        };
        fetchRegistryHealth();
    }, []); // Run once on component mount

    // Filter audit logs for relevant entries (example logic)
    const recentAuditLogs: AuditTrail[] = auditTrails
        .filter(log => log.category === 'ContainerRegistry' || log.description.toLowerCase().includes('container image'))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);
    
    // Filter roles for those managing container registry permissions (example logic)
    const relevantRoles: Role[] = rolesAndPermissions.filter(rp => rp.permissions.some(p => p.toLowerCase().includes('container-registry') || p.toLowerCase().includes('image management')));

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-white tracking-tight">Container Registry Management</h2>
                    <div className="flex space-x-4">
                        <AIDynamicKpiButton kpiId="container-registry-health" onClick={() => alert('AI is analyzing container registry health proactively!')}>
                            AI Health Check
                        </AIDynamicKpiButton>
                        <button onClick={() => setOptimizerOpen(true)} className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-lg text-sm font-medium shadow-md">
                            AI Dockerfile Optimizer
                        </button>
                    </div>
                </div>

                {/* Registry Overview KPIs */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {registryKpis.map(kpi => (
                        <DashboardTile key={kpi.id} title={kpi.name}>
                            <DynamicKpiLoader kpi={kpi} />
                            <p className="text-xs text-gray-400 mt-1">{kpi.description}</p>
                        </DashboardTile>
                    ))}
                </section>

                {/* AI Registry Health Insight */}
                <Card title="AI Registry Health Insights" className="mb-6 bg-gray-800/50 border border-gray-700">
                    <AIInsights
                        insight={registryHealthInsight}
                        loading={registryHealthInsight === 'Analyzing registry health...'}
                        onRefresh={() => { /* Re-run health analysis if needed */ }}
                    />
                    <p className="text-xs text-gray-400 mt-2">
                        Leveraging AI models to provide proactive insights into the operational and security posture of your container images and registry.
                    </p>
                </Card>

                {/* Image Repository Table */}
                <Card title="Image Repository" className="bg-gray-800/50 border border-gray-700">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Repository</th>
                                    <th scope="col" className="px-6 py-3">Tag</th>
                                    <th scope="col" className="px-6 py-3">Size</th>
                                    <th scope="col" className="px-6 py-3">Last Push</th>
                                    <th scope="col" className="px-6 py-3">Vulnerabilities</th>
                                    <th scope="col" className="px-6 py-3">Last Scanned</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {containerImages.length > 0 ? containerImages.map(img => (
                                    <tr key={img.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700/50">
                                        <td className="px-6 py-4 font-mono text-white">{img.repository}</td>
                                        <td className="px-6 py-4 font-mono text-gray-300">{img.tag}</td>
                                        <td className="px-6 py-4">{img.size}</td>
                                        <td className="px-6 py-4">{new Date(img.lastPush).toLocaleString()}</td>
                                        <td className={`px-6 py-4 ${getVulnerabilityClass(img)}`}>
                                            C:{img.vulnerabilities.critical} H:{img.vulnerabilities.high} M:{img.vulnerabilities.medium} L:{img.vulnerabilities.low}
                                        </td>
                                        <td className="px-6 py-4">{img.lastScanned}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                img.status === 'active' ? 'bg-green-600/20 text-green-400' :
                                                img.status === 'deprecated' ? 'bg-yellow-600/20 text-yellow-400' :
                                                'bg-red-600/20 text-red-400'
                                            }`}>
                                                {img.status.charAt(0).toUpperCase() + img.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button 
                                                onClick={() => handleImageScan(img)} 
                                                className="text-cyan-500 hover:text-cyan-400 text-sm mr-2"
                                                title="Get AI-powered vulnerability report"
                                            >
                                                AI Scan
                                            </button>
                                            <button className="text-blue-500 hover:text-blue-400 text-sm" title="View detailed image information">View Details</button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan={8} className="px-6 py-4 text-center text-gray-500">No container images found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Recent Registry Events/Audit Logs */}
                <Card title="Recent Registry Events" className="bg-gray-800/50 border border-gray-700">
                    <FeatureGuard featureKey="audit-logs-access">
                        <ul className="divide-y divide-gray-700">
                            {recentAuditLogs.length > 0 ? recentAuditLogs.map((log, index) => (
                                <li key={index} className="py-3 text-sm flex justify-between items-center">
                                    <div className="flex-grow">
                                        <span className="font-semibold text-white">{log.action}</span> - <span className="text-gray-300">{log.description}</span>
                                    </div>
                                    <span className="text-gray-500 text-xs">{new Date(log.timestamp).toLocaleString()}</span>
                                </li>
                            )) : (
                                <li className="py-3 text-sm text-gray-500 text-center">No recent registry-related audit logs.</li>
                            )}
                        </ul>
                        <p className="text-xs text-gray-500 mt-4">
                            Filtered audit trails showing activities related to container images and registry operations.
                            <a href="/megadashboard/security/audit-logs" className="ml-2 text-cyan-500 hover:underline">View All Logs</a>
                        </p>
                    </FeatureGuard>
                </Card>

                {/* Access Controls Summary */}
                <Card title="Registry Access Controls Summary" className="bg-gray-800/50 border border-gray-700">
                    <FeatureGuard featureKey="role-management-view">
                        <ul className="list-disc list-inside text-sm text-gray-300">
                            {relevantRoles.length > 0 ? relevantRoles.map((role, index) => (
                                <li key={index} className="mb-1">
                                    <span className="font-semibold text-white">{role.name}</span>: {role.permissions.filter(p => p.toLowerCase().includes('container-registry') || p.toLowerCase().includes('image management')).join(', ') || 'No specific permissions listed'}
                                </li>
                            )) : (
                                <li className="text-gray-500 text-center">No roles explicitly managing container registry access found.</li>
                            )}
                        </ul>
                        <p className="text-xs text-gray-500 mt-4">
                            Roles and permissions configured to manage access to the container registry and its images.
                            <a href="/megadashboard/security/role-management" className="ml-2 text-cyan-500 hover:underline">Manage Roles</a>
                        </p>
                    </FeatureGuard>
                </Card>

            </div>

            {/* AI Dockerfile Optimizer Modal */}
            {isOptimizerOpen && (
                 <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setOptimizerOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-5xl w-full mx-auto border border-gray-700" onClick={e=>e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-2xl font-bold text-white">AI Dockerfile Optimizer</h3>
                            <button onClick={() => setOptimizerOpen(false)} className="text-gray-400 hover:text-white text-xl">&times;</button>
                        </div>
                        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto">
                           <div>
                                <h4 className="text-lg font-semibold text-white mb-2">Original Dockerfile</h4>
                                <textarea 
                                    value={dockerfile} 
                                    onChange={e => setDockerfile(e.target.value)} 
                                    className="w-full h-80 bg-gray-900/50 p-4 rounded-lg font-mono text-sm text-gray-200 border border-gray-700 focus:ring-cyan-500 focus:border-cyan-500" 
                                    placeholder="Paste your Dockerfile here..."
                                />
                           </div>
                           <div>
                                <h4 className="text-lg font-semibold text-white mb-2">Optimized Dockerfile (AI Suggestion)</h4>
                                <div className="w-full h-80 bg-gray-900/50 p-4 rounded-lg font-mono text-sm text-gray-200 overflow-auto border border-gray-700 relative">
                                    {isLoading ? (
                                        <div className="flex items-center justify-center h-full">
                                            <span className="text-cyan-400">Optimizing...</span>
                                        </div>
                                    ) : (
                                        optimized || <span className="text-gray-500">Optimized content will appear here.</span>
                                    )}
                                </div>
                           </div>
                        </div>
                         <div className="p-4 border-t border-gray-700">
                             <button 
                                 onClick={handleOptimize} 
                                 disabled={isLoading} 
                                 className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-semibold rounded-lg hover:from-cyan-700 hover:to-blue-800 disabled:opacity-50 transition-all duration-200"
                             >
                                 {isLoading ? 'Optimizing...' : 'Analyze & Optimize Dockerfile'}
                             </button>
                         </div>
                    </div>
                 </div>
            )}

            {/* AI Vulnerability Report Modal */}
            {isVulnerabilityModalOpen && selectedImage && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setVulnerabilityModalOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full mx-auto border border-gray-700" onClick={e=>e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-2xl font-bold text-white">AI Vulnerability Report for {selectedImage.repository}:{selectedImage.tag}</h3>
                            <button onClick={() => setVulnerabilityModalOpen(false)} className="text-gray-400 hover:text-white text-xl">&times;</button>
                        </div>
                        <div className="p-6 max-h-[70vh] overflow-y-auto text-sm text-gray-200 whitespace-pre-line">
                            {vulnerabilityReport}
                        </div>
                        <div className="p-4 border-t border-gray-700">
                            <button onClick={() => setVulnerabilityModalOpen(false)} className="w-full py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-all duration-200">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <GlobalChatbot />
        </>
    );
};

export default ContainerRegistryView;
```