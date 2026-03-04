import { motion } from "framer-motion";
import { Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const posts = [
  { slug: "web-development-trends-2026", title: "Top Web Development Trends in 2026", excerpt: "Explore the latest trends shaping web development, from AI-powered tools to edge computing.", date: "Feb 28, 2026", category: "Web Development" },
  { slug: "seo-best-practices", title: "SEO Best Practices for Small Businesses", excerpt: "A comprehensive guide to improving your search engine rankings and driving organic traffic.", date: "Feb 20, 2026", category: "SEO" },
  { slug: "mobile-app-development-guide", title: "The Complete Mobile App Development Guide", excerpt: "Everything you need to know about building a successful mobile app from ideation to launch.", date: "Feb 15, 2026", category: "Mobile Development" },
  { slug: "digital-marketing-roi", title: "Maximizing Your Digital Marketing ROI", excerpt: "Proven strategies to get the most out of your digital marketing budget.", date: "Feb 10, 2026", category: "Digital Marketing" },
  { slug: "ui-ux-design-principles", title: "Essential UI/UX Design Principles", excerpt: "Key design principles that create intuitive and engaging user experiences.", date: "Feb 5, 2026", category: "Design" },
  { slug: "cloud-computing-benefits", title: "Cloud Computing Benefits for Startups", excerpt: "How cloud infrastructure can help startups scale faster and reduce costs.", date: "Jan 30, 2026", category: "Technology" },
];

const Blog = () => {
  return (
    <PublicLayout>
      <SEOHead
        title="Blog — Nextzen Softech | Tech Insights & Digital Tips"
        description="Read our latest articles on web development, SEO, digital marketing, mobile apps, and technology trends."
        keywords="tech blog, web development blog, SEO tips, digital marketing insights"
      />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
        </div>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, i) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="bg-card rounded-xl overflow-hidden card-hover border border-border group"
              >
                <div className="h-44 hero-gradient flex items-center justify-center">
                  <span className="text-primary-foreground/40 text-xs font-medium uppercase tracking-widest">{post.category}</span>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                    <Calendar size={12} />
                    <span>{post.date}</span>
                  </div>
                  <h2 className="font-display font-semibold text-lg mb-2 group-hover:text-accent transition-colors">{post.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">{post.excerpt}</p>
                  <Link to={`/blog/${post.slug}`} className="text-sm font-medium text-accent flex items-center gap-1 hover:gap-2 transition-all">
                    Read More <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Blog;
