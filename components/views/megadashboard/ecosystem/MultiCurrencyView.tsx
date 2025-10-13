import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';
import { GoogleGenAI } from "@google/genai";

// Existing components
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import BalanceSummary from '../../../BalanceSummary';
import DashboardTile from '../../../DashboardTile';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import GlobalChatbot from '../../../GlobalChatbot';
import RecentTransactions from '../../../RecentTransactions';
import Paywall from '../../../Paywall';
// import ModalView from '../../../ModalView'; // If a generic modal is preferred over custom one

// Contexts
import { AIContext } from '../../../../context/AIContext';
import { DataContext } from '../../../../context/DataContext';

// Data imports
import { mockData } from '../../../../data/mockData';
import { marketMovers } from '../../../../data/marketMovers';
import { transactions } from '../../../../data/transactions';
import { financialGoals } from '../../../../data/financialGoals';
import { assets } from '../../../../data/assets';
import { anomalies } from '../../../../data/anomalies';
import { notifications } from '../../../../data/notifications';
import { predictiveModels, riskScores } from '../../../../data/megadashboard/analytics';


// Type imports
import { CurrencyCode } from '../../../../types/models/common/currency-code';
import { FinancialGoal } from '../../../../types/models/personal/financial-goal';
import { InvestmentPortfolio } from '../../../../types/models/personal/investment-portfolio';
import { Transaction } from '../../../../types/models/personal/transaction';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';
import { AiInsight } from '../../../../types/models/ai/ai-insight';
import { MarketMover } from '../../../../types/models/system/market-mover';
import { Notification } from '../../../../types/models/system/notification';
import { MlModel } from '../../../../types/models/ai/ml-model'; // For predictive models
import { ApiStatus } from '../../../../types/models/system/api-status'; // For API integration status

// Dummy data for multi-currency balances
interface CurrencyBalance {
    currency: CurrencyCode;
    amount: number;
    equivalentUSD: number;
}

const dummyBalances: CurrencyBalance[] = [
    { currency: 'USD', amount: 10000.50, equivalentUSD: 10000.50 },
    { currency: 'EUR', amount: 8500.75, equivalentUSD: 9800.86 },
    { currency: 'GBP', amount: 7200.30, equivalentUSD: 9900.41 },
    { currency: 'JPY', amount: 1200000, equivalentUSD: 10800.00 },
    { currency: 'CAD', amount: 13000.00, equivalentUSD: 9950.00 },
];

const dummyExchangeRates: { [key: string]: number } = {
    'USD/EUR': 0.85,
    'EUR/USD': 1.18,
    'USD/GBP': 0.72,
    'GBP/USD': 1.39,
    'USD/JPY': 111.00,
    'JPY/USD': 0.0090,
    'EUR/GBP': 0.86,
    'GBP/EUR': 1.16,
    'CAD/USD': 0.77,
    'USD/CAD': 1.30,
};

// Define some example KPIs for multi-currency
export const multiCurrencyKpis: DynamicKpi[] = [
    {
        id: '1',
        name: 'Total Multi-Currency Value',
        value: '$50,451.77',
        unit: 'USD Eq.',
        change: '+2.1%',
        changeType: 'increase',
        description: 'Combined value of all currency holdings.',
        lastUpdated: '2023-10-27T10:00:00Z',
    },
    {
        id: '2',
        name: 'Daily FX Volatility',
        value: '0.35%',
        unit: '',
        change: '-0.05%',
        changeType: 'decrease',
        description: 'Average daily fluctuation across major currency pairs.',
        lastUpdated: '2023-10-27T10:00:00Z',
    },
    {
        id: '3',
        name: 'Best Conversion Rate (EUR/USD)',
        value: '1.1850',
        unit: '',
        change: '+0.0012',
        changeType: 'increase',
        description: 'Current optimal rate available for EUR to USD conversion.',
        lastUpdated: '2023-10-27T10:00:00Z',
    },
];

