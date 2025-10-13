```typescript
// components/views/megadashboard/developer/CliToolsView.tsx
import React, { useState, useEffect, useContext } from 'react';
import Card from '../../../Card';
import { GoogleGenerativeAI } from '@google/generative-ai'; // Corrected import for modern API usage
import { DataContext } from '../../../../context/DataContext';
import { SdkVersion } from '../../../../types/models/sdk/sdk-version';
import { WebhookSubscription } from '../../../../types/models/webhooks/webhook-subscription';
import DashboardTile from '../../../DashboardTile';
import FeatureGuard from '../../../FeatureGuard';

// Mock data for CLI Tools. In a production application, this data would typically be
// fetched from an API, a global state, or the DataContext. For demonstration,
// we'll use local mock data if the DataContext doesn't provide it directly.
const mockSdkVersions: SdkVersion[] = [
    { id: 'cli-1', name: 'Demobank CLI', version: '2.3.1', releaseDate: '2023-10-26', downloadUrl: 'https://demobank.com/cli/demobank-cli-2.3.1.zip', changelog: 'Improved AI command builder, added webhook management commands.' },
    { id: 'cli-2', name: 'Demobank CLI', version: '2.3.0', releaseDate: '2023-09-15', downloadUrl: 'https://demobank.com/cli/demobank-cli-2.3.0.zip', changelog: 'Initial release of CLI v2, expanded API coverage.' },
    { id: 'py-sdk-1', name: 'Demobank Python SDK', version: '1.5.0', releaseDate: '2023-11-01', downloadUrl: 'https://demobank.com/sdk/python/demobank-py-1.5.0.zip', changelog: 'Added support for new analytics APIs.' },
    { id: 'node-sdk-1', name: 'Demobank Node.js SDK', version: '3.1.0', releaseDate: '2023-10-10', downloadUrl: 'https://demobank.com/sdk/nodejs/demobank-node-3.1.0.zip', changelog: 'Performance improvements and bug fixes.' },
    { id: 'java-sdk-1', name: 'Demobank Java SDK', version: '2.0.0', releaseDate: '2023-09-01', downloadUrl: 'https://demobank.com/sdk/java/demobank-java-2.0.0.zip', changelog: 'First stable release.' },
];

const mockCliCommands = [
    { category: 'General', command: 'demobank help', description: 'Display help for demobank commands and subcommands.' },
    { category: 'General', command: 'demobank version', description: 'Show the current demobank CLI version.' },
    { category: 'Authentication', command: 'demobank config set api-key <YOUR_API_KEY>', description: 'Configure your API key for authentication.' },
    { category: 'Payments', command: 'demobank payments list [--status=pending|approved|rejected]', description: 'List payment orders with optional status filter.' },
    { category: 'Payments', command: 'demobank payments approve <id>', description: 'Approve a pending payment order by ID.' },
    { category: 'Payments', command: 'demobank payments reject <id>', description: 'Reject a pending payment order by ID.' },
    { category: 'Payments', command: 'demobank payments create --amount <amount> --counterparty <name>', description: 'Create a new payment order.' },
    { category: 'Users', command: 'demobank users create --name <name> --email <email> [--role=<role>]', description: 'Create a new user account with optional role.' },
    { category: 'Users', command: 'demobank users get <id>', description: 'Retrieve details for a specific user.' },
    { category: 'Users', command: 'demobank users delete <id>', description: 'Delete a user account by ID.' },
    { category: 'Webhooks', command: 'demobank webhooks list', description: 'List all active webhook subscriptions.' },
    { category: 'Webhooks', command: 'demobank webhooks create --event <event> --url <url> [--secret=<secret>]', description: 'Create a new webhook subscription.' },
    { category: 'Webhooks', command: 'demobank webhooks delete <id>', description: 'Delete a webhook subscription by ID.' },
    { category: 'Webhooks', command: 'demobank webhooks update <id> [--active=true|false] [--url=<url>]', description: 'Update an existing webhook subscription.' },
    { category: 'SDK', command: 'demobank sdk download --language=python|nodejs|java', description: 'Download the Demobank SDK for a specific programming language.' },
    { category: 'SDK', command: 'demobank sdk docs --language=python|nodejs|java', description: 'Open SDK documentation in your browser for a specific language.' },
    { category: 'Audit Logs', command: 'demobank audit-logs view [--level=info|warn|error] [--limit=<num>]', description: 'View recent audit logs with filtering options.'},
    { category: 'Audit Logs', command: 'demobank audit-logs export --format=csv|json [--path=<path>]', description: 'Export audit logs to a specified format and optional path.'},
    { category: 'API Keys', command: 'demobank apikeys list', description: 'List your API keys.' },
    { category: 'API Keys', command: 'demobank apikeys create --name <name>', description: 'Generate a new API key.' },
    { category: 'API Keys', command: 'demobank apikeys revoke <id>', description: 'Revoke an API key.' },
];

interface CliKpi {
    id: string;
    title: string;
    value: string | number;
    description: string;
    trend?: 'up' | 'down' | 'stable';
}

const mockCliKpis: CliKpi[] = [
    { id: '1', title: 'Active CLI Users (24h)', value: '1,234', description: 'Unique users interacting with CLI.', trend: 'up' },
    { id: '2', title: 'Commands Executed (Last Hour)', value: '5,678', description: 'Total commands processed by the CLI backend.', trend: 'up' },
    { id: '3', title: 'Successful Deployments (Week)', value: '87', description: 'Deployments initiated via CLI tools.', trend: 'stable' },
    { id: '4', title: 'API Calls via CLI (Daily)', value: '1.2M', description: 'Total API requests originating from CLI.', trend: 'up' },
];


const CliToolsView: React.FC = () => {
    // State from original file
    const [prompt, setPrompt] = useState('approve all pending payments under $100');
    const [generatedCommand, setGeneratedCommand] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // New states for added features
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [currentCliVersion, setCurrentCliVersion] = useState<SdkVersion | null>(null);
    const [recentWebhookSubscriptions, setRecentWebhookSubscriptions] = useState<WebhookSubscription[]>([]);

    // Use DataContext if available, otherwise use mock data
    const { data } = useContext(DataContext);

    useEffect(() => {
        // Fetch or set current Demobank CLI version
        const demobankCli = mockSdkVersions.find(s => s.name === 'Demobank CLI');
        if (demobankCli) {
            setCurrentCliVersion(demobankCli);
        }

        // Fetch or set recent webhook subscriptions
        // Assuming data.webhooks might be available from context, otherwise use a mock
        if (data && data.webhooks && data.webhooks.length > 0) {
            // Take the first 3 active webhooks from context
            setRecentWebhookSubscriptions(data.webhooks.filter(wh => wh.isActive).slice(0, 3)); 
        } else {
            // Fallback to local mock webhooks if not available from context
            setRecentWebhookSubscriptions([
                { id: 'wh_001', event: 'payment.approved', url: 'https://my-app.com/webhook/payment-approved', secret: '****', isActive: true, createdAt: '2023-11-01T10:00:00Z' },
                { id: 'wh_002', event: 'user.created', url: 'https://analytics.corp/user-events', secret: '****', isActive: true, createdAt: '2023-10-25T14:30:00Z' },
                { id: 'wh_003', event: 'invoice.paid', url: 'https://crm.external/invoice-update', secret: '****', isActive: false, createdAt: '2023-09-18T09:15:00Z' },
            ]);
        }
    }, [data]); // Depend on data context to re-run if it changes

    const handleGenerate = async () => {
        setIsLoading(true);
        setGeneratedCommand('');
        try {
            // Ensure the API key is correctly configured for client-side usage (e.g., Vite uses VITE_ prefix)
            const ai = new GoogleGenerativeAI(process.env.VITE_API_KEY as string); 
            
            const systemInstruction = `You are an AI assistant that translates natural language requests into demobank CLI commands.
            The demobank CLI is used to interact with a banking system. It has the following main subcommands:
            - 'demobank help': Provides help for commands.
            - 'demobank version': Shows CLI version.
            - 'demobank config': Manages CLI configuration (e.g., api-key).
            - 'demobank payments': Manages payment orders. Actions: list, get, create, approve, reject.
                Example: 'demobank payments list --status=pending', 'demobank payments approve <id>'
            - 'demobank users': Manages user accounts. Actions: list, get, create, delete.
                Example: 'demobank users create --name "Jane Doe" --email jane@example.com'
            - 'demobank webhooks': Manages webhook subscriptions. Actions: list, get, create, delete, update.
                Example: 'demobank webhooks create --event user.created --url https://my-app.com/callback'
            - 'demobank sdk': Manages SDK downloads and documentation. Actions: download, docs.
                Example: 'demobank sdk download --language=python'
            - 'demobank audit-logs': Views and exports audit trails. Actions: view, export.
                Example: 'demobank audit-logs view --level=error'
            - 'demobank apikeys': Manages API keys. Actions: list, create, revoke.
                Example: 'demobank apikeys create --name "My New App Key"'

            Always output only the CLI command, without any introductory or concluding text, or conversational filler. Do not include backticks.
            Ensure arguments like names and emails are properly quoted if they contain spaces.
            When creating resources, infer sensible defaults for required parameters if not explicitly provided, or prompt for them if necessary by including a placeholder like <value>.
            If a request implies a filtering criteria (e.g., "under $100"), translate it into appropriate flags (e.g., for payments, 'demobank payments list --status=pending --amount-max=100').
            `;

            const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash', systemInstruction });
            const result = await model.generateContent(prompt); 
            const responseText = result.response.text();
            setGeneratedCommand(responseText.trim().replace(/`/g, ''));
        } catch (error) {
            console.error("AI command generation error:", error);
            setGeneratedCommand("Error: Could not generate command. Please check your API key and try again, or consult the console for details.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopyCommand = () => {
        if (!generatedCommand) return;
        navigator.clipboard.writeText(generatedCommand);
        
        // Custom, non-blocking notification
        const notification = document.createElement('div');
        notification.innerText = 'Command copied to clipboard!';
        notification.className = `
            fixed bottom-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50
            opacity-0 transition-opacity duration-300 ease-in-out
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '1';
        }, 10); // Small delay to trigger transition

        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000); // Display for 2 seconds
    };

    const filteredCommands = mockCliCommands.filter(cmd =>
        (selectedCategory === 'All' || cmd.category === selectedCategory) &&
        (cmd.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
         cmd.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const commandCategories = ['All', ...Array.from(new Set(mockCliCommands.map(cmd => cmd.category)))];


    return (
        <div className="space-y-6 p-4 md:p-6 lg:p-8 bg-gray-900 min-h-screen text-gray-100">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white tracking-wider mb-6">Demo Bank CLI Tools</h2>

            {/* CLI Usage KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {mockCliKpis.map(kpi => (
                    <DashboardTile
                        key={kpi.id}
                        title={kpi.title}
                        value={kpi.value}
                        description={kpi.description}
                        trend={kpi.trend}
                    />
                ))}
            </div>

            <Card title="Installation & Setup">
                <p className="text-gray-400 mb-2">Install our powerful command-line interface to manage your resources programmatically. Make sure you have Node.js and npm installed on your system.</p>
                <div className="bg-gray-900/50 p-4 rounded-lg font-mono text-cyan-300 mb-4 overflow-x-auto">
                    <span className="select-none text-gray-500 mr-2">$</span>
                    npm install -g demobank-cli
                </div>
                <p className="text-gray-400 mb-2">Configure your API key to authenticate with Demobank services. You can generate and manage your API keys in the <a href="/megadashboard/developer/apikeys" className="text-cyan-400 hover:underline font-medium">API Keys</a> view.</p>
                <div className="bg-gray-900/50 p-4 rounded-lg font-mono text-cyan-300 overflow-x-auto">
                    <span className="select-none text-gray-500 mr-2">$</span>
                    demobank config set api-key &lt;YOUR_API_KEY&gt;
                </div>
            </Card>

            {/* CLI Version & SDKs Section */}
            <Card title="CLI Version & SDKs">
                {currentCliVersion ? (
                    <div className="text-gray-400">
                        <p className="mb-2">Your current Demobank CLI version: <span className="text-white font-medium">{currentCliVersion.version}</span> (Released: {new Date(currentCliVersion.releaseDate).toLocaleDateString()})</p>
                        <p className="text-sm italic mb-4">Latest update: "{currentCliVersion.changelog}"</p>
                        <p className="mb-2 font-semibold text-white">Available SDKs and CLI versions:</p>
                        <ul className="list-disc list-inside ml-4 text-gray-300">
                            {mockSdkVersions.map(sdk => (
                                <li key={sdk.id} className="mb-1">
                                    <span className="font-medium">{sdk.name} v{sdk.version}</span> - <a href={sdk.downloadUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">Download</a> (Released: {new Date(sdk.releaseDate).toLocaleDateString()})
                                    {sdk.changelog && <span className="text-gray-500 text-xs ml-2">({sdk.changelog})</span>}
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <p className="text-gray-400">Loading CLI and SDK version information...</p>
                )}
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Example CLI Usage">
                    <div className="bg-black p-4 rounded-lg font-mono text-sm h-72 overflow-y-auto border border-gray-700">
                        <p className="text-gray-400"><span className="text-green-400">~</span><span className="text-cyan-400"> $</span> demobank payments list --status=pending</p>
                        <p className="text-white">ID                  AMOUNT      COUNTERPARTY</p>
                        <p className="text-white">po_001              199.99      Cloud Services Inc.</p>
                        <p className="text-white">po_002              50.00       Freelancer A</p>
                        <p className="text-white">po_003              2500.00     Vendor XYZ Corp.</p>
                        <p className="text-gray-400 mt-4"><span className="text-green-400">~</span><span className="text-cyan-400"> $</span> demobank payments approve po_002</p>
                        <p className="text-green-400">✓ Payment order po_002 approved.</p>
                        <p className="text-gray-400 mt-4"><span className="text-green-400">~</span><span className="text-cyan-400"> $</span> demobank webhooks list</p>
                        <p className="text-white">ID                  EVENT                URL</p>
                        <p className="text-white">wh_001              payment.approved     https://my-app.com/webhook/payment-approved</p>
                        <p className="text-white">wh_002              user.created         https://analytics.corp/user-events</p>
                        <p className="text-gray-400 mt-4"><span className="text-green-400">~</span><span className="text-cyan-400"> $</span> demobank users get user_123</p>
                        <p className="text-white">{`{ "id": "user_123", "name": "Alice Wonderland", "email": "alice@example.com" }`}</p>
                    </div>
                </Card>
                <Card title="AI Command Builder">
                     <div className="flex flex-col h-full">
                        <p className="text-gray-400 mb-4 text-sm">Describe what you want to achieve, and our AI will translate it into the appropriate Demobank CLI command. Try natural language requests like: <em className="text-white">"list all approved payments"</em>, <em className="text-white">"create a user named John Doe with email john@example.com"</em>, or <em className="text-white">"delete the webhook for invoice paid events"</em>.</p>
                        <textarea 
                            value={prompt} 
                            onChange={e => setPrompt(e.target.value)} 
                            className="w-full h-24 bg-gray-700/50 p-3 rounded-md text-white text-sm focus:ring-cyan-500 focus:border-cyan-500 resize-none placeholder-gray-500" 
                            placeholder="e.g., approve all pending payments under $100" 
                        />
                        <button 
                            onClick={handleGenerate} 
                            disabled={isLoading} 
                            className="w-full mt-3 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-md disabled:opacity-50 text-white font-semibold transition-colors duration-200"
                        >
                            {isLoading ? 'Generating...' : 'Generate Command'}
                        </button>
                        <div className="mt-4 flex-grow bg-gray-900/50 p-4 rounded-md font-mono text-cyan-300 text-sm relative border border-gray-700">
                            <span className="select-none text-gray-500 mr-2">$</span>
                            {isLoading ? 'Generating command...' : (generatedCommand || 'Generated command will appear here.')}
                            {generatedCommand && !isLoading && (
                                <button
                                    onClick={handleCopyCommand}
                                    className="absolute top-2 right-2 p-1 px-3 bg-gray-700/70 hover:bg-gray-600 rounded text-xs text-white"
                                    title="Copy to clipboard"
                                >
                                    Copy
                                </button>
                            )}
                        </div>
                    </div>
                </Card>
            </div>

            {/* CLI Command Catalog */}
            <Card title="CLI Command Catalog">
                <p className="text-gray-400 mb-4">Explore the full range of Demobank CLI commands. Use the search and filter options to quickly find what you need.</p>
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Search commands by name or description..."
                        className="flex-grow bg-gray-700/50 p-3 rounded-md text-white text-sm focus:ring-cyan-500 focus:border-cyan-500 placeholder-gray-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <select
                        className="bg-gray-700/50 p-3 rounded-md text-white text-sm focus:ring-cyan-500 focus:border-cyan-500"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        {commandCategories.map(category => (
                            <option key={category} value={category}>{category}</option>
                        ))}
                    </select>
                </div>
                <div className="bg-gray-900/50 p-4 rounded-lg max-h-96 overflow-y-auto border border-gray-700">
                    {filteredCommands.length > 0 ? (
                        filteredCommands.map((cmd, index) => (
                            <div key={index} className="mb-4 pb-4 border-b border-gray-700 last:border-b-0">
                                <p className="font-mono text-cyan-300 text-sm mb-1">
                                    <span className="text-purple-400 mr-2">{cmd.category}</span>
                                    <code className="bg-gray-800/50 p-1 rounded-sm text-yellow-300">{cmd.command}</code>
                                </p>
                                <p className="text-gray-400 text-sm ml-6 mt-1">{cmd.description}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500 text-center py-4">No commands found matching your criteria.</p>
                    )}
                </div>
            </Card>

            {/* Webhook Management via CLI */}
            {/* FeatureGuard is used here to conditionally display content based on a 'developer.cli.webhooks' feature key.
                This assumes a mechanism for feature flagging is in place, e.g., for premium features. */}
            <FeatureGuard featureKey="developer.cli.webhooks" fallback={
                <Card title="Webhook Management (Pro Feature)">
                    <p className="text-gray-500">Unlock the ability to manage webhooks directly from the CLI and programmatically automate your workflows. This powerful feature is available with our <a href="/paywall" className="text-cyan-400 hover:underline font-medium">Pro Developer Plan</a>.</p>
                </Card>
            }>
                <Card title="Recent Webhook Subscriptions (CLI Management)">
                    <p className="text-gray-400 mb-4">View your most recent webhook subscriptions and perform quick actions directly from the CLI. For a comprehensive list and detailed management, visit the <a href="/megadashboard/developer/webhooks" className="text-cyan-400 hover:underline font-medium">Webhooks View</a>.</p>
                    {recentWebhookSubscriptions.length > 0 ? (
                        <div className="bg-gray-900/50 p-4 rounded-lg max-h-64 overflow-y-auto border border-gray-700">
                            <table className="min-w-full text-left text-gray-300 text-sm">
                                <thead>
                                    <tr>
                                        <th className="py-2 pr-4 font-semibold text-white">ID</th>
                                        <th className="py-2 pr-4 font-semibold text-white">Event</th>
                                        <th className="py-2 pr-4 font-semibold text-white">URL</th>
                                        <th className="py-2 pr-4 font-semibold text-white">Status</th>
                                        <th className="py-2 pr-4 font-semibold text-white">CLI Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentWebhookSubscriptions.map(webhook => (
                                        <tr key={webhook.id} className="border-t border-gray-700">
                                            <td className="py-2 pr-4 font-mono text-xs text-gray-300">{webhook.id}</td>
                                            <td className="py-2 pr-4 font-mono text-xs text-green-300">{webhook.event}</td>
                                            <td className="py-2 pr-4 text-xs truncate max-w-xs text-blue-300">{webhook.url}</td>
                                            <td className="py-2 pr-4 text-xs">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${webhook.isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                                                    {webhook.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="py-2 pr-4 font-mono text-xs text-cyan-300 flex space-x-2">
                                                <button
                                                    className="bg-red-700/50 hover:bg-red-600 px-2 py-1 rounded text-white"
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(`demobank webhooks delete ${webhook.id}`);
                                                        handleCopyCommand();
                                                    }}
                                                    title="Copy 'delete webhook' command"
                                                >
                                                    Delete
                                                </button>
                                                <button
                                                    className="bg-blue-700/50 hover:bg-blue-600 px-2 py-1 rounded text-white"
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(`demobank webhooks update ${webhook.id} --active=${!webhook.isActive}`);
                                                        handleCopyCommand();
                                                    }}
                                                    title={`Copy command to ${webhook.isActive ? 'deactivate' : 'activate'} webhook`}
                                                >
                                                    {webhook.isActive ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500">No recent webhook subscriptions found. Get started by creating one using the CLI: <code className="bg-gray-800/50 p-1 rounded text-cyan-300">demobank webhooks create --event user.created --url https://your-app.com/callback</code></p>
                    )}
                </Card>
            </FeatureGuard>

             {/* Links to related developer tools */}
            <Card title="Other Developer Resources">
                <p className="text-gray-400 mb-4">Explore other powerful tools and resources available for developers on the Demobank platform.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    <a href="/megadashboard/developer/apikeys" className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg flex items-center space-x-3 transition-colors duration-200 shadow-md">
                        <span className="text-cyan-400 text-xl">🔑</span>
                        <div>
                            <h3 className="font-semibold text-white">API Keys</h3>
                            <p className="text-gray-400 text-sm">Manage your authentication tokens and credentials securely.</p>
                        </div>
                    </a>
                    <a href="/megadashboard/developer/webhooks" className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg flex items-center space-x-3 transition-colors duration-200 shadow-md">
                        <span className="text-green-400 text-xl">🎣</span>
                        <div>
                            <h3 className="font-semibold text-white">Webhooks</h3>
                            <p className="text-gray-400 text-sm">Configure event-driven notifications for your applications.</p>
                        </div>
                    </a>
                    <a href="/megadashboard/developer/sdkdownloads" className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg flex items-center space-x-3 transition-colors duration-200 shadow-md">
                        <span className="text-purple-400 text-xl">📦</span>
                        <div>
                            <h3 className="font-semibold text-white">SDK Downloads</h3>
                            <p className="text-gray-400 text-sm">Access official client libraries and integrations for various languages.</p>
                        </div>
                    </a>
                    <a href="/megadashboard/developer/sandbox" className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg flex items-center space-x-3 transition-colors duration-200 shadow-md">
                        <span className="text-yellow-400 text-xl">🏖️</span>
                        <div>
                            <h3 className="font-semibold text-white">Sandbox Environment</h3>
                            <p className="text-gray-400 text-sm">Test your integrations safely without affecting live production data.</p>
                        </div>
                    </a>
                    <a href="/megadashboard/developer/extensions" className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg flex items-center space-x-3 transition-colors duration-200 shadow-md">
                        <span className="text-blue-400 text-xl">🔌</span>
                        <div>
                            <h3 className="font-semibold text-white">Extensions</h3>
                            <p className="text-gray-400 text-sm">Explore and build custom extensions to enhance platform functionality.</p>
                        </div>
                    </a>
                    <a href="/components/views/megadashboard/developer/ApiContractsView.tsx" className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg flex items-center space-x-3 transition-colors duration-200 shadow-md">
                        <span className="text-indigo-400 text-xl">📄</span>
                        <div>
                            <h3 className="font-semibold text-white">API Contracts</h3>
                            <p className="text-gray-400 text-sm">View and download OpenAPI specifications for all Demobank APIs.</p>
                        </div>
                    </a>
                </div>
            </Card>
        </div>
    );
};

export default CliToolsView;
```