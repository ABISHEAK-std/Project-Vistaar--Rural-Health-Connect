import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Activity, Shield, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
    const { login, isAuthenticated, isLoading, error } = useAuth();

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 font-sans selection:bg-blue-500/30"
            style={{ backgroundColor: '#09090b', color: '#ffffff' }}
        >
            <div
                className="w-full max-w-md rounded-2xl shadow-2xl p-8 md:p-10 relative overflow-hidden"
                style={{ backgroundColor: '#18181b', borderColor: '#27272a', borderWidth: '1px', borderStyle: 'solid' }}
            >

                {/* Decorative Top Line */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-purple-600"></div>

                {/* Header */}
                <div className="flex flex-col items-center text-center mb-10">
                    <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-6 border border-blue-600/20">
                        <Activity className="w-7 h-7 text-blue-500" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight mb-2 text-white">Welcome Back</h1>
                    <p className="text-gray-400 text-sm">Secure access for healthcare professionals</p>
                </div>

                {/* Main Content */}
                <div className="space-y-6">
                    {/* Status Box */}
                    {error ? (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 items-start">
                            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                            <div>
                                <h3 className="text-sm font-medium text-red-400">Connection Failed</h3>
                                <p className="text-xs text-red-500/80 mt-1 leading-relaxed">{error}</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="text-xs text-red-400 underline mt-2 hover:text-red-300 transition-colors"
                                >
                                    Reload Page
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-blue-900/10 border border-blue-800/20 rounded-xl p-4 flex gap-3 items-center">
                            <Shield className="w-5 h-5 text-blue-500" />
                            <div>
                                <h3 className="text-sm font-medium text-blue-400">Blockchain Secured</h3>
                                <p className="text-xs text-blue-500/60">End-to-end encryption enabled.</p>
                            </div>
                        </div>
                    )}

                    {/* Action Button */}
                    <button
                        onClick={login}
                        disabled={isLoading}
                        className={`
                            relative w-full py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-200 outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 focus:ring-offset-[#0F0F12]
                            ${isLoading
                                ? 'bg-gray-800 text-gray-400 cursor-not-allowed border border-gray-700'
                                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 active:translate-y-0.5'
                            }
                        `}
                    >
                        <div className="flex items-center justify-center gap-2">
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                    <span>Connecting...</span>
                                </>
                            ) : (
                                <>
                                    <span>Connect Wallet</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </div>
                    </button>

                    {/* Footer Info */}
                    <div className="pt-6 border-t border-gray-800">
                        <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                            <span>System Operational v1.2.0</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Background Texture (Subtle) */}
            <div className="fixed inset-0 z-[-1] opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        </div>
    );
}
