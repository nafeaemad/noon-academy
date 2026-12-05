"use client";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { useLanguage } from "./language-provider";
import { PageHero } from "./page-hero";
import { BlogCard } from "./blog-card";

type PostSummary = {
  id: number;
  slug: string;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  coverImageUrl: string | null;
  createdAt: string;
};

export function BlogPage() {
  const { isArabic } = useLanguage();
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts", { cache: "no-store" })
      .then((r) => r.json())
      .then((rows) => setPosts(Array.isArray(rows) ? rows : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <PageHero
        contentKey="blog-hero"
        label={{ ar: "مدونة نون", en: "LEARNING JOURNAL" }}
        title={{ ar: "معرفة تعينك في رحلتك", en: "Guidance for your Quran journey" }}
        description={{
          ar: "مقالات عربية وإنجليزية عن التلاوة والتجويد والحفظ وتعليم الأطفال.",
          en: "Thoughtful articles on recitation, Tajweed, memorization, and teaching children.",
        }}
      />
      <section className="page-content">
        <div className="container">
          {loading ? (
            <div className="admin-empty">{isArabic ? "جاري التحميل..." : "Loading..."}</div>
          ) : posts.length === 0 ? (
            <div className="empty-reviews">
              <BookOpen />
              <h3>{isArabic ? "المقالات قيد الإعداد" : "Articles are on their way"}</h3>
              <p>
                {isArabic
                  ? "ستُنشر المقالات بعد مراجعتها علميًا ولغويًا. لا يوجد محتوى تجريبي منشور كأنه حقيقي."
                  : "Every article will be reviewed for accuracy and clarity before publication."}
              </p>
            </div>
          ) : (
            <div className="blog-grid">
              {posts.map((p) => (
                <BlogCard p={p} key={p.id} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
