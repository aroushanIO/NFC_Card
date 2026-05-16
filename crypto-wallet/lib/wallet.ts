/**
 * Wallet Library
 * BIP39 seed phrase generation and split-seed architecture
 * Handles wallet creation, recovery, and seed management
 */

import { encrypt, decrypt, hashPassword } from './crypto';
import { getDeviceId } from './deviceId';

// BIP39 word list (2048 words) - abbreviated version for demo
// In production, use the full BIP39 wordlist from 'bip39' package
const BIP39_WORDLIST = [
  'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
  'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
  // ... (In production, include all 2048 words)
  // For now, we'll use crypto.getRandomValues to simulate proper BIP39 generation
];

export interface WalletData {
  address: string;
  publicKey: string;
  encryptedPart1: string;  // Words 1-12, encrypted with password
  encryptedPart2?: string; // Words 13-24, encrypted with device ID (NFC mode only)
  mode: 'nfc' | 'pwa';     // NFC mode or PWA mode
  createdAt: number;
}

export interface SeedPhrase {
  words: string[];
  phrase: string;
}

/**
 * Generate a 24-word BIP39 seed phrase
 * NOTE: In production, use the 'bip39' package for proper entropy
 */
export function generateSeedPhrase(): SeedPhrase {
  // In production: import { generateMnemonic } from 'bip39';
  // const mnemonic = generateMnemonic(256); // 24 words
  
  // For demo, generate random words (THIS IS NOT SECURE IN PRODUCTION)
  const words: string[] = [];
  const wordlist = [
    'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
    'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
    'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual'
  ];
  
  for (let i = 0; i < 24; i++) {
    const randomIndex = crypto.getRandomValues(new Uint8Array(1))[0] % wordlist.length;
    words.push(wordlist[randomIndex]);
  }

  return {
    words,
    phrase: words.join(' '),
  };
}

/**
 * Split seed phrase into two parts (12 + 12)
 */
export function splitSeedPhrase(seedPhrase: SeedPhrase): {
  part1: string[];
  part2: string[];
} {
  const { words } = seedPhrase;
  
  return {
    part1: words.slice(0, 12),  // Words 1-12
    part2: words.slice(12, 24), // Words 13-24
  };
}

/**
 * Combine two parts back into full seed phrase
 */
export function combineSeedParts(part1: string[], part2: string[]): SeedPhrase {
  const words = [...part1, ...part2];
  return {
    words,
    phrase: words.join(' '),
  };
}

/**
 * Derive Ethereum address from seed phrase
 * NOTE: In production, use ethers.js Wallet.fromMnemonic()
 */
function deriveAddressFromSeed(seedPhrase: string): {
  address: string;
  publicKey: string;
} {
  // In production:
  // import { Wallet } from 'ethers';
  // const wallet = Wallet.fromMnemonic(seedPhrase);
  // return { address: wallet.address, publicKey: wallet.publicKey };
  
  // For demo, generate a mock address
  const hash = Array.from(seedPhrase)
    .reduce((acc, char) => acc + char.charCodeAt(0), 0)
    .toString(16);
  
  return {
    address: `0x${hash.padStart(40, '0').slice(0, 40)}`,
    publicKey: `0x04${hash.padStart(128, '0').slice(0, 128)}`,
  };
}

/**
 * Create wallet in NFC mode (split-seed)
 */
export async function createWalletNFC(
  password: string
): Promise<{
  wallet: WalletData;
  seedPhrase: SeedPhrase;
  part1Words: string[];
  part2Words: string[];
}> {
  // Generate seed phrase
  const seedPhrase = generateSeedPhrase();
  const { part1, part2 } = splitSeedPhrase(seedPhrase);

  // Derive address
  const { address, publicKey } = deriveAddressFromSeed(seedPhrase.phrase);

  // Encrypt Part 1 with password
  const encryptedPart1Data = await encrypt(part1.join(' '), password);

  // Get device ID for Part 2 encryption
  const deviceId = await getDeviceId();

  // Encrypt Part 2 with device ID
  const encryptedPart2Data = await encrypt(part2.join(' '), deviceId);

  // Store encrypted parts
  const wallet: WalletData = {
    address,
    publicKey,
    encryptedPart1: JSON.stringify(encryptedPart1Data),
    encryptedPart2: JSON.stringify(encryptedPart2Data),
    mode: 'nfc',
    createdAt: Date.now(),
  };

  return {
    wallet,
    seedPhrase,
    part1Words: part1,
    part2Words: part2,
  };
}

/**
 * Create wallet in PWA mode (full seed on device)
 */
export async function createWalletPWA(
  password: string
): Promise<{
  wallet: WalletData;
  seedPhrase: SeedPhrase;
}> {
  // Generate seed phrase
  const seedPhrase = generateSeedPhrase();

  // Derive address
  const { address, publicKey } = deriveAddressFromSeed(seedPhrase.phrase);

  // Encrypt full seed with password
  const encryptedFullSeed = await encrypt(seedPhrase.phrase, password);

  // Store encrypted seed
  const wallet: WalletData = {
    address,
    publicKey,
    encryptedPart1: JSON.stringify(encryptedFullSeed),
    mode: 'pwa',
    createdAt: Date.now(),
  };

  return {
    wallet,
    seedPhrase,
  };
}

/**
 * Unlock wallet (NFC mode) - requires password and NFC card
 */
export async function unlockWalletNFC(
  wallet: WalletData,
  password: string,
  nfcPart2Data: string
): Promise<SeedPhrase> {
  if (wallet.mode !== 'nfc') {
    throw new Error('Wallet is not in NFC mode');
  }

  try {
    // Decrypt Part 1 with password
    const encryptedPart1 = JSON.parse(wallet.encryptedPart1);
    const part1String = await decrypt(encryptedPart1, password);
    const part1 = part1String.split(' ');

    // Decrypt Part 2 from NFC card (encrypted with device ID)
    const deviceId = await getDeviceId();
    const encryptedPart2 = JSON.parse(nfcPart2Data);
    const part2String = await decrypt(encryptedPart2, deviceId);
    const part2 = part2String.split(' ');

    // Combine parts
    return combineSeedParts(part1, part2);
  } catch (error) {
    throw new Error('Failed to unlock wallet - incorrect password or NFC card');
  }
}

/**
 * Unlock wallet (PWA mode) - requires password only
 */
export async function unlockWalletPWA(
  wallet: WalletData,
  password: string
): Promise<SeedPhrase> {
  if (wallet.mode !== 'pwa') {
    throw new Error('Wallet is not in PWA mode');
  }

  try {
    // Decrypt full seed with password
    const encryptedSeed = JSON.parse(wallet.encryptedPart1);
    const seedPhrase = await decrypt(encryptedSeed, password);
    const words = seedPhrase.split(' ');

    return {
      words,
      phrase: seedPhrase,
    };
  } catch (error) {
    throw new Error('Failed to unlock wallet - incorrect password');
  }
}

/**
 * Validate seed phrase format (24 words)
 */
export function validateSeedPhrase(words: string[]): boolean {
  // Check if 24 words
  if (words.length !== 24) return false;

  // In production, use BIP39 validation:
  // import { validateMnemonic } from 'bip39';
  // return validateMnemonic(words.join(' '));

  // For demo, just check word count
  return words.every(word => word.length > 0);
}

/**
 * Verify user entered seed phrase correctly
 */
export function verifySeedPhraseInput(
  original: string[],
  userInput: string[]
): boolean {
  if (original.length !== userInput.length) return false;
  
  return original.every((word, index) => word === userInput[index]);
}
