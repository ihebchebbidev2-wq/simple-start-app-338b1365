import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94z" />
  </svg>
);
const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
  </svg>
);

export const Footer = () => {
  const { t } = useTranslation();
  const linkClass = "text-sm text-white/75 hover:text-white hover:underline underline-offset-4 transition-colors";

  return (
    <footer className="mt-16 sm:mt-24 bg-brand-deep text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Top: brand + phone CTA */}
        <div className="grid md:grid-cols-3 gap-8 mb-12 pb-12 border-b border-white/10">
          <div className="md:col-span-2">
            <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-brand-yellow mb-3">
              HamaElectroSat
            </div>
            <p className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug max-w-2xl">
              {t("footer.about")}
            </p>
          </div>
          <a
            href="tel:+21621669757"
            className="flex items-center gap-4 bg-brand-red hover:bg-brand-red/90 transition-colors rounded-lg px-5 py-4 self-start"
          >
            <div className="h-12 w-12 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Phone className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-white/80">{t("nav.contact") ?? "Contact"}</div>
              <div className="text-base font-extrabold tabular-nums">+216 21 669 757</div>
            </div>
          </a>
        </div>

        {/* Columns */}
        <div className="grid gap-10 sm:gap-12 grid-cols-2 md:grid-cols-4 mb-12">
          <div>
            <h4 className="text-[10px] font-bold tracking-[0.22em] uppercase text-brand-yellow mb-5">
              {t("footer.quickLinks")}
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/shop" className={linkClass}>{t("nav.shop")}</Link></li>
              <li><Link to="/category/iptv" className={linkClass}>{t("categories.iptv")}</Link></li>
              <li><Link to="/category/bein" className={linkClass}>{t("categories.bein")}</Link></li>
              <li><Link to="/category/android" className={linkClass}>{t("categories.android")}</Link></li>
              <li><Link to="/blog" className={linkClass}>{t("nav.blog") ?? "Blog"}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.22em] uppercase text-brand-yellow mb-5">
              {t("footer.customerService")}
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/contact" className={linkClass}>{t("footer.contact")}</Link></li>
              <li><Link to="/about" className={linkClass}>{t("nav.about")}</Link></li>
              <li><Link to="/shipping" className={linkClass}>{t("footer.shipping")}</Link></li>
              <li><Link to="/faq" className={linkClass}>{t("footer.faq")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.22em] uppercase text-brand-yellow mb-5">
              {t("footer.contact")}
            </h4>
            <ul className="space-y-2.5">
              <li className="flex items-start gap-2.5 text-sm text-white/75">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-brand-yellow" strokeWidth={1.75} />
                <span>Avenue Habib Bourguiba, Tunis 1000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-yellow" strokeWidth={1.75} />
                <a href="mailto:contact@hamaelectrosat.tn" className={`${linkClass} break-all`}>contact@hamaelectrosat.tn</a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-brand-yellow" strokeWidth={1.75} />
                <span className="text-sm text-white/75">WhatsApp 7j/7</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.22em] uppercase text-brand-yellow mb-5">
              {t("footer.followUs")}
            </h4>
            <div className="flex gap-2 mb-5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="h-10 w-10 rounded-full bg-brand-blue hover:bg-brand-blue-deep inline-flex items-center justify-center transition-colors"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="h-10 w-10 rounded-full bg-brand-magenta hover:opacity-90 inline-flex items-center justify-center transition-colors"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href="https://wa.me/21621669757"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="h-10 w-10 rounded-full bg-success hover:opacity-90 inline-flex items-center justify-center transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              {t("trust.support.desc")}
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center text-xs text-white/55">
          <p>© {new Date().getFullYear()} HamaElectroSat. {t("footer.rights")}.</p>
          <div className="flex gap-6">
            <span>{t("footer.terms")}</span>
            <span>{t("footer.privacy")}</span>
            <span>PAIEMENT SÉCURISÉ · CASH À LA LIVRAISON</span>
          </div>
        </div>

        <div className="mt-5 pt-5 border-t border-white/5 text-center text-[11px] text-white/50">
          Developed by{" "}
          <a href="http://ihebchebbi.pro/" target="_blank" rel="noopener noreferrer" className="hover:text-white underline-offset-4 hover:underline">
            IHEB CHEBBI
          </a>
        </div>
      </div>
    </footer>
  );
};
