import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Code, Smartphone, Search, BarChart3, Palette, Globe, Star, CheckCircle, Users, Briefcase, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback } from "react";

const iconMap: Record<string, any> = { Globe, Code, Smartphone, Search, BarChart3, Palette };

const stats = [
  { value: "200+", label: "Projects Completed" },
  { value: "50+", label: "Happy Clients" },
  { value: "5+", label: "Years Experience" },
  { value: "15+", label: "Team Members" },
];

const techStack = [
  { name: "React", icon: "⚛️" },
  { name: "Next.js", icon: "▲" },
  { name: "Node.js", icon: "🟢" },
  { name: "TypeScript", icon: "🔷" },
  { name: "Flutter", icon: "💙" },
  { name: "AWS", icon: "☁️" },
  { name: "MongoDB", icon: "🍃" },
  { name: "PostgreSQL", icon: "🐘" },
  { name: "Figma", icon: "🎨" },
  { name: "Tailwind CSS", icon: "🌊" },
  { name: "Python", icon: "🐍" },
  { name: "WordPress", icon: "📝" },
  { name: "Firebase", icon: "🔥" },
  { name: "Docker", icon: "🐳" },
  { name: "Git", icon: "🔀" },
  { name: "GraphQL", icon: "◆" },
];

const MobileSlider = ({ children, itemCount }: { children: React.ReactNode[]; itemCount: number }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" });
  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <>
      {/* Mobile slider */}
      <div className="md:hidden">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex items-stretch gap-4">
            {children.map((child, i) => (
              <div key={i} className="flex-[0_0_85%] min-w-0 h-auto [&>*]:h-full">{child}</div>
            ))}
          </div>
        </div>
        {itemCount > 1 && (
          <div className="flex justify-center gap-3 mt-4">
            <button onClick={scrollPrev} className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors"><ChevronLeft size={16} /></button>
            <button onClick={scrollNext} className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors"><ChevronRight size={16} /></button>
          </div>
        )}
      </div>
      {/* Desktop grid passed via caller */}
    </>
  );
};

