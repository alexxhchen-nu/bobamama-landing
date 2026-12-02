import { useState } from 'react';
import { Image } from '@unpic/react';
import imageManifest from '@/lib/image-manifest.json';

export type SceneAssetId = keyof typeof imageManifest;

const MEDIA_HOST = 'https://bobamama-media.xchen.dev';
const BREAKPOINTS = [640, 1280, 1920, 2560];

interface ResponsivePictureProps {
  assetId: SceneAssetId;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  pictureClassName?: string;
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
  const [useLocalFallback, setUseLocalFallback] = useState(false);

  if (useLocalFallback) {
    return (
      <picture className={pictureClassName}>
        <source type="image/avif" srcSet={entry.avif.map((v) => `${v.src} ${v.w}w`).join(', ')} sizes={sizes} />
        <source type="image/webp" srcSet={entry.webp.map((v) => `${v.src} ${v.w}w`).join(', ')} sizes={sizes} />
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

  return (
    <div className={pictureClassName}>
      <Image
        src={`${MEDIA_HOST}/cdn-cgi/image/width=2560,format=auto,quality=90/prod/scenes/${assetId}.webp`}
        cdn="cloudflare"
        layout="fullWidth"
        breakpoints={BREAKPOINTS}
        sizes={sizes}
        alt={alt}
        priority={priority}
        className={className}
        onError={() => setUseLocalFallback(true)}
      />
    </div>
  );
}
