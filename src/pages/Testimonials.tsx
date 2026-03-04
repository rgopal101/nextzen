import { motion } from "framer-motion";
import { Star } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const testimonials = [
  { name: "Rajesh Kumar", company: "TechVision Pvt Ltd", text: "Nextzen Softech delivered an outstanding e-commerce platform that exceeded our expectations. Their attention to detail and technical expertise is remarkable.", rating: 5 },
  { name: "Priya Sharma", company: "GreenLeaf Solutions", text: "The team at Nextzen transformed our digital presence completely. Our traffic increased by 300% within 3 months of their SEO work.", rating: 5 },
  { name: "Amit Patel", company: "CloudScale Inc", text: "Professional, reliable, and innovative. They built a complex web application for us that runs flawlessly. Highly recommended!", rating: 5 },
  { name: "Sneha Gupta", company: "DataFlow Systems", text: "From the initial consultation to the final delivery, the team was exceptional. Our mobile app has received outstanding feedback from users.", rating: 5 },
  { name: "Vikram Singh", company: "BrightPath Solutions", text: "Their digital marketing strategies helped us achieve a 5x ROI. The team is strategic, data-driven, and results-oriented.", rating: 4 },
  { name: "Ananya Roy", company: "InnovateTech Labs", text: "The UI/UX design they created for our SaaS product was phenomenal. User engagement increased by 200% after the redesign.", rating: 5 },
];

const Testimonials = () => {
  return (
    <PublicLayout>
      <SEOHead
        title="Client Testimonials — Nextzen Softech"
        description="Read what our clients say about working with Nextzen Softech. Real reviews from real businesses."
        keywords="Nextzen Softech reviews, client testimonials, digital agency reviews"
      />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
        </div>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card rounded-xl p-7 card-hover border border-border"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} size={16} className={j < t.rating ? "fill-accent text-accent" : "text-muted-foreground/30"} />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div>
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.company}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Testimonials;
