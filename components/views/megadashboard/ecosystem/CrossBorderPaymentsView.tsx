import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import BalanceSummary from '../../../BalanceSummary';
import RecentTransactions from '../../../RecentTransactions';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import ModalView from '../../../ModalView'; // Explicitly importing ModalView

import { GoogleGenerativeAI } from "@google/generative-ai"; // Corrected import for Gemini API

// Contexts
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';

// Data
import {
    getPaymentOrders,
    getCorporateTransactions,
    getCounterparties,
    getAnomalies,
    getRiskScores
} from '../../../../data/megadashboard/ecosystem'; // Assuming these are in ecosystem index or direct
import {
    getMockPaymentOrders,
    getMockCorporateTransactions,
    getMockCounterparties,
    getMockAnomalies,
    getMockRiskScores
} from '../../../../data/mockData'; // General mock data
import { getMLModels } from '../../../../data/mlModels';
import { getComplianceCases } from '../../../../data/complianceCases';
import { getFraudCases } from '../../../../data/fraudCases';
import { getPredictiveModels } from '../../../../data/megadashboard/analytics';


// Types
import { PaymentOrder, PaymentOrderStatus } from '../../../../types/models/corporate/payment-order';
import { CorporateTransaction } from '../../../../types/models/corporate/corporate-transaction';
import { Counterparty } from '../../../../types/models/corporate/counterparty';
import { FinancialAnomaly } from '../../../../types/models/corporate/financial-anomaly';
import { FraudCase } from '../../../../types/models/corporate/fraud-case';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { AIInsight } from '../../../../types/models/ai/ai-insight';
import { CurrencyCode } from '../../../../types/models/common/currency-code';
import { MLModel } from '../../../../types/models/ai/ml-model';
import { ComplianceCase } from '../../../../types/models/corporate/compliance-case';
import { PredictiveModel } from '../../../../types/models/ai/ml-model'; // Assuming PredictiveModel is an alias or part of ml-model.ts

// Constants
import { APP_NAME } from '../../../../constants';

export interface CrossBorderPaymentKpi {
    id: string;
    label: string;
    value: string;
    description: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    aiInsightPrompt?: string; // For AIDynamicKpiButton
}

export const mockCrossBorderKpis: CrossBorderPaymentKpi[] = [
    {
        id: 'cbp-volume',
        label: 'Total Volume (30D)',
        value: '$1.2M',
        description: 'Total value of cross-border payments in the last 30 days.',
        trend: 'up',
        trendValue: '5%',
        aiInsightPrompt: 'Analyze trends in cross-border payment volume over the last month and suggest optimization strategies for cross-border payments.'
    },
    {
        id: 'avg-fee',
        label: 'Avg. Fee Rate',
        value: '0.8%',
        description: 'Average fee percentage per cross-border transaction.',
        trend: 'down',
        trendValue: '0.1%',
        aiInsightPrompt: 'Identify opportunities to reduce average cross-border payment fee rates without compromising speed or security.'
    },
    {
        id: 'settlement-time',
        label: 'Avg. Settlement Time',
        value: '24 hrs',
        description: 'Average time for payments to settle.',
        trend: 'down',
        trendValue: '6 hrs',
        aiInsightPrompt: 'Explore methods to further decrease average cross-border payment settlement times, considering different payment corridors.'
    },
    {
        id: 'success-rate',
        label: 'Success Rate',
        value: '98.5%',
        description: 'Percentage of successfully completed cross-border payments.',
        trend: 'up',
        trendValue: '0.2%',
        aiInsightPrompt: 'Investigate common reasons for failed cross-border payments and propose solutions to improve the success rate.'
    },
];

export const mockFXRates = [
    { currencyPair: 'USD/EUR', bid: 0.92, ask: 0.93, change: '+0.001' },
    { currencyPair: 'USD/GBP', bid: 0.78, ask: 0.79, change: '-0.002' },
    { currencyPair: 'EUR/JPY', bid: 165.20, ask: 165.50, change: '+0.15' },
    { currencyPair: 'USD/BRL', bid: 5.15, ask: 5.20, change: '+0.05' },
    { currencyPair: 'USD/INR', bid: 83.10, ask: 83.30, change: '-0.10' },
];

