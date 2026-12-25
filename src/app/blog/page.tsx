import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { BlogFilterGrid } from "@/components/BlogFilterGrid";
import { NewsletterBar } from "@/components/NewsletterBar";
import { getPublishedArticles } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Blog",
    description:
      "Retours d'expérience sur les réseaux, la cybersécurité et le développement d'applications.",
    path: "/blog",
    image: "/images/articles/segmentation-reseau.jpg",
  });
}

export default async function BlogPage() {
  const articles = await getPublishedArticles();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          eyebrow="Blog"
          titleLead="Articles et"
          titleAccent="partages techniques."
          subtitle="Retours d'expérience sur les réseaux, la cybersécurité et le développement d'applications."
        />

        <section className="ds-section">
          <div className="ds-container">
            <BlogFilterGrid articles={articles} />
          </div>
        </section>

        <NewsletterBar />
      </main>

      <Footer />
    </div>
  );
}
