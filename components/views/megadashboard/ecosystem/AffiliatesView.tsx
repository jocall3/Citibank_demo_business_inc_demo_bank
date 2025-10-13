// components/views/megadashboard/ecosystem/AffiliatesView.tsx
import React, { useState, useEffect, useContext, useMemo } from 'react';
import Card from '../../../Card';
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import AIWrapper from '../../../AIWrapper';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';
import { GoogleGenAI } from "@google/genai";

// FontAwesome icons for KPIs
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faChartLine, faWallet, faUsers, faHourglassHalf, faPercentage, faHandshake, faClipboardList, faDollarSign, faExternalLinkAlt, faEnvelopeOpenText, faChartSimple, faCircleDollarSign } from '@fortawesome/free-solid-svg-icons';

// Local types for this view (these could be moved to types/models/megadashboard/ecosystem/affiliate.ts if a dedicated file is created)
export type AffiliateStatus = 'active' | 'pending' | 'suspended';
export type AffiliateTier = 'bronze' | 'silver' | 'gold' | 'platinum';
export type MarketingMaterialType = 'banner' | 'link' | 'email_template' | 'video_ad';

export interface MarketingMaterial {
    id: string;
    name: string;
    type: MarketingMaterialType;
    url: string;
    description?: string;
}

export interface Affiliate {
    id: string;
    name: string;
    referrals: number;
    conversionRate: number; // percentage
    commission: number; // YTD earnings
    status: AffiliateStatus;
    tier: AffiliateTier;
    lastPaymentDate: string; // ISO date string
    nextPayoutAmount: number;
    marketingMaterialsProvided: MarketingMaterial[];
    aiInsights?: string[]; // New field for AI-driven recommendations specific to an affiliate
}

export interface AffiliateProgramKPIs {
    totalAffiliates: number;
    activeAffiliates: number;
    totalPayoutsYTD: number;
    pendingPayouts: number;
    averageCommissionRate: number; // percentage
    newReferralsLast30Days: number;
    topPerformingAffiliate: Affiliate | null;
}

// Mock Data
const MOCK_AFFILIATES: Affiliate[] = [
    { id: 'aff-1', name: 'Fintech Weekly', referrals: 1250, conversionRate: 15, commission: 18750, status: 'active', tier: 'gold', lastPaymentDate: '2024-05-20', nextPayoutAmount: 2500, marketingMaterialsProvided: [] },
    { id: 'aff-2', name: 'The AI Investor', referrals: 980, conversionRate: 12, commission: 11760, status: 'active', tier: 'silver', lastPaymentDate: '2024-05-25', nextPayoutAmount: 1500, marketingMaterialsProvided: [] },
    { id: 'aff-3', name: 'Future Finance Blog', referrals: 750, conversionRate: 18, commission: 13500, status: 'active', tier: 'gold', lastPaymentDate: '2024-05-18', nextPayoutAmount: 1800, marketingMaterialsProvided: [] },
    { id: 'aff-4', name: 'Crypto Pulse', referrals: 500, conversionRate: 10, commission: 5000, status: 'pending', tier: 'bronze', lastPaymentDate: '2024-05-10', nextPayoutAmount: 800, marketingMaterialsProvided: [] },
    { id: 'aff-5', name: 'Global Money Insights', referrals: 2000, conversionRate: 20, commission: 40000, status: 'active', tier: 'platinum', lastPaymentDate: '2024-05-28', nextPayoutAmount: 5000, marketingMaterialsProvided: [] },
];

