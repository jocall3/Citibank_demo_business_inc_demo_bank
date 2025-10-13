import React, { useContext, useState, useMemo } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { CorporateCard, CorporateCardControls, FinancialAnomaly, FraudCase, AuditTrail, LogEntry } from '../../../../types';
import DashboardTile from '../../../DashboardTile';
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import AIInsights from '../../../AIInsights';
import ModalView from '../../../ModalView'; // Assuming components/ModalView.tsx provides a generic ModalView

// Data imports from the provided file tree
import { corporateCards as allCorporateCardsData } from '../../../../data/corporateCards';
import { anomalies as financialAnomaliesData } from '../../../../data/anomalies';
import { fraudCases as allFraudCasesData } from '../../../../data/fraudCases';
import { auditTrails as allAuditTrailsData } from '../../../../data/auditTrails';

// Dummy data for new features (if not provided by context, can be replaced with actual API calls)
const dummySpendingTrendData = [
    { name: 'Jan', value: 12000 },
    { name: 'Feb', value: 13500 },
    { name: 'Mar', value: 11000 },
    { name: 'Apr', value: 14200 },
    { name: 'May', value: 15000 },
    { name: 'Jun', value: 13800 },
    { name: 'Jul', value: 16100 },
    { name: 'Aug', value: 15500 },
];

/**
 * @interface KPITileProps
 * @description Props for the KPITile component.
 */
export interface KPITileProps {
    title: string;
    value: string | number;
    description?: string;
    trend?: 'up' | 'down' | 'stable';
}

/**
 * @component KPITile
 * @description A reusable component to display a Key Performance Indicator (KPI).
 * @param {KPITileProps} props - The properties for the KPI tile.
 */
export const KPITile: React.FC<KPITileProps> = ({ title, value, description, trend }) => {
    let trendColor = 'text-gray-400';
    let trendIcon = '';
    if (trend === 'up') {
        trendColor = 'text-green-400';
        trendIcon = '▲';
    } else if (trend === 'down') {
        trendColor = 'text-red-400';
        trendIcon = '▼';
    }

    return (
        <DashboardTile title={title}>
            <div className="text-3xl font-bold text-white mb-2 flex items-baseline">
                {value}
                {trend && <span className={`ml-2 text-lg ${trendColor}`}>{trendIcon}</span>}
            </div>
            {description && <p className="text-gray-400 text-sm">{description}</p>}
        </DashboardTile>
    );
};

/**
 * @interface CardDetailModalProps
 * @description Props for the CardDetailModal component.
 */
export interface CardDetailModalProps {
    selectedCard: CorporateCard | null;
    onClose: () => void;
    updateCorporateCardControls: (cardId: string, controls: CorporateCardControls) => void;
    setSelectedCard: React.Dispatch<React.SetStateAction<CorporateCard | null>>;
}

/**
 * @component CardDetailModal
 * @description Modal for managing individual corporate card details and controls.
 * @param {CardDetailModalProps} props - The properties for the card detail modal.
 */
export const CardDetailModal: React.FC<CardDetailModalProps> = ({ selectedCard, onClose, updateCorporateCardControls, setSelectedCard }) => {
    if (!selectedCard) return null;
    const [controls, setControls] = useState<CorporateCardControls>(selectedCard.controls);

    const handleSave = () => {
        updateCorporateCardControls(selectedCard.id, controls);
        setSelectedCard(prev => prev ? {...prev, controls} : null); // Update local state for immediate UI feedback
        onClose(); // Close modal after saving
    };

    return (
        <ModalView isOpen={!!selectedCard} onClose={onClose} title={`Manage Card: ${selectedCard.holderName}`}>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold text-cyan-300 mb-2">Controls</h4>
                    <div className="space-y-2">
                        <label className="flex items-center justify-between"><span className="text-sm">Monthly Limit: ${controls.monthlyLimit.toLocaleString()}</span><input type="range" min="1000" max="20000" step="500" value={controls.monthlyLimit} onChange={e => setControls(c => ({...c, monthlyLimit: +e.target.value}))} /></label>
                        <label className="flex items-center justify-between"><span className="text-sm">ATM Withdrawals</span><input type="checkbox" className="toggle toggle-cyan" checked={controls.atm} onChange={e => setControls(c => ({...c, atm: e.target.checked}))} /></label>
                        <label className="flex items-center justify-between"><span className="text-sm">Online Purchases</span><input type="checkbox" className="toggle toggle-cyan" checked={controls.online} onChange={e => setControls(c => ({...c, online: e.target.checked}))} /></label>
                        <label className="flex items-center justify-between"><span className="text-sm">Contactless</span><input type="checkbox" className="toggle toggle-cyan" checked={controls.contactless} onChange={e => setControls(c => ({...c, contactless: e.target.checked}))} /></label>
                    </div>
                    <button onClick={handleSave} className="mt-4 w-full py-2 bg-cyan-600 rounded hover:bg-cyan-700 transition-colors">Save Changes</button>
                </div>
                <div>
                    <h4 className="font-semibold text-cyan-300 mb-2">Recent Transactions</h4>
                    <ul className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                        {selectedCard.transactions.map(tx => <li key={tx.id} className="flex justify-between text-sm"><span className="text-gray-300">{tx.description}</span><span className="font-mono text-white">${tx.amount.toFixed(2)}</span></li>)}
                    </ul>
                </div>
            </div>
        </ModalView>
    );
};

