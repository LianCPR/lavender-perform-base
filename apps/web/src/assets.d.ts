// Bundled image assets are numbers at runtime (Metro asset registry).
declare module '*.png' {
  const asset: number;
  export default asset;
}
