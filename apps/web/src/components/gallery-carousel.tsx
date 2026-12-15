"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { SectionContent } from "@/lib/strapi";
import type { GalleryItem } from "@/lib/gallery";
import { startGalleryMotion } from "./gallery-motion";
import { GalleryAccessForm } from "./gallery-access-form";
import "./gallery.css";

function EmphasizedLastWord({ title }: { title: string | null }) {
  const text = title?.trim();
  if (!text) return null;
  const match = text.match(/^(.*?)(\S+)(\s*)$/);
  if (!match) return text;
  const [, before, lastWord, trailingSpace] = match;
  return (
    <>
      {before}
      <em>{lastWord}</em>
      {trailingSpace}
    </>
  );
}

export function GalleryCarousel({
  section,
  items,
  locale = "en",
}: {
  section: SectionContent;
  items: (GalleryItem & { src: string })[];
  locale?: string;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const successDialog = useRef<HTMLDialogElement>(null);
  const transitioningToSuccess = useRef(false);
  const savedOverflow = useRef<string | null>(null);
  const [useReducedMobileSet, setUseReducedMobileSet] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const access = section.galleryAccess;
  const visibleItems = useMemo(
    () =>
      useReducedMobileSet && items.length > 4 ? items.filter((_, index) => index % 3 !== 2) : items,
    [items, useReducedMobileSet],
  );

  useEffect(() => {
    const query = window.matchMedia("(max-width: 699px)");
    const sync = () => setUseReducedMobileSet(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!viewport.current) return;
    return startGalleryMotion(viewport.current);
  }, [visibleItems]);

  useEffect(
    () => () => {
      if (savedOverflow.current !== null) document.body.style.overflow = savedOverflow.current;
    },
    [],
  );

  function openAccess() {
    if (!dialog.current || dialog.current.open) return;
    savedOverflow.current = document.body.style.overflow;
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    setAccessOpen(true);
  }
  function restoreScroll() {
    if (savedOverflow.current !== null) {
      document.body.style.overflow = savedOverflow.current;
      savedOverflow.current = null;
    }
  }
  function handleAccessDialogClose() {
    if (transitioningToSuccess.current) {
      transitioningToSuccess.current = false;
      setAccessOpen(false);
      successDialog.current?.showModal();
      document.body.style.overflow = "hidden";
      return;
    }
    restoreScroll();
    setAccessOpen(false);
  }
  function closeAccess() {
    dialog.current?.close();
    restoreScroll();
    setAccessOpen(false);
  }
  function showSuccess() {
    transitioningToSuccess.current = true;
    dialog.current?.close();
  }
  function closeSuccess() {
    successDialog.current?.close();
    restoreScroll();
  }

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      style={
        {
          "--gallery-background": section.backgroundColor || undefined,
          "--gallery-text": section.textColor || undefined,
        } as CSSProperties
      }
    >
      <div className="gallery-variant" id="magCircularVariant">
        <div className="cg-header-shell">
          <div className="cg-header">
            <h2 className="cg-title" id="gallery-title">
              <EmphasizedLastWord title={section.title} />
            </h2>
          </div>
          {access && (
            <button
              className="mag-access-trigger cg-access-trigger"
              type="button"
              aria-haspopup="dialog"
              aria-controls="magAccessModal"
              onClick={openAccess}
            >
              <span className="mag-access-trigger-text">{section.buttonLabel}</span>
            </button>
          )}
        </div>
        <p id="gallery-instructions" className="sr-only">
          Drag left or right to rotate. Hover over a card to pause and enlarge it. With the gallery
          focused, use the arrow keys to rotate and Space to pause or resume.
        </p>
        <div
          ref={viewport}
          className="cg-viewport"
          role="region"
          aria-roledescription="carousel"
          aria-label="Rotating memorial gallery"
          aria-describedby="gallery-instructions"
          tabIndex={0}
        >
          <div className="cg-ring">
            {visibleItems.map((item, index) => (
              <div
                key={item.documentId}
                className="cg-item"
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${visibleItems.length}: ${item.title}`}
                style={{
                  transform: `rotateY(${(index * 360) / visibleItems.length}deg) translateZ(560px)`,
                }}
              >
                <div className="cg-card">
                  <Image
                    src={item.src}
                    alt={item.image?.alternativeText || item.title}
                    width={560}
                    height={720}
                    sizes="(max-width: 600px) 176px, (max-width: 900px) 231px, (max-width: 1300px) 264px, 308px"
                    draggable={false}
                    style={{ objectPosition: item.imagePosition || "center center" }}
                  />
                  <div className="cg-caption">
                    <h3>{item.title}</h3>
                    {item.subtitle && <em>{item.subtitle}</em>}
                  </div>
                  {access && (
                    <button
                      className="cg-card-more"
                      type="button"
                      aria-label={`${locale.toLowerCase().startsWith("pt") ? "Saber mais sobre" : "See more about"} ${item.title}`}
                      title={locale.toLowerCase().startsWith("pt") ? "Saber mais" : "See more"}
                      aria-haspopup="dialog"
                      aria-controls="magAccessModal"
                      onClick={openAccess}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <circle className="cg-card-more-ring" cx="12" cy="12" r="9.5" />
                        <path d="M10.5 10.5H12v6m-1.5 0h3" />
                        <circle className="cg-card-more-dot" cx="12" cy="7.2" r="0.8" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {access && (
        <dialog
          ref={dialog}
          id="magAccessModal"
          className="mag-access-modal"
          aria-labelledby="magAccessTitle"
          aria-describedby="magAccessCopy"
          onClose={handleAccessDialogClose}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAccess();
          }}
        >
          <div className="mag-access-card">
            <button
              className="mag-access-close"
              type="button"
              aria-label="Close"
              onClick={closeAccess}
            >
              ✕
            </button>
            <p className="mag-access-kicker">{access.eyebrow}</p>
            <h3 className="mag-access-title" id="magAccessTitle">
              {access.title} <em>{access.emphasis}</em>
            </h3>
            <p className="mag-access-copy" id="magAccessCopy">
              {access.description}
            </p>
            {accessOpen && (
              <GalleryAccessForm
                locale={locale}
                submitLabel={access.requestLabel || undefined}
                dismissLabel={access.dismissLabel || undefined}
                privacyNote={access.privacyNote || undefined}
                callNote={access.callNote || undefined}
                callName={access.callName || undefined}
                callPhone={access.callPhone || undefined}
                onClose={closeAccess}
                onSuccess={showSuccess}
              />
            )}
          </div>
        </dialog>
      )}
      <dialog
        ref={successDialog}
        className="mag-access-modal mag-access-success-modal"
        aria-labelledby="magAccessSuccessTitle"
        aria-describedby="magAccessSuccessCopy"
        onClose={restoreScroll}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeSuccess();
        }}
      >
        <div className="mag-access-card">
          <button
            className="mag-access-close"
            type="button"
            aria-label="Close"
            onClick={closeSuccess}
          >
            ✕
          </button>
          <p className="mag-access-kicker">
            {locale.toLowerCase().startsWith("pt") ? "PEDIDO RECEBIDO" : "REQUEST RECEIVED"}
          </p>
          <h3 className="mag-access-title" id="magAccessSuccessTitle">
            {locale.toLowerCase().startsWith("pt") ? "Pedido enviado" : "Request submitted"}
          </h3>
          <p className="mag-access-copy" id="magAccessSuccessCopy">
            {locale.toLowerCase().startsWith("pt")
              ? "O teu pedido foi submetido. Vais receber um email com um link quando for aprovado."
              : "Your request was submitted. You will receive an email with a link when it is approved."}
          </p>
          <div className="mag-access-success-actions">
            <button className="mag-access-primary" type="button" onClick={closeSuccess}>
              {locale.toLowerCase().startsWith("pt") ? "Fechar" : "Close"}
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
