/**
 * Device Fingerprinting Library
 * Generates a unique device ID based on browser/hardware characteristics
 * Used to encrypt Part 2 of the seed phrase (NFC card data)
 */

interface DeviceFingerprint {
  canvas: string;
  webgl: string;
  audio: string;
  screen: string;
  timezone: string;
  languages: string;
  platform: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  colorDepth: number;
  pixelRatio: number;
}

/**
 * Generate canvas fingerprint
 */
function getCanvasFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'no-canvas';

    canvas.width = 200;
    canvas.height = 50;

    // Draw text with various styles
    ctx.textBaseline = 'top';
    ctx.font = "14px 'Arial'";
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Device ID', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('Device ID', 4, 17);

    return canvas.toDataURL();
  } catch (e) {
    return 'canvas-error';
  }
}

/**
 * Generate WebGL fingerprint
 */
function getWebGLFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return 'no-webgl';

    const debugInfo = (gl as any).getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return 'no-debug-info';

    const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);

    return `${vendor}~${renderer}`;
  } catch (e) {
    return 'webgl-error';
  }
}

/**
 * Generate audio fingerprint
 */
function getAudioFingerprint(): string {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const analyser = audioContext.createAnalyser();
    const gainNode = audioContext.createGain();
    const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);

    gainNode.gain.value = 0; // Mute
    oscillator.connect(analyser);
    analyser.connect(scriptProcessor);
    scriptProcessor.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(0);

    const fingerprint = analyser.frequencyBinCount.toString();
    
    oscillator.stop();
    audioContext.close();

    return fingerprint;
  } catch (e) {
    return 'audio-error';
  }
}

/**
 * Collect all device characteristics
 */
function collectDeviceData(): DeviceFingerprint {
  return {
    canvas: getCanvasFingerprint(),
    webgl: getWebGLFingerprint(),
    audio: getAudioFingerprint(),
    screen: `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: navigator.languages.join(','),
    platform: navigator.platform,
    hardwareConcurrency: navigator.hardwareConcurrency || 0,
    deviceMemory: (navigator as any).deviceMemory || 0,
    colorDepth: window.screen.colorDepth,
    pixelRatio: window.devicePixelRatio,
  };
}

/**
 * Hash the device data to create a unique device ID
 */
async function hashDeviceData(data: DeviceFingerprint): Promise<string> {
  const dataString = JSON.stringify(data);
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(dataString);
  
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return hashHex;
}

/**
 * Main function: Generate unique device ID
 * This ID is used to encrypt Part 2 of the seed phrase
 */
export async function generateDeviceId(): Promise<string> {
  const deviceData = collectDeviceData();
  const deviceId = await hashDeviceData(deviceData);
  
  // Store the device ID in localStorage for consistency
  localStorage.setItem('deviceId', deviceId);
  
  return deviceId;
}

/**
 * Get existing device ID or generate new one
 */
export async function getDeviceId(): Promise<string> {
  const stored = localStorage.getItem('deviceId');
  if (stored) return stored;
  
  return generateDeviceId();
}

/**
 * Verify if current device matches stored device ID
 * Returns true if device is recognized
 */
export async function verifyDevice(): Promise<boolean> {
  const stored = localStorage.getItem('deviceId');
  if (!stored) return false;
  
  const current = await generateDeviceId();
  return current === stored;
}
