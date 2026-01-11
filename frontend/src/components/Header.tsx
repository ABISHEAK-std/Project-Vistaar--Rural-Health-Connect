import { Bell, Wallet } from 'lucide-react';
import { useMetamask } from '../hooks/useMetamask';
import avatarImg from 'figma:asset/1a6b887b1950e62737e3e2cc7a784f40b36776f6.png';
import { Button } from './ui/button';

export function Header() {
  const { account, connectWallet, isConnecting, isWrongNetwork, switchNetwork } = useMetamask();

  return (
    <header className="h-14 bg-white border-b border-[#E5E5E8] fixed top-0 left-40 right-0 z-10">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-2">
          <h1
            className="text-2xl"
            style={{
              fontFamily: "'Chakra Petch', sans-serif",
              fontWeight: 700,
              color: '#2563EB'
            }}
          >
            VISTAAR
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {isWrongNetwork ? (
            <Button variant="destructive" size="sm" onClick={switchNetwork}>
              Switch to Sepolia
            </Button>
          ) : (
            <Button
              variant={account ? "outline" : "default"}
              size="sm"
              onClick={!account ? connectWallet : undefined}
              className="gap-2"
              disabled={isConnecting}
            >
              <Wallet className="w-4 h-4" />
              {isConnecting ? 'Connecting...' : account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Connect Wallet'}
            </Button>
          )}

          <button className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-[#717182]" />
          </button>
          <img
            src={avatarImg}
            alt="User avatar"
            className="w-8 h-8 rounded-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}