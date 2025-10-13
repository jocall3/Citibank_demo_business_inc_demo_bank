// components/views/megadashboard/finance/MortgagesView.tsx
import React, { useContext, useState, useEffect } from 'react';
import Card from '../../../Card'; // Existing
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';
import AIAdvisorView from '../../AIAdvisorView';
import AIInsights from '../../AIInsights';
import AIDynamicKpiButton from '../../AIDynamicKpiButton';
import DynamicKpiLoader from '../../DynamicKpiLoader';
import AppCard from '../../AppCard';
import DashboardTile from '../../DashboardTile'; // Keeping DashboardTile, though not explicitly used now, it could be for custom KPI tiles.
import FeatureGuard from '../../FeatureGuard';
import ModalView from '../../ModalView';
import RecentTransactions from '../../RecentTransactions';
import WealthTimeline from '../../WealthTimeline';
import { Loan } from '../../../../types/models/personal/loan';
import { RealEstateAsset } from '../../../../types/models/personal/real-estate-asset';
import { FinancialGoal } from '../../../../types/models/personal/financial-goal'; // For linking mortgages to user financial goals
import { Transaction } from '../../../../types/models/personal/transaction';
import { AIInsight } from '../../../../types/models/ai/ai-insight';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { CurrencyCode } from '../../../../types/models/common/currency-code';
import { ISODateString } from '../../../../types/models/common/iso-date-string';
import { UUID } from '../../../../types/models/common/uuid';
import { mockTransactions } from '../../../../data/transactions'; // Assuming mock transactions exist and can be filtered
import { mockFinancialGoals } from '../../../../data/financialGoals'; // If we wanted to show progress towards homeownership goals
import { AnomalyDetectionView } from '../../corporate/AnomalyDetectionView'; // For detecting anomalies in mortgage payments/applications
import { CorporateCommandView } from '../../CorporateCommandView'; // For high-level corporate oversight related to mortgage portfolio
import { LoanApplicationsView } from './LoanApplicationsView';
import { InsuranceHubView } from './InsuranceHubView';
import { TaxCenterView } from './TaxCenterView';
import { APIStatusView } from '../../platform/APIStatusView'; // To check status of mortgage-related APIs
import { SecurityView } from '../../SecurityView'; // General security overview
import { ComplianceView } from '../../corporate/ComplianceView'; // Regulatory compliance for mortgages
import { AccessControlsView } from '../security/AccessControlsView'; // Managing access to sensitive mortgage data
import { FraudDetectionView } from '../security/FraudDetectionView'; // Detecting fraud in mortgage applications/transactions
import { AuditLogsView } from '../security/AuditLogsView'; // For audit trails of mortgage-related actions
import PlaidLinkButton from '../../PlaidLinkButton'; // For linking external mortgage accounts

// Mock Data for Mortgages
interface MortgageApplication {
    id: UUID;
    applicantId: UUID;
    propertyAddress: string;
    loanAmount: number;
    status: 'Pending' | 'Approved' | 'Rejected' | 'In Review';
    submissionDate: ISODateString;
    expectedCloseDate?: ISODateString;
    loanOfficer?: string;
}

interface Mortgage extends Loan {
    property: RealEstateAsset;
    interestRate: number;
    amortizationSchedule: { date: ISODateString; principal: number; interest: number; balance: number }[];
    equity: number;
    nextPaymentDue: { amount: number; date: ISODateString };
}

