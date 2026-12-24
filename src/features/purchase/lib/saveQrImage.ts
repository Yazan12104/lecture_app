import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export type SaveQrImageErrorReason = 'permission' | 'failed';

export class SaveQrImageError extends Error {
  constructor(readonly reason: SaveQrImageErrorReason) {
    super(reason);
    this.name = 'SaveQrImageError';
  }
}

function qrFileName(url: string): string {
  const path = url.split(/[?#]/, 1)[0] ?? '';
  const extension = /\.(png|jpe?g|webp)$/i.exec(path)?.[1]?.toLowerCase();
  return `mr-psychology-payment-qr.${extension ?? 'png'}`;
}

function deleteQuietly(file: File) {
  try {
    if (file.exists) file.delete();
  } catch {
    // A leftover cache file is harmless.
  }
}

async function saveOnWeb(url: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) throw new SaveQrImageError('failed');

  const blobUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = qrFileName(url);
  link.rel = 'noopener';
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1_000);
  }
}

async function saveOnNative(url: string): Promise<void> {
  const permission = await requestPermissionsAsync(true);
  if (!permission.granted) throw new SaveQrImageError('permission');

  const destination = new File(Paths.cache, qrFileName(url));
  try {
    const file = await File.downloadFileAsync(url, destination, {
      idempotent: true,
    });
    await Asset.create(file.uri);
  } finally {
    deleteQuietly(destination);
  }
}

/**
 * Saves the payment QR image so the student can scan it from another device:
 * to the photo gallery on Android/iOS, or as a file download on the web.
 */
export async function saveQrImage(url: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await saveOnWeb(url);
    } else {
      await saveOnNative(url);
    }
  } catch (error) {
    if (error instanceof SaveQrImageError) throw error;
    throw new SaveQrImageError('failed');
  }
}
