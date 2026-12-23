import type { CSSProperties } from "react";
import Image from "next/image";
import { localizedHref } from "@/lib/locale";
import { getStrapiMediaUrl, type SectionContent, type ShowroomTextSize } from "@/lib/strapi";
import "./showroom.css";

const TEXT_SCALE: Record<ShowroomTextSize, number> = {
  small: 0.85,
  medium: 1,
  large: 1.2,
  xlarge: 1.4,
};

/** Strapi move steps: -10..10, each step is 5% of the photo's width or height. */
function moveSteps(value?: number | null) {
  if (typeof value !== "number" || !Number.isFinite(value) || value === 0) return undefined;
  return Math.max(-10, Math.min(10, Math.round(value)));
}

function hexColor(value?: string | null) {
  return value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim()) ? value.trim() : undefined;
}

/** Hex color plus a 0..100 opacity (85 when empty) as an rgba() value. */
function backgroundColor(value?: string | null, opacity?: number | null) {
  const hex = hexColor(value)?.slice(1);
  if (!hex) return undefined;
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
  const [red, green, blue] = [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16));
  const percent =
    typeof opacity === "number" && Number.isFinite(opacity) ? Math.max(0, Math.min(100, opacity)) : 85;
  return `rgba(${red}, ${green}, ${blue}, ${percent / 100})`;
}

function textScale(value?: string | null) {
  return value && value in TEXT_SCALE ? TEXT_SCALE[value as ShowroomTextSize] : undefined;
}

function DetailIcon({ kind }: { kind: "location" | "calendar" | "clock" }) {
  return (
    <span className={`showroom-icon showroom-icon-${kind}`} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        {kind === "location" ? (
          <>
            <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </>
        ) : kind === "calendar" ? (
          <>
            <rect x="3" y="5" width="18" height="16" rx="1.5" />
            <path d="M7 3v4M17 3v4M3 9h18M7 13h2M11 13h2M15 13h2M7 17h2M11 17h2M15 17h2" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3.5 2" />
          </>
        )}
      </svg>
    </span>
  );
}

export function Showroom({
  section,
  locale = "en",
}: {
  section: SectionContent | null;
  locale?: string;
}) {
  const image = getStrapiMediaUrl(section?.image);
  if (!section || !section.showroom || !image) return null;
  const details = section.showroom;
  const href = localizedHref(
    locale,
    section.buttonHref && /^(#[\w-]+|\/(?!\/)|https?:\/\/)/.test(section.buttonHref)
      ? section.buttonHref
      : "#contact",
  );
  const detailsBackground = backgroundColor(
    details.detailsBackgroundColor,
    details.detailsBackgroundOpacity,
  );
  const textStyle = {
    "--showroom-title-color": hexColor(details.visitTitleColor),
    "--showroom-title-scale": textScale(details.visitTitleSize),
    "--showroom-location-color": hexColor(details.locationColor),
    "--showroom-location-scale": textScale(details.locationSize),
    "--showroom-appointment-color": hexColor(details.appointmentColor),
    "--showroom-appointment-scale": textScale(details.appointmentSize),
    "--showroom-hours-color": hexColor(details.hoursColor),
    "--showroom-hours-scale": textScale(details.hoursSize),
    "--showroom-details-background": detailsBackground,
    "--showroom-move-x": moveSteps(section.textMoveHorizontal),
    "--showroom-move-y": moveSteps(section.textMoveVertical),
  } as CSSProperties;
  return (
    <section id="showroom" aria-labelledby="showroom-title" style={textStyle}>
      <Image
        className="showroom-bg"
        src={image}
        alt={section.image?.alternativeText || "Bott Monument showroom interior"}
        width={4031}
        height={2249}
      />
      <div className="showroom-lower">
        <div className="showroom-lower-inner">
          <div className="showroom-visit-card">
            <h2 id="showroom-title" className="showroom-visit-title">{details.visitTitle}</h2>
            <div className={`showroom-details${detailsBackground ? " has-background" : ""}`}>
              <div className="showroom-detail">
                <DetailIcon kind="location" />
                <p className="showroom-location">{details.location}</p>
              </div>
              <div className="showroom-detail">
                <DetailIcon kind="calendar" />
                <div>
                  <span className="showroom-detail-title showroom-appointment">{details.appointment}</span>
                </div>
              </div>
              <div className="showroom-detail">
                <DetailIcon kind="clock" />
                <div>
                  <span className="showroom-detail-title showroom-hours">{details.hours}</span>
                </div>
              </div>
            </div>
          </div>
          <a className="showroom-cta showroom-cta-desktop" href={href}>
            <span>{section.buttonLabel}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