const mockMortgages: Mortgage[] = [
    {
        id: 'mortgage-1',
        accountId: 'account-1',
        loanType: 'Mortgage',
        originalAmount: 300000,
        currentBalance: 250000,
        interestRate: 3.5,
        startDate: '2020-01-15' as ISODateString,
        endDate: '2050-01-15' as ISODateString,
        minimumPayment: 1347,
        nextPaymentDue: { amount: 1347, date: '2024-11-01' as ISODateString },
        property: {
            id: 'asset-house-1',
            type: 'Residential',
            address: '123 Main St, Anytown, USA',
            value: 400000,
            purchaseDate: '2020-01-10' as ISODateString,
            imageUrl: 'https://via.placeholder.com/150/0000FF/FFFFFF?text=Property+1'
        },
        amortizationSchedule: [], // Simplified for mock
        equity: 150000,
    },
    {
        id: 'mortgage-2',
        accountId: 'account-2',
        loanType: 'Refinance Mortgage',
        originalAmount: 200000,
        currentBalance: 180000,
        interestRate: 4.0,
        startDate: '2022-03-01' as ISODateString,
        endDate: '2042-03-01' as ISODateString,
        minimumPayment: 1000,
        nextPaymentDue: { amount: 1000, date: '2024-11-05' as ISODateString },
        property: {
            id: 'asset-house-2',
            type: 'Residential',
            address: '456 Oak Ave, Otherville, USA',
            value: 250000,
            purchaseDate: '2018-05-20' as ISODateString,
            imageUrl: 'https://via.placeholder.com/150/FF0000/FFFFFF?text=Property+2'
        },
        amortizationSchedule: [],
        equity: 70000,
    }
];

const mockMortgageApplications: MortgageApplication[] = [
    {
        id: 'app-1',
        applicantId: 'user-1',
        propertyAddress: '789 Pine Ln, Sometown, USA',
        loanAmount: 350000,
        status: 'In Review',
        submissionDate: '2024-10-10' as ISODateString,
        loanOfficer: 'Jane Doe',
    },
    {
        id: 'app-2',
        applicantId: 'user-2',
        propertyAddress: '101 Cedar Rd, Anyplace, USA',
        loanAmount: 280000,
        status: 'Pending',
        submissionDate: '2024-10-15' as ISODateString,
        expectedCloseDate: '2024-12-01' as ISODateString,
    }
];

// Reusable component for mortgage details, could be moved to its own file
export const MortgageCard: React.FC<{ mortgage: Mortgage }> = ({ mortgage }) => (
    <Card className="flex flex-col space-y-4">
        <h3 className="text-xl font-semibold text-white">{mortgage.property.address}</h3>
        <p className="text-gray-400">Current Balance: <span className="text-blue-400">${mortgage.currentBalance.toLocaleString()}</span></p>
        <p className="text-gray-400">Interest Rate: <span className="text-green-400">{mortgage.interestRate}%</span></p>
        <p className="text-gray-400">Est. Equity: <span className="text-purple-400">${mortgage.equity.toLocaleString()}</span></p>
        <p className="text-gray-400">Next Payment: <span className="text-yellow-400">${mortgage.nextPaymentDue.amount.toLocaleString()} on {mortgage.nextPaymentDue.date}</span></p>
        <div className="mt-4">
            <img src={mortgage.property.imageUrl} alt="Property" className="w-full h-32 object-cover rounded-md" />
        </div>
        <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">View Details</button>
    </Card>
);

export const MortgageApplicationCard: React.FC<{ application: MortgageApplication }> = ({ application }) => (
    <Card className="flex flex-col space-y-4">
        <h3 className="text-xl font-semibold text-white">Application for {application.propertyAddress}</h3>
        <p className="text-gray-400">Loan Amount: <span className="text-blue-400">${application.loanAmount.toLocaleString()}</span></p>
        <p className="text-gray-400">Status: <span className={`font-medium ${application.status === 'Approved' ? 'text-green-500' : application.status === 'Rejected' ? 'text-red-500' : 'text-yellow-500'}`}>{application.status}</span></p>
        <p className="text-gray-400">Submission Date: {application.submissionDate}</p>
        {application.loanOfficer && <p className="text-gray-400">Loan Officer: {application.loanOfficer}</p>}
        {application.expectedCloseDate && <p className="text-gray-400">Expected Close: {application.expectedCloseDate}</p>}
        <button className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">Track Application</button>
    </Card>
);


