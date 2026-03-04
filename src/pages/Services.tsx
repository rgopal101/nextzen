import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Globe, Code, Smartphone, Search, BarChart3, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const allServices = [
  { icon: Globe, title: "Website Development", slug: "website-development", desc: "We build responsive, fast, and SEO-friendly websites tailored to your brand. From corporate sites to e-commerce platforms, we deliver solutions that drive engagement and conversions.", features: ["Custom Design", "Responsive Layout", "SEO Optimized", "CMS Integration"] },
  { icon: Code, title: "Web Application Development", slug: "web-application-development", desc: "Complex web applications built with modern frameworks. We create scalable, secure, and feature-rich applications that streamline your business operations.", features: ["React / Next.js", "RESTful APIs", "Cloud Deployment", "Real-time Features"] },
  { icon: Smartphone, title: "Mobile App Development", slug: "mobile-app-development", desc: "Native and cross-platform mobile apps for iOS and Android. We create intuitive mobile experiences that keep your users engaged on the go.", features: ["Flutter / React Native", "iOS & Android", "Push Notifications", "App Store Optimization"] },
  { icon: Search, title: "SEO Services", slug: "seo-services", desc: "Data-driven SEO strategies that improve your search rankings and drive organic traffic. We optimize every aspect of your online presence for maximum visibility.", features: ["On-Page SEO", "Technical SEO", "Link Building", "Local SEO"] },
  { icon: BarChart3, title: "Digital Marketing", slug: "digital-marketing", desc: "Full-funnel digital marketing campaigns that deliver measurable ROI. From social media to PPC, we create strategies that grow your business.", features: ["Social Media Marketing", "PPC Advertising", "Content Strategy", "Analytics & Reporting"] },
  { icon: Palette, title: "UI/UX Design", slug: "ui-ux-design", desc: "User-centered design that balances aesthetics with functionality. We create interfaces that are not only beautiful but also intuitive and conversion-optimized.", features: ["User Research", "Wireframing", "Prototyping", "Design Systems"] },
];

const Services = () => {
  return (
    <PublicLayout>
      <SEOHead
        title="Our Services — Nextzen Softech | Web, Mobile, SEO & Marketing"
        description="Explore our comprehensive digital services including website development, web applications, mobile apps, SEO, digital marketing, and UI/UX design."
        keywords="web development services, mobile app development, SEO services, digital marketing, UI/UX design"
      />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
        </div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">Our Services</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">
              What We Offer
            </h1>
            <p className="text-primary-foreground/70 text-lg">
              Comprehensive digital solutions to take your business to the next level.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide mx-auto space-y-8">
          {allServices.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl p-8 card-hover border border-border grid md:grid-cols-[auto_1fr] gap-8 items-start"
            >
              <div className="w-16 h-16 rounded-xl accent-gradient flex items-center justify-center shrink-0">
                <service.icon size={28} className="text-accent-foreground" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl mb-3">{service.title}</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">{service.desc}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {service.features.map((f) => (
                    <span key={f} className="px-3 py-1 text-xs font-medium rounded-full bg-muted text-muted-foreground border border-border">
                      {f}
                    </span>
                  ))}
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/services/${service.slug}`}>Learn More <ArrowRight size={14} /></Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="hero-gradient relative overflow-hidden">
        <div className="container-wide mx-auto px-4 md:px-8 py-20 text-center relative z-10">
          <h2 className="font-display text-3xl font-bold text-primary-foreground mb-4">Need a Custom Solution?</h2>
          <p className="text-primary-foreground/70 mb-8 max-w-md mx-auto">
            Let's discuss your requirements and build something extraordinary together.
          </p>
          <Button variant="hero" size="xl" asChild>
            <Link to="/contact">Get a Free Quote <ArrowRight size={20} /></Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Services;
