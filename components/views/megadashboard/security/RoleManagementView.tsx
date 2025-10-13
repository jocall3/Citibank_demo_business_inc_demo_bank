```tsx
// components/views/megadashboard/security/RoleManagementView.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import Card from '../../../Card';

// Core Data & Contexts
import { DataContext } from '../../../../context/DataContext';
import { AIContext } from '../../../../context/AIContext';

// UI Components from the tree (assuming these are basic components or will be created simply)
import AIDynamicKpiButton from '../../../AIDynamicKpiButton';
import DynamicKpiLoader from '../../../DynamicKpiLoader';
import FeatureGuard from '../../../FeatureGuard';
import ModalView from '../../../ModalView';
import GlobalChatbot from '../../../GlobalChatbot';
// AIAdvisorView is a view component, might be too heavy to embed directly.
// If it implies AI features, we interact via AIContext.

// Data from the tree
import { rolesAndPermissionsData, userProfilesData } from '../../../../data/admin/rolesAndPermissions'; // Assuming userProfiles also exposed or in a separate file
import { auditTrailsData } from '../../../../data/admin/auditTrails';

// Types from the tree
import { Role, Permission } from '../../../../types/models/security/role'; // Assuming role.ts contains both
import { UserProfile } from '../../../../types/models/user/profile';
import { AuditTrail } from '../../../../types/models/audit/audit-trail';
import { AIInsight } from '../../../../types/models/ai/ai-insight';
import { DynamicKpi } from '../../../../types/models/dashboard/dynamic-kpi';

// Constants (assuming a FEATURE_FLAGS object exists here)
import { FEATURE_FLAGS, ROLES } from '../../../../constants'; // Assuming ROLES constant exists

// --- Placeholder/Mock UI Components (if not actual files, replace with real imports) ---
// In a real scenario, these would be imported from a UI library or a local components folder.
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    children: React.ReactNode;
}
const Button: React.FC<ButtonProps> = ({ variant = 'primary', children, ...props }) => {
    let classes = 'px-4 py-2 rounded-md font-medium text-sm transition-colors duration-200 ';
    switch (variant) {
        case 'primary':
            classes += 'bg-indigo-600 text-white hover:bg-indigo-700';
            break;
        case 'secondary':
            classes += 'bg-gray-600 text-white hover:bg-gray-700';
            break;
        case 'danger':
            classes += 'bg-red-600 text-white hover:bg-red-700';
            break;
    }
    return <button className={classes} {...props}>{children}</button>;
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}
const Input: React.FC<InputProps> = ({ label, id, ...props }) => (
    <div>
        {label && <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>}
        <input
            id={id}
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500"
            {...props}
        />
    </div>
);

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
}
const Textarea: React.FC<TextareaProps> = ({ label, id, ...props }) => (
    <div>
        {label && <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>}
        <textarea
            id={id}
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500"
            rows={3}
            {...props}
        />
    </div>
);

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}
const Checkbox: React.FC<CheckboxProps> = ({ label, id, ...props }) => (
    <div className="flex items-center">
        <input
            id={id}
            type="checkbox"
            className="h-4 w-4 text-indigo-600 bg-gray-800 border-gray-600 rounded focus:ring-indigo-500"
            {...props}
        />
        <label htmlFor={id} className="ml-2 block text-sm text-gray-300 cursor-pointer">
            {label}
        </label>
    </div>
);
// --- End Placeholder Components ---

// --- Mock Data Definitions (if actual type files are empty or not parsable) ---
// These are simple interfaces to allow the code to compile and demonstrate usage.
// In a real project, these would come directly from the imported type files.
interface SimpleRole {
    id: string;
    name: string;
    description: string;
    permissions: string[]; // Array of permission IDs/names
    isSystemRole?: boolean;
}

interface SimplePermission {
    id: string;
    name: string;
    description: string;
    category: string;
}

interface SimpleUserProfile {
    id: string;
    name: string;
    email: string;
    roleId: string;
}

interface SimpleAuditTrail {
    id: string;
    timestamp: string;
    userId: string;
    action: string;
    details: string;
    targetId?: string; // e.g., role ID, user ID
    targetType?: 'role' | 'user' | 'permission';
}

interface SimpleAIInsight {
    id: string;
    type: 'clustering' | 'least-privilege' | 'drift-detection';
    title: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
    suggestedAction: string;
    targetId?: string; // Role ID or User ID
}

interface SimpleDynamicKpi {
    id: string;
    name: string;
    value: number;
    unit: string;
    trend: 'up' | 'down' | 'neutral';
    trendValue: number;
}
// --- End Mock Data Definitions ---


// Mock Data for demonstration if actual data files are not fully populated
const mockRoles: SimpleRole[] = rolesAndPermissionsData.roles || [
    { id: '1', name: 'Admin', description: 'Full access to all platform features.', permissions: ['manage_users', 'manage_roles', 'view_audit_logs', 'manage_settings'], isSystemRole: true },
    { id: '2', name: 'Finance Analyst', description: 'View financial reports and transactions.', permissions: ['view_transactions', 'view_reports', 'export_data'], isSystemRole: false },
    { id: '3', name: 'Developer', description: 'Access to API keys and developer tools.', permissions: ['view_api_keys', 'manage_webhooks', 'access_sandbox'], isSystemRole: false },
    { id: '4', name: 'Support Agent', description: 'Access to client support features.', permissions: ['view_user_profiles', 'manage_tickets'], isSystemRole: false },
];

const mockPermissions: SimplePermission[] = rolesAndPermissionsData.permissions || [
    { id: 'manage_users', name: 'Manage Users', description: 'Create, edit, and delete user accounts.', category: 'User Management' },
    { id: 'manage_roles', name: 'Manage Roles', description: 'Create, edit, and delete roles and permissions.', category: 'Security' },
    { id: 'view_audit_logs', name: 'View Audit Logs', description: 'Access system audit trails.', category: 'Security' },
    { id: 'manage_settings', name: 'Manage Settings', description: 'Configure global platform settings.', category: 'Platform Administration' },
    { id: 'view_transactions', name: 'View Transactions', description: 'Access all financial transaction data.', category: 'Finance' },
    { id: 'view_reports', name: 'View Reports', description: 'Generate and view financial and operational reports.', category: 'Analytics' },
    { id: 'export_data', name: 'Export Data', description: 'Export various data sets from the platform.', category: 'Analytics' },
    { id: 'view_api_keys', name: 'View API Keys', description: 'View and manage API keys.', category: 'Developer' },
    { id: 'manage_webhooks', name: 'Manage Webhooks', description: 'Configure and monitor webhooks.', category: 'Developer' },
    { id: 'access_sandbox', name: 'Access Sandbox', description: 'Use the developer sandbox environment.', category: 'Developer' },
    { id: 'view_user_profiles', name: 'View User Profiles', description: 'Access detailed user profile information.', category: 'Client Management' },
    { id: 'manage_tickets', name: 'Manage Support Tickets', description: 'Handle client support tickets.', category: 'Client Management' },
];

const mockUsers: SimpleUserProfile[] = userProfilesData || [
    { id: 'user1', name: 'Alice Smith', email: 'alice@example.com', roleId: '1' },
    { id: 'user2', name: 'Bob Johnson', email: 'bob@example.com', roleId: '2' },
    { id: 'user3', name: 'Charlie Brown', email: 'charlie@example.com', roleId: '3' },
    { id: 'user4', name: 'Diana Prince', email: 'diana@example.com', roleId: '2' },
    { id: 'user5', name: 'Eve Adams', email: 'eve@example.com', roleId: '4' },
    { id: 'user6', name: 'Frank White', email: 'frank@example.com', roleId: '1' },
];

const mockAuditLogs: SimpleAuditTrail[] = auditTrailsData || [
    { id: 'al1', timestamp: '2023-10-26T10:00:00Z', userId: 'user1', action: 'Created Role', details: 'Role "Compliance Officer" created.', targetId: '5', targetType: 'role' },
    { id: 'al2', timestamp: '2023-10-26T10:05:00Z', userId: 'user6', action: 'Modified Role', details: 'Permissions updated for "Finance Analyst". Added "export_data".', targetId: '2', targetType: 'role' },
    { id: 'al3', timestamp: '2023-10-26T10:10:00Z', userId: 'user1', action: 'Assigned Role', details: 'User "user4" assigned to "Finance Analyst".', targetId: 'user4', targetType: 'user' },
    { id: 'al4', timestamp: '2023-10-26T10:15:00Z', userId: 'user6', action: 'Deleted Role', details: 'Role "Temporary Viewer" deleted.', targetId: '6', targetType: 'role' },
];

const mockAIInsights: SimpleAIInsight[] = [
    { id: 'ai1', type: 'clustering', title: 'AI Role Clustering Suggestion: Marketing Lead', description: 'Users "John Doe" and "Jane Smith" exhibit similar access patterns, suggesting a new "Marketing Lead" role for streamlined permission management.', severity: 'low', suggestedAction: 'Review suggested role and create if appropriate.' },
    { id: 'ai2', type: 'least-privilege', title: 'Least-Privilege Suggestion: Finance Analyst', description: 'The "Finance Analyst" role has "manage_settings" permission, which is rarely used and exceeds typical financial analysis needs.', severity: 'medium', suggestedAction: 'Consider removing "manage_settings" from "Finance Analyst" role.', targetId: '2' },
    { id: 'ai3', type: 'drift-detection', title: 'Role Drift Detected: Admin Role', description: 'The "Admin" role has accumulated 3 new permissions in the last month without clear documentation, indicating potential privilege creep.', severity: 'high', suggestedAction: 'Audit recent changes to "Admin" role permissions immediately.', targetId: '1' },
];

const mockKpis: SimpleDynamicKpi[] = [
    { id: 'kpi1', name: 'Total Roles', value: mockRoles.length, unit: '', trend: 'up', trendValue: 1 },
    { id: 'kpi2', name: 'Active Users', value: mockUsers.length, unit: '', trend: 'neutral', trendValue: 0 },
    { id: 'kpi3', name: 'Roles with High Severity AI Alerts', value: mockAIInsights.filter(i => i.severity === 'high').length, unit: '', trend: 'up', trendValue: 1 },
    { id: 'kpi4', name: 'Last Role Update', value: 2, unit: 'days ago', trend: 'down', trendValue: -1 },
];

// --- Main Component ---
const RoleManagementView: React.FC = () => {
    const { data, isLoading: dataLoading, error: dataError } = useContext(DataContext);
    const { getAIInsights, getDynamicKpis, isLoading: aiLoading } = useContext(AIContext);

    // State for roles, permissions, and UI
    const [roles, setRoles] = useState<SimpleRole[]>(mockRoles);
    const [permissions, setPermissions] = useState<SimplePermission[]>(mockPermissions);
    const [users, setUsers] = useState<SimpleUserProfile[]>(mockUsers);
    const [auditLogs, setAuditLogs] = useState<SimpleAuditTrail[]>(mockAuditLogs);
    const [aiInsights, setAiInsights] = useState<SimpleAIInsight[]>(mockAIInsights);
    const [kpis, setKpis] = useState<SimpleDynamicKpi[]>(mockKpis);

    const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    const [formRole, setFormRole] = useState<SimpleRole>({ id: '', name: '', description: '', permissions: [] });
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [currentSearchTerm, setCurrentSearchTerm] = useState<string>(''); // For debouncing search
    const [filterCategory, setFilterCategory] = useState<string>('All');
    const [filterSystemRoles, setFilterSystemRoles] = useState<boolean>(false);


    const isLoading = dataLoading || aiLoading;
    const error = dataError; // Simple error aggregation

    useEffect(() => {
        // In a real app, you'd fetch initial data using dataContext or API calls.
        // For this demo, we use mock data.
        // setRoles(data?.roles || mockRoles);
        // setPermissions(data?.permissions || mockPermissions);
        // setUsers(data?.userProfiles || mockUsers);
        // setAuditLogs(data?.auditTrails || mockAuditLogs);

        // Fetch AI Insights and KPIs
        // const insights = getAIInsights('role-management') || mockAIInsights;
        // setAiInsights(insights);
        // const dynamicKpis = getDynamicKpis('role-management') || mockKpis;
        // setKpis(dynamicKpis);
    }, [getAIInsights, getDynamicKpis]); // Dependencies for context functions

    const handleOpenCreateModal = () => {
        setModalMode('create');
        setFormRole({ id: 'new-' + Date.now(), name: '', description: '', permissions: [] });
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (role: SimpleRole) => {
        setModalMode('edit');
        setFormRole({ ...role });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormRole({ id: '', name: '', description: '', permissions: [] });
        setSelectedRoleId(null); // Clear selected role if modal closed
    };

    const handleSaveRole = () => {
        if (modalMode === 'create') {
            const newRole: SimpleRole = {
                ...formRole,
                id: `role-${Date.now()}`, // Simple unique ID generation
                isSystemRole: false, // Newly created roles are not system roles by default
            };
            setRoles([...roles, newRole]);
            setAuditLogs([...auditLogs, {
                id: `al-${Date.now()}`, timestamp: new Date().toISOString(), userId: 'current_user',
                action: 'Created Role', details: `Role "${newRole.name}" created.`, targetId: newRole.id, targetType: 'role'
            }]);
        } else {
            setRoles(roles.map(r => (r.id === formRole.id ? formRole : r)));
            setAuditLogs([...auditLogs, {
                id: `al-${Date.now()}`, timestamp: new Date().toISOString(), userId: 'current_user',
                action: 'Modified Role', details: `Role "${formRole.name}" updated.`, targetId: formRole.id, targetType: 'role'
            }]);
        }
        handleCloseModal();
    };

    const handleDeleteRole = (roleId: string) => {
        if (window.confirm('Are you sure you want to delete this role? This action cannot be undone.')) {
            setRoles(roles.filter(r => r.id !== roleId));
            setAuditLogs([...auditLogs, {
                id: `al-${Date.now()}`, timestamp: new Date().toISOString(), userId: 'current_user',
                action: 'Deleted Role', details: `Role ID "${roleId}" deleted.`, targetId: roleId, targetType: 'role'
            }]);
            if (selectedRoleId === roleId) {
                setSelectedRoleId(null);
            }
        }
    };

    const handlePermissionChange = (permissionId: string, isChecked: boolean) => {
        setFormRole(prev => {
            const newPermissions = isChecked
                ? [...prev.permissions, permissionId]
                : prev.permissions.filter(p => p !== permissionId);
            return { ...prev, permissions: newPermissions };
        });
    };

    const filteredRoles = roles.filter(role => {
        const matchesSearch = currentSearchTerm === '' ||
                              role.name.toLowerCase().includes(currentSearchTerm.toLowerCase()) ||
                              role.description.toLowerCase().includes(currentSearchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'All' ||
                                role.permissions.some(pId => mockPermissions.find(mp => mp.id === pId)?.category === filterCategory);
        const matchesSystemRole = !filterSystemRoles || role.isSystemRole;

        return matchesSearch && matchesCategory && matchesSystemRole;
    });

    const getPermissionCategoryNames = useCallback(() => {
        const categories = new Set<string>();
        mockPermissions.forEach(p => categories.add(p.category));
        return ['All', ...Array.from(categories)].sort();
    }, [mockPermissions]);

    // Debounce search term
    useEffect(() => {
        const handler = setTimeout(() => {
            setCurrentSearchTerm(searchTerm);
        }, 300); // 300ms debounce
        return () => clearTimeout(handler);
    }, [searchTerm]);

    const selectedRole = selectedRoleId ? roles.find(r => r.id === selectedRoleId) : null;
    const usersInSelectedRole = selectedRole ? users.filter(u => u.roleId === selectedRole.id) : [];
    const auditLogsForSelectedRole = selectedRole ? auditLogs.filter(log => log.targetId === selectedRole.id && log.targetType === 'role') : [];


    return (
        <div className="space-y-8 p-6 bg-gray-900 min-h-screen text-gray-100">
            <h2 className="text-4xl font-extrabold text-white tracking-tight">Identity & Role Command</h2>

            {error && <div className="text-red-500 bg-red-900 p-3 rounded-md">Error: {error.message || 'Failed to load data.'}</div>}
            {isLoading && <div className="text-indigo-400">Loading role management data...</div>}

            <Card title="Mission Brief">
                <p className="text-gray-400">Define and manage the nervous system of your organization. This is where you define user roles and permissions across the entire Demo Bank platform. Implement least-privilege access with AI-powered suggestions to ensure security by default.</p>
            </Card>

            <section>
                <h3 className="text-2xl font-semibold text-white mb-4">AI-Powered Security Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Existing AI feature cards */}
                    <Card title="AI Role Clustering" className="bg-gradient-to-br from-indigo-800 to-purple-900">
                        <p className="text-gray-300">Our AI automatically groups users with similar access patterns to suggest new, optimized roles, reducing complexity and human error.</p>
                        <FeatureGuard featureKey={FEATURE_FLAGS.AI_ROLE_CLUSTERING_ENABLED || 'ai_role_clustering'}>
                            <p className="mt-2 text-sm text-indigo-200">
                                {aiInsights.find(i => i.type === 'clustering')?.description || 'No new clustering insights at this time.'}
                            </p>
                            <Button className="mt-3 w-full" variant="secondary">View Clustering Report</Button>
                        </FeatureGuard>
                    </Card>
                    <Card title="Least-Privilege Suggestions" className="bg-gradient-to-br from-green-800 to-teal-900">
                        <p className="text-gray-300">Receive continuous, AI-driven recommendations to remove unnecessary permissions from roles, hardening your security posture automatically.</p>
                        <FeatureGuard featureKey={FEATURE_FLAGS.AI_LEAST_PRIVILEGE_ENABLED || 'ai_least_privilege'}>
                            <p className="mt-2 text-sm text-green-200">
                                {aiInsights.find(i => i.type === 'least-privilege')?.description || 'No new least-privilege suggestions.'}
                            </p>
                            <Button className="mt-3 w-full" variant="secondary">Apply Suggestions</Button>
                        </FeatureGuard>
                    </Card>
                    <Card title="Role Drift Detection" className="bg-gradient-to-br from-red-800 to-orange-900">
                        <p className="text-gray-300">Get alerted when a role's permissions have significantly changed over time, preventing unintended privilege escalation.</p>
                        <FeatureGuard featureKey={FEATURE_FLAGS.AI_ROLE_DRIFT_ENABLED || 'ai_role_drift'}>
                            <p className="mt-2 text-sm text-red-200">
                                {aiInsights.find(i => i.type === 'drift-detection')?.description || 'No role drift detected recently.'}
                            </p>
                            <Button className="mt-3 w-full" variant="danger">Review Drift Alerts</Button>
                        </FeatureGuard>
                    </Card>
                </div>
            </section>

            <section>
                <h3 className="text-2xl font-semibold text-white mb-4">Role Management Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    {kpis.map((kpi) => (
                        <AIDynamicKpiButton
                            key={kpi.id}
                            title={kpi.name}
                            value={kpi.value}
                            unit={kpi.unit}
                            trend={kpi.trend}
                            trendValue={kpi.trendValue}
                            onClick={() => console.log(`${kpi.name} clicked`)}
                            className="bg-gray-800 hover:bg-gray-700"
                        />
                    ))}
                    {kpis.length === 0 && <DynamicKpiLoader />}
                </div>

                <Card title="Manage Roles" className="bg-gray-800 p-6">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0 md:space-x-4">
                        <Input
                            type="text"
                            placeholder="Search roles..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-grow max-w-md"
                        />
                        <div className="flex items-center space-x-4">
                             <select
                                className="p-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-indigo-500 focus:border-indigo-500"
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                            >
                                {getPermissionCategoryNames().map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                            <Checkbox
                                id="filterSystemRoles"
                                label="Show System Roles Only"
                                checked={filterSystemRoles}
                                onChange={(e) => setFilterSystemRoles(e.target.checked)}
                            />
                            <Button onClick={handleOpenCreateModal}>+ Add New Role</Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 border border-gray-700 rounded-lg p-4 bg-gray-900 overflow-y-auto max-h-[600px]">
                            <h4 className="text-lg font-bold mb-4 text-indigo-400">Available Roles ({filteredRoles.length})</h4>
                            <div className="space-y-2">
                                {filteredRoles.length > 0 ? (
                                    filteredRoles.map((role) => (
                                        <div
                                            key={role.id}
                                            className={`p-3 border rounded-md cursor-pointer transition-all duration-200
                                                        ${selectedRoleId === role.id ? 'bg-indigo-700 border-indigo-500 shadow-lg' : 'bg-gray-800 border-gray-700 hover:bg-gray-700'}`}
                                            onClick={() => setSelectedRoleId(role.id)}
                                        >
                                            <h5 className="font-semibold text-white">{role.name} {role.isSystemRole && <span className="text-xs px-2 py-1 bg-gray-600 text-gray-200 rounded-full">System</span>}</h5>
                                            <p className="text-sm text-gray-400 truncate">{role.description}</p>
                                            <div className="flex justify-end space-x-2 mt-2">
                                                <Button variant="secondary" onClick={(e) => { e.stopPropagation(); handleOpenEditModal(role); }}>Edit</Button>
                                                {!role.isSystemRole && (
                                                    <Button variant="danger" onClick={(e) => { e.stopPropagation(); handleDeleteRole(role.id); }}>Delete</Button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-400">No roles found matching criteria.</p>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-2 border border-gray-700 rounded-lg p-4 bg-gray-900 overflow-y-auto max-h-[600px]">
                            {selectedRole ? (
                                <div className="space-y-6">
                                    <h4 className="text-xl font-bold text-indigo-400">{selectedRole.name} Details</h4>
                                    <p className="text-gray-300">{selectedRole.description}</p>

                                    <div>
                                        <h5 className="font-semibold text-lg text-white mb-2">Permissions</h5>
                                        <div className="grid grid-cols-2 gap-4">
                                            {permissions
                                                .filter(p => selectedRole.permissions.includes(p.id))
                                                .map(p => (
                                                    <div key={p.id} className="bg-gray-700 p-3 rounded-md shadow-sm">
                                                        <span className="font-medium text-gray-200">{p.name}</span>
                                                        <p className="text-xs text-gray-400">{p.description}</p>
                                                    </div>
                                                ))}
                                            {selectedRole.permissions.length === 0 && <p className="text-gray-400 col-span-2">No permissions assigned.</p>}
                                        </div>
                                    </div>

                                    <div>
                                        <h5 className="font-semibold text-lg text-white mb-2">Users in this Role ({usersInSelectedRole.length})</h5>
                                        <ul className="space-y-2">
                                            {usersInSelectedRole.length > 0 ? (
                                                usersInSelectedRole.map(user => (
                                                    <li key={user.id} className="flex items-center space-x-2 bg-gray-700 p-2 rounded-md">
                                                        <span className="text-indigo-300">👤</span>
                                                        <span className="text-gray-200">{user.name} ({user.email})</span>
                                                    </li>
                                                ))
                                            ) : (
                                                <p className="text-gray-400">No users currently assigned to this role.</p>
                                            )}
                                        </ul>
                                    </div>

                                    <div>
                                        <h5 className="font-semibold text-lg text-white mb-2">Recent Audit Logs for Role</h5>
                                        <ul className="space-y-2 text-sm text-gray-400">
                                            {auditLogsForSelectedRole.length > 0 ? (
                                                auditLogsForSelectedRole.map(log => (
                                                    <li key={log.id} className="bg-gray-700 p-2 rounded-md">
                                                        <span className="font-medium text-gray-200">{new Date(log.timestamp).toLocaleString()}</span>: {log.action} by {users.find(u => u.id === log.userId)?.name || log.userId}. <span className="text-gray-500">{log.details}</span>
                                                    </li>
                                                ))
                                            ) : (
                                                <p className="text-gray-400">No recent audit logs for this role.</p>
                                            )}
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-400 text-center py-10">Select a role from the left to view details.</p>
                            )}
                        </div>
                    </div>
                </Card>
            </section>

            <section>
                <Card title="Global Role & Permission Audit Trail" className="bg-gray-800 p-6">
                    <p className="text-gray-400 mb-4">A comprehensive log of all changes related to roles and permissions across the platform.</p>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead>
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Timestamp</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Action</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Details</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Target</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {auditLogs.slice(0, 10).map((log) => ( // Show last 10 logs
                                    <tr key={log.id} className="hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-300">{users.find(u => u.id === log.userId)?.name || log.userId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.action}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{log.details}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                            {log.targetType === 'role' && roles.find(r => r.id === log.targetId)?.name}
                                            {log.targetType === 'user' && users.find(u => u.id === log.targetId)?.name}
                                            {log.targetType === 'permission' && permissions.find(p => p.id === log.targetId)?.name}
                                            {!log.targetType && 'N/A'}
                                        </td>
                                    </tr>
                                ))}
                                {auditLogs.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center text-gray-400">No audit logs available.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Button variant="secondary" className="mt-4 float-right">View Full Audit Trail</Button>
                </Card>
            </section>

            <ModalView isOpen={isModalOpen} onClose={handleCloseModal} title={`${modalMode === 'create' ? 'Create New' : 'Edit'} Role`}>
                <div className="space-y-4">
                    <Input
                        label="Role Name"
                        id="roleName"
                        value={formRole.name}
                        onChange={(e) => setFormRole({ ...formRole, name: e.target.value })}
                        placeholder="e.g., Compliance Officer"
                    />
                    <Textarea
                        label="Description"
                        id="roleDescription"
                        value={formRole.description}
                        onChange={(e) => setFormRole({ ...formRole, description: e.target.value })}
                        placeholder="Briefly describe this role's responsibilities"
                    />
                    <div>
                        <h5 className="font-semibold text-lg text-white mb-2">Assign Permissions</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-700 p-4 rounded-md max-h-60 overflow-y-auto">
                            {permissions.map(p => (
                                <Checkbox
                                    key={p.id}
                                    id={`perm-${p.id}`}
                                    label={`${p.name} (${p.category})`}
                                    checked={formRole.permissions.includes(p.id)}
                                    onChange={(e) => handlePermissionChange(p.id, e.target.checked)}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4 mt-6">
                        <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
                        <Button onClick={handleSaveRole}>{modalMode === 'create' ? 'Create Role' : 'Save Changes'}</Button>
                    </div>
                </div>
            </ModalView>

            <GlobalChatbot />
        </div>
    );
};

export default RoleManagementView;
```