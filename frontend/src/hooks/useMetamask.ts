import { useWeb3 } from '../context/Web3Context';
import { useEffect, useState } from 'react';

const SEPOLIA_CHAIN_ID = '0xaa36a7';
const HARDHAT_CHAIN_ID = '0x7a69'; // 31337

export function useMetamask() {
    const { account, chainId, connectWallet, isConnected, isConnecting, error, blockchainService } = useWeb3();
    const [isWrongNetwork, setIsWrongNetwork] = useState(false);

    useEffect(() => {
        if (chainId) {
            // Check for Sepolia or Local Hardhat
            if (chainId !== SEPOLIA_CHAIN_ID && chainId !== HARDHAT_CHAIN_ID) {
                setIsWrongNetwork(true);
            } else {
                setIsWrongNetwork(false);
            }
        }
    }, [chainId]);

    const switchNetwork = async () => {
        if (!window.ethereum) return;
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: SEPOLIA_CHAIN_ID }],
            });
        } catch (switchError: any) {
            // This error code indicates that the chain has not been added to MetaMask.
            if (switchError.code === 4902) {
                // Add Sepolia (though it's usually default)
            }
        }
    };

    return {
        account,
        chainId,
        isConnected,
        isConnecting,
        error,
        isWrongNetwork,
        connectWallet,
        switchNetwork,
        blockchainService
    };
}
