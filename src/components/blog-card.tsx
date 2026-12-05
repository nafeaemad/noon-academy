"use client";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { useLanguage } from "./language-provider";
import type { DbPostSummary } from "@/lib/use-public-data";

export function BlogCard({ p }: { p: DbPostSummary }) {
  const { isArabic, locale } = useLanguage();
  const Arrow = isArabic ? ArrowUpLeft : ArrowUpRight;
  const title = isArabic ? p.titleAr : p.titleEn;
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en", { year: "numeric", month: "long", day: "numeric" }).format(new Date(p.createdAt));
  return (
    <Link href={`/blog/${encodeURIComponent(p.slug)}`} className="blog-card">
      <div className="blog-card-cover">
        {p.coverImageUrl ? <img src={p.coverImageUrl} alt={title} loading="lazy" /> : <span className="blog-card-ph"><BookOpen size={34} /></span>}
      </div>
      <div className="blog-card-body">
        <small><Clock size={12} /> {date}</small>
        <h3>{title}</h3>
        <p>{isArabic ? p.excerptAr : p.excerptEn}</p>
        <span className="text-link">
          {isArabic ? "اقرأ المقال" : "Read article"} <Arrow size={15} />
        </span>
      </div>
    </Link>
  );
}