export const MOCK_MARKETING_MATERIALS: MarketingMaterial[] = [
    { id: 'mkt-1', name: 'Main Banner 728x90', type: 'banner', url: 'https://example.com/banners/main_728x90.png', description: 'Standard banner for website footers.' },
    { id: 'mkt-2', name: 'Signup Link', type: 'link', url: 'https://example.com/affiliate/signup?refid=[AFF_ID]', description: 'Direct link to signup page. Replace [AFF_ID] with affiliate specific ID.' },
    { id: 'mkt-3', name: 'Introductory Email Template', type: 'email_template', url: 'https://example.com/affiliate/email_template_intro.html', description: 'HTML email template for new user acquisition.' },
    { id: 'mkt-4', name: 'Short Explainer Video', type: 'video_ad', url: 'https://example.com/videos/explainer_short.mp4', description: '15-second video ad for social media.' },
];

const calculateAffiliateKPIs = (affiliates: Affiliate[]): AffiliateProgramKPIs => {
    const totalAffiliates = affiliates.length;
    const activeAffiliates = affiliates.filter(a => a.status === 'active').length;
    const totalPayoutsYTD = affiliates.reduce((sum, a) => sum + a.commission, 0);
    const pendingPayouts = affiliates.reduce((sum, a) => sum + a.nextPayoutAmount, 0);
    const averageCommissionRate = affiliates.length > 0
        ? (affiliates.reduce((sum, a) => sum + a.conversionRate, 0) / affiliates.length)
        : 0;
    const newReferralsLast30Days = Math.floor(Math.random() * 200) + 50; // Mocking new referrals
    const topPerformingAffiliate = affiliates.sort((a, b) => b.commission - a.commission)[0] || null;

    return {
        totalAffiliates,
        activeAffiliates,
        totalPayoutsYTD,
        pendingPayouts,
        averageCommissionRate,
        newReferralsLast30Days,
        topPerformingAffiliate,
    };
};

