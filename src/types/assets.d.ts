/**
 * Metro resolves text assets (PDF.js bundles) to an asset id.
 * `Asset.fromModule` reads the actual file from that id.
 */
declare module '*.txt' {
  const assetId: number;
  export default assetId;
}

/** Standard PDF fonts bundled for the offline PDF.js viewer. */
declare module '*.pfb' {
  const assetId: number;
  export default assetId;
}

declare module '*.ttf' {
  const assetId: number;
  export default assetId;
}
