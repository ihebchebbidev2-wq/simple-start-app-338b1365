import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { fr } from "@/locales/fr";
import { ar } from "@/locales/ar";
import { en } from "@/locales/en";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
      ar: { translation: ar },
      en: { translation: en },
    },
    fallbackLng: "fr",
    supportedLngs: ["fr", "ar", "en"],
    interpolation: { escapeValue: false },
    lng: typeof window !== "undefined" ? localStorage.getItem("electrosmart_lang") || "fr" : "fr",
    detection: {
      order: ["localStorage"],
      caches: ["localStorage"],
      lookupLocalStorage: "electrosmart_lang",
    },
  });

export const setHtmlDir = (lang: string) => {
  const dir = lang === "ar" ? "rtl" : "ltr";
  document.documentElement.setAttribute("dir", dir);
  document.documentElement.setAttribute("lang", lang);
};

i18n.on("languageChanged", setHtmlDir);
setHtmlDir(i18n.language || "fr");

export default i18n;
