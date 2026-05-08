export const formatTND = (amount: number, lang = "fr") => {
  const fixed = amount.toFixed(3);
  const map: Record<string, string> = { fr: "TND", en: "TND", ar: "د.ت" };
  return `${fixed} ${map[lang] || "TND"}`;
};
