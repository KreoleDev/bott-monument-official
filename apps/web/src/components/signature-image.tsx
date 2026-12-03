"use client";

import Image from "next/image";
import { useRef } from "react";
import { removeSignatureBackground } from "@/lib/signature-image";

export function SignatureImage({ src, alt, width, height }: {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  return (
    <>
      <Image
        className="press-page-signature-image"
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 699px) 160px, 220px"
        onLoad={(event) => {
          const image = event.currentTarget;
          const output = canvas.current;
          if (!output) return;
          try {
            // The optimized same-origin image avoids cross-origin canvas restrictions.
            const scale = Math.min(1, 1200 / image.naturalWidth);
            output.width = Math.max(1, Math.round(image.naturalWidth * scale));
            output.height = Math.max(1, Math.round(image.naturalHeight * scale));
            const context = output.getContext("2d");
            if (!context) return;
            context.drawImage(image, 0, 0, output.width, output.height);
            const data = context.getImageData(0, 0, output.width, output.height);
            removeSignatureBackground(data.data, data.width, data.height);
            context.putImageData(data, 0, 0);
            output.hidden = false;
            image.hidden = true;
          } catch {
            // Keep the uploaded image visible if the browser cannot process it.
            output.hidden = true;
          }
        }}
      />
      <canvas
        ref={canvas}
        className="press-page-signature-image"
        role="img"
        aria-label={alt}
        hidden
      />
    </>
  );
}
