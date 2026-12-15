"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const LOCAL_TURNSTILE_BYPASS =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_LOCAL_TURNSTILE_BYPASS === "true";

type Turnstile = {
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

function getTurnstile() {
  return (window as Window & { turnstile?: Turnstile }).turnstile;
}

const copy = {
  en: {
    name: "Name",
    email: "Email",
    namePlaceholder: "Your name",
    emailPlaceholder: "Your email address",
    send: "Send request",
    dismiss: "Maybe later",
    error: "Could not send your request. Please try again.",
    privacy:
      "Drew reviews each request personally and emails you a private link, usually within one business day. Your details stay with us, with no mailing lists and no sharing.",
    call: "Call",
  },
  pt: {
    name: "Nome",
    email: "Email",
    namePlaceholder: "O teu nome",
    emailPlaceholder: "O teu endereço de email",
    send: "Enviar pedido",
    dismiss: "Talvez depois",
    error: "Não foi possível enviar o pedido. Tenta novamente.",
    privacy:
      "O Drew analisa cada pedido pessoalmente e envia-te um link privado por email, normalmente num dia útil. Os teus dados ficam connosco: sem listas de email e sem partilha.",
    call: "Ligar",
  },
};

// "(307) 840-1224" -> "tel:+3078401224"-style href: keep digits and a leading +.
function phoneHref(phone: string) {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, "");
  return digits ? `tel:${trimmed.startsWith("+") ? "+" : ""}${digits}` : null;
}

export function GalleryAccessForm({
  locale,
  submitLabel,
  dismissLabel,
  privacyNote,
  callNote,
  callName,
  callPhone,
  onClose,
  onSuccess,
}: {
  locale: string;
  submitLabel?: string;
  dismissLabel?: string;
  privacyNote?: string;
  callNote?: string;
  callName?: string;
  callPhone?: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const text = locale.toLowerCase().startsWith("pt") ? copy.pt : copy.en;
  const callHref = callPhone ? phoneHref(callPhone) : null;
  const [pending, setPending] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(LOCAL_TURNSTILE_BYPASS);
  const [feedback, setFeedback] = useState("");
  const [sent, setSent] = useState(false);
  const inFlight = useRef(false);
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);

  function renderTurnstile() {
    const api = getTurnstile();
    if (!TURNSTILE_SITE_KEY || !container.current || !api || widgetId.current) return;
    container.current.replaceChildren();
    widgetId.current = api.render(container.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "light",
      action: "inquiry",
      callback: () => setCaptchaVerified(true),
      "expired-callback": () => setCaptchaVerified(false),
      "error-callback": () => setCaptchaVerified(false),
    });
  }

  useEffect(() => {
    renderTurnstile();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || sent || (!captchaVerified && !LOCAL_TURNSTILE_BYPASS)) return;
    inFlight.current = true;
    setPending(true);
    setFeedback("");
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("locale", locale);
    data.set("requestType", "gallery-access");

    try {
      const response = await fetch("/api/inquiries", { method: "POST", body: data });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || text.error);
      }
      form.reset();
      setSent(true);
      onSuccess();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : text.error);
    } finally {
      if (widgetId.current) getTurnstile()?.reset(widgetId.current);
      setCaptchaVerified(false);
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <>
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderTurnstile}
        />
      )}
      <form className="mag-access-form" onSubmit={submit}>
        <fieldset disabled={pending || sent}>
          <label htmlFor="galleryAccessName">{text.name}</label>
          <input
            id="galleryAccessName"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={150}
            required
          />
          <label htmlFor="galleryAccessEmail">{text.email}</label>
          <input
            id="galleryAccessEmail"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
          <p className="mag-access-privacy">{privacyNote || text.privacy}</p>
          {callHref && (
            <div className="mag-access-call">
              {callNote && <p className="mag-access-call-note">{callNote}</p>}
              <a className="mag-access-call-link" href={callHref}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
                  <path
                    d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.6a1 1 0 0 1-.25 1z"
                    fill="currentColor"
                  />
                </svg>
                <span>
                  {callName ? `${text.call} ${callName}: ` : ""}
                  <strong>{callPhone}</strong>
                </span>
              </a>
            </div>
          )}
          <div className="mag-access-honeypot" aria-hidden="true">
            <label htmlFor="galleryAccessWebsite">Website</label>
            <input id="galleryAccessWebsite" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          {TURNSTILE_SITE_KEY && (
            <div className="mag-access-security">
              <div ref={container} />
            </div>
          )}
          <div className="mag-access-actions">
            <button
              className="mag-access-primary"
              type="submit"
              disabled={pending || sent || !captchaVerified}
            >
              {pending ? (locale.toLowerCase().startsWith("pt") ? "A enviar…" : "Sending…") : submitLabel || text.send}
            </button>
            <button className="mag-access-secondary" type="button" onClick={onClose}>
              {dismissLabel || text.dismiss}
            </button>
          </div>
        </fieldset>
        <p className="mag-access-status" role="status" aria-live="polite">
          {feedback}
        </p>
      </form>
    </>
  );
}
