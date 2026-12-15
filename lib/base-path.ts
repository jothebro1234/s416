/** Path prefix when the site is served from a sub-path (e.g. GitHub Pages project sites). */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-relative file URL (PDFs, .ics, images used outside next/image). Links via next/link are prefixed automatically. */
export const asset = (path: string) => (path.startsWith("/") && !path.startsWith("//") ? `${basePath}${path}` : path);
