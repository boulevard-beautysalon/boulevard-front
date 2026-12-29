import Container from "@/components/shared/container/Container";
import SectionTitle from "@/components/shared/titles/SectionTitle";
import RecommendedPostsSlider from "./RecommendedPostsSlider";
import { BlogCardPost } from "@/types/blogPost";
import { postT } from "@/utils/blogPostLang";

interface RecommendedPostsMobileProps {
  posts: BlogCardPost[];
  uniqueKey: string;
}

export default function RecommendedPostsMobile({
  posts,
  uniqueKey,
}: RecommendedPostsMobileProps) {
  if (!posts || !posts?.length) return null;

  return (
    <section className="py-25">
      <Container>
        <SectionTitle className="mb-8">{postT(posts[0]!).blog.readAlso}</SectionTitle>
        <RecommendedPostsSlider posts={posts} uniqueKey={uniqueKey} />
      </Container>
    </section>
  );
}