export const MultiCurrencyView: React.FC = () => {
    const [isForecastModalOpen, setForecastModalOpen] = useState(false);
    const [currencyPair, setCurrencyPair] = useState("USD/EUR");
    const [forecast, setForecast] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [fromCurrency, setFromCurrency] = useState('USD');
    const [toCurrency, setToCurrency] = useState('EUR');
    const [amount, setAmount] = useState(100);
    const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
    const [aiInsights, setAiInsights] = useState<AiInsight[]>([]);
    const [topMarketMovers, setTopMarketMovers] = useState<MarketMover[]>([]);
    const [currencyNotifications, setCurrencyNotifications] = useState<Notification[]>([]);
    const [isPremiumUser, setIsPremiumUser] = useState(true); // Simulate feature guard

    const { getAIResponse, aiLoading } = useContext(AIContext);
    const { state: dataState } = useContext(DataContext); // Using DataContext for global data if needed

    useEffect(() => {
        // Simulate fetching insights, market movers, and notifications
        // In a real app, these would come from an API or the DataContext
        const fetchedInsights: AiInsight[] = [
            {
                id: 'ai-fx-1',
                title: 'Optimal EUR/USD Conversion Window',
                content: 'Based on recent market trends and predictive models, the next 24-48 hours present a favorable window for converting EUR to USD, with a potential 0.1% gain compared to the weekly average.',
                category: 'FX Trading',
                date: '2023-10-27T09:30:00Z',
                sentiment: 'positive',
                severity: 'low',
                source: 'AI Advisor',
                relatedEntities: ['EUR', 'USD'],
            },
            {
                id: 'ai-fx-2',
                title: 'GBP Volatility Alert',
                content: 'Increased political uncertainty in the UK could lead to higher GBP volatility next week. Consider hedging or reviewing GBP holdings.',
                category: 'Risk Management',
                date: '2023-10-26T17:00:00Z',
                sentiment: 'negative',
                severity: 'medium',
                source: 'AI Advisor',
                relatedEntities: ['GBP'],
            }
        ];
        setAiInsights(fetchedInsights);

        // Filter relevant market movers (dummy data for now)
        const relevantMovers = marketMovers.filter(mover => mover.category === 'Currency');
        setTopMarketMovers(relevantMovers.slice(0, 3)); // Display top 3

        // Filter relevant notifications (dummy data for now)
        const fxNotifications = notifications.filter(n => n.category === 'Currency Alert');
        setCurrencyNotifications(fxNotifications.slice(0, 3));

    }, []);

    const handleGenerate = async () => {
        setIsLoading(true);
        setForecast('');
        try {
            // Using AIContext if available, otherwise fallback to direct API
            if (getAIResponse) {
                const prompt = `Provide a brief, high-level FX volatility forecast for the currency pair "${currencyPair}" for the next 30 days. Focus on key factors and potential scenarios.`;
                const response = await getAIResponse(prompt);
                setForecast(response || "No forecast available.");
            } else {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                const prompt = `Provide a brief, high-level FX volatility forecast for the currency pair "${currencyPair}" for the next 30 days.`;
                const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
                setForecast(response.text);
            }
        } catch (err) {
            console.error("Error generating forecast:", err);
            setForecast("Error generating forecast. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleConvertCurrency = () => {
        const rateKey = `${fromCurrency}/${toCurrency}`;
        const reverseRateKey = `${toCurrency}/${fromCurrency}`;
        let rate = dummyExchangeRates[rateKey];

        if (!rate && dummyExchangeRates[reverseRateKey]) {
            rate = 1 / dummyExchangeRates[reverseRateKey];
        }

        if (rate) {
            setConvertedAmount(amount * rate);
        } else {
            setConvertedAmount(null);
            alert('Exchange rate not available for this pair.');
        }
    };

    return (
        <>
            <div className="space-y-6 p-4 md:p-6 lg:p-8 bg-gray-900 min-h-screen text-white">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white tracking-wider">Multi-Currency Accounts & FX Dashboard</h2>
                    <div className="flex space-x-3">
                        <AIDynamicKpiButton kpis={multiCurrencyKpis} onKpiSelect={(kpi) => console.log('Selected KPI:', kpi.name)} />
                        <button onClick={() => setForecastModalOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors">AI FX Forecast</button>
                    </div>
                </div>

                {/* Main Dashboard Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Account Balances */}
                    <Card title="Account Balances" className="col-span-full lg:col-span-1">
                        <BalanceSummary /> {/* Replaced dummy text with actual BalanceSummary component */}
                        <div className="mt-4 space-y-2">
                            {dummyBalances.map((balance) => (
                                <div key={balance.currency} className="flex justify-between items-center text-gray-300">
                                    <span>{balance.currency} Account</span>
                                    <span className="font-semibold">{balance.amount.toFixed(2)} {balance.currency}</span>
                                    <span className="text-sm text-gray-500">~{balance.equivalentUSD.toFixed(2)} USD</span>
                                </div>
                            ))}
                            <p className="text-sm text-gray-500 mt-4">These balances are illustrative. For real-time balances, refer to your linked accounts.</p>
                        </div>
                    </Card>

                    {/* AI-Powered Insights */}
                    <Card title="AI Multi-Currency Insights" className="lg:col-span-2">
                        {aiInsights.length > 0 ? (
                            <AIInsights insights={aiInsights} />
                        ) : (
                            <p className="text-gray-400">No new AI insights available at the moment for multi-currency management.</p>
                        )}
                    </Card>

                    {/* Currency Conversion Tool */}
                    <Card title="Quick Currency Converter">
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="amount" className="block text-sm font-medium text-gray-300">Amount</label>
                                <input
                                    type="number"
                                    id="amount"
                                    value={amount}
                                    onChange={(e) => setAmount(parseFloat(e.target.value))}
                                    className="w-full bg-gray-700/50 p-2 rounded text-white mt-1"
                                    placeholder="Enter amount"
                                />
                            </div>
                            <div className="flex space-x-2">
                                <div className="flex-1">
                                    <label htmlFor="fromCurrency" className="block text-sm font-medium text-gray-300">From</label>
                                    <select
                                        id="fromCurrency"
                                        value={fromCurrency}
                                        onChange={(e) => setFromCurrency(e.target.value)}
                                        className="w-full bg-gray-700/50 p-2 rounded text-white mt-1"
                                    >
                                        {Object.keys(dummyExchangeRates).map(pair => pair.split('/')[0])
                                            .filter((value, index, self) => self.indexOf(value) === index)
                                            .map(currency => <option key={currency} value={currency}>{currency}</option>)}
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label htmlFor="toCurrency" className="block text-sm font-medium text-gray-300">To</label>
                                    <select
                                        id="toCurrency"
                                        value={toCurrency}
                                        onChange={(e) => setToCurrency(e.target.value)}
                                        className="w-full bg-gray-700/50 p-2 rounded text-white mt-1"
                                    >
                                        {Object.keys(dummyExchangeRates).map(pair => pair.split('/')[1])
                                            .filter((value, index, self) => self.indexOf(value) === index)
                                            .map(currency => <option key={currency} value={currency}>{currency}</option>)}
                                    </select>
                                </div>
                            </div>
                            <button
                                onClick={handleConvertCurrency}
                                className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded text-white transition-colors"
                            >
                                Convert
                            </button>
                            {convertedAmount !== null && (
                                <p className="text-lg text-center font-bold text-green-400 mt-4">
                                    {amount} {fromCurrency} = {convertedAmount.toFixed(2)} {toCurrency}
                                </p>
                            )}
                        </div>
                    </Card>

                    {/* Market Movers */}
                    <Card title="Top Currency Market Movers">
                        <div className="space-y-3">
                            {topMarketMovers.length > 0 ? (
                                topMarketMovers.map(mover => (
                                    <div key={mover.id} className="flex justify-between items-center text-gray-300">
                                        <span>{mover.name}</span>
                                        <span className={`font-semibold ${mover.changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>
                                            {mover.changeType === 'increase' ? '▲' : '▼'} {mover.change} {mover.unit}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-400">No significant market movers detected.</p>
                            )}
                        </div>
                    </Card>

                    {/* Recent Multi-Currency Transactions */}
                    <Card title="Recent Multi-Currency Transactions" className="col-span-full md:col-span-2">
                        {/* A simplified version of RecentTransactions for display here */}
                        <div className="space-y-3">
                            {transactions.filter(t => t.currency !== 'USD').slice(0, 5).map((transaction: Transaction) => (
                                <div key={transaction.id} className="flex justify-between items-center text-sm text-gray-300">
                                    <div>
                                        <p className="font-medium">{transaction.description}</p>
                                        <p className="text-gray-500 text-xs">{new Date(transaction.date).toLocaleDateString()}</p>
                                    </div>
                                    <span className={`font-semibold ${transaction.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                                        {transaction.type === 'income' ? '+' : '-'} {transaction.amount.toFixed(2)} {transaction.currency}
                                    </span>
                                </div>
                            ))}
                            {transactions.filter(t => t.currency !== 'USD').length === 0 && (
                                <p className="text-gray-400">No multi-currency transactions found.</p>
                            )}
                            <button className="text-cyan-500 hover:text-cyan-400 text-sm mt-4">View All Transactions</button>
                        </div>
                    </Card>

                    {/* FX Alerts and Notifications */}
                    <Card title="FX Alerts & Notifications">
                        <div className="space-y-3">
                            {currencyNotifications.length > 0 ? (
                                currencyNotifications.map(notification => (
                                    <div key={notification.id} className="text-sm text-gray-300">
                                        <p className="font-medium">{notification.title}</p>
                                        <p className="text-gray-500 text-xs">{notification.message}</p>
                                        <p className="text-gray-600 text-xs">{new Date(notification.timestamp).toLocaleTimeString()}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-400">No active FX alerts.</p>
                            )}
                        </div>
                    </Card>

                    {/* Advanced FX Tools (Feature Guarded) */}
                    <FeatureGuard featureKey="advancedFXTools" isEnabled={isPremiumUser} fallback={<Paywall featureName="Advanced FX Tools" />}>
                        <Card title="Advanced FX Tools" className="bg-gradient-to-br from-purple-800 to-indigo-800">
                            <h3 className="text-lg font-semibold mb-2">Portfolio Hedging Simulator</h3>
                            <p className="text-gray-300 text-sm mb-4">Simulate the impact of currency fluctuations on your international portfolio and explore hedging strategies.</p>
                            <button className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium">Launch Simulator</button>
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold mb-2">Automated FX Sweeps</h3>
                                <p className="text-gray-300 text-sm mb-4">Set rules for automatic currency conversion based on predefined rates or market conditions.</p>
                                <button className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium">Configure Sweeps</button>
                            </div>
                        </Card>
                    </FeatureGuard>
                </div>

                {/* Global Chatbot for support */}
                {/* <div className="fixed bottom-4 right-4 z-50">
                    <GlobalChatbot />
                </div> */}
            </div>

            {/* AI FX Forecast Modal */}
            {isForecastModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setForecastModalOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full border border-gray-700" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-white">AI FX Volatility Forecast</h3>
                            <button onClick={() => setForecastModalOpen(false)} className="text-gray-400 hover:text-white">&times;</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <label htmlFor="currencyPairInput" className="block text-sm font-medium text-gray-300">Currency Pair (e.g., USD/EUR)</label>
                            <input
                                type="text"
                                id="currencyPairInput"
                                value={currencyPair}
                                onChange={e => setCurrencyPair(e.target.value)}
                                className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:ring-cyan-500 focus:border-cyan-500"
                            />
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || aiLoading}
                                className="w-full py-2 bg-cyan-600 rounded disabled:opacity-50 disabled:bg-gray-600 hover:bg-cyan-700 transition-colors"
                            >
                                {isLoading || aiLoading ? 'Generating...' : 'Generate Forecast'}
                            </button>
                            <Card title={`Forecast for ${currencyPair}`} className="min-h-[10rem]">
                                <div className="min-h-[10rem] text-sm text-gray-300 whitespace-pre-line overflow-auto">
                                    {isLoading || aiLoading ? (
                                        <div className="flex items-center justify-center h-full">
                                            <DynamicKpiLoader />
                                            <span className="ml-2">Loading AI Forecast...</span>
                                        </div>
                                    ) : (
                                        forecast || 'Enter a currency pair and click "Generate Forecast" to see predictions.'
                                    )}
                                </div>
                            </Card>
                            <p className="text-xs text-gray-500 mt-4">Disclaimer: AI forecasts are for informational purposes only and not financial advice.</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default MultiCurrencyView;