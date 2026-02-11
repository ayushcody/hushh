import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../../context/UserContext';

import Toggle from '../../components/ui/Toggle';
import ConnectorSetup from '../../components/connectors/ConnectorSetup';
import { Package, User, Settings, UserCircle, Box, ShieldCheck } from 'lucide-react';
import ConsentPage from '../consent/ConsentPage';

type Tab = 'orders' | 'profile' | 'settings' | 'consent';

export default function ProfilePage() {
    const { user, orders, updateUser, getTotalSpent } = useUser();
    const [activeTab, setActiveTab] = useState<Tab>('orders');
    const [editing, setEditing] = useState(false);
    const [settings, setSettings] = useState({
        email: true,
        push: true,
        twoFactor: false
    });
    const [editData, setEditData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || ''
    });

    const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
        { id: 'orders', label: 'Order History', icon: <Package className="w-5 h-5" /> },
        { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
        { id: 'consent', label: 'Consents', icon: <ShieldCheck className="w-5 h-5" /> },
        { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> }
    ];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-blue-500/20 text-blue-400';
            case 'shipped': return 'bg-amber-500/20 text-amber-400';
            case 'delivered': return 'bg-emerald-500/20 text-emerald-400';
            case 'cancelled': return 'bg-red-500/20 text-red-400';
            default: return 'bg-slate-500/20 text-text-secondary';
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await updateUser({
                name: editData.name,
                email: editData.email,
                phone: editData.phone
            });
            setEditing(false);
            // In a real app, show a toast here
            console.log('Profile saved successfully');
        } catch (error) {
            console.error('Failed to save profile', error);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Profile Header */}
            <div className="bg-surface border border-border rounded-2xl p-8">
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-full bg-[var(--color-interactive)] flex items-center justify-center text-4xl text-white">
                        {user?.avatar || <UserCircle className="w-12 h-12" />}
                    </div>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-text-primary">{user?.name}</h1>
                        <p className="text-text-secondary">{user?.email}</p>
                        <p className="text-sm text-slate-500 mt-1">
                            Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'N/A'}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-slate-500">Total Spent</p>
                        <p className="text-2xl font-bold text-emerald-400">₹{getTotalSpent().toLocaleString('en-IN')}</p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${activeTab === tab.id
                            ? 'bg-blue-500 text-white'
                            : 'bg-surface text-text-secondary hover:text-text-primary'
                            }`}
                    >
                        <span>{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'orders' && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-text-primary">Order History</h2>

                    {orders.length === 0 ? (
                        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-12 text-center flex flex-col items-center">
                            <Box className="w-16 h-16 text-slate-600 mb-4" />
                            <p className="text-text-secondary">No orders yet</p>
                            <Link to="/marketplace" className="text-blue-400 hover:text-blue-300 text-sm mt-2 inline-block">
                                Start shopping →
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map(order => (
                                <div key={order.id} className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 hover:border-border transition">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <p className="font-medium text-text-primary">{order.id}</p>
                                            <p className="text-sm text-slate-500">
                                                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(order.status)}`}>
                                                {order.status}
                                            </span>
                                            <p className="font-semibold text-text-primary">₹{order.total.toLocaleString('en-IN')}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="flex items-center gap-4">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-12 h-12 object-cover rounded-lg"
                                                />
                                                <div className="flex-1">
                                                    <p className="text-sm text-text-primary">{item.name}</p>
                                                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                                                </div>
                                                <p className="text-sm text-text-secondary">₹{item.price.toLocaleString('en-IN')}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800">
                                        <p className="text-xs text-slate-500">
                                            Paid via {order.paymentMethod}
                                        </p>
                                        <button className="text-sm text-blue-400 hover:text-blue-300">
                                            View Details →
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'profile' && (
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-text-primary">Profile Information</h2>
                        {!editing && (
                            <button
                                onClick={() => setEditing(true)}
                                className="text-sm text-blue-400 hover:text-blue-300"
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form onSubmit={handleSaveProfile} className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 space-y-4">
                            <div>
                                <label className="block text-sm text-text-secondary mb-2">Full Name</label>
                                <input
                                    type="text"
                                    value={editData.name}
                                    onChange={e => setEditData({ ...editData, name: e.target.value })}
                                    className="w-full bg-card border border-border rounded-lg px-4 py-3 text-text-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-text-secondary mb-2">Email</label>
                                <input
                                    type="email"
                                    value={editData.email}
                                    onChange={e => setEditData({ ...editData, email: e.target.value })}
                                    className="w-full bg-card border border-border rounded-lg px-4 py-3 text-text-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-text-secondary mb-2">Phone</label>
                                <input
                                    type="tel"
                                    value={editData.phone}
                                    onChange={e => setEditData({ ...editData, phone: e.target.value })}
                                    className="w-full bg-card border border-border rounded-lg px-4 py-3 text-text-primary"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg transition"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="bg-surface hover:bg-slate-700 text-slate-300 px-6 py-2 rounded-lg transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="bg-[#0F172A] border border-slate-800 rounded-xl divide-y divide-slate-800">
                            <div className="p-4 flex justify-between">
                                <span className="text-text-secondary">Full Name</span>
                                <span className="text-text-primary">{user?.name}</span>
                            </div>
                            <div className="p-4 flex justify-between">
                                <span className="text-text-secondary">Email</span>
                                <span className="text-text-primary">{user?.email}</span>
                            </div>
                            <div className="p-4 flex justify-between">
                                <span className="text-text-secondary">Phone</span>
                                <span className="text-text-primary">{user?.phone || 'Not set'}</span>
                            </div>
                            <div className="p-4">
                                <span className="text-text-secondary block mb-2">Shipping Address</span>
                                {user?.address ? (
                                    <span className="text-text-primary">
                                        {user.address.line1}, {user.address.line2 && `${user.address.line2}, `}
                                        {user.address.city}, {user.address.state} - {user.address.pincode}
                                    </span>
                                ) : (
                                    <span className="text-slate-500">Not set</span>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'consent' && (
                <ConsentPage embedded={true} />
            )}

            {activeTab === 'settings' && (
                <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-text-primary">Settings</h2>

                    <div className="bg-[#0F172A] border border-slate-800 rounded-xl divide-y divide-slate-800">
                        <div className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-text-primary font-medium">Email Notifications</p>
                                <p className="text-sm text-slate-500">Order updates and promotions</p>
                            </div>
                            <Toggle
                                checked={settings.email}
                                onChange={(checked) => setSettings(prev => ({ ...prev, email: checked }))}
                            />
                        </div>
                        <div className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-text-primary font-medium">Push Notifications</p>
                                <p className="text-sm text-slate-500">Real-time order tracking</p>
                            </div>
                            <Toggle
                                checked={settings.push}
                                onChange={(checked) => setSettings(prev => ({ ...prev, push: checked }))}
                            />
                        </div>
                        <div className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-text-primary font-medium">Two-Factor Authentication</p>
                                <p className="text-sm text-slate-500">Extra security for your account</p>
                            </div>
                            <Toggle
                                checked={settings.twoFactor}
                                onChange={(checked) => setSettings(prev => ({ ...prev, twoFactor: checked }))}
                            />
                        </div>
                    </div>

                    {/* Data Source Connectors */}
                    <ConnectorSetup />

                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-red-400 font-medium">Delete Account</p>
                                <p className="text-sm text-slate-500">Permanently delete your account and data</p>
                            </div>
                            <button className="text-red-400 hover:text-red-300 text-sm">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
