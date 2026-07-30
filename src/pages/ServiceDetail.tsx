import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/api-client";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";
import axios from "axios";
import Services from "./Services";
import { endpoints } from "@/api";
const ServiceDetail = () => {
  const { slug } = useParams<{ slug: string }>();
 const getServiceBySlug = async (slug:string) => {

  const res = await axios.get(
    `${endpoints.table("services")}?f[]=eq:slug:${slug}&single=strict`
  );

  return res.data.data;
};
  const { data: service, isLoading } = useQuery({
    queryKey: ["service-detail", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("slug", slug!)
        .eq("status", "active")
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
// const { data: service, isLoading } = useQuery({
//   queryKey: ["service-detail", slug],

//   queryFn: () => getServiceBySlug(slug!),

//   enabled: !!slug,
// });
  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="animate-pulse space-y-4 max-w-3xl mx-auto">
            <div className="h-8 bg-muted rounded w-1/2 mx-auto" />
            <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
          </div>
        </div>
      </PublicLayout>
    );
  }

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
      <SEOHead
        title={service.seo_title || `${service.title} — Nextzen Softech`}
        description={service.meta_description || service.title}
        keywords={`${service.title}, Nextzen Softech`}
      />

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
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide mx-auto">
          <div className="grid md:grid-cols-3 gap-12 items-start">
            <div className="md:col-span-2">
              {service.image && (
                <img src={service.image} alt={service.title} className="w-full h-64 object-cover rounded-xl mb-8" />
              )}
              <div
                className="prose prose-lg max-w-none text-foreground
                  prose-headings:text-foreground prose-p:text-muted-foreground
                  prose-a:text-primary prose-strong:text-foreground
                  prose-ul:text-muted-foreground prose-ol:text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: service.description || "" }}
              />
            </div>
            <div className="bg-card rounded-xl p-8 border border-border sticky top-24">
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
