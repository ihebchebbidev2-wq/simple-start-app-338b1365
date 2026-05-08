import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { articles } from "@/data/blog";

const Blog = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  return (
    <Layout>
      <SEO title={`${t("blog.title")} — HamaElectroSat`} description={t("blog.subtitle")} />
      <section className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-14">
          <h1 className="text-3xl md:text-5xl font-extrabold">{t("blog.title")}</h1>
          <p className="mt-3 text-primary-foreground/80 max-w-2xl">{t("blog.subtitle")}</p>
        </div>
      </section>
      <section className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((a) => (
            <Link key={a.slug} to={`/blog/${a.slug}`} className="group bg-card border border-border rounded-2xl overflow-hidden hover-lift">
              <div className="aspect-video overflow-hidden">
                <img src={a.cover} alt={a.title[lang]} width={1536} height={864} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-semibold text-accent uppercase tracking-wide">{a.category[lang]}</span>
                  <span>·</span>
                  <span>{a.readingMinutes} {t("blog.readingTime")}</span>
                </div>
                <h2 className="mt-2 font-bold text-lg leading-snug group-hover:text-accent transition-smooth line-clamp-2">{a.title[lang]}</h2>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{a.excerpt[lang]}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
};
export default Blog;
