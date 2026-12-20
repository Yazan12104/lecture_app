import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';

import { getSession, getToken } from '@/shared/store/session';

import pdfJsSource from '../../../../assets/pdfjs/pdf.min.js.txt';
import pdfWorkerSource from '../../../../assets/pdfjs/pdf.worker.min.js.txt';

import { STANDARD_FONT_ASSETS } from './pdfAssetManifest';
import type { BundledPdfAsset } from './pdfAssetManifest';
import { getMaterialFileUrl, PdfUnavailableError } from './pdfSource';
import type { ReaderMaterialKind } from './pdfSource';
import { PDF_VIEWER_HTML } from './pdfViewerHtml';

const VIEWER_DIRECTORY = 'pdf-viewer-v3';
const DOCUMENTS_DIRECTORY = 'pdf-documents';
const STANDARD_FONTS_DIRECTORY = 'standard_fonts';

export type PreparedPdf = {
  /** Local viewer URL with the document payload in the hash. */
  uri: string;
  /** Directory granted to the WebView for local script access. */
  directoryUri: string;
};

let viewerDirectory: Directory | null = null;
let viewerHtmlFile: File | null = null;

function deleteQuietly(file: File) {
  try {
    if (file.exists) file.delete();
  } catch {
    // A leftover cache file is harmless.
  }
}

async function readBundledText(moduleRef: number): Promise<string> {
  const asset = Asset.fromModule(moduleRef);
  if (!asset.localUri) await asset.downloadAsync();
  return new File(asset.localUri ?? asset.uri).text();
}

async function ensureViewerDirectory(): Promise<Directory> {
  if (viewerDirectory) return viewerDirectory;

  const directory = new Directory(Paths.cache, VIEWER_DIRECTORY);
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }

  viewerDirectory = directory;
  return directory;
}

async function copyBundledBinaryAsset(
  moduleRef: number,
  destination: File
): Promise<void> {
  const asset = Asset.fromModule(moduleRef);
  if (!asset.localUri) await asset.downloadAsync();
  const bytes = await new File(asset.localUri ?? asset.uri).bytes();
  await destination.write(bytes);
}

/**
 * Copies the standard PDF fonts once into the viewer directory. They are read
 * through local XHR by the viewer page, so PDFs that rely on non-embedded
 * fonts (Helvetica, Times, Courier, Symbol, Arial/Calibri aliases) still
 * render their text offline.
 */
async function ensurePdfResourceDirectory(
  directory: Directory,
  folderName: string,
  assets: readonly BundledPdfAsset[]
): Promise<void> {
  const target = new Directory(directory, folderName);
  if (!target.exists) {
    target.create({ intermediates: true, idempotent: true });
  }

  const marker = new File(target, `.ready-${assets.length}`);
  if (marker.exists) return;

  let complete = true;
  for (const asset of assets) {
    const destination = new File(target, asset.name);
    if (destination.exists && destination.size > 0) continue;
    try {
      await copyBundledBinaryAsset(asset.moduleRef, destination);
    } catch {
      // Do not fail opening the document because one optional resource could
      // not be copied; retry on the next open instead of writing the marker.
      complete = false;
      deleteQuietly(destination);
    }
  }

  if (complete) await marker.write('ready');
}

/**
 * Copies the PDF.js browser bundles and text-rendering resources next to the
 * viewer page once per install. They are shipped as assets so Metro never
 * parses the JavaScript bundles as app code.
 */
async function ensureViewerAssets(): Promise<{
  directory: Directory;
  htmlFile: File;
}> {
  const directory = await ensureViewerDirectory();

  const libraryFile = new File(directory, 'pdf.min.js');
  if (!libraryFile.exists || libraryFile.size === 0) {
    await libraryFile.write(await readBundledText(pdfJsSource));
  }

  const workerFile = new File(directory, 'pdf.worker.min.js');
  if (!workerFile.exists || workerFile.size === 0) {
    await workerFile.write(await readBundledText(pdfWorkerSource));
  }

  await ensurePdfResourceDirectory(
    directory,
    STANDARD_FONTS_DIRECTORY,
    STANDARD_FONT_ASSETS
  );

  // Always rewritten: the HTML is tiny and this keeps app updates in sync.
  const htmlFile = viewerHtmlFile ?? new File(directory, 'viewer.html');
  await htmlFile.write(PDF_VIEWER_HTML);
  viewerHtmlFile = htmlFile;

  return { directory, htmlFile };
}

