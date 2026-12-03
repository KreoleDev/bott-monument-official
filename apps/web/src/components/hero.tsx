import type { CSSProperties } from "react";
import { getStrapiMediaUrl, type SectionContent } from "@/lib/strapi";
import { localizedHref } from "@/lib/locale";

type HeroProps = {
  section: SectionContent | null;
  locale?: string;
};

function headingText(value?: string | null) {
  // Keep editorial newlines, including the boundary between title and highlight.
  return value?.trim() ? value.replace(/^[ \t]+|[ \t]+$/g, "") : "";
}

function headingSize(value?: number | null) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(150, Math.max(50, value))
    : 100;
}

export function Hero({ section, locale = "en" }: HeroProps) {
  const title = headingText(section?.title);
  const highlightedText = headingText(section?.highlightedText);
  const titleSize = headingSize(section?.titleSize);
  const highlightedTextSize = headingSize(section?.highlightedTextSize);
  const videoUrl = getStrapiMediaUrl(section?.video);

  return (
    <section
      id="hero"
      style={{
        background: `var(--palette-hero-background, ${section?.backgroundColor || "#0A0A0A"})`,
        color: `var(--palette-hero-text-color, ${section?.textColor || "#F0EDE8"})`,
      }}
    >
      <div className="hero-bg" />
      {videoUrl ? (
        <video
          id="heroVideo"
          aria-hidden="true"
          autoPlay
          className="hero-video"
          loop
          muted
          playsInline
          src={videoUrl}
        />
      ) : null}

      <div className="hero-content">
        {section?.eyebrow ? <p className="hero-eyebrow">{section.eyebrow}</p> : null}
        <h1
          className="hero-title"
          style={{
            "--hero-title-scale": titleSize / 100,
            "--hero-highlight-scale": highlightedTextSize / 100,
          } as CSSProperties}
        >
          {title}
          {title && highlightedText ? " " : null}
          {highlightedText ? <em>{highlightedText}</em> : null}
        </h1>
        {section?.description ? (
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">{section.description}</p>
        ) : null}
        {section?.buttonLabel && section.buttonHref ? (
          <a
            className="mt-10 inline-flex rounded-full border border-[#C9A050]/40 bg-[#6b551d]/80 px-8 py-4 text-xs uppercase tracking-[0.35em] text-white"
            href={localizedHref(locale, section.buttonHref)}
          >
            {section.buttonLabel}
          </a>
        ) : null}
      </div>
    </section>
  );
}
