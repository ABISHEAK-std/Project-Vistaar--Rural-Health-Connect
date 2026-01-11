import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import client from '../api/client';
import { ethers } from 'ethers';

declare global {
    interface Window {
        ethereum: any;
    }
}

interface User {
    id: number;
    wallet_address: string;
    display_name?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;
    login: () => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Validate token on mount
        const initAuth = async () => {
            const storedToken = localStorage.getItem('token');
            if (storedToken) {
                try {
                    // Verify token by fetching user profile
                    const res = await client.get('/auth/me');
                    setUser(res.data);
                    setToken(storedToken);
                } catch (e) {
                    console.error("Auth check failed", e);
                    logout();
                }
            }
            setIsLoading(false);
        };

        // Safety timeout to ensure loading doesn't get stuck
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 800);

        initAuth().then(() => clearTimeout(timer));

        return () => clearTimeout(timer);
    }, []);

    const login = async () => {
        setError(null);
        setIsLoading(true);

        if (!window.ethereum) {
            setError("Please install MetaMask!");
            setIsLoading(false);
            return;
        }

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await provider.send("eth_requestAccounts", []);
            const walletAddress = accounts[0];

            // 1. Get Nonce
            const nonceRes = await client.post('/auth/nonce', { wallet_address: walletAddress });
            const nonce = nonceRes.data.nonce;

            // 2. Sign Nonce
            const signer = await provider.getSigner();
            const signature = await signer.signMessage(`Sign this nonce to login: ${nonce}`);

            // 3. Verify & Login
            const verifyRes = await client.post('/auth/verify', {
                wallet_address: walletAddress,
                signature: signature
            });

            const { token: newToken, user: newUser } = verifyRes.data;

            localStorage.setItem('token', newToken);
            setToken(newToken);
            setUser(newUser);

        } catch (error: any) {
            console.error("Login failed:", error);
            const msg = error.response?.data?.error || error.message || "Login failed";
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setError(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, isLoading, error, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