function currentUserKey(): string {
  const id = getSession()?.user.id;
  if (!id) return 'guest';
  return id.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function documentName(kind: ReaderMaterialKind, id: string): string {
  const contentKey = id.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${currentUserKey()}-${kind}-${contentKey}`;
}

function isHttpStatus(error: unknown, status: number): boolean {
  if (!(error instanceof Error)) return false;
  return new RegExp(`\\b${status}\\b`).test(error.message);
}

function authHeaders(): Record<string, string> | undefined {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}

/**
 * Returns the PDF from the app-private documents directory, downloading it
 * with the session token the first time. Other apps cannot read this folder.
 */
async function ensurePdfFile(
  kind: ReaderMaterialKind,
  id: string,
  onProgress?: (percent: number) => void
): Promise<{ file: File; name: string }> {
  const directory = new Directory(Paths.document, DOCUMENTS_DIRECTORY);
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }

  const name = documentName(kind, id);
  const file = new File(directory, `${name}.pdf`);

  if (file.exists && file.size > 0) {
    return { file, name };
  }

  let url: string;
  try {
    url = await getMaterialFileUrl(kind, id);
  } catch (error) {
    if (error instanceof PdfUnavailableError) throw error;
    throw new PdfUnavailableError('network');
  }

  // Downloads land in a `.part` file first so an interrupted transfer can
  // never be mistaken for a finished PDF on the next open.
  const partialFile = new File(directory, `${name}.pdf.part`);

  try {
    await File.downloadFileAsync(url, partialFile, {
      idempotent: true,
      headers: authHeaders(),
      onProgress: ({ bytesWritten, totalBytes }) => {
        if (totalBytes > 0) {
          const percent = Math.round((bytesWritten / totalBytes) * 100);
          onProgress?.(Math.min(percent, 99));
        }
      },
    });

    if (!partialFile.exists || partialFile.size === 0) {
      throw new PdfUnavailableError('network');
    }

    await partialFile.move(file, { overwrite: true });
  } catch (error) {
    deleteQuietly(partialFile);
    if (error instanceof PdfUnavailableError) throw error;
    if (isHttpStatus(error, 403)) throw new PdfUnavailableError('locked');
    if (isHttpStatus(error, 400) || isHttpStatus(error, 404)) {
      throw new PdfUnavailableError('missing');
    }
    throw new PdfUnavailableError('network');
  }

  if (!file.exists || file.size === 0) {
    deleteQuietly(file);
    throw new PdfUnavailableError('network');
  }

  return { file, name };
}

/**
 * Base64 payload loaded by the viewer as a local script. Keeping the bytes in
 * a file avoids sending multi-megabyte strings through the WebView bridge.
 */
async function ensureDocumentScript(file: File, name: string): Promise<string> {
  const directory = await ensureViewerDirectory();
  const payloadFile = new File(directory, `${name}.js`);

  if (payloadFile.exists && payloadFile.size > 0) return name;

  const base64 = await file.base64();
  const tempFile = new File(directory, `${name}.js.tmp`);

  try {
    await tempFile.write(`window.__PDF_BASE64__="${base64}";`);
    await tempFile.move(payloadFile, { overwrite: true });
  } catch {
    deleteQuietly(tempFile);
    deleteQuietly(payloadFile);
    throw new PdfUnavailableError('network');
  }

  return name;
}

export async function preparePdfDocument(params: {
  kind: ReaderMaterialKind;
  id: string;
  onProgress?: (percent: number) => void;
}): Promise<PreparedPdf> {
  const assets = await ensureViewerAssets();
  const { file, name } = await ensurePdfFile(
    params.kind,
    params.id,
    params.onProgress
  );
  const payloadName = await ensureDocumentScript(file, name);
  const directoryUri = assets.directory.uri.endsWith('/')
    ? assets.directory.uri
    : `${assets.directory.uri}/`;

  return {
    uri: `${assets.htmlFile.uri}#${payloadName}`,
    directoryUri,
  };
}
