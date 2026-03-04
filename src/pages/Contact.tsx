import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const Contact = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({ title: "Message Sent!", description: "We'll get back to you within 24 hours." });
      (e.target as HTMLFormElement).reset();
    }, 1000);
  };

  return (
    <PublicLayout>
      <SEOHead
        title="Contact Nextzen Softech — Get a Free Quote"
        description="Get in touch with Nextzen Softech for your web development, mobile app, SEO, or digital marketing project. Free consultation available."
        keywords="contact Nextzen Softech, get a quote, web development inquiry"
      />

      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
        </div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">Contact Us</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">Get In Touch</h1>
            <p className="text-primary-foreground/70 text-lg">Have a project in mind? Let's talk about it.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide mx-auto">
          <div className="grid lg:grid-cols-[1fr_400px] gap-10">
            {/* Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl p-8 border border-border"
            >
              <h2 className="font-display font-bold text-xl mb-6">Send Us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Name *</label>
                    <Input placeholder="Your name" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Email *</label>
                    <Input type="email" placeholder="your@email.com" required />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Phone</label>
                    <Input type="tel" placeholder="+91-000-000-0000" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Subject *</label>
                    <Input placeholder="Project inquiry" required />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Message *</label>
                  <Textarea placeholder="Tell us about your project..." rows={5} required />
                </div>
                <Button variant="accent" size="lg" type="submit" disabled={loading}>
                  {loading ? "Sending..." : "Send Message"} <Send size={16} />
                </Button>
              </form>
            </motion.div>

            {/* Info */}
            <div className="space-y-6">
              {[
                { icon: MapPin, title: "Office Address", text: "Nextzen Softech, Digital Hub, India" },
                { icon: Mail, title: "Email Us", text: "info@nextzensoftech.com" },
                { icon: Phone, title: "Call Us", text: "+91-000-000-0000" },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="bg-card rounded-xl p-6 border border-border flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg accent-gradient flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-sm">{title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{text}</p>
                  </div>
                </div>
              ))}

              {/* Social Links */}
              <div className="bg-card rounded-xl p-6 border border-border">
                <h3 className="font-display font-semibold text-sm mb-3">Follow Us</h3>
                <div className="flex gap-3">
                  {[
                    { icon: Facebook, href: "#" },
                    { icon: Instagram, href: "#" },
                    { icon: Linkedin, href: "#" },
                    { icon: Twitter, href: "#" },
                    { icon: Youtube, href: "#" },
                  ].map(({ icon: Icon, href }, i) => (
                    <a key={i} href={href} className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors" aria-label="Social">
                      <Icon size={16} />
                    </a>
                  ))}
                </div>
              </div>
              {/* Map placeholder */}
              <div className="bg-card rounded-xl overflow-hidden border border-border h-64">
                <iframe
                  title="Office Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.234567890!2d72.571362!3d23.022505!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDAxJzIxLjAiTiA3MsKwMzQnMTYuOSJF!5e0!3m2!1sen!2sin!4v1234567890"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Contact;
