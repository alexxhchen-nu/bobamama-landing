import imageManifest from '@/lib/image-manifest.json';

export type SceneAssetId = keyof typeof imageManifest;

interface ResponsivePictureProps {
  assetId: SceneAssetId;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  pictureClassName?: string;
}

function toSrcSet(variants: Array<{ src: string; w: number }>): string {
  return variants.map((v) => `${v.src} ${v.w}w`).join(', ');
}

export function ResponsivePicture({
  assetId,
  alt,
  sizes,
  priority = false,
  className,
  pictureClassName,
}: ResponsivePictureProps) {
  const entry = imageManifest[assetId];
  const avifSrcSet = entry.avif.length > 0 ? toSrcSet(entry.avif) : undefined;
  const webpSrcSet = entry.webp.length > 0 ? toSrcSet(entry.webp) : undefined;

  return (
    <picture className={pictureClassName}>
      {avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />}
      {webpSrcSet && <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />}
      <img
        src={entry.jpg}
        width={entry.hdWidth}
        height={entry.hdHeight}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
