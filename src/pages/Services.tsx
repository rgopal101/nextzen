import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Globe, Code, Smartphone, Search, BarChart3, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const iconMap: Record<string, any> = { Globe, Code, Smartphone, Search, BarChart3, Palette };

const Services = () => {
  const { data: services = [] } = useQuery({
    queryKey: ["public-services"],
    queryFn: async () => {
      const { data } = await supabase.from("services").select("*").eq("status", "active").order("sort_order", { ascending: true });
      return data || [];
    },
  });

  return (
    <PublicLayout>
      <SEOHead title="Our Services — Nextzen Softech" description="Explore our comprehensive digital services." keywords="web development services, mobile app development, SEO services" />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" /></div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">Our Services</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">What We Offer</h1>
            <p className="text-primary-foreground/70 text-lg">Comprehensive digital solutions to take your business to the next level.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide mx-auto space-y-8">
          {services.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No services available yet.</p>
          ) : (
            services.map((service: any, i: number) => {
              const IconComp = iconMap[service.icon] || Globe;
              return (
                <motion.div key={service.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="bg-card rounded-xl p-8 card-hover border border-border grid md:grid-cols-[auto_1fr] gap-8 items-start">
                  <div className="w-16 h-16 rounded-xl accent-gradient flex items-center justify-center shrink-0">
                    <IconComp size={28} className="text-accent-foreground" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-xl mb-3">{service.title}</h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">{(service.description || "").replace(/<[^>]*>/g, "").substring(0, 200)}...</p>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/services/${service.slug}`}>Learn More <ArrowRight size={14} /></Link>
                    </Button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </section>

      <section className="hero-gradient relative overflow-hidden">
        <div className="container-wide mx-auto px-4 md:px-8 py-20 text-center relative z-10">
          <h2 className="font-display text-3xl font-bold text-primary-foreground mb-4">Need a Custom Solution?</h2>
          <p className="text-primary-foreground/70 mb-8 max-w-md mx-auto">Let's discuss your requirements and build something extraordinary together.</p>
          <Button variant="hero" size="xl" asChild>
            <Link to="/contact">Get a Free Quote <ArrowRight size={20} /></Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Services;
