/**
 * Storage Library
 * localStorage wrapper with encryption and session management
 */

import { WalletData } from './wallet';
import { hashPassword } from './crypto';

const STORAGE_KEYS = {
  WALLET: 'crypto_wallet_data',
  PASSWORD_HASH: 'crypto_wallet_password_hash',
  SESSION: 'crypto_wallet_session',
  DEVICE_ID: 'deviceId',
  SETTINGS: 'crypto_wallet_settings',
  NFC_CARD_DATA: 'crypto_wallet_nfc_data',
};

export interface Session {
  isActive: boolean;
  walletAddress: string;
  lastActivity: number;
  expiresAt: number;
}

export interface WalletSettings {
  autoLockMinutes: number;
  currency: 'USD' | 'EUR' | 'INR';
  theme: 'light' | 'dark' | 'auto';
  language: 'en' | 'es' | 'fr' | 'hi';
}

const DEFAULT_SETTINGS: WalletSettings = {
  autoLockMinutes: 5,
  currency: 'USD',
  theme: 'auto',
  language: 'en',
};

/**
 * Save wallet data to localStorage
 */
export function saveWallet(wallet: WalletData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(wallet));
    console.log('✅ Wallet saved to storage');
  } catch (error) {
    console.error('❌ Failed to save wallet:', error);
    throw new Error('Failed to save wallet data');
  }
}

/**
 * Load wallet data from localStorage
 */
export function loadWallet(): WalletData | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.WALLET);
    if (!data) return null;

    return JSON.parse(data) as WalletData;
  } catch (error) {
    console.error('❌ Failed to load wallet:', error);
    return null;
  }
}

/**
 * Check if wallet exists
 */
export function walletExists(): boolean {
  return localStorage.getItem(STORAGE_KEYS.WALLET) !== null;
}

/**
 * Delete wallet (for testing or reset)
 */
export function deleteWallet(): void {
  localStorage.removeItem(STORAGE_KEYS.WALLET);
  localStorage.removeItem(STORAGE_KEYS.PASSWORD_HASH);
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  localStorage.removeItem(STORAGE_KEYS.NFC_CARD_DATA);
  console.log('🗑️ Wallet deleted from storage');
}

/**
 * Save password hash for verification
 */
export async function savePasswordHash(password: string): Promise<void> {
  const hash = await hashPassword(password);
  localStorage.setItem(STORAGE_KEYS.PASSWORD_HASH, hash);
}

/**
 * Get stored password hash
 */
export function getPasswordHash(): string | null {
  return localStorage.getItem(STORAGE_KEYS.PASSWORD_HASH);
}

/**
 * Create new session
 */
export function createSession(walletAddress: string, durationMinutes: number = 15): Session {
  const now = Date.now();
  const session: Session = {
    isActive: true,
    walletAddress,
    lastActivity: now,
    expiresAt: now + durationMinutes * 60 * 1000,
  };

  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  return session;
}

/**
 * Get current session
 */
export function getSession(): Session | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!data) return null;

    const session = JSON.parse(data) as Session;

    // Check if session expired
    if (Date.now() > session.expiresAt) {
      endSession();
      return null;
    }

    return session;
  } catch (error) {
    return null;
  }
}

/**
 * Update session activity
 */
export function updateSessionActivity(): void {
  const session = getSession();
  if (!session) return;

  session.lastActivity = Date.now();
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
}

/**
 * Check if session is active
 */
export function isSessionActive(): boolean {
  const session = getSession();
  return session !== null && session.isActive;
}

/**
 * End session (logout)
 */
export function endSession(): void {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  console.log('👋 Session ended');
}

/**
 * Save NFC card data (Part 2 encrypted data)
 * This is for backup - the actual data should be on the NFC card
 */
export function saveNFCCardData(encryptedPart2: string): void {
  localStorage.setItem(STORAGE_KEYS.NFC_CARD_DATA, encryptedPart2);
}

/**
 * Get NFC card data backup
 */
export function getNFCCardData(): string | null {
  return localStorage.getItem(STORAGE_KEYS.NFC_CARD_DATA);
}

/**
 * Save user settings
 */
export function saveSettings(settings: Partial<WalletSettings>): void {
  const current = loadSettings();
  const updated = { ...current, ...settings };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
}

/**
 * Load user settings
 */
export function loadSettings(): WalletSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) return DEFAULT_SETTINGS;

    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch (error) {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Get storage usage info
 */
export function getStorageInfo(): {
  used: number;
  available: number;
  percentage: number;
} {
  try {
    let totalBytes = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        totalBytes += localStorage[key].length + key.length;
      }
    }

    const totalKB = totalBytes / 1024;
    const availableKB = 5 * 1024; // ~5MB typical localStorage limit
    const percentage = (totalKB / availableKB) * 100;

    return {
      used: Math.round(totalKB * 100) / 100,
      available: availableKB,
      percentage: Math.round(percentage * 100) / 100,
    };
  } catch (error) {
    return { used: 0, available: 0, percentage: 0 };
  }
}

/**
 * Clear all app data (nuclear option)
 */
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
  console.log('💥 All data cleared');
}

/**
 * Export wallet data for backup
 */
export function exportWalletData(): string {
  const wallet = loadWallet();
  const settings = loadSettings();
  
  const backup = {
    wallet,
    settings,
    exportedAt: Date.now(),
    version: '1.0.0',
  };

  return JSON.stringify(backup, null, 2);
}

/**
 * Import wallet data from backup
 */
export function importWalletData(backupJson: string): boolean {
  try {
    const backup = JSON.parse(backupJson);
    
    if (backup.wallet) {
      saveWallet(backup.wallet);
    }
    
    if (backup.settings) {
      saveSettings(backup.settings);
    }

    console.log('✅ Wallet imported successfully');
    return true;
  } catch (error) {
    console.error('❌ Import failed:', error);
    return false;
  }
}
