import React, { useState } from 'react';
import { createWalletNFC, createWalletPWA, SeedPhrase } from '../lib/wallet';
import { saveWallet, savePasswordHash, createSession } from '../lib/storage';
import { writeToNFC, isNFCSupported, NFCCardData } from '../lib/nfc';

type SignupStep = 'choose-mode' | 'create-password' | 'show-seed' | 'verify-seed' | 'write-nfc' | 'complete';

export default function SignupPage() {
  const [step, setStep] = useState<SignupStep>('choose-mode');
  const [mode, setMode] = useState<'nfc' | 'pwa'>('pwa');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [seedPhrase, setSeedPhrase] = useState<SeedPhrase | null>(null);
  const [part1Words, setPart1Words] = useState<string[]>([]);
  const [part2Words, setPart2Words] = useState<string[]>([]);
  const [walletAddress, setWalletAddress] = useState('');
  const [verifyInput, setVerifyInput] = useState<string[]>(Array(24).fill(''));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1: Choose Mode
  const handleModeSelection = (selectedMode: 'nfc' | 'pwa') => {
    setMode(selectedMode);
    setStep('create-password');
  };

  // Step 2: Create Password
  const handlePasswordSubmit = async () => {
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      // Create wallet based on mode
      if (mode === 'nfc') {
        const { wallet, seedPhrase: seed, part1Words: p1, part2Words: p2 } = await createWalletNFC(password);
        setSeedPhrase(seed);
        setPart1Words(p1);
        setPart2Words(p2);
        setWalletAddress(wallet.address);
        saveWallet(wallet);
      } else {
        const { wallet, seedPhrase: seed } = await createWalletPWA(password);
        setSeedPhrase(seed);
        setWalletAddress(wallet.address);
        saveWallet(wallet);
      }

      await savePasswordHash(password);
      setStep('show-seed');
    } catch (err) {
      setError('Failed to create wallet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Show Seed Phrase
  const handleContinueFromSeed = () => {
    setStep('verify-seed');
  };

  // Step 4: Verify Seed Phrase
  const handleVerifyInput = (index: number, value: string) => {
    const newInput = [...verifyInput];
    newInput[index] = value.toLowerCase().trim();
    setVerifyInput(newInput);
  };

  const handleVerifySeed = () => {
    if (!seedPhrase) return;

    const isCorrect = seedPhrase.words.every((word, idx) => word === verifyInput[idx]);

    if (!isCorrect) {
      setError('Seed phrase does not match. Please check your words.');
      return;
    }

    if (mode === 'nfc') {
      setStep('write-nfc');
    } else {
      setStep('complete');
    }
  };

  // Step 5: Write to NFC (NFC mode only)
  const handleWriteNFC = async () => {
    setLoading(true);
    setError('');

    try {
      const wallet = JSON.parse(localStorage.getItem('crypto_wallet_data') || '{}');
      
      const nfcData: NFCCardData = {
        encryptedPart2: wallet.encryptedPart2!,
        walletAddress: wallet.address,
        createdAt: Date.now(),
      };

      await writeToNFC(nfcData);
      setStep('complete');
    } catch (err) {
      setError(`NFC write failed: ${err}. You can skip this and use PWA mode.`);
    } finally {
      setLoading(false);
    }
  };

  const handleSkipNFC = () => {
    setStep('complete');
  };

  // Step 6: Complete
  const handleGoToDashboard = () => {
    createSession(walletAddress, 60); // 60 minute session
    window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white flex items-center justify-center px-6 py-12">
      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-blue-300">Step {['choose-mode', 'create-password', 'show-seed', 'verify-seed', 'write-nfc', 'complete'].indexOf(step) + 1} of {mode === 'nfc' ? 6 : 5}</span>
            <span className="text-blue-300">{step.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
              style={{ width: `${((['choose-mode', 'create-password', 'show-seed', 'verify-seed', 'write-nfc', 'complete'].indexOf(step) + 1) / (mode === 'nfc' ? 6 : 5)) * 100}%` }}
            />
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-2xl">
          {/* Step 1: Choose Mode */}
          {step === 'choose-mode' && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold mb-2">Choose Your Security Mode</h2>
              <p className="text-blue-100">Select how you want to protect your wallet</p>

              <div className="grid gap-4 mt-8">
                {/* NFC Mode */}
                <button
                  onClick={() => handleModeSelection('nfc')}
                  disabled={!isNFCSupported()}
                  className={`p-6 rounded-2xl border-2 text-left transition-all ${
                    isNFCSupported()
                      ? 'border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/10 cursor-pointer'
                      : 'border-gray-600 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl">🔐</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2 flex items-center space-x-2">
                        <span>NFC Mode</span>
                        {isNFCSupported() ? (
                          <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full">Supported</span>
                        ) : (
                          <span className="text-xs bg-gray-500/20 text-gray-300 px-2 py-1 rounded-full">Android Only</span>
                        )}
                      </h3>
                      <p className="text-sm text-blue-100 leading-relaxed">
                        Split-seed security. Part 1 on device (password), Part 2 on NFC card (device ID). Maximum security.
                      </p>
                    </div>
                  </div>
                </button>

                {/* PWA Mode */}
                <button
                  onClick={() => handleModeSelection('pwa')}
                  className="p-6 rounded-2xl border-2 border-purple-500/30 hover:border-purple-500 hover:bg-purple-500/10 text-left transition-all cursor-pointer"
                >
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl">📱</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2 flex items-center space-x-2">
                        <span>PWA Mode</span>
                        <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full">Universal</span>
                      </h3>
                      <p className="text-sm text-blue-100 leading-relaxed">
                        Full seed on device with password encryption. Works on all devices (iPhone, Android, desktop).
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Create Password */}
          {step === 'create-password' && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold mb-2">Create Password</h2>
              <p className="text-blue-100">This password protects your seed phrase</p>

              <div className="space-y-4 mt-8">
                <div>
                  <label className="block text-sm font-medium mb-2">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    placeholder="Enter password (min 8 characters)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    placeholder="Confirm your password"
                  />
                </div>

                {error && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
                    {error}
                  </div>
                )}

                <button
                  onClick={handlePasswordSubmit}
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating Wallet...' : 'Continue'}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Show Seed Phrase */}
          {step === 'show-seed' && seedPhrase && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold mb-2">Your Seed Phrase</h2>
              <p className="text-blue-100">Write these words down in order. Never share them with anyone.</p>

              {mode === 'nfc' && (
                <div className="grid grid-cols-2 gap-4 my-6">
                  <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                    <p className="text-xs font-semibold mb-2 text-blue-300">Part 1 (Device)</p>
                    <p className="text-sm">Words 1-12: Encrypted with password</p>
                  </div>
                  <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
                    <p className="text-xs font-semibold mb-2 text-purple-300">Part 2 (NFC Card)</p>
                    <p className="text-sm">Words 13-24: Encrypted with device ID</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 bg-black/20 p-6 rounded-2xl">
                {seedPhrase.words.map((word, idx) => (
                  <div key={idx} className={`p-3 rounded-xl border ${
                    mode === 'nfc' && idx >= 12 
                      ? 'bg-purple-500/5 border-purple-500/30' 
                      : 'bg-blue-500/5 border-blue-500/30'
                  }`}>
                    <span className="text-xs opacity-50">{idx + 1}.</span> <span className="font-mono">{word}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center space-x-2 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                <span className="text-2xl">⚠️</span>
                <p className="text-sm text-yellow-200">
                  <strong>Warning:</strong> Losing your seed phrase means losing access to your wallet forever. Write it down!
                </p>
              </div>

              <button
                onClick={handleContinueFromSeed}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-blue-500/50 transition-all"
              >
                I've Written It Down
              </button>
            </div>
          )}

          {/* Step 4: Verify Seed */}
          {step === 'verify-seed' && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold mb-2">Verify Your Seed Phrase</h2>
              <p className="text-blue-100">Enter all 24 words to confirm you wrote them down</p>

              <div className="grid grid-cols-3 gap-3 mt-8">
                {Array.from({ length: 24 }).map((_, idx) => (
                  <div key={idx}>
                    <input
                      type="text"
                      value={verifyInput[idx]}
                      onChange={(e) => handleVerifyInput(idx, e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-blue-500 outline-none"
                      placeholder={`${idx + 1}`}
                    />
                  </div>
                ))}
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleVerifySeed}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-blue-500/50 transition-all"
              >
                Verify Seed Phrase
              </button>
            </div>
          )}

          {/* Step 5: Write NFC (NFC mode only) */}
          {step === 'write-nfc' && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold mb-2">Write to NFC Card</h2>
              <p className="text-blue-100">Tap your NFC card to write Part 2 of your seed phrase</p>

              <div className="p-6 bg-purple-500/10 border border-purple-500/30 rounded-2xl">
                <h4 className="font-semibold mb-2">What's Being Written:</h4>
                <ul className="text-sm space-y-1 text-blue-100">
                  <li>• Words 13-24 (encrypted with your device ID)</li>
                  <li>• Wallet address for verification</li>
                  <li>• Creation timestamp</li>
                </ul>
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={handleWriteNFC}
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-purple-500/50 transition-all disabled:opacity-50"
                >
                  {loading ? 'Waiting for NFC Card...' : 'Write to NFC Card'}
                </button>

                <button
                  onClick={handleSkipNFC}
                  className="w-full py-3 bg-white/5 rounded-xl text-sm hover:bg-white/10 transition-all"
                >
                  Skip (Use PWA Mode Instead)
                </button>
              </div>
            </div>
          )}

          {/* Step 6: Complete */}
          {step === 'complete' && (
            <div className="space-y-6 text-center">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                <span className="text-4xl">✅</span>
              </div>

              <h2 className="text-3xl font-bold">Wallet Created!</h2>
              <p className="text-blue-100">Your wallet is ready to use</p>

              <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-sm text-blue-100 mb-2">Your Address:</p>
                <p className="font-mono text-sm bg-black/20 p-3 rounded-lg break-all">{walletAddress}</p>
              </div>

              <button
                onClick={handleGoToDashboard}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-green-500/50 transition-all"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>

        {/* Back Button */}
        {step !== 'choose-mode' && step !== 'complete' && (
          <button
            onClick={() => window.location.href = '/'}
            className="mt-6 text-blue-300 hover:text-blue-200 text-sm flex items-center space-x-1 mx-auto"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Cancel & Go Back</span>
          </button>
        )}
      </div>
    </div>
  );
}
