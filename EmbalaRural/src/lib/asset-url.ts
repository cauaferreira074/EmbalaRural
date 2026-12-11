/** Resolve caminhos de arquivos em public/ respeitando o subdiretório do GitHub Pages. */
export function assetUrl(path?: string | null): string {
  if (!path) return `${import.meta.env.BASE_URL}image-placeholder.svg`;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const cleanPath = path.replace(/^\/+/, "");
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