const Index = () => {
  const { data: services = [] } = useQuery({
    queryKey: ["home-services"],
    queryFn: async () => {
      const { data } = await supabase.from("services").select("*").eq("status", "active").order("sort_order").limit(6);
      return data || [];
    },
  });

  const { data: testimonials = [] } = useQuery({
    queryKey: ["home-testimonials"],
    queryFn: async () => {
      const { data } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false }).limit(6);
      return data || [];
    },
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["home-posts"],
    queryFn: async () => {
      const { data } = await supabase.from("posts").select("*").eq("status", "published").order("created_at", { ascending: false }).limit(3);
      return data || [];
    },
  });

  const ServiceCard = ({ service, i }: { service: any; i: number }) => {
    const IconComp = iconMap[service.icon] || Globe;
    return (
      <Link to={`/services/${service.slug}`} className="block h-full">
        <div className="bg-card rounded-xl overflow-hidden card-hover border border-border group h-full flex flex-col">
          {service.image ? (
            <div className="h-44 overflow-hidden">
              <img src={service.image} alt={service.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
          ) : null}
          <div className="p-7 flex-1 flex flex-col">
            <div className="w-12 h-12 rounded-lg accent-gradient flex items-center justify-center mb-5 group-hover:glow-red transition-shadow">
              <IconComp size={22} className="text-accent-foreground" />
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">{service.title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{(service.description || "").replace(/<[^>]*>/g, "").substring(0, 150)}...</p>
          </div>
        </div>
      </Link>
    );
  };

  const TestimonialCard = ({ t }: { t: any }) => (
    <div className="bg-card rounded-xl p-7 card-hover border border-border h-full">
      <div className="flex gap-1 mb-4">
        {Array.from({ length: t.rating }).map((_, j) => (<Star key={j} size={16} className="fill-accent text-accent" />))}
      </div>
      <p className="text-muted-foreground text-sm leading-relaxed mb-5 italic">"{t.review}"</p>
      <div><div className="font-semibold text-sm">{t.client_name}</div>{t.company && <div className="text-xs text-muted-foreground">{t.company}</div>}</div>
    </div>
  );

  const PostCard = ({ post }: { post: any }) => (
    <div className="bg-card rounded-xl overflow-hidden card-hover border border-border h-full">
      <div className="h-40 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
        {post.featured_image ? <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" /> : <span className="text-4xl">📝</span>}
      </div>
      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          {post.category && <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">{post.category}</span>}
          <span className="text-xs text-muted-foreground">{new Date(post.created_at).toLocaleDateString()}</span>
        </div>
        <h3 className="font-display font-semibold mb-2">{post.title}</h3>
        {post.meta_description && <p className="text-muted-foreground text-sm leading-relaxed">{post.meta_description}</p>}
      </div>
    </div>
  );

  const DiffCard = ({ item }: { item: { title: string; desc: string; icon: any } }) => (
    <div className="p-8 rounded-xl border border-border bg-card card-hover h-full">
      <div className="w-14 h-14 rounded-full accent-gradient flex items-center justify-center mx-auto mb-5"><item.icon size={24} className="text-accent-foreground" /></div>
      <h3 className="font-display font-semibold text-lg mb-2 text-center">{item.title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed text-center">{item.desc}</p>
    </div>
  );

  const diffItems = [
    { title: "Quality Driven", desc: "We don't cut corners. Every pixel, every line of code is crafted with precision and purpose.", icon: Star },
    { title: "Client-Centric", desc: "Your goals are our goals. We build solutions that align perfectly with your business vision.", icon: Users },
    { title: "Innovation First", desc: "We leverage cutting-edge technologies to deliver future-proof solutions that scale.", icon: Zap },
  ];

  return (
    <PublicLayout>
      <SEOHead
        title="Nextzen Softech — Creating Impact With Every Click"
        description="Leading digital agency offering website development, web applications, mobile apps, SEO, digital marketing, and UI/UX design services."
        keywords="web development, mobile app development, SEO, digital marketing, UI/UX design, Nextzen Softech"
      />

      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-[120px]" />
        </div>
        <div className="container-wide mx-auto px-4 md:px-8 py-24 md:py-36 relative z-10">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-block px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm font-medium mb-6">🚀 Digital Agency — India</span>
              <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground leading-[1.1] mb-6">
                Creating Impact <br /><span className="text-gradient">With Every Click</span>
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/70 mb-8 max-w-xl leading-relaxed">
                We build world-class digital solutions — from stunning websites to powerful mobile apps and growth-driven marketing strategies.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button variant="hero" size="xl" asChild><Link to="/contact">Start Your Project <ArrowRight size={20} /></Link></Button>
                <Button variant="heroOutline" size="xl" asChild><Link to="/services">Our Services</Link></Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative -mt-12 z-20 px-4 md:px-8">
        <div className="container-wide mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-card rounded-xl p-6 text-center card-hover border border-border">
                <div className="text-3xl md:text-4xl font-display font-bold text-accent">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section-padding" id="services">
        <div className="container-wide mx-auto">
          <div className="text-center mb-14">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">What We Do</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">Our Core Services</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">End-to-end digital solutions tailored to accelerate your business growth.</p>
          </div>
          <MobileSlider itemCount={services.length}>
            {services.map((service: any, i: number) => (
              <ServiceCard key={service.id} service={service} i={i} />
            ))}
          </MobileSlider>
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service: any, i: number) => (
              <motion.div key={service.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                <ServiceCard service={service} i={i} />
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Button variant="accent" size="lg" asChild><Link to="/services">View All Services <ArrowRight size={18} /></Link></Button>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section-padding bg-muted/40">
        <div className="container-wide mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-accent text-sm font-semibold uppercase tracking-wider">About Us</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-5">Your Trusted Digital Partner</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">Nextzen Softech is a full-service digital agency committed to delivering innovative and scalable solutions. From concept to deployment, we partner with businesses to create products that make a lasting impact.</p>
              <div className="space-y-3">
                {["Agile development methodology", "Dedicated project managers", "24/7 support & maintenance", "Transparent communication"].map((item) => (
                  <div key={item} className="flex items-center gap-3"><CheckCircle size={18} className="text-accent shrink-0" /><span className="text-sm">{item}</span></div>
                ))}
              </div>
              <Button variant="accent" size="lg" className="mt-8" asChild><Link to="/about">Learn More About Us</Link></Button>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
              {[{ icon: Users, label: "Expert Team", count: "15+" }, { icon: Briefcase, label: "Projects Done", count: "200+" }, { icon: Star, label: "Client Rating", count: "4.9/5" }, { icon: Zap, label: "Fast Delivery", count: "98%" }].map(({ icon: Icon, label, count }) => (
                <div key={label} className="bg-card rounded-xl p-6 text-center card-hover border border-border">
                  <Icon size={28} className="text-accent mx-auto mb-3" />
                  <div className="text-2xl font-display font-bold">{count}</div>
                  <div className="text-xs text-muted-foreground mt-1">{label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding">
        <div className="container-wide mx-auto text-center">
          <span className="text-accent text-sm font-semibold uppercase tracking-wider">Why Choose Us</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-12">What Makes Us Different</h2>
          <MobileSlider itemCount={diffItems.length}>
            {diffItems.map((item) => (
              <DiffCard key={item.title} item={item} />
            ))}
          </MobileSlider>
          <div className="hidden md:grid md:grid-cols-3 gap-8">
            {diffItems.map((item, i) => (
              <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <DiffCard item={item} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="section-padding bg-muted/40">
        <div className="container-wide mx-auto text-center">
          <span className="text-accent text-sm font-semibold uppercase tracking-wider">Technologies</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-10">Our Technology Stack</h2>
          {/* Mobile slider */}
          <div className="md:hidden">
            {(() => {
              const chunks = [];
              for (let i = 0; i < techStack.length; i += 3) {
                chunks.push(techStack.slice(i, i + 3));
              }
              return (
                <MobileSlider itemCount={chunks.length}>
                  {chunks.map((chunk, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-3">
                      {chunk.map((tech) => (
                        <div key={tech.name} className="flex flex-col items-center gap-2 py-4 px-2 rounded-xl bg-card border border-border h-full">
                          <span className="text-2xl">{tech.icon}</span>
                          <span className="text-xs font-medium text-center">{tech.name}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </MobileSlider>
              );
            })()}
          </div>
          {/* Desktop */}
          <div className="hidden md:flex flex-wrap justify-center gap-3">
            {techStack.map((tech) => (
              <span key={tech.name} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-card border border-border text-sm font-medium hover:border-accent hover:text-accent transition-colors cursor-default">
                <span className="text-lg">{tech.icon}</span>
                {tech.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="section-padding">
          <div className="container-wide mx-auto">
            <div className="text-center mb-14">
              <span className="text-accent text-sm font-semibold uppercase tracking-wider">Testimonials</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">What Our Clients Say</h2>
            </div>
            <MobileSlider itemCount={testimonials.length}>
              {testimonials.map((t: any) => (
                <TestimonialCard key={t.id} t={t} />
              ))}
            </MobileSlider>
            <div className="hidden md:grid md:grid-cols-3 gap-6">
              {testimonials.map((t: any, i: number) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <TestimonialCard t={t} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Blog Posts */}
      {posts.length > 0 && (
        <section className="section-padding bg-muted/40">
          <div className="container-wide mx-auto">
            <div className="text-center mb-14">
              <span className="text-accent text-sm font-semibold uppercase tracking-wider">From The Blog</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">Latest Blog Posts</h2>
            </div>
            <MobileSlider itemCount={posts.length}>
              {posts.map((post: any) => (
                <PostCard key={post.id} post={post} />
              ))}
            </MobileSlider>
            <div className="hidden md:grid md:grid-cols-3 gap-6">
              {posts.map((post: any, i: number) => (
                <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <PostCard post={post} />
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Button variant="accent" size="lg" asChild><Link to="/blog">View All Posts <ArrowRight size={18} /></Link></Button>
            </div>
          </div>
        </section>
      )}

      {/* Contact CTA */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><div className="absolute top-10 right-20 w-64 h-64 bg-accent/40 rounded-full blur-[100px]" /></div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">Ready to Build Something Amazing?</h2>
            <p className="text-primary-foreground/70 mb-8 max-w-lg mx-auto">Let's discuss your project and turn your vision into reality. Get in touch today.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button variant="hero" size="xl" asChild><Link to="/contact">Get Started <ArrowRight size={20} /></Link></Button>
              <Button variant="heroOutline" size="xl" asChild><Link to="/projects">View Our Work</Link></Button>
            </div>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Index;
