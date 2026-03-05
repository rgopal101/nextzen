import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Globe, Code, Smartphone, Search, BarChart3, Palette, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const iconMap: Record<string, any> = { Globe, Code, Smartphone, Search, BarChart3, Palette, Megaphone };

const Services = () => {
  const { data: services = [], isLoading } = useQuery({
    queryKey: ["public-services"],
    queryFn: async () => {
      const { data } = await supabase.from("services").select("*").eq("status", "active").order("sort_order", { ascending: true });
      return data || [];
    },
  });

  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

  return (
    <PublicLayout>
      <SEOHead title="Our Services — Nextzen Softech" description="Explore our comprehensive digital services including web development, mobile apps, SEO, UI/UX design and digital marketing." keywords="web development services, mobile app development, SEO services" />

      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
          <div className="absolute bottom-10 left-20 w-96 h-96 bg-accent/20 rounded-full blur-[120px]" />
        </div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm font-medium mb-4">What We Do</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mt-2 mb-4">
              Our <span className="text-gradient">Services</span>
            </h1>
            <p className="text-primary-foreground/70 text-lg leading-relaxed">
              End-to-end digital solutions crafted to accelerate your business growth. From idea to execution, we deliver excellence.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section-padding">
        <div className="container-wide mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                  <div className="h-48 bg-muted rounded-lg mb-4" />
                  <div className="h-5 bg-muted rounded w-2/3 mb-3" />
                  <div className="h-4 bg-muted rounded w-full mb-2" />
                  <div className="h-4 bg-muted rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No services available yet.</p>
          ) : (
            <div className="space-y-20">
              {services.map((service: any, i: number) => {
                const IconComp = iconMap[service.icon] || Globe;
                const isEven = i % 2 === 1;
                const plainDesc = stripHtml(service.description || "");

                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className={`grid md:grid-cols-2 gap-8 md:gap-12 items-center ${isEven ? "md:direction-rtl" : ""}`}
                  >
                    {/* Image */}
                    <div className={`${isEven ? "md:order-2" : ""}`}>
                      <div className="relative group">
                        <div className="absolute -inset-2 bg-gradient-to-r from-accent/20 to-primary/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative overflow-hidden rounded-xl border border-border">
                          {service.image ? (
                            <img
                              src={service.image}
                              alt={service.title}
                              className="w-full h-64 md:h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-64 md:h-80 accent-gradient flex items-center justify-center">
                              <IconComp size={64} className="text-accent-foreground/50" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
                          <div className="absolute bottom-4 left-4">
                            <div className="w-12 h-12 rounded-lg accent-gradient flex items-center justify-center shadow-lg">
                              <IconComp size={22} className="text-accent-foreground" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className={`${isEven ? "md:order-1" : ""}`}>
                      <span className="text-accent text-xs font-semibold uppercase tracking-widest">
                        Service {String(i + 1).padStart(2, "0")}
                      </span>
                      <h2 className="font-display text-2xl md:text-3xl font-bold mt-2 mb-4">{service.title}</h2>
                      <p className="text-muted-foreground leading-relaxed mb-6">
                        {plainDesc.length > 250 ? plainDesc.substring(0, 250) + "..." : plainDesc}
                      </p>

                      {/* Feature highlights from description */}
                      <div className="grid grid-cols-2 gap-2 mb-6">
                        {extractFeatures(service.description || "").slice(0, 4).map((feature, fi) => (
                          <div key={fi} className="flex items-center gap-2 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                            <span className="text-muted-foreground">{feature}</span>
                          </div>
                        ))}
                      </div>

                      <Button variant="accent" size="lg" asChild>
                        <Link to={`/services/${service.slug}`}>
                          Learn More <ArrowRight size={16} />
                        </Link>
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Process Section */}
      <section className="section-padding bg-muted/40">
        <div className="container-wide mx-auto text-center">
          <span className="text-accent text-sm font-semibold uppercase tracking-wider">How We Work</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-12">Our Process</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Discovery", desc: "We understand your goals, audience, and requirements through detailed consultation." },
              { step: "02", title: "Planning", desc: "We create a roadmap with timelines, milestones, and deliverables tailored to your needs." },
              { step: "03", title: "Development", desc: "Our expert team builds your solution using modern technologies and best practices." },
              { step: "04", title: "Launch & Support", desc: "We deploy, test, and provide ongoing support to ensure continued success." },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative bg-card rounded-xl p-6 border border-border card-hover"
              >
                <div className="text-4xl font-display font-bold text-accent/20 mb-2">{item.step}</div>
                <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                {i < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 z-10">
                    <ArrowRight size={16} className="text-accent" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><div className="absolute top-10 right-20 w-64 h-64 bg-accent/40 rounded-full blur-[100px]" /></div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">Need a Custom Solution?</h2>
            <p className="text-primary-foreground/70 mb-8 max-w-md mx-auto">Let's discuss your requirements and build something extraordinary together.</p>
            <Button variant="hero" size="xl" asChild>
              <Link to="/contact">Get a Free Quote <ArrowRight size={20} /></Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
};

/** Extract list items from HTML content */
function extractFeatures(html: string): string[] {
  const liRegex = /<li[^>]*>(.*?)<\/li>/gi;
  const features: string[] = [];
  let match;
  while ((match = liRegex.exec(html)) !== null) {
    const text = match[1].replace(/<[^>]*>/g, "").trim();
    if (text) features.push(text);
  }
  return features;
}

export default Services;
