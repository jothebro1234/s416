import manifest from "./image-manifest.json";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const variants = manifest as Record<string, number[]>;

/** next/image loader for the static export: picks the nearest pre-generated WebP variant. */
export default function loader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/")) return src;
  const ws = variants[src];
  if (!ws) return `${basePath}${src}`;
  const w = ws.find((x) => x >= width) ?? ws[ws.length - 1];
  return `${basePath}/_v${src.replace(/\.[^.]+$/, "")}-${w}.webp`;
}
