import { User, Bell, Shield, Globe, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
    const { user, logout } = useAuth();

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
                    <p className="text-gray-500 mt-1">Manage your account and application preferences.</p>
                </div>
                <div className="text-right hidden md:block">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
                        <Shield className="w-3.5 h-3.5" />
                        Secure Environment
                    </span>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Profile Section */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <User className="w-5 h-5 text-gray-500" />
                            Profile Information
                        </h3>
                    </div>
                    <div className="p-6 flex-1 flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-3xl mb-4 shadow-lg ring-4 ring-blue-50">
                            {user?.display_name?.substring(0, 2).toUpperCase() || 'HW'}
                        </div>
                        <h4 className="font-bold text-xl text-gray-900">{user?.display_name || 'Health Worker'}</h4>
                        <span className="mt-2 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                            Authenticated User
                        </span>
                        <div className="mt-6 w-full space-y-3">
                            <div className="flex justify-between items-center text-sm p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-500">Role</span>
                                <span className="font-medium text-gray-900">Medical Officer</span>
                            </div>
                            <div className="flex justify-between items-center text-sm p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-500">Facility</span>
                                <span className="font-medium text-gray-900">Rural Clinic A</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Blockchain Settings */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Shield className="w-5 h-5 text-gray-500" />
                            Blockchain Connection
                        </h3>
                    </div>
                    <div className="p-6 flex-1 space-y-6">
                        <div className="relative overflow-hidden rounded-xl bg-slate-900 text-white p-5 shadow-inner">
                            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
                            <div className="relative z-10">
                                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">Connected Wallet</p>
                                <p className="font-mono text-sm break-all leading-relaxed opacity-90">
                                    {user?.wallet_address || 'Not Connected'}
                                </p>
                                <div className="mt-4 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                                    <span className="text-xs text-green-400 font-medium">Active Session</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">Network Configuration</p>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Contract</span>
                                    <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                        {import.meta.env.VITE_CONTRACT_ADDRESS?.substring(0, 10)}...
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Status</span>
                                    <span className="text-green-600 font-medium flex items-center gap-1">
                                        <Globe className="w-3 h-3" /> Online
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
                <div>
                    <h3 className="font-semibold text-gray-900">Session Management</h3>
                    <p className="text-sm text-gray-500">Securely sign out of your account on this device.</p>
                </div>
                <button
                    onClick={logout}
                    className="w-full md:w-auto px-6 py-2.5 bg-red-50 text-red-700 font-medium rounded-lg hover:bg-red-100 border border-red-100 transition-colors flex items-center justify-center gap-2"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>

            <div className="text-center text-xs text-gray-400">
                Rural Health Connect &bull; v1.0.0 &bull; Build 2026.01.10
            </div>
        </div>
    );
}
