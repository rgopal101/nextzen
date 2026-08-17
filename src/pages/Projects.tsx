import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/api-client";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";
import axios from "axios";
const Projects = () => {
  const { data: projects = [],isLoading } = useQuery({
    queryKey: ["public-projects"],
    queryFn: async () => {
      const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
      return data || [];

    //       const res = await axios.get(projects, {
    //     params: {
    //       sort: "created_at",
    //       order: "DESC",
    //     }
    //   }
    // );

    // return res.data.data || [];
    },
  });

  return (
    <PublicLayout>
      <SEOHead title="Our Projects — Nextzen Softech Portfolio" description="Explore our portfolio of successful projects." keywords="portfolio, web development projects, Nextzen Softech" />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" /></div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">Portfolio</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">Our Projects</h1>
            <p className="text-primary-foreground/70 text-lg">Showcasing our best work across web, mobile, and digital marketing.</p>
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
        className="overflow-hidden rounded-xl border border-border bg-card animate-pulse"
      >
        {/* Image Skeleton */}
        <div className="h-48 bg-muted" />

        {/* Content Skeleton */}
        <div className="space-y-3 p-6">
          <div className="h-3 w-20 rounded bg-muted" />
          <div className="h-5 w-3/4 rounded bg-muted" />
          <div className="h-3 w-1/2 rounded bg-muted" />
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-5/6 rounded bg-muted" />
          <div className="flex gap-2 pt-2">
            <div className="h-6 w-16 rounded bg-muted" />
            <div className="h-6 w-16 rounded bg-muted" />
            <div className="h-6 w-16 rounded bg-muted" />
          </div>
        </div>
      </div>
    ))}
  </div>
) :
          projects.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No projects yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project: any, i: number) => (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="bg-card rounded-xl overflow-hidden card-hover border border-border group">
                  <div className="h-48 accent-gradient flex items-center justify-center">
                    {project.image ? (
                      <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                    ) : (
                      <ExternalLink size={32} className="text-accent-foreground opacity-50 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>
                  <div className="p-6">
                    {project.category && <span className="text-xs font-medium text-accent uppercase">{project.category}</span>}
                    <h3 className="font-display font-semibold text-lg mt-1 mb-1">{project.title}</h3>
                    {project.client_name && <p className="text-xs text-muted-foreground mb-3">Client: {project.client_name}</p>}
{project.description && (
  <div
    className="
      text-sm text-muted-foreground leading-relaxed mb-4
      [&_p]:mb-2
      [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:mb-2
      [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mb-2
      [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mb-2
      [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2
      [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-2
      [&_li]:mb-1
      break-words
    "
    dangerouslySetInnerHTML={{
      __html: project.description,
    }}
  />
)}
                    {project?.tech_used?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project?.tech_used?.map((t: string) => (
                          <span key={t} className="px-2 py-0.5 text-[10px] font-medium rounded bg-muted text-muted-foreground">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
};

export default Projects;
