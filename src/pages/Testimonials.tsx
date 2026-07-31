import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/api-client";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";
import axios from "axios";
const Testimonials = () => {
  const { data: testimonials = [],isLoading } = useQuery({
    queryKey: ["public-testimonials"],
    queryFn: async () => {
      const { data } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
      return data || [];

    //      const res = await axios.get(testimonials,
    //   {
    //     params: {
    //       sort: "created_at",
    //       order: "DESC",
    //     },
    //   }
    // );

    // return res.data.data || [];
    },
  });

  return (
    <PublicLayout>
      <SEOHead title="Client Testimonials — Nextzen Softech" description="Read what our clients say about working with Nextzen Softech." keywords="Nextzen Softech reviews, client testimonials" />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" /></div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">Testimonials</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">What Our Clients Say</h1>
            <p className="text-primary-foreground/70 text-lg">Real feedback from businesses we've helped grow.</p>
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
        className="rounded-xl border border-border bg-card p-7 animate-pulse"
      >
        <div className="mb-4 h-4 w-24 rounded bg-muted" />
        <div className="mb-2 h-4 w-full rounded bg-muted" />
        <div className="mb-2 h-4 w-5/6 rounded bg-muted" />
        <div className="mb-6 h-4 w-4/6 rounded bg-muted" />
        <div className="h-4 w-28 rounded bg-muted" />
        <div className="mt-2 h-3 w-20 rounded bg-muted" />
      </div>
    ))}
  </div>
) :
          testimonials.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No testimonials yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t: any, i: number) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="bg-card rounded-xl p-7 card-hover border border-border">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} size={16} className={j < t.rating ? "fill-accent text-accent" : "text-muted-foreground/30"} />
                    ))}
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-5 italic">"{t.review}"</p>
                  <div>
                    <div className="font-semibold text-sm">{t.client_name}</div>
                    {t.company && <div className="text-xs text-muted-foreground">{t.company}</div>}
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

export default Testimonials;