const MortgagesView: React.FC = () => {
    const dataContext = useContext(DataContext);
    const aiContext = useContext(AIContext);
    const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
    const [currentMortgages, setCurrentMortgages] = useState<Mortgage[]>([]);
    const [mortgageApplications, setMortgageApplications] = useState<MortgageApplication[]>([]);
    const [kpis, setKpis] = useState<DynamicKpi[]>([]);
    const [aiMortgageInsights, setAiMortgageInsights] = useState<AIInsight[]>([]);

    useEffect(() => {
        // Simulate data fetching
        setCurrentMortgages(mockMortgages);
        setMortgageApplications(mockMortgageApplications);

        // Simulate fetching AI Insights and KPIs
        const fetchedInsights: AIInsight[] = [
            { id: 'ai-insight-1', title: 'Optimal Refinance Opportunity', content: 'Your mortgage interest rate is above current market averages. Consider refinancing to a 3.2% fixed rate to save approximately $150/month.', severity: 'high', type: 'opportunity', timestamp: '2024-10-25T10:00:00Z' as ISODateString },
            { id: 'ai-insight-2', title: 'Property Value Increase', content: 'Your property at 123 Main St has seen a 5% increase in value over the last quarter. This increases your available home equity.', severity: 'medium', type: 'information', timestamp: '2024-10-24T14:30:00Z' as ISODateString },
            { id: 'ai-insight-3', title: 'Mortgage Payment Due Soon', content: 'A payment of $1347 is due on November 1st for your Main St property.', severity: 'low', type: 'alert', timestamp: '2024-10-26T09:00:00Z' as ISODateString },
        ];
        setAiMortgageInsights(fetchedInsights);

        const fetchedKpis: DynamicKpi[] = [
            { id: 'kpi-mortgage-value', name: 'Total Mortgage Portfolio Value', value: 430000, unit: 'USD', trend: 'up', trendChange: 2.1, description: 'Aggregate outstanding balance of all active mortgages.' },
            { id: 'kpi-avg-rate', name: 'Average Interest Rate', value: 3.75, unit: '%', trend: 'down', trendChange: -0.15, description: 'Average interest rate across your mortgage portfolio.' },
            { id: 'kpi-equity', name: 'Total Estimated Equity', value: 220000, unit: 'USD', trend: 'up', trendChange: 3.5, description: 'Sum of estimated equity across all owned properties with mortgages.' },
            { id: 'kpi-applications', name: 'Pending Applications', value: 2, unit: '', trend: 'flat', trendChange: 0, description: 'Number of active mortgage applications.' },
        ];
        setKpis(fetchedKpis);

    }, [dataContext, aiContext]);


    // Function to simulate submitting a new mortgage application
    const handleSubmitApplication = () => {
        alert('Simulating mortgage application submission...');
        setIsApplicationModalOpen(false);
        // In a real app, this would involve API calls and state updates
    };

    const handleKpiClick = (kpi: DynamicKpi) => {
        alert(`KPI Clicked: ${kpi.name} - ${kpi.value} ${kpi.unit}`);
        // Here you might navigate to a detailed report or open a modal
    };

    return (
        <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-6">Mortgage Command Center</h1>

            {/* Overall Mission Brief */}
            <Card title="Mission Brief" className="bg-gray-800 border border-gray-700">
                <p className="text-gray-400 leading-relaxed">
                    A comprehensive platform for mortgage origination, servicing, and portfolio management. This system is enhanced with AI-driven forecasting and real-time risk analysis to navigate the complexities of the housing market.
                    Our advanced tools provide granular insights into market trends, property valuations, and personalized refinancing opportunities.
                </p>
            </Card>

            {/* AI-Powered Insights & Tools */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">AI-Powered Insights & Tools</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card title="AI Interest Rate Forecasting" className="bg-gray-800 border border-gray-700">
                    <p className="text-gray-400">Our predictive models forecast future interest rate movements, allowing for proactive hedging and informed decisions on new mortgage products.</p>
                    <AIDynamicKpiButton kpi={{ id: 'kpi-forecast', name: 'Next 6-Month Rate Outlook', value: 0.25, unit: '% increase', trend: 'up', trendChange: 0.05 }} onClick={handleKpiClick} />
                </Card>
                <Card title="AI-Based Property Valuation" className="bg-gray-800 border border-gray-700">
                    <p className="text-gray-400">Get instant, data-driven property valuation estimates using our proprietary AI models, trained on millions of real estate transactions.</p>
                    <AIDynamicKpiButton kpi={{ id: 'kpi-valuation-accuracy', name: 'Valuation Accuracy', value: 98.7, unit: '%', trend: 'up', trendChange: 0.1 }} onClick={handleKpiClick} />
                </Card>
                <Card title="Predictive Refinancing Alerts" className="bg-gray-800 border border-gray-700">
                    <p className="text-gray-400">Identify clients in your portfolio who are prime candidates for refinancing based on market conditions and their financial profile, creating new business opportunities.</p>
                    <AIDynamicKpiButton kpi={{ id: 'kpi-refi-candidates', name: 'Refinance Candidates', value: 12, unit: '', trend: 'up', trendChange: 2 }} onClick={handleKpiClick} />
                </Card>
            </div>

            {/* Dynamic KPIs for Mortgages */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Mortgage Portfolio Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpis.map((kpi) => (
                    <DynamicKpiLoader key={kpi.id} kpi={kpi} onClick={() => handleKpiClick(kpi)} />
                ))}
            </div>

            {/* Current Mortgages */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Your Active Mortgages</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentMortgages.length > 0 ? (
                    currentMortgages.map((mortgage) => (
                        <MortgageCard key={mortgage.id} mortgage={mortgage} />
                    ))
                ) : (
                    <Card className="bg-gray-800 border border-gray-700"><p className="text-gray-400">No active mortgages found. <button className="text-blue-500 hover:underline" onClick={() => setIsApplicationModalOpen(true)}>Start a new application.</button></p></Card>
                )}
            </div>

            {/* Mortgage Applications */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Pending Mortgage Applications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {mortgageApplications.length > 0 ? (
                    mortgageApplications.map((app) => (
                        <MortgageApplicationCard key={app.id} application={app} />
                    ))
                ) : (
                    <Card className="bg-gray-800 border border-gray-700"><p className="text-gray-400">No pending mortgage applications. <button className="text-blue-500 hover:underline" onClick={() => setIsApplicationModalOpen(true)}>Apply for a new mortgage.</button></p></Card>
                )}
            </div>

            {/* AI Advisor & Insights */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">AI Mortgage Advisor</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AIAdvisorView
                    title="Mortgage Guidance"
                    description="Get personalized advice on mortgage strategies, refinancing, and equity management."
                    onConsult={() => alert('AI Mortgage consultation initiated!')}
                />
                <AIInsights title="Actionable Mortgage Insights" insights={aiMortgageInsights} />
            </div>

            {/* Mortgage Calculators & Tools */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Calculators & Tools</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AppCard title="Mortgage Payment Calculator" description="Estimate your monthly payments based on loan amount, interest rate, and term." onClick={() => alert('Opening Mortgage Payment Calculator...')}>
                    <button className="mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">Calculate</button>
                </AppCard>
                <AppCard title="Equity Growth Predictor" description="Visualize how your home equity could grow over time with various payment strategies." onClick={() => alert('Opening Equity Growth Predictor...')}>
                    <button className="mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">Predict</button>
                </AppCard>
                <AppCard title="Link External Mortgage" description="Connect accounts from other institutions to get a unified view of all your mortgages." onClick={() => alert('Opening PlaidLinkButton functionality...')}>
                    <PlaidLinkButton className="mt-4" onLinkSuccess={(token) => console.log('Plaid Link success:', token)} onLinkError={(error) => console.error('Plaid Link error:', error)} />
                </AppCard>
            </div>

            {/* Recent Mortgage Transactions */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Recent Mortgage Payments</h2>
            <Card className="bg-gray-800 border border-gray-700">
                <RecentTransactions transactions={mockTransactions.filter(t => t.description.toLowerCase().includes('mortgage payment') || t.category === 'Housing')} />
            </Card>

            {/* Wealth Timeline: Mortgage Impact */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Mortgage Impact on Wealth Timeline</h2>
            <Card className="bg-gray-800 border border-gray-700">
                <p className="text-gray-400 mb-4">Visualize your mortgage principal and interest payments, and how they contribute to your home equity over time. Track your journey to full ownership.</p>
                <WealthTimeline
                    events={[
                        { date: '2020-01-15' as ISODateString, title: 'Mortgage Origination', description: 'Started mortgage for 123 Main St.' },
                        { date: '2024-10-26' as ISODateString, title: 'Current Date', description: 'Ongoing payments, building equity.' },
                        // In a real app, this would dynamically pull milestones like refi points, major principal payments, etc.
                    ]}
                />
            </Card>

            {/* Integration with Other Finance Views */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Related Finance Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AppCard title="Loan Applications" description="Manage all your loan applications, including personal and business loans." onClick={() => alert('Navigating to Loan Applications...')}>
                    <LoanApplicationsView previewMode={true} />
                </AppCard>
                <AppCard title="Insurance Hub" description="Explore property insurance, mortgage protection, and other related policies." onClick={() => alert('Navigating to Insurance Hub...')}>
                    <InsuranceHubView previewMode={true} />
                </AppCard>
                <AppCard title="Tax Center" description="Access tax documents and understand deductions related to your mortgage." onClick={() => alert('Navigating to Tax Center...')}>
                    <TaxCenterView previewMode={true} />
                </AppCard>
            </div>

            {/* Security and Compliance for Mortgages */}
            <h2 className="text-3xl font-bold text-white tracking-wider pt-4">Security & Compliance</h2>
            <FeatureGuard featureKey="mortgageSecurity" renderBlocked={() => (
                <Card title="Enhanced Security Features (Premium)" className="bg-gray-800 border border-gray-700">
                    <p className="text-gray-400">Unlock advanced fraud detection and granular access controls for your mortgage data with our premium security features.</p>
                    <button className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors">Upgrade to Premium</button>
                </Card>
            )}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <AppCard title="Fraud Detection" description="Monitor for suspicious activity in mortgage applications and transactions." onClick={() => alert('Navigating to Fraud Detection...')}>
                        <FraudDetectionView previewMode={true} />
                    </AppCard>
                    <AppCard title="Audit Logs" description="Review all actions taken within your mortgage accounts for transparency." onClick={() => alert('Navigating to Audit Logs...')}>
                        <AuditLogsView previewMode={true} />
                    </AppCard>
                    <AppCard title="Access Controls" description="Manage who has access to sensitive mortgage information." onClick={() => alert('Navigating to Access Controls...')}>
                        <AccessControlsView previewMode={true} />
                    </AppCard>
                     <AppCard title="Compliance Reporting" description="View compliance reports and regulatory guidelines relevant to your mortgages." onClick={() => alert('Navigating to Compliance View...')}>
                        <ComplianceView previewMode={true} />
                    </AppCard>
                    <AppCard title="Anomaly Detection" description="Utilize AI to detect unusual patterns in mortgage payments or portfolio metrics." onClick={() => alert('Navigating to Anomaly Detection...')}>
                        <AnomalyDetectionView previewMode={true} />
                    </AppCard>
                    <AppCard title="API Status for Mortgage Services" description="Check the operational status of all APIs powering your mortgage tools." onClick={() => alert('Navigating to API Status...')}>
                        <APIStatusView previewMode={true} />
                    </AppCard>
                </div>
            </FeatureGuard>

            {/* Modal for new application */}
            <ModalView
                isOpen={isApplicationModalOpen}
                onClose={() => setIsApplicationModalOpen(false)}
                title="New Mortgage Application"
            >
                <div className="p-4 space-y-4 text-gray-800">
                    <p className="text-lg font-semibold">Start your journey to homeownership!</p>
                    <form className="space-y-4">
                        <div>
                            <label htmlFor="propertyAddress" className="block text-sm font-medium text-gray-700">Property Address</label>
                            <input
                                type="text"
                                id="propertyAddress"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                placeholder="e.g., 123 Main St, Anytown"
                            />
                        </div>
                        <div>
                            <label htmlFor="loanAmount" className="block text-sm font-medium text-gray-700">Desired Loan Amount (<CurrencyCode.USD>)</CurrencyCode></label>
                            <input
                                type="number"
                                id="loanAmount"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                placeholder="e.g., 350000"
                            />
                        </div>
                        <div>
                            <label htmlFor="creditScoreConsent" className="inline-flex items-center">
                                <input
                                    type="checkbox"
                                    id="creditScoreConsent"
                                    className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                />
                                <span className="ml-2 text-sm text-gray-700">I consent to a credit score check.</span>
                            </label>
                        </div>
                        <button
                            type="button"
                            onClick={handleSubmitApplication}
                            className="w-full inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:text-sm"
                        >
                            Submit Application
                        </button>
                    </form>
                </div>
            </ModalView>
        </div>
    );
};

export default MortgagesView;