export interface SitePaths {
  data(file: string): string;
  asset(file: string): string;
}

export function createPaths(root: string | URL): SitePaths {
  return {
    data: (file) => new URL(`data/${file}`, root).href,
    asset: (file) => new URL(`assets/${file}`, root).href,
  };
}
