import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const serviceData: Record<string, { title: string; description: string; features: string[]; seoTitle: string; metaDescription: string }> = {
  "website-development": {
    title: "Website Development",
    description: "We create stunning, high-performance websites tailored to your business needs. From corporate sites to e-commerce platforms, our websites are built with modern technologies for speed, security, and scalability.",
    features: ["Custom responsive design", "SEO-optimized structure", "Fast loading performance", "CMS integration", "SSL security", "Analytics setup", "Mobile-first approach", "Cross-browser compatibility"],
    seoTitle: "Website Development Services — Nextzen Softech",
    metaDescription: "Professional website development services. Custom, responsive, SEO-optimized websites built with modern technologies.",
  },
  "web-application-development": {
    title: "Web Application Development",
    description: "We build scalable, secure web applications using cutting-edge frameworks. Our solutions handle everything from simple dashboards to complex enterprise platforms with real-time functionality.",
    features: ["React & Node.js stack", "Real-time features", "API development", "Database design", "Cloud deployment", "Security best practices", "Scalable architecture", "CI/CD pipelines"],
    seoTitle: "Web Application Development — Nextzen Softech",
    metaDescription: "Custom web application development with modern frameworks. Scalable, secure, and high-performance solutions.",
  },
  "mobile-app-development": {
    title: "Mobile App Development",
    description: "We develop native and cross-platform mobile applications for iOS and Android. Our apps deliver exceptional user experiences with smooth performance and intuitive interfaces.",
    features: ["Flutter & React Native", "iOS & Android", "Push notifications", "Offline support", "App Store optimization", "Analytics integration", "API integration", "Maintenance & updates"],
    seoTitle: "Mobile App Development — Nextzen Softech",
    metaDescription: "Expert mobile app development for iOS and Android. Native and cross-platform solutions with Flutter and React Native.",
  },
  "seo-services": {
    title: "SEO Services",
    description: "Our data-driven SEO strategies boost your website rankings and drive organic traffic. We analyze, optimize, and monitor your site's performance to deliver measurable results.",
    features: ["Technical SEO audit", "Keyword research", "On-page optimization", "Link building", "Content strategy", "Local SEO", "Analytics & reporting", "Competitor analysis"],
    seoTitle: "SEO Services — Nextzen Softech",
    metaDescription: "Professional SEO services to boost your search rankings. Data-driven strategies for sustainable organic growth.",
  },
  "digital-marketing": {
    title: "Digital Marketing",
    description: "Full-funnel digital marketing campaigns that deliver measurable ROI. From social media to PPC, we create strategies that connect your brand with the right audience.",
    features: ["Social media marketing", "Google Ads / PPC", "Email marketing", "Content marketing", "Conversion optimization", "Campaign analytics", "Brand strategy", "Lead generation"],
    seoTitle: "Digital Marketing Services — Nextzen Softech",
    metaDescription: "Comprehensive digital marketing services. Social media, PPC, content marketing, and lead generation strategies.",
  },
  "ui-ux-design": {
    title: "UI/UX Design",
    description: "We design beautiful, intuitive interfaces that delight users and drive conversions. Our design process is user-centered, research-backed, and focused on creating memorable experiences.",
    features: ["User research", "Wireframing", "Prototyping", "Visual design", "Design systems", "Usability testing", "Responsive design", "Brand identity"],
    seoTitle: "UI/UX Design Services — Nextzen Softech",
    metaDescription: "Expert UI/UX design services. User-centered design that improves engagement, conversions, and user satisfaction.",
  },
};

const ServiceDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const service = slug ? serviceData[slug] : null;

  if (!service) {
    return (
      <PublicLayout>
        <div className="container-wide mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-3xl font-bold mb-4">Service Not Found</h1>
          <Button variant="accent" asChild><Link to="/services">View All Services</Link></Button>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <SEOHead title={service.seoTitle} description={service.metaDescription} keywords={`${service.title}, Nextzen Softech`} />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
        </div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <Link to="/services" className="inline-flex items-center gap-1 text-accent text-sm font-medium mb-4 hover:underline">
              <ArrowLeft size={14} /> Back to Services
            </Link>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">{service.title}</h1>
            <p className="text-primary-foreground/70 text-lg">{service.description}</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="font-display text-2xl font-bold mb-6">What's Included</h2>
              <div className="space-y-3">
                {service.features.map(f => (
                  <div key={f} className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
                    <CheckCircle size={18} className="text-accent shrink-0" />
                    <span className="text-sm font-medium">{f}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-card rounded-xl p-8 border border-border">
              <h3 className="font-display font-bold text-xl mb-4">Get a Free Quote</h3>
              <p className="text-sm text-muted-foreground mb-6">Interested in this service? Let's discuss your project requirements.</p>
              <Button variant="accent" size="lg" asChild className="w-full">
                <Link to="/contact">Contact Us <ArrowRight size={16} /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default ServiceDetail;
