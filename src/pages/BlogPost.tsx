import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";
import { posts } from "@/api";
import axios from "axios";
const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: post, isLoading, error } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("slug", slug!)
        .eq("status", "published")
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
// const { data: post } = useQuery({
//   queryKey:["blog-post", slug],

//   queryFn: async()=>{

//     const res = await axios.get(
//       `${posts}/${slug}`,
//       {
//         params:{
//           status:"published"
//         }
//       }
//     );

//     return res.data.data;
//   },

//   enabled:!!slug
// });
  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-20">
          <div className="animate-pulse space-y-4 max-w-3xl mx-auto">
            <div className="h-8 bg-muted rounded w-1/2" />
            <div className="h-4 bg-muted rounded w-1/4" />
            <div className="h-64 bg-muted rounded" />
            <div className="h-4 bg-muted rounded w-full" />
            <div className="h-4 bg-muted rounded w-3/4" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !post) {
    return (
      <PublicLayout>
        <SEOHead title="Post Not Found" description="The blog post you are looking for does not exist." />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Post Not Found</h1>
          <p className="text-muted-foreground mb-8">The blog post you are looking for does not exist or has been removed.</p>
          <Link to="/blog" className="text-accent hover:underline inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Back to Blog
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <SEOHead
        title={post.seo_title || `${post.title} — Nextzen Softech`}
        description={post.meta_description || post.title}
        ogImage={post.featured_image || undefined}
      />

      <article className="container mx-auto px-4 py-16 max-w-4xl">
        <Link to="/blog" className="text-accent hover:underline inline-flex items-center gap-2 mb-8">
          <ArrowLeft size={16} /> Back to Blog
        </Link>

        {post.featured_image && (
          <img
            src={post.featured_image}
            alt={post.title}
            className="w-full h-64 md:h-96 object-cover rounded-xl mb-8"
          />
        )}

        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4">
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={14} />
            {new Date(post.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </span>
          {post.category && (
            <Badge variant="secondary">{post.category}</Badge>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{post.title}</h1>

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <Tag size={14} className="text-muted-foreground" />
            {post.tags.map((tag: string) => (
              <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
            ))}
          </div>
        )}

        <div
          className="prose prose-lg max-w-none text-foreground
            prose-headings:text-foreground prose-p:text-muted-foreground
            prose-a:text-primary prose-strong:text-foreground
            prose-ul:text-muted-foreground prose-ol:text-muted-foreground
            prose-blockquote:border-primary prose-blockquote:text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: post.content || "" }}
        />
      </article>
    </PublicLayout>
  );
};

export default BlogPost;
