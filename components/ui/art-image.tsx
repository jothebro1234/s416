import { getImageProps } from "next/image";

/**
 * Art-directed full-bleed image: a portrait composition on small screens and a
 * wide one above `breakpoint`. Only the matching source is downloaded.
 */
export function ArtImage({
  wide, tall, alt, priority, className, breakpoint = 768, quality = 75,
  wideSize = [2560, 1440], tallSize = [1170, 2080],
}: {
  wide: string; tall: string; alt: string; priority?: boolean; className?: string; breakpoint?: number; quality?: number;
  wideSize?: [number, number]; tallSize?: [number, number];
}) {
  const common = { alt, sizes: "100vw", quality, loading: priority ? ("eager" as const) : ("lazy" as const), fetchPriority: priority ? ("high" as const) : undefined };
  const { props: { srcSet: wideSet } } = getImageProps({ ...common, src: wide, width: wideSize[0], height: wideSize[1] });
  const { props: tallProps } = getImageProps({ ...common, src: tall, width: tallSize[0], height: tallSize[1] });
  return (
    <picture>
      <source media={`(min-width: ${breakpoint}px)`} srcSet={wideSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...tallProps} className={className} />
    </picture>
  );
}
