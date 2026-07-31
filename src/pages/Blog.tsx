import { motion } from "framer-motion";
import { Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/api-client";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";
import axios from "axios";
const Blog = () => {
  const { data: posts = [],isLoading } = useQuery({
    queryKey: ["public-posts"],
    queryFn: async () => {
      const { data } = await supabase.from("posts").select("*").eq("status", "published").order("created_at", { ascending: false });
      return data || [];
    //      const res = await axios.get(posts,
    //   {
    //     params:{
    //       status:"published",
    //       sort:"created_at",
    //       order:"DESC",
    //       limit:3
    //     }
    //   }
    // );

    // return res.data.data || [];
    },
  });

  return (
    <PublicLayout>
      <SEOHead title="Blog — Nextzen Softech | Tech Insights & Digital Tips" description="Read our latest articles on web development, SEO, digital marketing, and technology trends." keywords="tech blog, web development blog, SEO tips" />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" /></div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">Blog</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">Insights & Articles</h1>
            <p className="text-primary-foreground/70 text-lg">Latest thoughts on technology, design, and digital strategy.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide mx-auto">
             {isLoading ? (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-[380px] rounded-xl bg-muted animate-pulse"
          />
        ))}
      </div>
    ) : 
          posts.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No blog posts yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post: any, i: number) => (
                <Link to={`/blog/${(post as any).slug || post.id}`} key={post.id}>
                  <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="bg-card rounded-xl overflow-hidden card-hover border border-border group">
                    <div className="h-44 hero-gradient flex items-center justify-center">
                      {post.featured_image ? (
                        <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-primary-foreground/40 text-xs font-medium uppercase tracking-widest">{post.category || "Blog"}</span>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                        <Calendar size={12} />
                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                        {post.category && <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">{post.category}</span>}
                      </div>
                      <h2 className="font-display font-semibold text-lg mb-2 group-hover:text-accent transition-colors">{post.title}</h2>
                      {post.meta_description && <p className="text-sm text-muted-foreground leading-relaxed mb-4">{post.meta_description}</p>}
                      <span className="text-accent text-sm font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                        Read More <ArrowRight size={14} />
                      </span>
                    </div>
                  </motion.article>
                </Link>
              ))}
            </div>
          )}
        
        </div>
      </section>
    </PublicLayout>
  );
};

export default Blog;
