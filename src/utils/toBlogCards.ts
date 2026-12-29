import type { BlogCardPost, BlogPost } from "@/types/blogPost";
import { calculateReadingTime } from "@/utils/calculateReadingTime";

/** Drops article texts before posts are passed to client components. */
export function toBlogCards(posts: BlogPost[] | null | undefined): BlogCardPost[] {
  return (posts ?? []).map((post) => ({
    language: post.language,
    translation: post.translation,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    heroTitle: post.heroTitle,
    heroDescription: post.heroDescription,
    category: post.category,
    heroDesktopImage: post.heroDesktopImage,
    heroMobileImage: post.heroMobileImage,
    slug: post.slug,
    readingTime: calculateReadingTime({ ...post, content: post.content ?? [] }),
  }));
}
