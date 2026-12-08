import Image from "next/image";
import type { CSSProperties } from "react";
import { getStrapiMediaUrl, type SectionContent } from "@/lib/strapi";
import { SignatureImage } from "./signature-image";

type FounderProps = {
  section: SectionContent | null;
};

const defaultTitle = "The Most Trusted Name\nin Memorial Artistry";

function splitTitle(title: string) {
  // Strapi's title is a single-line field; retain the reference's emphasized ending.
  const match = title.trim().match(/^(.*?)\s+(in\s+Memorial Artistry)$/i);
  const lines = title.trim().split(/\r?\n/);
  const firstLine = match?.[1] ?? lines[0];
  const secondLine = match?.[2] ?? lines.slice(1).join(" ");
  const prefix = secondLine?.match(/^in\s+/i)?.[0] ?? "";

  return { firstLine, secondLine: secondLine?.slice(prefix.length), prefix };
}

export function Founder({ section }: FounderProps) {
  const title = section?.title ?? defaultTitle;
  const { firstLine, secondLine, prefix } = splitTitle(title);
  const imageUrl = getStrapiMediaUrl(section?.image) ?? "/profile_2.png";
  const signatureUrl = getStrapiMediaUrl(section?.signatureImage);
  const founderBackground = section?.backgroundColor;
  const founderGradient = founderBackground?.match(
    /^linear-gradient\(\s*([-\d.]+deg)\s*,\s*(#[\da-f]{3,8})\s*,\s*(#[\da-f]{3,8})\s*,\s*(#[\da-f]{3,8})\s*\)$/i,
  );
  const directionalGradients = founderGradient
    ? {
        tablet: `linear-gradient(270deg, ${founderGradient[3]} 0%, ${founderGradient[2]} 62%, ${founderGradient[2]} 100%)`,
        mobile: `linear-gradient(0deg, color-mix(in srgb, ${founderGradient[3]} 30%, ${founderGradient[2]}), ${founderGradient[2]} 38%, ${founderGradient[2]} 100%)`,
      }
    : undefined;

  return (
    <section id="founder" className="page2-wrap" aria-labelledby="founder-title">
      <div className="page2-variant" id="page2Classic">
        <div
          className="press-page press-page-gold-bg"
          style={
            {
              "--section-founder-background": founderBackground || undefined,
              "--founder-tablet-background": directionalGradients?.tablet,
              "--founder-mobile-background": directionalGradients?.mobile,
              "--section-founder-text": section?.textColor || undefined,
            } as CSSProperties
          }
        >
          <div className="press-page-inner">
            <div className="press-page-head">
              <p className="press-page-kicker">
                {section?.eyebrow ?? "Founder · Craftsman · Visionary"}
              </p>
              <h2 id="founder-title" className="press-page-title">
                <span className="press-page-title-line">{firstLine}</span>
                {/* Real space between the lines: without it Google and screen readers
                    read "Name" + "in" as "Namein". The lines are blocks, so it isn't visible. */}
                {secondLine ? " " : null}
                {secondLine ? (
                  <span className="press-page-title-line press-page-title-line--accent">
                    {prefix}
                    <em>{secondLine}</em>
                  </span>
                ) : null}
              </h2>
              <div className="press-page-divider" />
              <p className="press-page-story">
                {section?.description }
              </p>
              <p className="press-page-quote">
                {section?.quote}
              </p>
              {signatureUrl ? (
                <div className="press-page-signature press-page-signature--image">
                  <SignatureImage
                    key={signatureUrl}
                    src={signatureUrl}
                    alt={section?.signatureImage?.alternativeText || `${section?.personName || section?.signature || "Artist"} signature`}
                    width={section?.signatureImage?.width || 600}
                    height={section?.signatureImage?.height || 180}
                  />
                </div>
              ) : (
                <p className="press-page-signature">{section?.signature ?? "Your signature"}</p>
              )}
            </div>

            <div className="press-founder">
              <div className="press-founder-frame">
                <span className="press-founder-spotlight" />
                <div className="press-founder-img">
                  <Image
                    src={imageUrl}
                    alt={
                      section?.image?.alternativeText ?? ""
                    }
                    width={1200}
                    height={1500}
                    sizes="(max-width: 699px) 100vw, (max-width: 1180px) 42vw, 50vw"
                    priority={imageUrl.startsWith("http://") || imageUrl.startsWith("https://")}
                  />
                </div>
              </div>
              <p className="press-founder-name">
                <strong>{section?.personName ?? ""}</strong>
                {section?.personRole ?? ""}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
