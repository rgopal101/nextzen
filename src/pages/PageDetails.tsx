import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import PublicLayout from "@/components/PublicLayout";
import SEOHead from "@/components/SEOHead";
import axios from "axios";
import { pages } from "@/api";
const PageDetails = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: page, isLoading, error } = useQuery({
    queryKey: ["page", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pages")
        .select("*")
        .eq("slug", slug!)
        .eq("status", "published")
        .single();
      if (error) throw error;
      return data;

    //     const res = await axios.get(
    //   `${pages}/${slug}`,
    //   {
    //     params:{
    //       status:"published"
    //     }
    //   }
    // );

    // return res.data.data;
    },
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="animate-pulse space-y-4 max-w-3xl mx-auto">
            <div className="h-8 bg-muted rounded w-1/2 mx-auto" />
            <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
            <div className="h-4 bg-muted rounded w-2/3 mx-auto" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !page) {
    return (
      <PublicLayout>
        <SEOHead title="Page Not Found" description="The page you are looking for does not exist." />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Page Not Found</h1>
          <p className="text-muted-foreground">The page you are looking for does not exist or has been removed.</p>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <SEOHead
        title={page.seo_title || page.title}
        description={page.meta_description || `${page.title} - Nextzen Softech`}
        ogImage={page.featured_image || undefined}
      />
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        {page.featured_image && (
          <img
            src={page.featured_image}
            alt={page.title}
            className="w-full h-64 md:h-80 object-cover rounded-xl mb-8"
          />
        )}
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{page.title}</h1>
        <div
          className="prose prose-lg max-w-none text-foreground
            prose-headings:text-foreground prose-p:text-muted-foreground
            prose-a:text-primary prose-strong:text-foreground
            prose-ul:text-muted-foreground prose-ol:text-muted-foreground
            prose-blockquote:border-primary prose-blockquote:text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: page.content || "" }}
        />
      </div>
    </PublicLayout>
  );
};

export default PageDetails;
