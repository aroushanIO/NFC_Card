import React, { useState, useEffect } from 'react';
import { getSession, updateSessionActivity, endSession, loadWallet } from '../lib/storage';

export default function DashboardPage() {
  const [session, setSession] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [balance, setBalance] = useState('0.00');
  const [usdValue, setUsdValue] = useState('0.00');
  const [ethPrice, setEthPrice] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check session
    const currentSession = getSession();
    if (!currentSession) {
      window.location.href = '/login';
      return;
    }

    setSession(currentSession);
    updateSessionActivity();

    // Load wallet
    const walletData = loadWallet();
    if (!walletData) {
      window.location.href = '/signup';
      return;
    }

    setWallet(walletData);
    setLoading(false);

    // Mock balance for demo (Phase 2 will implement real blockchain fetching)
    setBalance('0.00');
    setUsdValue('0.00');
    setEthPrice(3000);
  }, []);

  const handleLogout = () => {
    endSession();
    window.location.href = '/';
  };

  const handleRefresh = () => {
    // Phase 2: Implement real balance refresh
    console.log('Refreshing balance...');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-blue-300">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-xl bg-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">💎</span>
            </div>
            <span className="text-xl font-semibold">CryptoVault</span>
          </div>

          <div className="flex items-center space-x-4">
            <div className={`px-3 py-1 rounded-full text-xs ${
              wallet?.mode === 'nfc' 
                ? 'bg-purple-500/20 text-purple-300' 
                : 'bg-blue-500/20 text-blue-300'
            }`}>
              {wallet?.mode?.toUpperCase() || 'PWA'}
            </div>
            
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm transition-all"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Balance Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-8 shadow-2xl">
          <div className="flex justify-between items-start mb-8">
            <div>
              <p className="text-sm text-blue-300 mb-2">Total Balance</p>
              <h1 className="text-5xl font-bold mb-2">${usdValue}</h1>
              <p className="text-blue-100">{balance} ETH</p>
            </div>
            
            <button
              onClick={handleRefresh}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group"
              title="Refresh balance"
            >
              <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => window.location.href = '/send'}
              className="p-6 bg-gradient-to-br from-blue-500/20 to-blue-600/20 hover:from-blue-500/30 hover:to-blue-600/30 rounded-2xl border border-blue-500/30 transition-all group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </div>
              <p className="font-semibold">Send</p>
            </button>

            <button
              onClick={() => window.location.href = '/receive'}
              className="p-6 bg-gradient-to-br from-green-500/20 to-green-600/20 hover:from-green-500/30 hover:to-green-600/30 rounded-2xl border border-green-500/30 transition-all group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="font-semibold">Receive</p>
            </button>

            <button
              onClick={() => window.location.href = '/scan'}
              className="p-6 bg-gradient-to-br from-purple-500/20 to-purple-600/20 hover:from-purple-500/30 hover:to-purple-600/30 rounded-2xl border border-purple-500/30 transition-all group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </div>
              <p className="font-semibold">Scan QR</p>
            </button>
          </div>
        </div>

        {/* Wallet Info */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-8">
          <h2 className="text-2xl font-bold mb-6">Wallet Information</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
              <span className="text-blue-300">Address</span>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm">{wallet?.address.slice(0, 8)}...{wallet?.address.slice(-6)}</span>
                <button
                  onClick={() => navigator.clipboard.writeText(wallet?.address)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-all"
                  title="Copy address"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
              <span className="text-blue-300">Mode</span>
              <span className={`px-3 py-1 rounded-full text-sm ${
                wallet?.mode === 'nfc' 
                  ? 'bg-purple-500/20 text-purple-300' 
                  : 'bg-blue-500/20 text-blue-300'
              }`}>
                {wallet?.mode === 'nfc' ? 'NFC (Split-Seed)' : 'PWA (Full Seed)'}
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
              <span className="text-blue-300">Created</span>
              <span>{new Date(wallet?.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Coming Soon */}
        <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 backdrop-blur-xl rounded-3xl border border-yellow-500/30 p-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
            <span>🚧</span>
            <span>Coming Soon</span>
          </h2>
          <p className="text-blue-100 mb-6">
            Phase 1 is complete! Here's what's being built next:
          </p>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="font-semibold mb-2">Phase 2: Blockchain Integration</h4>
              <ul className="text-sm text-blue-100 space-y-1">
                <li>• Real ETH balance fetching</li>
                <li>• Live price tracking</li>
                <li>• Send/Receive transactions</li>
                <li>• QR code scanner</li>
              </ul>
            </div>

            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="font-semibold mb-2">Phase 3: Stablecoins</h4>
              <ul className="text-sm text-blue-100 space-y-1">
                <li>• USDC, USDT, DAI support</li>
                <li>• Token balance display</li>
                <li>• ERC-20 transfers</li>
                <li>• Portfolio value</li>
              </ul>
            </div>

            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="font-semibold mb-2">Phase 4: Multi-Wallet</h4>
              <ul className="text-sm text-blue-100 space-y-1">
                <li>• Auto-detect wallets</li>
                <li>• Import MetaMask/Trust</li>
                <li>• Unified dashboard</li>
                <li>• Total balance tracking</li>
              </ul>
            </div>

            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="font-semibold mb-2">Phase 5: History & Polish</h4>
              <ul className="text-sm text-blue-100 space-y-1">
                <li>• Transaction history</li>
                <li>• Loading states</li>
                <li>• Animations</li>
                <li>• Settings page</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
