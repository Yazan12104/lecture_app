/**
 * Metro resolves text assets (PDF.js bundles) to an asset id.
 * `Asset.fromModule` reads the actual file from that id.
 */
declare module '*.txt' {
  const assetId: number;
  export default assetId;
}
