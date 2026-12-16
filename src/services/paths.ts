const ROOT = new URL('../../', import.meta.url);

export function dataUrl(file: string): string {
  return new URL(`data/${file}`, ROOT).href;
}

export function assetUrl(file: string): string {
  return new URL(`assets/${file}`, ROOT).href;
}
