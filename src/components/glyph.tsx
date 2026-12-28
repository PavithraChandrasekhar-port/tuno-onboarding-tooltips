type GlyphProps = {
  src: string;
  width: number;
  height: number;
  alt?: string;
  className?: string;
};

export function Glyph({ src, width, height, alt = "", className }: GlyphProps) {
  return (
    // Exact Figma export. Keep the file's intrinsic width and height.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={width}
      height={height}
      alt={alt}
      className={className}
      draggable={false}
    />
  );
}