const AffiliatesView: React.FC = () => {
    const [affiliates, setAffiliates] = useState<Affiliate[]>(MOCK_AFFILIATES);
    const [isOutreachModalOpen, setOutreachModalOpen] = useState(false);
    const [selectedAffiliateName, setSelectedAffiliateName] = useState("The AI Investor"); // Renamed for clarity
    const [outreachMsg, setOutreachMsg] = useState('');
    const [isLoadingAI, setIsLoadingAI] = useState(false); // Renamed for clarity
    const [aiInsightLoading, setAiInsightLoading] = useState(false);
    const [aiAffiliateRecommendation, setAiAffiliateRecommendation] = useState<string | null>(null);

    // Assuming AIContext provides addAIInsight for global AI activity logging
    const { addAIInsight } = useContext(AIContext) || { addAIInsight: () => {} };

    const affiliateKPIs = useMemo(() => calculateAffiliateKPIs(affiliates), [affiliates]);

    const handleGenerateOutreach = async () => {
        setIsLoadingAI(true);
        setOutreachMsg('');
        try {
            if (!process.env.API_KEY) {
                throw new Error("API_KEY is not defined in environment variables. Please configure your .env file.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            const prompt = `Write a friendly and professional outreach email to a potential new affiliate partner named "${selectedAffiliateName}". Introduce Demo Bank and highlight the benefits of our affiliate program, including competitive commission rates, dedicated support, and advanced tracking tools. Emphasize potential for high earnings and a strong partnership.`;
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const generatedText = response.text();
            setOutreachMsg(generatedText);
            addAIInsight?.(`Generated affiliate outreach email for ${selectedAffiliateName}.`);
        } catch (err) {
            console.error("Error generating outreach message:", err);
            setOutreachMsg(`Error generating outreach message: ${(err as Error).message}`);
        } finally {
            setIsLoadingAI(false);
        }
    };

    const generateAIAffiliateRecommendations = async () => {
        setAiInsightLoading(true);
        setAiAffiliateRecommendation(null);
        try {
            if (!process.env.API_KEY) {
                throw new Error("API_KEY is not defined in environment variables. Please configure your .env file.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            const prompt = `Based on the following mock affiliate data: ${JSON.stringify(MOCK_AFFILIATES, null, 2)}, provide a concise AI recommendation for improving the Demo Bank affiliate program or identifying new affiliate types to target. Focus on growth strategies, potential underperforming areas, and opportunities for increasing engagement and payouts.`;
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const generatedText = response.text();
            setAiAffiliateRecommendation(generatedText);
            addAIInsight?.(`Generated AI recommendation for affiliate program strategy.`);
        } catch (err) {
            console.error("Error generating AI affiliate recommendation:", err);
            setAiAffiliateRecommendation(`Error generating AI recommendation: ${(err as Error).message}`);
        } finally {
            setAiInsightLoading(false);
        }
    };

    return (
        <>
            <div className="space-y-6 p-6 bg-gray-900 min-h-screen text-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-white tracking-tight">Affiliate Ecosystem</h2>
                    <div className="flex space-x-4">
                        <button onClick={() => setOutreachModalOpen(true)} className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-base font-medium transition duration-200 ease-in-out shadow-lg flex items-center">
                            <FontAwesomeIcon icon={faEnvelopeOpenText} className="mr-2" /> AI Outreach Writer
                        </button>
                        <FeatureGuard featureKey="aiAffiliateInsights">
                            <AIDynamicKpiButton
                                kpiName="Affiliate Program Strategy"
                                description="Generate AI-powered insights for optimizing the affiliate program."
                                icon={faLightbulb}
                                onClick={generateAIAffiliateRecommendations}
                                isLoading={aiInsightLoading}
                            />
                        </FeatureGuard>
                    </div>
                </div>

                {/* Affiliate Program KPIs */}
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                    <DashboardTile title="Total Affiliates" value={affiliateKPIs.totalAffiliates.toLocaleString()} icon={faUsers} />
                    <DashboardTile title="Active Affiliates" value={affiliateKPIs.activeAffiliates.toLocaleString()} icon={faHandshake} color="text-green-400" />
                    <DashboardTile title="Total Payouts YTD" value={`$${affiliateKPIs.totalPayoutsYTD.toLocaleString()}`} icon={faCircleDollarSign} color="text-indigo-400" />
                    <DashboardTile title="Pending Payouts" value={`$${affiliateKPIs.pendingPayouts.toLocaleString()}`} icon={faHourglassHalf} color="text-yellow-400" />
                    <DashboardTile title="Avg. Conversion Rate" value={`${affiliateKPIs.averageCommissionRate.toFixed(2)}%`} icon={faPercentage} />
                    <DashboardTile title="New Referrals (30D)" value={affiliateKPIs.newReferralsLast30Days.toLocaleString()} icon={faChartSimple} color="text-teal-400" />
                    {affiliateKPIs.topPerformingAffiliate && (
                        <DashboardTile
                            title="Top Affiliate"
                            value={affiliateKPIs.topPerformingAffiliate.name}
                            subValue={`$${affiliateKPIs.topPerformingAffiliate.commission.toLocaleString()} YTD`}
                            icon={faChartLine}
                            color="text-purple-400"
                        />
                    )}
                     <AIDynamicKpiButton
                        kpiName="Next Growth Area"
                        description="AI suggests the next big market for affiliate expansion."
                        icon={faLightbulb}
                        onClick={() => alert("AI is thinking about growth areas...")} // Placeholder for more complex AI call
                        isLoading={false} // Placeholder
                    />
                </section>

                {aiAffiliateRecommendation && (
                    <AIWrapper>
                        <AIInsights
                            title="AI Affiliate Strategy Recommendation"
                            insights={aiAffiliateRecommendation}
                            isLoading={aiInsightLoading}
                            onRefresh={generateAIAffiliateRecommendations}
                        />
                    </AIWrapper>
                )}

                {/* Affiliate Leaderboard */}
                <Card title="Affiliate Leaderboard" className="mb-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-800">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Name</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Tier</th>
                                    <th scope="col" className="px-6 py-3">Referrals</th>
                                    <th scope="col" className="px-6 py-3">Conversion</th>
                                    <th scope="col" className="px-6 py-3">Commission (YTD)</th>
                                    <th scope="col" className="px-6 py-3">Next Payout (Date)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {affiliates.map(a => (
                                    <tr key={a.id} className="bg-gray-800/50 border-b border-gray-700 hover:bg-gray-700/50 transition duration-150">
                                        <td className="px-6 py-4 font-medium text-white">{a.name}</td>
                                        <td className={`px-6 py-4 ${a.status === 'active' ? 'text-green-400' : a.status === 'pending' ? 'text-yellow-400' : 'text-red-400'}`}>
                                            {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                                        </td>
                                        <td className="px-6 py-4">{a.tier.charAt(0).toUpperCase() + a.tier.slice(1)}</td>
                                        <td className="px-6 py-4">{a.referrals.toLocaleString()}</td>
                                        <td className="px-6 py-4">{a.conversionRate}%</td>
                                        <td className="px-6 py-4 font-mono text-white">${a.commission.toLocaleString()}</td>
                                        <td className="px-6 py-4 font-mono text-white">${a.nextPayoutAmount.toLocaleString()} ({new Date(a.lastPaymentDate).toLocaleDateString()})</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Marketing Resources for Affiliates */}
                <Card title="Marketing Resources" className="mb-6">
                    <p className="text-gray-400 mb-4">Provide your affiliates with a range of effective marketing materials to maximize their conversion rates.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {MOCK_MARKETING_MATERIALS.map(material => (
                            <div key={material.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-cyan-500 transition duration-200 flex flex-col justify-between">
                                <div>
                                    <h4 className="text-lg font-semibold text-white mb-2">{material.name}</h4>
                                    <p className="text-gray-400 text-sm mb-3">{material.description}</p>
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-500">
                                    <span className="bg-gray-700/50 px-3 py-1 rounded-full text-xs text-gray-300">{material.type.replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span>
                                    <a href={material.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center ml-2">
                                        View/Download <FontAwesomeIcon icon={faExternalLinkAlt} className="ml-1 text-xs" />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* AI Outreach Modal */}
                {isOutreachModalOpen && (
                     <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setOutreachModalOpen(false)}>
                        <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full border border-gray-700" onClick={e=>e.stopPropagation()}>
                            <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-white">AI Affiliate Outreach Writer</h3>
                                <button onClick={() => setOutreachModalOpen(false)} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
                            </div>
                            <div className="p-6 space-y-4">
                                 <label htmlFor="affiliateNameInput" className="block text-sm font-medium text-gray-300">Affiliate Name/Company</label>
                                 <input
                                    id="affiliateNameInput"
                                    type="text"
                                    value={selectedAffiliateName}
                                    onChange={e => setSelectedAffiliateName(e.target.value)}
                                    className="w-full bg-gray-700/50 p-3 rounded-md text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500 placeholder-gray-500"
                                    placeholder="e.g., Global Finance Partners"
                                 />
                                 <button onClick={handleGenerateOutreach} disabled={isLoadingAI} className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 flex items-center justify-center">
                                     {isLoadingAI ? (
                                         <DynamicKpiLoader loadingText="Generating Email..." />
                                     ) : (
                                         <span><FontAwesomeIcon icon={faEnvelopeOpenText} className="mr-2" /> Generate Email</span>
                                     )}
                                 </button>
                                <Card title="Generated Email">
                                    <div className="min-h-[10rem] max-h-60 overflow-y-auto text-sm text-gray-300 whitespace-pre-line bg-gray-900 p-4 rounded-md border border-gray-700 leading-relaxed">
                                        {isLoadingAI ? <DynamicKpiLoader loadingText="Awaiting AI response..." /> : outreachMsg || "Your AI-generated email will appear here. Adjust the affiliate name for tailored messages."}
                                    </div>
                                </Card>
                            </div>
                        </div>
                     </div>
                )}
            </div>
        </>
    );
};

export default AffiliatesView;