/**
 * @interface FraudAlertsModalProps
 * @description Props for the FraudAlertsModal component.
 */
export interface FraudAlertsModalProps {
    isOpen: boolean;
    onClose: () => void;
    fraudCases: FraudCase[];
}

/**
 * @component FraudAlertsModal
 * @description Modal for displaying corporate card fraud alerts.
 * @param {FraudAlertsModalProps} props - The properties for the fraud alerts modal.
 */
export const FraudAlertsModal: React.FC<FraudAlertsModalProps> = ({ isOpen, onClose, fraudCases }) => (
    <ModalView isOpen={isOpen} onClose={onClose} title="Corporate Card Fraud Alerts">
        <div className="p-6 max-h-96 overflow-y-auto custom-scrollbar">
            {fraudCases.length > 0 ? (
                <ul className="space-y-4">
                    {fraudCases.map(fraud => (
                        <li key={fraud.id} className="p-3 bg-gray-700 rounded-md shadow-md flex justify-between items-center">
                            <div>
                                <p className="text-sm font-semibold text-red-400">Case ID: {fraud.id}</p>
                                <p className="text-sm text-gray-300">Entity: {fraud.entityType} - {fraud.entityId}</p>
                                <p className="text-xs text-gray-400">{fraud.description}</p>
                                <p className="text-xs text-gray-500">Detected: {new Date(fraud.timestamp).toLocaleString()}</p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${fraud.status === 'open' ? 'bg-red-900 text-red-200' : 'bg-green-900 text-green-200'}`}>
                                {fraud.status}
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-400 text-center">No active fraud alerts for corporate cards.</p>
            )}
        </div>
    </ModalView>
);

/**
 * @interface AuditLogModalProps
 * @description Props for the AuditLogModal component.
 */
export interface AuditLogModalProps {
    isOpen: boolean;
    onClose: () => void;
    auditLogs: AuditTrail[];
}

/**
 * @component AuditLogModal
 * @description Modal for displaying audit logs related to corporate card actions.
 * @param {AuditLogModalProps} props - The properties for the audit log modal.
 */
export const AuditLogModal: React.FC<AuditLogModalProps> = ({ isOpen, onClose, auditLogs }) => (
    <ModalView isOpen={isOpen} onClose={onClose} title="Corporate Card Audit Logs">
        <div className="p-6 max-h-96 overflow-y-auto custom-scrollbar">
            {auditLogs.length > 0 ? (
                <ul className="space-y-4">
                    {auditLogs.map(log => (
                        <li key={log.id} className="p-3 bg-gray-700 rounded-md shadow-md">
                            <p className="text-sm font-semibold text-blue-300">{log.action}</p>
                            <p className="text-xs text-gray-300">User: {log.userId} | Entity: {log.entityType} {log.entityId}</p>
                            <p className="text-xs text-gray-400">Details: {JSON.stringify(log.details)}</p>
                            <p className="text-xs text-gray-500">Timestamp: {new Date(log.timestamp).toLocaleString()}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-400 text-center">No recent audit logs for corporate card actions.</p>
            )}
        </div>
    </ModalView>
);

/**
 * @interface AIInsightsForCardsModalProps
 * @description Props for the AIInsightsForCardsModal component.
 */
export interface AIInsightsForCardsModalProps {
    isOpen: boolean;
    onClose: () => void;
    insights: string[];
}

/**
 * @component AIInsightsForCardsModal
 * @description Modal for displaying AI-generated insights specific to corporate cards.
 * @param {AIInsightsForCardsModalProps} props - The properties for the AI insights modal.
 */
export const AIInsightsForCardsModal: React.FC<AIInsightsForCardsModalProps> = ({ isOpen, onClose, insights }) => (
    <ModalView isOpen={isOpen} onClose={onClose} title="AI Insights for Corporate Cards">
        <div className="p-6">
            <AIInsights insights={insights} />
            <div className="mt-4 text-sm text-gray-400">
                These insights are generated by the AI Advisor based on corporate card spending patterns and controls.
            </div>
        </div>
    </ModalView>
);

/**
 * @interface NewCorporateCardModalProps
 * @description Props for the NewCorporateCardModal component.
 */
export interface NewCorporateCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    // In a real application, you might pass a function here to handle card issuance:
    // issueNewCorporateCard: (cardDetails: Partial<CorporateCard>) => void;
}

/**
 * @component NewCorporateCardModal
 * @description Modal for issuing new corporate cards (physical or virtual).
 * @param {NewCorporateCardModalProps} props - The properties for the new corporate card modal.
 */
export const NewCorporateCardModal: React.FC<NewCorporateCardModalProps> = ({ isOpen, onClose /*, issueNewCorporateCard */ }) => {
    const [newCardDetails, setNewCardDetails] = useState({
        holderName: '',
        limit: 5000,
        type: 'Physical', // Default type
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewCardDetails(prev => ({ ...prev, [name]: name === 'limit' ? parseInt(value, 10) : value }));
    };

    const handleIssueCard = () => {
        // In a real app, this would call issueNewCorporateCard(newCardDetails);
        console.log('Issuing new card:', newCardDetails);
        alert(`New ${newCardDetails.type} card for ${newCardDetails.holderName} with a limit of $${newCardDetails.limit} requested!`);
        onClose();
        setNewCardDetails({ // Reset form after submission
            holderName: '',
            limit: 5000,
            type: 'Physical',
        });
    };

    return (
        <ModalView isOpen={isOpen} onClose={onClose} title="Issue New Corporate Card">
            <div className="p-6 space-y-4">
                <label className="block">
                    <span className="text-gray-300 text-sm">Cardholder Name:</span>
                    <input
                        type="text"
                        name="holderName"
                        value={newCardDetails.holderName}
                        onChange={handleInputChange}
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-cyan-500 focus:border-cyan-500"
                        placeholder="e.g., Jane Doe"
                    />
                </label>
                <label className="block">
                    <span className="text-gray-300 text-sm">Monthly Limit: <span className="font-bold">${newCardDetails.limit.toLocaleString()}</span></span>
                    <input
                        type="range"
                        min="1000"
                        max="50000"
                        step="1000"
                        name="limit"
                        value={newCardDetails.limit}
                        onChange={handleInputChange}
                        className="w-full mt-1 appearance-none bg-gray-600 rounded-lg h-2 accent-cyan-500 cursor-pointer"
                    />
                </label>
                <label className="block">
                    <span className="text-gray-300 text-sm">Card Type:</span>
                    <select
                        name="type"
                        value={newCardDetails.type}
                        onChange={handleInputChange}
                        className="w-full mt-1 p-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-cyan-500 focus:border-cyan-500"
                    >
                        <option value="Physical">Physical</option>
                        <option value="Virtual">Virtual</option>
                    </select>
                </label>
                <button onClick={handleIssueCard} className="mt-4 w-full py-2 bg-green-600 rounded hover:bg-green-700 transition-colors">Issue Card</button>
            </div>
        </ModalView>
    );
};

/**
 * @component CardManagementView
 * @description Provides a comprehensive view for managing corporate credit cards,
 * including KPIs, spending charts, individual card controls, fraud alerts, and audit logs.
 */
const CardManagementView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("CardManagementView must be within a DataProvider");

    const { corporateCards, toggleCorporateCardFreeze, updateCorporateCardControls } = context;
    const [selectedCard, setSelectedCard] = useState<CorporateCard | null>(null);
    const [showFraudModal, setShowFraudModal] = useState(false);
    const [showAuditModal, setShowAuditModal] = useState(false);
    const [showAIInsightsModal, setShowAIInsightsModal] = useState(false);
    const [showNewCardModal, setShowNewCardModal] = useState(false);

    // Filter relevant anomalies, fraud cases, and audit trails for corporate cards
    const corporateCardAnomalies = useMemo(() => {
        return financialAnomaliesData.filter(anomaly =>
            corporateCards.some(card => card.id === anomaly.entityId) // Assuming entityId can be a card ID
        );
    }, [financialAnomaliesData, corporateCards]);

    const corporateCardFraudCases = useMemo(() => {
        return allFraudCasesData.filter(fraud =>
            corporateCards.some(card => card.id === fraud.entityId) // Assuming entityId can be a card ID
        );
    }, [allFraudCasesData, corporateCards]);

    const corporateCardAuditLogs = useMemo(() => {
        // Filter audit logs specifically related to corporate card actions or entities
        return allAuditTrailsData.filter(log =>
            log.action.startsWith('CORPORATE_CARD_') ||
            corporateCards.some(card => log.entityId === card.id)
        );
    }, [allAuditTrailsData, corporateCards]);

    const chartData = useMemo(() => {
        return corporateCards.map(card => ({
            name: card.holderName.split(' ')[0],
            spent: card.balance, // Assuming 'balance' here means 'current spent amount'
            limit: card.limit,
        }));
    }, [corporateCards]);

    // Calculate top-level KPIs
    const totalCardsIssued = corporateCards.length;
    const totalCardSpend = corporateCards.reduce((acc, card) => acc + card.balance, 0); // Assuming balance is current spent
    const frozenCardsCount = corporateCards.filter(card => card.frozen).length;
    const activeFraudAlerts = corporateCardAnomalies.filter(a => a.status === 'active').length;

    // Spending Trend Data - using dummy data for now
    const monthlySpendingTrend = useMemo(() => {
        // In a real application, this would aggregate historical transaction data for all corporate cards
        return dummySpendingTrendData;
    }, []);

    // AI Insights - placeholder content
    const aiInsightsContent = useMemo(() => [
        "Identified 3 cards with unusually high spending outside business hours. Review required.",
        "Average transaction value increased by 15% last month across all corporate cards.",
        "Potential subscription detected on card ending 1234, consider 'Software X' for cost optimization.",
    ], []);


    return (
        <>
            <div className="space-y-6 p-6 md:p-8 lg:p-10 bg-gray-900 min-h-screen">
                <h2 className="text-4xl font-extrabold text-white tracking-tight mb-6">Corporate Card Management Hub</h2>

                {/* Top-level KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <KPITile title="Total Cards Issued" value={totalCardsIssued} description="All active corporate cards" />
                    <KPITile title="Total Spend YTD" value={`$${totalCardSpend.toLocaleString()}`} description="Year-to-date spending across all cards" trend="up" />
                    <KPITile title="Frozen Cards" value={frozenCardsCount} description="Cards temporarily suspended" />
                    <KPITile title="Active Fraud Alerts" value={activeFraudAlerts} description="Unresolved fraud incidents" trend={activeFraudAlerts > 0 ? 'up' : 'stable'} />
                </div>

                {/* Quick Actions & AI Insights */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card title="Quick Actions">
                        <div className="flex flex-wrap gap-4">
                            <button onClick={() => setShowNewCardModal(true)} className="btn bg-blue-600 hover:bg-blue-700 text-white flex items-center px-4 py-2 rounded-md transition-colors">
                                <i className="fas fa-plus mr-2"></i> Issue New Card
                            </button>
                            <button onClick={() => setShowFraudModal(true)} className="btn bg-red-600 hover:bg-red-700 text-white flex items-center px-4 py-2 rounded-md transition-colors">
                                <i className="fas fa-exclamation-triangle mr-2"></i> View Fraud Alerts
                            </button>
                            <button onClick={() => setShowAuditModal(true)} className="btn bg-purple-600 hover:bg-purple-700 text-white flex items-center px-4 py-2 rounded-md transition-colors">
                                <i className="fas fa-clipboard-list mr-2"></i> Card Audit Logs
                            </button>
                        </div>
                    </Card>

                    <Card title="AI Advisor for Cards">
                        <div className="flex flex-col space-y-4">
                            <p className="text-gray-300 text-sm">
                                Leverage AI to get proactive insights on card usage, cost optimization, and potential risks.
                            </p>
                            <div className="flex gap-2">
                                <AIDynamicKpiButton kpiName="Card Spending Efficiency" className="flex-grow bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md transition-colors">
                                    Analyze Spending
                                </AIDynamicKpiButton>
                                <button onClick={() => setShowAIInsightsModal(true)} className="btn bg-indigo-600 hover:bg-indigo-700 text-white flex-grow flex items-center justify-center px-4 py-2 rounded-md transition-colors">
                                    <i className="fas fa-brain mr-2"></i> View AI Insights
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Spending by Cardholder Chart */}
                <Card title="Spending by Cardholder (Current Balance)">
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                            <YAxis stroke="#9ca3af" tickFormatter={(value) => `$${value.toLocaleString()}`} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.1)' }}
                                contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563', borderRadius: '8px' }}
                                labelStyle={{ color: '#fff' }}
                                itemStyle={{ color: '#06b6d4' }}
                            />
                            <Bar dataKey="spent" fill="#06b6d4" name="Amount Spent" barSize={30} radius={[5, 5, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>

                {/* Overall Spending Trend */}
                <Card title="Monthly Spending Trend (All Cards)">
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart
                            data={monthlySpendingTrend}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                            <YAxis stroke="#9ca3af" tickFormatter={(value) => `$${value.toLocaleString()}`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563', borderRadius: '8px' }}
                                labelStyle={{ color: '#fff' }}
                                itemStyle={{ color: '#8884d8' }}
                            />
                            <Area type="monotone" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} name="Total Spend" />
                        </AreaChart>
                    </ResponsiveContainer>
                </Card>


                {/* Individual Corporate Cards Display */}
                <h3 className="text-2xl font-semibold text-white tracking-wide mt-8 mb-4">Individual Card Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {corporateCards.map(card => (
                        <div key={card.id} className={`p-6 rounded-xl flex flex-col justify-between aspect-[85.6/54] transition-all duration-300 relative overflow-hidden
                            ${card.frozen ? 'bg-gradient-to-br from-gray-700 to-gray-800 opacity-70 border border-gray-600' : 'bg-gradient-to-br from-cyan-900 to-indigo-900 border border-cyan-700'}`}>

                            {card.frozen && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white text-xl font-bold z-10">
                                    FROZEN
                                </div>
                            )}

                            <div className="z-20">
                                <div className="flex justify-between items-start">
                                    <p className="font-semibold text-white text-md">{card.holderName}</p>
                                    <p className={`text-xs font-bold px-2 py-1 rounded-full ${card.status === 'Active' ? 'bg-green-800 text-green-200' : 'bg-yellow-800 text-yellow-200'}`}>
                                        {card.status}
                                    </p>
                                </div>
                                <p className="font-mono text-xl text-white tracking-widest text-left mt-4">{card.cardNumberMask}</p>
                            </div>
                            <div className="z-20">
                                <div className="text-sm text-gray-200">
                                    Spend: <span className="font-mono">${card.balance.toLocaleString()}</span> / <span className="font-mono">${card.limit.toLocaleString()}</span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2.5 mt-1">
                                    <div className="bg-cyan-400 h-2.5 rounded-full" style={{ width: `${(card.balance / card.limit) * 100}%` }}></div>
                                </div>
                                <div className="flex justify-end gap-3 mt-4">
                                    <button onClick={() => toggleCorporateCardFreeze(card.id)} className="text-xs px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors">
                                        {card.frozen ? 'Unfreeze' : 'Freeze'}
                                    </button>
                                    <button onClick={() => setSelectedCard(card)} className="text-xs px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors">
                                        Manage
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {/* Modals rendered outside the main view for better management */}
            <CardDetailModal
                selectedCard={selectedCard}
                onClose={() => setSelectedCard(null)}
                updateCorporateCardControls={updateCorporateCardControls}
                setSelectedCard={setSelectedCard}
            />
            <FraudAlertsModal
                isOpen={showFraudModal}
                onClose={() => setShowFraudModal(false)}
                fraudCases={corporateCardFraudCases}
            />
            <AuditLogModal
                isOpen={showAuditModal}
                onClose={() => setShowAuditModal(false)}
                auditLogs={corporateCardAuditLogs}
            />
            <AIInsightsForCardsModal
                isOpen={showAIInsightsModal}
                onClose={() => setShowAIInsightsModal(false)}
                insights={aiInsightsContent}
            />
            <NewCorporateCardModal
                isOpen={showNewCardModal}
                onClose={() => setShowNewCardModal(false)}
            />
        </>
    );
};

export default CardManagementView;
