import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const projects = [
  { title: "E-Commerce Platform", client: "TechVision Pvt Ltd", category: "Web Development", tech: ["React", "Node.js", "MongoDB"], desc: "A full-featured e-commerce platform with real-time inventory, payment integration, and admin dashboard." },
  { title: "Healthcare Mobile App", client: "MedCare Solutions", category: "Mobile App", tech: ["Flutter", "Firebase", "REST API"], desc: "Cross-platform mobile app for patient management, appointment booking, and telemedicine." },
  { title: "SaaS Analytics Dashboard", client: "DataStream Inc", category: "Web Application", tech: ["Next.js", "PostgreSQL", "AWS"], desc: "Real-time analytics dashboard with custom reporting, data visualization, and user management." },
  { title: "Restaurant Chain Website", client: "FoodHub Group", category: "Web Development", tech: ["WordPress", "WooCommerce", "SEO"], desc: "Multi-location restaurant website with online ordering, menu management, and SEO optimization." },
  { title: "Fitness Tracking App", client: "FitLife Corp", category: "Mobile App", tech: ["React Native", "Node.js", "MongoDB"], desc: "Fitness tracking mobile app with workout plans, progress tracking, and social features." },
  { title: "Real Estate Portal", client: "PropertyHub", category: "Web Application", tech: ["React", "Django", "PostgreSQL"], desc: "Property listing platform with advanced search, virtual tours, and agent management system." },
];

const Projects = () => {
  return (
    <PublicLayout>
      <SEOHead
        title="Our Projects — Nextzen Softech Portfolio"
        description="Explore our portfolio of successful web development, mobile app, and digital marketing projects delivered for clients worldwide."
        keywords="portfolio, web development projects, mobile app projects, Nextzen Softech work"
      />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
        </div>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, i) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="bg-card rounded-xl overflow-hidden card-hover border border-border group"
              >
                <div className="h-48 accent-gradient flex items-center justify-center">
                  <ExternalLink size={32} className="text-accent-foreground opacity-50 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-6">
                  <span className="text-xs font-medium text-accent uppercase">{project.category}</span>
                  <h3 className="font-display font-semibold text-lg mt-1 mb-1">{project.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">Client: {project.client}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">{project.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((t) => (
                      <span key={t} className="px-2 py-0.5 text-[10px] font-medium rounded bg-muted text-muted-foreground">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Projects;
