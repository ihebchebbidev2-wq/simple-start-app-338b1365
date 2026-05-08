import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { X, Send } from "lucide-react";

const WHATSAPP_NUMBER = "21621669757"; // +216 21 669 757
const DISPLAY_NUMBER = "+216 21 669 757";

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.04 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982 1-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.002-5.45 4.436-9.884 9.889-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.888 9.884zM20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.358.101 11.94c0 2.096.547 4.142 1.588 5.945L0 24l6.304-1.654a11.882 11.882 0 0 0 5.737 1.461h.005c6.581 0 11.94-5.358 11.943-11.94 0-3.193-1.24-6.193-3.495-8.418z" />
  </svg>
);

export const WhatsAppFloat = () => {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(true);
  const isRtl = i18n.dir() === "rtl";

  // Stop the attention pulse after first interaction or 12s
  useEffect(() => {
    const id = setTimeout(() => setPulse(false), 12000);
    return () => clearTimeout(id);
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);

  const buildLink = (message?: string) => {
    const text = message?.trim() || t("whatsapp.placeholder");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const [draft, setDraft] = useState("");

  return (
    <>
      {/* Popup card */}
      {open && (
        <div
          className={`fixed bottom-24 z-[60] w-[calc(100vw-2rem)] max-w-sm rounded-3xl bg-card border border-border shadow-elegant overflow-hidden animate-fade-in-up ${
            isRtl ? "left-4 sm:left-6" : "right-4 sm:right-6"
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-title"
        >
          {/* Header */}
          <div className="relative bg-[#075E54] text-white px-5 py-5">
            <button
              onClick={() => setOpen(false)}
              aria-label={t("whatsapp.close")}
              className={`absolute top-3 ${isRtl ? "left-3" : "right-3"} h-8 w-8 inline-flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors`}
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="h-12 w-12 rounded-full bg-white/15 flex items-center justify-center">
                  <WhatsAppIcon className="h-6 w-6 text-white" />
                </div>
                <span className="absolute bottom-0 end-0 h-3 w-3 rounded-full bg-[#25D366] ring-2 ring-[#075E54]" />
              </div>
              <div className="min-w-0">
                <p id="wa-title" className="text-sm font-medium tracking-tight truncate">
                  {t("whatsapp.title")}
                </p>
                <p className="text-[11px] text-white/70 flex items-center gap-1.5">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#25D366]" />
                  {t("whatsapp.online")}
                </p>
              </div>
            </div>
          </div>

          {/* Chat-like body */}
          <div className="px-5 py-5 bg-[#ECE5DD] dark:bg-secondary">
            <div className="bg-white text-foreground rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-[90%] text-sm font-light leading-relaxed">
              {t("whatsapp.subtitle")}
            </div>
          </div>

          {/* Input + CTA */}
          <div className="p-4 bg-card space-y-3">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t("whatsapp.placeholder")}
              rows={2}
              className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-sm font-light placeholder:text-muted-foreground focus:outline-none focus:border-foreground/40 transition-colors"
            />
            <a
              href={buildLink(draft)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#25D366] text-white text-sm font-medium hover:bg-[#1faa54] transition-colors"
            >
              <Send className={`h-4 w-4 ${isRtl ? "rotate-180" : ""}`} strokeWidth={2} />
              {t("whatsapp.cta")}
            </a>
            <p className="text-center text-[11px] text-muted-foreground tabular-nums">
              {DISPLAY_NUMBER}
            </p>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => {
          setOpen((o) => !o);
          setPulse(false);
        }}
        aria-label={t("whatsapp.title")}
        aria-expanded={open}
        className={`fixed bottom-5 sm:bottom-6 z-[60] group ${
          isRtl ? "left-4 sm:left-6" : "right-4 sm:right-6"
        }`}
      >
        {/* Pulse rings */}
        {pulse && !open && (
          <>
            <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping" />
            <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-25 animate-ping [animation-delay:0.5s]" />
          </>
        )}
        <span className="relative flex items-center gap-3 h-14 sm:h-16 ps-2 pe-5 rounded-full bg-[#25D366] text-white shadow-glow hover:bg-[#1faa54] transition-all hover:scale-105">
          <span className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            {open ? (
              <X className="h-5 w-5" strokeWidth={2.25} />
            ) : (
              <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
            )}
          </span>
          {!open && (
            <span className="hidden sm:inline text-sm font-medium tracking-tight pe-1">
              {t("whatsapp.bubble")}
            </span>
          )}
        </span>
      </button>
    </>
  );
};
