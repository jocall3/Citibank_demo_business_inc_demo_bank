
import React, { useContext } from 'react';
import Card from './Card';
import { NavItem } from '../constants';
import { DataContext } from '../context/DataContext';

interface DashboardTileProps {
    item: NavItem;
    onClick: () => void;
}

// A helper to get a single, key metric for a given module
const useKeyMetric = (viewId: string) => {
    const context = useContext(DataContext);
    if (!context) return null;

    switch(viewId) {
        case 'dashboard': 
            const totalBalance = context.assets.reduce((sum, asset) => sum + asset.value, 0);
            return { value: `$${(totalBalance/1000).toFixed(1)}k`, label: 'Total Balance' };
        case 'transactions':
            return { value: context.transactions.length, label: 'Total Transactions' };
        case 'anomaly-detection':
            return { value: context.financialAnomalies.filter(a => a.status === 'New').length, label: 'New Anomalies' };
        case 'budgets':
            const overBudget = context.budgets.filter(b => b.spent > b.limit).length;
            return { value: overBudget, label: 'Budgets Over' };
        case 'investments':
            const totalInvested = context.assets.filter(a => a.name !== 'Cash').reduce((s,a)=>s+a.value,0);
             return { value: `$${(totalInvested/1000).toFixed(1)}k`, label: 'Total Invested' };
        default:
            return null;
    }
};

const DashboardTile: React.FC<DashboardTileProps> = ({ item, onClick }) => {
    if (!('id' in item)) return null;

    const metric = useKeyMetric(item.id);

    return (
        <Card 
            variant="interactive" 
            padding="sm" 
            className="h-24 flex flex-col justify-between" // Approx 88px + padding
            onClick={onClick}
        >
            <div className="flex items-start justify-between">
                <div className="text-cyan-400">{React.cloneElement(item.icon as React.ReactElement, { className: 'h-6 w-6'})}</div>
                {metric && (
                    <div className="text-right">
                        <p className="text-xl font-bold text-white leading-tight">{metric.value}</p>
                        <p className="text-xs text-gray-400 leading-tight">{metric.label}</p>
                    </div>
                )}
            </div>
            <p className="text-sm font-semibold text-white truncate self-start">{item.label}</p>
        </Card>
    );
};

export default DashboardTile;