export interface CrossBorderPaymentDetail {
    id: string;
    date: string;
    sender: string;
    receiver: string;
    amount: number;
    currency: CurrencyCode;
    status: PaymentOrderStatus;
    country: string;
    fee: number;
    fxRateApplied: number;
    complianceChecks: string[];
}

export const mockCrossBorderPayments: CrossBorderPaymentDetail[] = [
    {
        id: 'CBP001',
        date: '2023-10-26',
        sender: 'Acme Corp',
        receiver: 'Globex Inc.',
        amount: 15000,
        currency: 'EUR',
        status: PaymentOrderStatus.Completed,
        country: 'Germany',
        fee: 75,
        fxRateApplied: 0.925,
        complianceChecks: ['AML', 'KYC']
    },
    {
        id: 'CBP002',
        date: '2023-10-25',
        sender: 'DemoBank Inc.',
        receiver: 'Nexa Solutions',
        amount: 5000,
        currency: 'GBP',
        status: PaymentOrderStatus.Pending,
        country: 'UK',
        fee: 25,
        fxRateApplied: 0.785,
        complianceChecks: ['AML']
    },
    {
        id: 'CBP003',
        date: '2023-10-24',
        sender: 'FinTech Innovations',
        receiver: 'Pankaj Traders',
        amount: 2500,
        currency: 'INR',
        status: PaymentOrderStatus.Failed,
        country: 'India',
        fee: 12.5,
        fxRateApplied: 83.2,
        complianceChecks: ['AML', 'KYC', 'Sanctions Screening']
    },
    {
        id: 'CBP004',
        date: '2023-10-23',
        sender: 'Global Logistics',
        receiver: 'Samba Exports',
        amount: 7000,
        currency: 'BRL',
        status: PaymentOrderStatus.Completed,
        country: 'Brazil',
        fee: 35,
        fxRateApplied: 5.18,
        complianceChecks: ['AML']
    },
    {
        id: 'CBP005',
        date: '2023-10-22',
        sender: 'Tech Solutions Ltd',
        receiver: 'Alpha Distributors',
        amount: 10000,
        currency: 'USD',
        status: PaymentOrderStatus.Completed,
        country: 'Canada',
        fee: 50,
        fxRateApplied: 1.0,
        complianceChecks: ['AML']
    },
];

