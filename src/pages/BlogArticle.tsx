import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { articles, getArticle } from "@/data/blog";

const renderMarkdown = (md: string) => {
  // Minimal MD: ## headings and **bold** and paragraphs
  return md.split(/\n{2,}/).map((block, i) => {
    if (block.startsWith("## ")) {
      return <h2 key={i} className="text-2xl font-bold mt-8 mb-3">{block.slice(3)}</h2>;
    }
    const html = block
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");
    return <p key={i} className="text-base leading-relaxed text-foreground/90 mb-4" dangerouslySetInnerHTML={{ __html: html }} />;
  });
};

const BlogArticle = () => {
  const { slug } = useParams();
  const article = getArticle(slug || "");
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  if (!article) return <Layout><div className="container mx-auto px-4 py-20 text-center">404</div></Layout>;

  const related = articles.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <Layout>
      <SEO
        title={`${article.title[lang]} — HamaElectroSat`}
        description={article.excerpt[lang]}
        image={article.cover}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title[lang],
          image: [article.cover],
          datePublished: article.date,
          author: { "@type": "Organization", name: "HamaElectroSat" },
        }}
      />
      <article className="container mx-auto px-4 py-10 max-w-3xl">
        <Link to="/blog" className="text-sm text-accent hover:underline">← {t("blog.backToBlog")}</Link>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold text-accent uppercase tracking-wide">{article.category[lang]}</span>
          <span>·</span>
          <span>{article.readingMinutes} {t("blog.readingTime")}</span>
        </div>
        <h1 className="mt-3 text-3xl md:text-4xl font-extrabold leading-tight">{article.title[lang]}</h1>
        <div className="mt-6 rounded-3xl overflow-hidden">
          <img src={article.cover} alt={article.title[lang]} width={1536} height={864} className="w-full h-auto" fetchPriority="high" />
        </div>
        <div className="mt-8 prose-base">{renderMarkdown(article.content[lang])}</div>
      </article>
      <section className="container mx-auto px-4 py-12 max-w-5xl">
        <h2 className="text-2xl font-bold mb-6">{t("blog.relatedArticles")}</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {related.map((a) => (
            <Link key={a.slug} to={`/blog/${a.slug}`} className="group bg-card border border-border rounded-2xl overflow-hidden hover-lift">
              <div className="aspect-video overflow-hidden">
                <img src={a.cover} alt={a.title[lang]} width={1536} height={864} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
              </div>
              <div className="p-4">
                <h3 className="font-bold leading-snug group-hover:text-accent transition-smooth line-clamp-2">{a.title[lang]}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
};
export default BlogArticle;
