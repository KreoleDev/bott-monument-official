"use client";

import Image from "next/image";
import { type CSSProperties, useRef, useState } from "react";
import { privateGalleryImageLoader } from "@/lib/private-gallery-images";
import type { StrapiMedia } from "@/lib/strapi";

const detailSizes = "(max-width: 700px) 100vw, (max-width: 1180px) 65vw, 1016px";

export function PrivateGalleryDetailPhotos({
  photos,
  title,
  selectedPhoto,
  loadingLabel,
  onNavigate,
}: {
  photos: StrapiMedia[];
  title: string;
  selectedPhoto: number;
  loadingLabel: string;
  onNavigate: (direction: number) => void;
}) {
  const [settledPhotos, setSettledPhotos] = useState<Set<string>>(() => new Set());
  // Real proportions read from each loaded file; the CMS does not always send width/height.
  const [loadedRatios, setLoadedRatios] = useState<Record<string, number>>({});
  const touchStartX = useRef<number | null>(null);
  const active = photos[selectedPhoto];

  function settlePhoto(url: string) {
    setSettledPhotos((current) => {
      if (current.has(url)) return current;
      return new Set(current).add(url);
    });
  }

  function recordRatio(url: string, image: HTMLImageElement) {
    if (!image.naturalWidth || !image.naturalHeight) return;
    const ratio = image.naturalWidth / image.naturalHeight;
    setLoadedRatios((current) => (current[url] === ratio ? current : { ...current, [url]: ratio }));
  }

  function photoRatio(photo: StrapiMedia) {
    if (photo.width && photo.height) return photo.width / photo.height;
    return loadedRatios[photo.url] ?? 4 / 3;
  }

  return (
    <>
      {/* Keep every detail photo mounted so navigation reuses its downloaded image,
          including when private responses cannot use the browser's HTTP cache. */}
      {photos.map((photo, index) => (
        <Image
          key={`${photo.url}-${index}`}
          loader={privateGalleryImageLoader}
          sizes={detailSizes}
          src={photo.url}
          alt={photo.alternativeText || title}
          width={photo.width || 1600}
          height={photo.height || 1200}
          loading="eager"
          fetchPriority={index === selectedPhoto ? "high" : "low"}
          hidden={index !== selectedPhoto}
          style={
            {
              "--private-gallery-photo-ratio": photoRatio(photo),
            } as CSSProperties
          }
          className={settledPhotos.has(photo.url) ? "is-loaded" : "is-loading"}
          onLoad={(event) => {
            recordRatio(photo.url, event.currentTarget);
            settlePhoto(photo.url);
          }}
          onError={() => settlePhoto(photo.url)}
          onTouchStart={(event) => {
            touchStartX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const startX = touchStartX.current;
            touchStartX.current = null;
            if (startX === null || photos.length < 2) return;
            const endX = event.changedTouches[0]?.clientX;
            if (endX === undefined || Math.abs(endX - startX) < 45) return;
            onNavigate(endX < startX ? 1 : -1);
          }}
        />
      ))}
      {active && !settledPhotos.has(active.url) && (
        <span key={active.url} className="private-gallery-detail-loading" role="status">
          <span className="private-gallery-loading-spinner" aria-hidden="true" />
          <span>{loadingLabel}</span>
        </span>
      )}
    </>
  );
}
