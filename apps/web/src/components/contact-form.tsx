"use client";
import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import Script from "next/script";
import type { ContactDetails } from "@/lib/strapi";

const MAX_IMAGE_MB = 20;
const MAX_IMAGES = 3;
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme: "auto" | "light" | "dark";
      action: string;
      callback: () => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  reset: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function ContactForm({
  details,
  buttonLabel,
  locale,
}: {
  details: ContactDetails;
  buttonLabel: string;
  locale: string;
}) {
  const isPortuguese = locale.toLowerCase().startsWith("pt");
  const directPhone = details.phone?.replace(/[^\d+]/g, "") || "";
  const hasDirectPhone = /^\+?\d{7,15}$/.test(directPhone);
  const [pending, setPending] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const inFlight = useRef(false);
  const successDialog = useRef<HTMLDialogElement>(null);
  const successMessage =
    details.successMessage ||
    (isPortuguese
      ? "Obrigado. Recebemos a tua mensagem."
      : "Thank you. Your inquiry has been received.");
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef<string | undefined>(undefined);
  function renderTurnstile() {
    if (!TURNSTILE_SITE_KEY || !turnstileContainer.current || !window.turnstile) return;
    turnstileContainer.current.replaceChildren();
    turnstileWidgetId.current = window.turnstile.render(turnstileContainer.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "dark",
      action: "inquiry",
      callback: () => setCaptchaVerified(true),
      "expired-callback": () => setCaptchaVerified(false),
      "error-callback": () => setCaptchaVerified(false),
    });
  }
  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files || []);
    setImages((current) => [...current, ...files].slice(0, MAX_IMAGES));
    event.currentTarget.value = "";
  }
  function removeImage(index: number) {
    setImages((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setFeedback("");
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("locale", locale);
    for (const image of images) {
      data.append("attachment", image, image.name);
    }
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        body: data,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "Could not save your message. Please try again.");
      }
      form.reset();
      setImages([]);
      setSubmitted(true);
      setFeedback("");
      successDialog.current?.showModal();
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Could not save your message. Please try again.",
      );
    } finally {
      if (turnstileWidgetId.current) window.turnstile?.reset(turnstileWidgetId.current);
      setCaptchaVerified(false);
      inFlight.current = false;
      setPending(false);
    }
  }
  return (
    <>
      <form className="commission-form w-full min-w-0 max-w-full" onSubmit={submit}>
        <fieldset
          className="m-0 w-full min-w-0 max-w-full border-0 p-0"
          disabled={pending || submitted}
        >
          <legend className="cm-label">{details.inquiryLabel}</legend>
          {hasDirectPhone && (
            <div className="cm-direct-contact">
              {details.directContactIntro && (
                <p className="cm-direct-intro">{details.directContactIntro}</p>
              )}
              <div className="cm-direct-actions">
                <a className="cm-direct-link" href={`tel:${directPhone}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="m7 3 3 5-2.5 2a15 15 0 0 0 6.5 6.5l2-2.5 5 3-1 3c-.3.8-1.1 1.2-2 1C10.1 19.6 4.4 13.9 3 6c-.2-.9.2-1.7 1-2l3-1Z" />
                  </svg>
                  {isPortuguese ? "Ligar ao Drew" : "Call Drew"}
                </a>
                <a className="cm-direct-link" href={`sms:${directPhone}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.4-4.6A9 9 0 1 1 21 11.5Z" />
                    <path d="M8 9h8M8 13h5" />
                  </svg>
                  {isPortuguese ? "Enviar SMS ao Drew" : "Text Drew"}
                </a>
              </div>
              <p className="cm-direct-divider">
                {isPortuguese ? "Ou envia uma mensagem abaixo" : "Or send a message below"}
              </p>
            </div>
          )}
          <label className="sr-only" htmlFor="cmName">
            Your name
          </label>
          <input
            name="name"
            className="cm-input block w-full min-w-0 max-w-full box-border"
            id="cmName"
            placeholder={details.namePlaceholder}
            required
            maxLength={150}
            autoComplete="name"
          />
          <label className="sr-only" htmlFor="cmEmail">
            Email address
          </label>
          <input
            name="email"
            type="email"
            className="cm-input block w-full min-w-0 max-w-full box-border"
            id="cmEmail"
            placeholder={details.emailPlaceholder}
            required
            maxLength={254}
            autoComplete="email"
          />
          <label className="sr-only" htmlFor="cmMessage">
            Your message
          </label>
          <textarea
            name="message"
            className="cm-input block w-full min-w-0 max-w-full box-border"
            id="cmMessage"
            placeholder={details.messagePlaceholder}
            maxLength={5000}
          />
          <label className="cm-upload block w-full min-w-0 max-w-full box-border" htmlFor="cmImage">
            <span className="cm-upload-main">
              <span className="cm-upload-title">Add an image</span>
              <span className="cm-upload-sub">
                {images.length
                  ? `${images.length} of ${MAX_IMAGES} images selected`
                  : `Optional JPG, PNG, WebP, GIF, or HEIC. Up to ${MAX_IMAGES} images, ${MAX_IMAGE_MB} MB each`}
              </span>
            </span>
            <span className="cm-upload-action">Choose files</span>
            <input
              type="file"
              className="sr-only"
              id="cmImage"
              accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif"
              multiple
              onChange={selectImage}
            />
          </label>
          {images.length > 0 && (
            <ul className="cm-upload-list" aria-label="Selected images">
              {images.map((image, index) => (
                <li className="cm-upload-item" key={`${image.name}-${image.lastModified}-${index}`}>
                  <span>{image.name}</span>
                  <button type="button" onClick={() => removeImage(index)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div hidden aria-hidden="true">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          {TURNSTILE_SITE_KEY && (
            <>
              <Script
                src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                strategy="afterInteractive"
                onReady={renderTurnstile}
              />
              <div
                className="cm-turnstile-shell w-full min-w-0 max-w-full box-border overflow-hidden"
                aria-label="Spam protection"
              >
                <span className="cm-turnstile-label">Security check</span>
                <div ref={turnstileContainer} className="cm-turnstile" />
              </div>
            </>
          )}
          <button
            type="submit"
            className="cm-submit"
            disabled={pending || submitted || !captchaVerified}
          >
            {pending ? "Sending…" : buttonLabel}
          </button>
        </fieldset>
        <p className="cm-status" role="status" aria-live="polite">
          {feedback}
        </p>
        <p className="cm-note">{details.note}</p>
      </form>
      <dialog
        className="cm-success-dialog"
        ref={successDialog}
        aria-labelledby="cmSuccessTitle"
        aria-describedby="cmSuccessCopy"
      >
        <button
          className="cm-success-close"
          type="button"
          aria-label="Close success message"
          onClick={() => successDialog.current?.close()}
        >
          ×
        </button>
        <p className="cm-success-kicker">
          {isPortuguese ? "MENSAGEM RECEBIDA" : "MESSAGE RECEIVED"}
        </p>
        <h3 id="cmSuccessTitle">{isPortuguese ? "Mensagem enviada" : "Message sent"}</h3>
        <p className="cm-success-copy" id="cmSuccessCopy">
          {successMessage}
        </p>
        <div className="cm-success-actions">
          <button
            className="cm-submit"
            type="button"
            onClick={() => successDialog.current?.close()}
          >
            {isPortuguese ? "Fechar" : "Close"}
          </button>
        </div>
      </dialog>
    </>
  );
}
