/**
 * NFC Library
 * Web NFC API wrapper for reading/writing encrypted seed data to NFC cards
 * NOTE: Only works on Android Chrome (iOS does not support Web NFC)
 */

export interface NFCCardData {
  encryptedPart2: string;  // Part 2 of seed (words 13-24), encrypted with device ID
  walletAddress: string;   // For verification
  createdAt: number;
}

/**
 * Check if Web NFC is supported on this device
 */
export function isNFCSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'NDEFReader' in window;
}

/**
 * Request NFC permissions
 */
export async function requestNFCPermission(): Promise<boolean> {
  if (!isNFCSupported()) {
    throw new Error('NFC is not supported on this device. Use PWA mode instead.');
  }

  try {
    // Web NFC doesn't require explicit permission request
    // Permission is granted when first read/write operation is attempted
    return true;
  } catch (error) {
    console.error('NFC permission error:', error);
    return false;
  }
}

/**
 * Write encrypted seed Part 2 to NFC card
 */
export async function writeToNFC(data: NFCCardData): Promise<void> {
  if (!isNFCSupported()) {
    throw new Error('NFC is not supported on this device');
  }

  try {
    // @ts-ignore - NDEFReader is not in TypeScript types yet
    const ndef = new NDEFReader();

    // Prepare NDEF message
    const payload = JSON.stringify(data);

    // Write to NFC card
    // @ts-ignore
    await ndef.write({
      records: [
        {
          recordType: 'text',
          data: payload,
        },
      ],
    });

    console.log('✅ Successfully wrote to NFC card');
  } catch (error) {
    console.error('❌ NFC write error:', error);
    throw new Error(`Failed to write to NFC card: ${error}`);
  }
}

/**
 * Read encrypted seed Part 2 from NFC card
 */
export async function readFromNFC(): Promise<NFCCardData> {
  if (!isNFCSupported()) {
    throw new Error('NFC is not supported on this device');
  }

  try {
    // @ts-ignore
    const ndef = new NDEFReader();

    // Start scanning
    // @ts-ignore
    await ndef.scan();

    console.log('📱 Waiting for NFC card... (tap your card)');

    // Wait for card tap
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('NFC read timeout - no card detected'));
      }, 30000); // 30 second timeout

      // @ts-ignore
      ndef.addEventListener('reading', ({ message }) => {
        clearTimeout(timeout);

        try {
          // Parse NDEF message
          const record = message.records[0];
          const decoder = new TextDecoder();
          const payload = decoder.decode(record.data);

          const data: NFCCardData = JSON.parse(payload);
          console.log('✅ Successfully read from NFC card');
          resolve(data);
        } catch (error) {
          reject(new Error('Failed to parse NFC card data'));
        }
      });

      // @ts-ignore
      ndef.addEventListener('readingerror', () => {
        clearTimeout(timeout);
        reject(new Error('NFC read error'));
      });
    });
  } catch (error) {
    console.error('❌ NFC read error:', error);
    throw new Error(`Failed to read from NFC card: ${error}`);
  }
}

/**
 * Verify NFC card data matches wallet
 */
export function verifyNFCCard(
  cardData: NFCCardData,
  walletAddress: string
): boolean {
  return cardData.walletAddress === walletAddress;
}

/**
 * Get NFC capability info for display
 */
export function getNFCInfo(): {
  supported: boolean;
  message: string;
  canUse: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      supported: false,
      message: 'NFC not available (server-side)',
      canUse: false,
    };
  }

  const isAndroid = /android/i.test(navigator.userAgent);
  const isChrome = /chrome/i.test(navigator.userAgent);
  const hasNFC = 'NDEFReader' in window;

  if (hasNFC) {
    return {
      supported: true,
      message: '✅ NFC supported on this device',
      canUse: true,
    };
  }

  if (!isAndroid) {
    return {
      supported: false,
      message: '📱 NFC requires Android device (iOS not supported)',
      canUse: false,
    };
  }

  if (!isChrome) {
    return {
      supported: false,
      message: '🌐 Please use Chrome browser for NFC',
      canUse: false,
    };
  }

  return {
    supported: false,
    message: '❌ NFC not supported on this browser',
    canUse: false,
  };
}

/**
 * Format NFC card data for display
 */
export function formatNFCCardData(data: NFCCardData): string {
  return `
NFC Card Info:
━━━━━━━━━━━━━━━━━━━━━━
Wallet: ${data.walletAddress.slice(0, 8)}...${data.walletAddress.slice(-6)}
Created: ${new Date(data.createdAt).toLocaleDateString()}
Status: ✅ Valid
  `.trim();
}

/**
 * Estimate NFC card write time
 */
export function estimateWriteTime(): string {
  return '~2-3 seconds';
}

/**
 * Get recommended NFC card types
 */
export function getRecommendedNFCCards(): string[] {
  return [
    'NTAG215 (504 bytes) - Recommended',
    'NTAG216 (888 bytes) - Best',
    'MIFARE Classic 1K - Compatible',
    'ISO 14443 Type A - Compatible',
  ];
}