export const CrossBorderPaymentsView: React.FC = () => {
    const { getAIInsight } = useContext(AIContext);
    const { paymentOrders, corporateTransactions, counterparties, anomalies, riskScores, mlModels, complianceCases, fraudCases, predictiveModels } = useContext(DataContext);

    const [isComplianceModalOpen, setComplianceModalOpen] = useState(false);
    const [country, setCountry] = useState("Brazil");
    const [summary, setSummary] = useState('');
    const [isLoadingAI, setIsLoadingAI] = useState(false);
    const [kpiInsights, setKpiInsights] = useState<{ [key: string]: string }>({});
    const [paymentForm, setPaymentForm] = useState({
        recipient: '',
        amount: '',
        currency: 'USD',
        targetCountry: '',
        purpose: ''
    });
    const [isSendingPayment, setIsSendingPayment] = useState(false);
    const [sendPaymentMessage, setSendPaymentMessage] = useState('');

    const [crossBorderPayments, setCrossBorderPayments] = useState<CrossBorderPaymentDetail[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    useEffect(() => {
        setLoadingData(true);
        const timer = setTimeout(() => {
            // In a real application, you would filter paymentOrders/corporateTransactions for cross-border ones
            // For this example, we'll use a dedicated mock set.
            setCrossBorderPayments(mockCrossBorderPayments);

            // You might also load/filter data from DataContext here if it had specific cross-border fields
            const loadedPaymentOrders: PaymentOrder[] = paymentOrders.length > 0 ? paymentOrders : getMockPaymentOrders();
            const loadedCorporateTransactions: CorporateTransaction[] = corporateTransactions.length > 0 ? corporateTransactions : getMockCorporateTransactions();
            const loadedCounterparties: Counterparty[] = counterparties.length > 0 ? counterparties : getMockCounterparties();
            const loadedAnomalies: FinancialAnomaly[] = anomalies.length > 0 ? anomalies : getMockAnomalies();
            const loadedRiskScores = riskScores.length > 0 ? riskScores : getMockRiskScores();
            const loadedMLModels = mlModels.length > 0 ? mlModels : getMLModels(); // Corrected function call
            const loadedComplianceCases = complianceCases.length > 0 ? complianceCases : getComplianceCases(); // Corrected function call
            const loadedFraudCases = fraudCases.length > 0 ? fraudCases : getFraudCases(); // Corrected function call
            const loadedPredictiveModels = predictiveModels.length > 0 ? predictiveModels : getPredictiveModels();


            setLoadingData(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, [paymentOrders, corporateTransactions, counterparties, anomalies, riskScores, mlModels, complianceCases, fraudCases, predictiveModels]);

    const handleGenerateComplianceSummary = async () => {
        setIsLoadingAI(true);
        setSummary('');
        try {
            const ai = new GoogleGenerativeAI(process.env.VITE_API_KEY as string); // Corrected API key access
            const prompt = `Provide a brief, high-level summary of the key AML and KYC compliance considerations for sending payments to "${country}". Focus on common regulations, required documentation, and best practices for businesses.`;
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            setSummary(response.text());
        } catch (err) {
            console.error("Error generating compliance summary:", err);
            setSummary("Error generating compliance summary. Please check your API key, network, or try again with a different country.");
        } finally {
            setIsLoadingAI(false);
        }
    };

    const handleKpiInsightRequest = async (kpiId: string, prompt: string) => {
        setIsLoadingAI(true);
        try {
            const insight = await getAIInsight(prompt);
            setKpiInsights(prev => ({ ...prev, [kpiId]: insight || "No specific insight available at this moment." }));
        } catch (error) {
            console.error(`Error getting AI insight for KPI ${kpiId}:`, error);
            setKpiInsights(prev => ({ ...prev, [kpiId]: "Failed to fetch AI insight." }));
        } finally {
            setIsLoadingAI(false);
        }
    };

    const handlePaymentFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setPaymentForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmitPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSendingPayment(true);
        setSendPaymentMessage('');

        try {
            if (!paymentForm.recipient || !paymentForm.amount || !paymentForm.currency || !paymentForm.targetCountry) {
                throw new Error("Please fill all required payment fields.");
            }
            if (isNaN(Number(paymentForm.amount)) || Number(paymentForm.amount) <= 0) {
                throw new Error("Amount must be a positive number.");
            }

            console.log("Attempting to send cross-border payment:", paymentForm);

            const ai = new GoogleGenerativeAI(process.env.VITE_API_KEY as string);
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            const fraudCheckPrompt = `As a financial fraud detection AI, analyze the following payment request for potential fraud or compliance red flags. Consider the recipient, amount, currency, target country, and purpose. Provide a concise assessment (e.g., "Low Risk", "Medium Risk: Unusual Amount", "High Risk: Sanctions Concern"). Payment details: Recipient: ${paymentForm.recipient}, Amount: ${paymentForm.amount} ${paymentForm.currency}, Target Country: ${paymentForm.targetCountry}, Purpose: ${paymentForm.purpose}.`;
            const fraudResult = await model.generateContent(fraudCheckPrompt);
            const fraudAssessment = (await fraudResult.response).text();

            if (fraudAssessment.toLowerCase().includes('high risk') || fraudAssessment.toLowerCase().includes('suspicious')) {
                setSendPaymentMessage(`Payment flagged for review due to AI assessment: ${fraudAssessment}`);
            } else {
                await new Promise(resolve => setTimeout(resolve, 2000));
                setSendPaymentMessage(`Payment to ${paymentForm.recipient} for ${paymentForm.amount} ${paymentForm.currency} to ${paymentForm.targetCountry} initiated successfully! AI Assessment: ${fraudAssessment}`);
                const newPayment: CrossBorderPaymentDetail = {
                    id: `CBP${crossBorderPayments.length + 1}`,
                    date: new Date().toISOString().split('T')[0],
                    sender: APP_NAME,
                    receiver: paymentForm.recipient,
                    amount: Number(paymentForm.amount),
                    currency: paymentForm.currency as CurrencyCode,
                    status: PaymentOrderStatus.Pending,
                    country: paymentForm.targetCountry,
                    fee: Number(paymentForm.amount) * 0.005,
                    fxRateApplied: mockFXRates.find(rate => rate.currencyPair.includes(paymentForm.currency))?.bid || 1.0,
                    complianceChecks: ['AI Fraud Check', fraudAssessment]
                };
                setCrossBorderPayments(prev => [newPayment, ...prev]);
                setPaymentForm({ recipient: '', amount: '', currency: 'USD', targetCountry: '', purpose: '' });
            }

        } catch (error: any) {
            console.error("Error sending payment:", error);
            setSendPaymentMessage(`Failed to send payment: ${error.message}`);
        } finally {
            setIsSendingPayment(false);
        }
    };


    return (
        <>
            <div className="space-y-6 p-6 bg-gray-900 min-h-screen">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-extrabold text-white tracking-tight">Cross-Border Payments</h2>
                    <div className="flex space-x-3">
                        <FeatureGuard featureKey="ai_compliance_summary">
                            <button onClick={() => setComplianceModalOpen(true)} className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-base font-medium transition duration-200 ease-in-out shadow-md">
                                AI Compliance Advisor
                            </button>
                        </FeatureGuard>
                        {/* Assuming GlobalChatbot is a component that can be placed directly */}
                        {/* <FeatureGuard featureKey="global_chatbot_access">
                            <GlobalChatbot />
                        </FeatureGuard> */}
                    </div>
                </div>

                {loadingData ? (
                    <DynamicKpiLoader message="Loading Cross-Border Payment Data..." />
                ) : (
                    <>
                        {/* Section 1: Key Performance Indicators */}
                        <Card title="Cross-Border Payment Performance" className="bg-gray-800 border border-gray-700">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {mockCrossBorderKpis.map(kpi => (
                                    <DashboardTile
                                        key={kpi.id}
                                        title={kpi.label}
                                        value={kpi.value}
                                        description={kpi.description}
                                        footer={kpi.trend && (
                                            <span className={`text-sm flex items-center ${kpi.trend === 'up' ? 'text-green-400' : kpi.trend === 'down' ? 'text-red-400' : 'text-gray-400'}`}>
                                                {kpi.trend === 'up' ? '▲' : kpi.trend === 'down' ? '▼' : ''} {kpi.trendValue} {kpi.trend === 'up' ? 'increase' : kpi.trend === 'down' ? 'decrease' : ''}
                                            </span>
                                        )}
                                    >
                                        <AIDynamicKpiButton
                                            kpiId={kpi.id}
                                            prompt={kpi.aiInsightPrompt || `Provide an AI-driven insight for ${kpi.label}.`}
                                            onInsightGenerated={(id, insight) => setKpiInsights(prev => ({ ...prev, [id]: insight }))}
                                            isLoading={isLoadingAI}
                                        />
                                        {kpiInsights[kpi.id] && (
                                            <p className="mt-2 text-xs text-cyan-300 italic">{kpiInsights[kpi.id]}</p>
                                        )}
                                    </DashboardTile>
                                ))}
                            </div>
                        </Card>

                        {/* Section 2: Payment Initiation */}
                        <Card title="Initiate Cross-Border Payment" className="bg-gray-800 border border-gray-700">
                            <form onSubmit={handleSubmitPayment} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="recipient" className="block text-sm font-medium text-gray-300">Recipient Name/Entity</label>
                                        <input
                                            type="text"
                                            id="recipient"
                                            name="recipient"
                                            value={paymentForm.recipient}
                                            onChange={handlePaymentFormChange}
                                            placeholder="e.g., Global Import Co."
                                            className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm p-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="amount" className="block text-sm font-medium text-gray-300">Amount</label>
                                        <input
                                            type="number"
                                            id="amount"
                                            name="amount"
                                            value={paymentForm.amount}
                                            onChange={handlePaymentFormChange}
                                            placeholder="e.g., 10000.00"
                                            min="0.01"
                                            step="0.01"
                                            className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm p-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="currency" className="block text-sm font-medium text-gray-300">Currency</label>
                                        <select
                                            id="currency"
                                            name="currency"
                                            value={paymentForm.currency}
                                            onChange={handlePaymentFormChange}
                                            className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm p-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500"
                                            required
                                        >
                                            <option value="USD">USD - US Dollar</option>
                                            <option value="EUR">EUR - Euro</option>
                                            <option value="GBP">GBP - British Pound</option>
                                            <option value="JPY">JPY - Japanese Yen</option>
                                            <option value="BRL">BRL - Brazilian Real</option>
                                            <option value="INR">INR - Indian Rupee</option>
                                            <option value="CAD">CAD - Canadian Dollar</option>
                                            <option value="AUD">AUD - Australian Dollar</option>
                                            <option value="CHF">CHF - Swiss Franc</option>
                                            <option value="CNY">CNY - Chinese Yuan</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="targetCountry" className="block text-sm font-medium text-gray-300">Target Country</label>
                                        <input
                                            type="text"
                                            id="targetCountry"
                                            name="targetCountry"
                                            value={paymentForm.targetCountry}
                                            onChange={handlePaymentFormChange}
                                            placeholder="e.g., Germany, India, Canada"
                                            className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm p-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="purpose" className="block text-sm font-medium text-gray-300">Purpose of Payment (Optional)</label>
                                    <textarea
                                        id="purpose"
                                        name="purpose"
                                        value={paymentForm.purpose}
                                        onChange={handlePaymentFormChange}
                                        placeholder="e.g., Supplier Invoice #12345, Consulting Services, Family Support"
                                        rows={2}
                                        className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm p-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isSendingPayment}
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-semibold transition duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSendingPayment ? 'Sending Payment...' : 'Send Payment'}
                                </button>
                                {sendPaymentMessage && (
                                    <p className={`mt-3 text-sm font-medium ${sendPaymentMessage.includes('Failed') || sendPaymentMessage.includes('flagged') || sendPaymentMessage.includes('review') ? 'text-red-400' : 'text-green-400'}`}>
                                        {sendPaymentMessage}
                                    </p>
                                )}
                            </form>
                        </Card>


                        {/* Section 3: Recent Cross-Border Payments */}
                        <Card title="Recent Cross-Border Payments" className="bg-gray-800 border border-gray-700">
                            {crossBorderPayments.length > 0 ? (
                                <RecentTransactions transactions={crossBorderPayments.map(p => ({
                                    id: p.id,
                                    date: p.date,
                                    description: `Payment to ${p.receiver} (${p.country})`,
                                    amount: p.amount,
                                    currency: p.currency,
                                    type: 'DEBIT', // Assuming outbound payment
                                    status: p.status === PaymentOrderStatus.Completed ? 'completed' : p.status === PaymentOrderStatus.Pending ? 'pending' : 'failed'
                                }))} />
                            ) : (
                                <p className="text-gray-400 text-center py-4">No recent cross-border payments found.</p>
                            )}
                        </Card>

                        {/* Section 4: AI Insights for Cross-Border */}
                        <FeatureGuard featureKey="ai_general_insights">
                            <AIInsights
                                title="AI-Powered Cross-Border Insights"
                                defaultPrompt="Provide general insights and best practices for optimizing cross-border payments for businesses, including tips on cost reduction, speed, compliance, and emerging trends in international finance."
                            />
                        </FeatureGuard>

                        {/* Section 5: FX Rates */}
                        <Card title="Live FX Rates" className="bg-gray-800 border border-gray-700">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-700">
                                    <thead className="bg-gray-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Currency Pair</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Bid</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Ask</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Change (24h)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                                        {mockFXRates.map((rate, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{rate.currencyPair}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{rate.bid.toFixed(4)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{rate.ask.toFixed(4)}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${rate.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                                                    {rate.change}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>

                        {/* Section 6: Multi-Currency Balance Summary (if applicable to user) */}
                        <FeatureGuard featureKey="multi_currency_accounts">
                            <BalanceSummary />
                        </FeatureGuard>

                        {/* Section 7: Related Data and Tools */}
                        <Card title="Related Compliance & Risk Data" className="bg-gray-800 border border-gray-700">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-300">
                                <p><strong>Compliance Cases:</strong> <span className="text-cyan-400">{complianceCases.length}</span> open cases potentially related to cross-border transactions.</p>
                                <p><strong>Fraud Cases:</strong> <span className="text-orange-400">{fraudCases.length}</span> detected fraud attempts in international payments.</p>
                                <p><strong>ML Models:</strong> <span className="text-purple-400">{mlModels.filter(m => m.tags.includes('cross-border') || m.tags.includes('fraud')).length}</span> active models for payment screening and anomaly detection.</p>
                                {/* Could add links to dedicated views here, e.g., <Link to="/megadashboard/security/fraud-detection">View Fraud Detection</Link> */}
                                <p><strong>Risk Scores:</strong> <span className="text-yellow-400">{riskScores.length}</span> aggregated risk scores influencing transaction limits.</p>
                                <p><strong>Predictive Models:</strong> <span className="text-teal-400">{predictiveModels.length}</span> models deployed for future payment trend predictions.</p>
                                <p><strong>Counterparties:</strong> <span className="text-blue-400">{counterparties.length}</span> managed international counterparties.</p>
                            </div>
                        </Card>
                    </>
                )}
            </div>

            {/* AI Compliance Summary Modal */}
            <ModalView isOpen={isComplianceModalOpen} onClose={() => setComplianceModalOpen(false)} title="AI Compliance Summary Generator">
                <div className="p-6 space-y-4 bg-gray-800 rounded-b-lg">
                    <p className="text-gray-300 text-sm">Enter a target country to receive a high-level overview of AML (Anti-Money Laundering) and KYC (Know Your Customer) compliance considerations for cross-border payments. The AI will provide insights into common regulations and best practices specific to that region.</p>
                    <input
                        type="text"
                        value={country}
                        onChange={e => setCountry(e.target.value)}
                        placeholder="e.g., India, China, UK, Nigeria"
                        className="w-full bg-gray-700/50 p-2.5 rounded-md text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                    <button
                        onClick={handleGenerateComplianceSummary}
                        disabled={isLoadingAI}
                        className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 rounded-md text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 ease-in-out"
                    >
                        {isLoadingAI ? 'Generating...' : 'Generate Summary'}
                    </button>
                    <Card title={`Compliance Summary for ${country}`} className="bg-gray-700 border-gray-600">
                        <div className="min-h-[10rem] text-sm text-gray-300 whitespace-pre-line p-2">
                            {isLoadingAI ? (
                                <div className="animate-pulse text-gray-500 flex items-center justify-center h-full">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Generating compliance report...
                                </div>
                            ) : summary ? (
                                summary
                            ) : (
                                <div className="text-gray-500 text-center py-4">Summary will appear here after generation.</div>
                            )}
                        </div>
                    </Card>
                </div>
            </ModalView>
        </>
    );
};

export default CrossBorderPaymentsView;