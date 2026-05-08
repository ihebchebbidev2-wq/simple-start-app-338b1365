import { useTranslation } from "react-i18next";
import { useState, useRef, useEffect } from "react";
import flagFr from "@/assets/flag-fr.png";
import flagAr from "@/assets/flag-ar.png";
import flagEn from "@/assets/flag-en.png";

const LANGS = [
  { code: "fr", label: "Français", flag: flagFr },
  { code: "ar", label: "العربية", flag: flagAr },
  { code: "en", label: "English", flag: flagEn },
];

export const LanguageSwitcher = (_: { compact?: boolean }) => {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.code === i18n.language) || LANGS[0];

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t("nav.language")}
        className="group flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card hover:border-accent hover:shadow-glow transition-smooth overflow-hidden"
      >
        <img
          src={current.flag}
          alt={current.label}
          width={36}
          height={36}
          className="h-full w-full object-cover"
        />
      </button>
      {open && (
        <div className="absolute end-0 mt-2 w-20 rounded-2xl border border-border bg-popover shadow-elegant overflow-hidden z-50 animate-fade-in-up p-2 space-y-1">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => { i18n.changeLanguage(l.code); setOpen(false); }}
              aria-label={l.label}
              title={l.label}
              className={`flex h-14 w-full items-center justify-center rounded-xl overflow-hidden transition-smooth hover:scale-105 ${
                i18n.language === l.code ? "ring-2 ring-accent shadow-glow" : "ring-1 ring-border"
              }`}
            >
              <img src={l.flag} alt={l.label} width={56} height={56} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
