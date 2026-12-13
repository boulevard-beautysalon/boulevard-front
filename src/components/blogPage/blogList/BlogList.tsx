"use client";
import { useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Container from "@/components/shared/container/Container";
import { BlogPost } from "@/types/blogPost";
import BlogCard from "./BlogCard";
import BlogCategoryFilter from "./BlogCategoryFilter";
import Pagination from "@/components/shared/pagination/Pagination";
import * as motion from "motion/react-client";
import { fadeInAnimation } from "@/utils/animationVariants";
import { useBlogArticlesPerPage } from "@/hooks/useBlogArticlesPerPage";
import {
  BLOG_CATEGORY_PARAM,
  getBlogCategory,
} from "@/constants/blogCategories";

interface BlogListProps {
  blogPosts: BlogPost[];
}

export default function BlogList({ blogPosts }: BlogListProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const itemsPerPage = useBlogArticlesPerPage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const requested = searchParams.get(BLOG_CATEGORY_PARAM);
  const activeCategory = getBlogCategory(requested)?.value ?? null;

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    for (const post of blogPosts || []) {
      if (post.category)
        result[post.category] = (result[post.category] || 0) + 1;
    }
    return result;
  }, [blogPosts]);

  const visiblePosts = useMemo(
    () =>
      activeCategory
        ? (blogPosts || []).filter((post) => post.category === activeCategory)
        : blogPosts || [],
    [blogPosts, activeCategory],
  );

  if (!blogPosts || !blogPosts?.length) return null;

  const handleCategoryChange = (value: string | null) => {
    // A new rubric starts again at page 1.
    const params = new URLSearchParams();
    if (value) params.set(BLOG_CATEGORY_PARAM, value);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <section ref={sectionRef} className="pb-25 lg:pb-[125px] scroll-mt-14">
      <Container className="relative">
        <BlogCategoryFilter
          active={activeCategory}
          counts={counts}
          total={blogPosts.length}
          onChange={handleCategoryChange}
        />
        <Pagination
          key={activeCategory ?? "all"}
          items={visiblePosts}
          useItemsPerPage={() => itemsPerPage}
          scrollTargetRef={sectionRef}
          renderItems={(currentItems) => (
            <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-6 md:gap-[29px]">
              {currentItems.map((post) => (
                <motion.li
                  initial="hidden"
                  whileInView="visible"
                  exit="exit"
                  viewport={{ once: true, amount: 0.1 }}
                  variants={fadeInAnimation({ y: 20 })}
                  key={`${post?.slug}`}
                  className="sm:w-[calc(50%-12px)] md:w-[calc(50%-14.5px)] lg:w-[calc(33.33%-19.33px)] h-auto"
                >
                  <BlogCard post={post} />
                </motion.li>
              ))}
            </ul>
          )}
        />
      </Container>
    </section>
  );
}
