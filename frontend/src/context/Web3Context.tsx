import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import { BlockchainService } from '../web3/blockchainService';

interface Web3ContextType {
    account: string | null;
    chainId: string | null;
    isConnected: boolean;
    isConnecting: boolean;
    error: string | null;
    connectWallet: () => Promise<void>;
    blockchainService: BlockchainService | null;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: ReactNode }) {
    const [account, setAccount] = useState<string | null>(null);
    const [chainId, setChainId] = useState<string | null>(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [blockchainService, setBlockchainService] = useState<BlockchainService | null>(null);

    const checkConnection = async () => {
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                    const chain = await window.ethereum.request({ method: 'eth_chainId' });
                    setChainId(chain);

                    const service = new BlockchainService(window.ethereum);
                    await service.connect();
                    setBlockchainService(service);
                }
            } catch (err: any) {
                console.error("Failed to check connection:", err);
            }
        }
    };

    const connectWallet = async () => {
        setIsConnecting(true);
        setError(null);
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                setAccount(accounts[0]);
                const chain = await window.ethereum.request({ method: 'eth_chainId' });
                setChainId(chain);

                const service = new BlockchainService(window.ethereum);
                await service.connect();
                setBlockchainService(service);
            } catch (err: any) {
                setError(err.message || 'Failed to connect');
            } finally {
                setIsConnecting(false);
            }
        } else {
            setError('MetaMask is not installed');
            setIsConnecting(false);
        }
    };

    useEffect(() => {
        checkConnection();

        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts: string[]) => {
                setAccount(accounts.length > 0 ? accounts[0] : null);
                if (accounts.length === 0) setBlockchainService(null);
            });
            window.ethereum.on('chainChanged', (chain: string) => {
                setChainId(chain);
                window.location.reload();
            });
        }

        return () => {
            // Cleanup listeners if needed
        };
    }, []);

    return (
        <Web3Context.Provider value={{ account, chainId, isConnected: !!account, isConnecting, error, connectWallet, blockchainService }}>
            {children}
        </Web3Context.Provider>
    );
}

export function useWeb3() {
    const context = useContext(Web3Context);
    if (context === undefined) {
        throw new Error('useWeb3 must be used within a Web3Provider');
    }
    return context;
}
