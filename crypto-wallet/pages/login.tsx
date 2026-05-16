import React, { useState, useEffect } from 'react';
import { loadWallet } from '../lib/storage';
import { unlockWalletNFC, unlockWalletPWA } from '../lib/wallet';
import { readFromNFC, isNFCSupported } from '../lib/nfc';
import { createSession } from '../lib/storage';
import { verifyPassword, hashPassword } from '../lib/crypto';

export default function LoginPage() {
  const [wallet, setWallet] = useState<any>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [nfcReading, setNfcReading] = useState(false);

  useEffect(() => {
    const walletData = loadWallet();
    if (!walletData) {
      window.location.href = '/signup';
      return;
    }
    setWallet(walletData);
  }, []);

  const handlePWALogin = async () => {
    if (!password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Verify password first
      const storedHash = localStorage.getItem('crypto_wallet_password_hash');
      const inputHash = await hashPassword(password);
      
      if (storedHash !== inputHash) {
        throw new Error('Incorrect password');
      }

      // Unlock wallet
      await unlockWalletPWA(wallet, password);

      // Create session
      createSession(wallet.address, 60);

      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err) {
      setError('Incorrect password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleNFCLogin = async () => {
    if (!password) {
      setError('Please enter your password first');
      return;
    }

    setNfcReading(true);
    setError('');

    try {
      // Verify password first
      const storedHash = localStorage.getItem('crypto_wallet_password_hash');
      const inputHash = await hashPassword(password);
      
      if (storedHash !== inputHash) {
        throw new Error('Incorrect password');
      }

      // Read from NFC card
      const nfcData = await readFromNFC();

      // Verify card matches wallet
      if (nfcData.walletAddress !== wallet.address) {
        throw new Error('NFC card does not match this wallet');
      }

      // Unlock wallet with password + NFC data
      await unlockWalletNFC(wallet, password, nfcData.encryptedPart2);

      // Create session
      createSession(wallet.address, 60);

      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err: any) {
      setError(`Login failed: ${err.message || 'Unknown error'}`);
    } finally {
      setNfcReading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (wallet?.mode === 'pwa') {
        handlePWALogin();
      }
    }
  };

  if (!wallet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-blue-300">Loading wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white flex items-center justify-center px-6">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">💎</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-blue-300">
            {wallet.mode === 'nfc' ? 'Enter password & tap NFC card' : 'Enter your password'}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-2xl">
          {/* Wallet Info */}
          <div className="mb-6 p-4 bg-white/5 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-blue-300">Wallet Address</span>
              <span className={`text-xs px-2 py-1 rounded-full ${
                wallet.mode === 'nfc' 
                  ? 'bg-purple-500/20 text-purple-300' 
                  : 'bg-blue-500/20 text-blue-300'
              }`}>
                {wallet.mode.toUpperCase()} Mode
              </span>
            </div>
            <p className="font-mono text-sm break-all opacity-80">
              {wallet.address.slice(0, 10)}...{wallet.address.slice(-8)}
            </p>
          </div>

          {/* Password Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                placeholder="Enter your password"
                autoFocus
              />
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
                {error}
              </div>
            )}

            {/* PWA Mode: Password only */}
            {wallet.mode === 'pwa' && (
              <button
                onClick={handlePWALogin}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Unlocking Wallet...</span>
                  </span>
                ) : (
                  'Unlock Wallet'
                )}
              </button>
            )}

            {/* NFC Mode: Password + NFC */}
            {wallet.mode === 'nfc' && (
              <div className="space-y-3">
                <button
                  onClick={handleNFCLogin}
                  disabled={nfcReading || !isNFCSupported()}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {nfcReading ? (
                    <span className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Tap NFC Card...</span>
                    </span>
                  ) : (
                    'Unlock with NFC Card'
                  )}
                </button>

                {!isNFCSupported() && (
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl text-sm text-yellow-200">
                    ⚠️ NFC not supported. Use PWA mode instead.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Links */}
          <div className="mt-6 pt-6 border-t border-white/10 text-center space-y-2">
            <button
              onClick={() => window.location.href = '/recover'}
              className="text-sm text-blue-300 hover:text-blue-200 transition-colors"
            >
              Forgot password? Recover with seed phrase
            </button>
          </div>
        </div>

        {/* Back to Home */}
        <button
          onClick={() => window.location.href = '/'}
          className="mt-6 text-blue-300 hover:text-blue-200 text-sm flex items-center space-x-1 mx-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Back to Home</span>
        </button>

        {/* NFC Instructions (for NFC mode) */}
        {wallet.mode === 'nfc' && (
          <div className="mt-8 p-6 bg-purple-500/10 backdrop-blur-xl rounded-2xl border border-purple-500/30">
            <h3 className="font-semibold mb-3 flex items-center space-x-2">
              <span className="text-2xl">📱</span>
              <span>How NFC Login Works</span>
            </h3>
            <ol className="space-y-2 text-sm text-blue-100">
              <li>1. Enter your password above</li>
              <li>2. Click "Unlock with NFC Card"</li>
              <li>3. Tap your NFC card to your phone</li>
              <li>4. Wallet unlocks automatically</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
