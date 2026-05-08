import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import iconCheck from "@/assets/icon-check.png";

const OrderConfirmation = () => {
  const { t } = useTranslation();
  const { id } = useParams();

  return (
    <Layout>
      <SEO title={`${t("checkout.success")} — HamaElectroSat`} description={t("checkout.successDesc")} />
      <section className="container mx-auto px-4 py-20 text-center max-w-xl">
        <img src={iconCheck} alt="" width={96} height={96} className="h-24 w-24 mx-auto mb-6 animate-float" />
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3">{t("checkout.success")}</h1>
        <p className="text-muted-foreground mb-6">{t("checkout.successDesc")}</p>
        <div className="inline-block bg-card border border-border rounded-2xl px-6 py-4 mb-8">
          <div className="text-xs text-muted-foreground uppercase tracking-wide">{t("checkout.orderNumber")}</div>
          <div className="text-xl font-bold text-gradient-brand">{id}</div>
        </div>
        <div>
          <Link to="/" className="inline-block px-6 py-3 rounded-full bg-gradient-cta text-white font-semibold">{t("checkout.backHome")}</Link>
        </div>
      </section>
    </Layout>
  );
};
export default OrderConfirmation;
