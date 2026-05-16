import React, { useState, useEffect } from 'react';
import { isNFCSupported, getNFCInfo } from '../lib/nfc';
import { walletExists } from '../lib/storage';

export default function LandingPage() {
  const [nfcInfo, setNfcInfo] = useState({ supported: false, message: '', canUse: false });
  const [hasWallet, setHasWallet] = useState(false);

  useEffect(() => {
    setNfcInfo(getNFCInfo());
    setHasWallet(walletExists());
  }, []);

  const handleGetStarted = () => {
    if (hasWallet) {
      window.location.href = '/login';
    } else {
      window.location.href = '/signup';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white overflow-hidden relative">
      {/* Animated mesh gradient background */}
      <div className="absolute inset-0 overflow-hidden opacity-30">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-cyan-500 to-blue-600 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex justify-between items-center mb-20">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">💎</span>
            </div>
            <span className="text-xl font-semibold tracking-tight">CryptoVault</span>
          </div>
          
          {hasWallet && (
            <button
              onClick={() => window.location.href = '/login'}
              className="px-6 py-2 bg-white/10 backdrop-blur-xl rounded-full text-sm font-medium hover:bg-white/20 transition-all"
            >
              Sign In
            </button>
          )}
        </header>

        {/* Hero Section */}
        <div className="text-center mb-20">
          <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent leading-tight">
            Your Crypto.
            <br />
            Protected by NFC.
          </h1>
          
          <p className="text-xl md:text-2xl text-blue-100 mb-12 max-w-2xl mx-auto font-light tracking-wide">
            Split-seed architecture meets Apple design. 
            Self-custody has never looked this good.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={handleGetStarted}
              className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl text-lg font-semibold hover:shadow-2xl hover:shadow-blue-500/50 transition-all transform hover:scale-105"
            >
              <span className="flex items-center space-x-2">
                <span>{hasWallet ? 'Open Wallet' : 'Create Wallet'}</span>
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </button>
            
            <button
              onClick={() => window.location.href = '/learn'}
              className="px-8 py-4 bg-white/5 backdrop-blur-xl rounded-2xl text-lg font-medium hover:bg-white/10 transition-all border border-white/10"
            >
              Learn More
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {/* Feature 1: Split-Seed Security */}
          <div className="group p-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 hover:border-blue-500/50 transition-all hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="text-3xl">🔐</span>
            </div>
            <h3 className="text-2xl font-semibold mb-3">Split-Seed Security</h3>
            <p className="text-blue-100 leading-relaxed">
              Your seed phrase splits into two parts. Device + NFC card + password = access.
              Lose one, still secure.
            </p>
          </div>

          {/* Feature 2: NFC or PWA */}
          <div className="group p-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 hover:border-purple-500/50 transition-all hover:shadow-2xl hover:shadow-purple-500/20">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="text-3xl">📱</span>
            </div>
            <h3 className="text-2xl font-semibold mb-3">Works Everywhere</h3>
            <p className="text-blue-100 leading-relaxed">
              NFC mode on Android. PWA mode on iPhone. Same app, same security, every device.
            </p>
          </div>

          {/* Feature 3: Apple-Level UX */}
          <div className="group p-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 hover:border-cyan-500/50 transition-all hover:shadow-2xl hover:shadow-cyan-500/20">
            <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="text-3xl">✨</span>
            </div>
            <h3 className="text-2xl font-semibold mb-3">Premium Design</h3>
            <p className="text-blue-100 leading-relaxed">
              Every detail matters. Smooth animations, perfect spacing, delightful interactions.
            </p>
          </div>
        </div>

        {/* NFC Status Banner */}
        <div className={`p-6 rounded-2xl backdrop-blur-xl border mb-12 ${
          nfcInfo.canUse 
            ? 'bg-green-500/10 border-green-500/30' 
            : 'bg-yellow-500/10 border-yellow-500/30'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                nfcInfo.canUse ? 'bg-green-500/20' : 'bg-yellow-500/20'
              }`}>
                <span className="text-2xl">{nfcInfo.canUse ? '✅' : '💡'}</span>
              </div>
              <div>
                <p className="font-semibold text-lg">{nfcInfo.message}</p>
                <p className="text-sm text-blue-100 mt-1">
                  {nfcInfo.canUse 
                    ? 'You can use NFC mode with split-seed architecture' 
                    : 'PWA mode available - works on all devices'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-12">How It Works</h2>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                1
              </div>
              <h4 className="text-xl font-semibold">Create Wallet</h4>
              <p className="text-blue-100">Generate a 24-word seed phrase with military-grade encryption</p>
            </div>

            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                2
              </div>
              <h4 className="text-xl font-semibold">Split Seed</h4>
              <p className="text-blue-100">Part 1 on device (password), Part 2 on NFC card (device ID)</p>
            </div>

            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                3
              </div>
              <h4 className="text-xl font-semibold">Tap to Unlock</h4>
              <p className="text-blue-100">Enter password + tap NFC card = instant access</p>
            </div>

            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                4
              </div>
              <h4 className="text-xl font-semibold">Send & Receive</h4>
              <p className="text-blue-100">Manage ETH and stablecoins with confidence</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 pt-12 border-t border-white/10 text-center text-blue-100">
          <p className="text-sm">
            Self-custody. Zero servers. Your keys, your crypto.
          </p>
          <p className="text-xs mt-4 opacity-50">
            Built with ❤️ using Next.js, ethers.js, and Web NFC API
          </p>
        </footer>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}
