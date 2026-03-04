import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Code, Smartphone, Search, BarChart3, Palette, Globe, Star, CheckCircle, Users, Briefcase, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const services = [
  { icon: Globe, title: "Website Development", desc: "Custom, responsive websites that drive results and enhance your digital presence." },
  { icon: Code, title: "Web Application Development", desc: "Scalable web apps with modern frameworks and cutting-edge architecture." },
  { icon: Smartphone, title: "Mobile App Development", desc: "Native and cross-platform mobile apps for iOS and Android." },
  { icon: Search, title: "SEO Services", desc: "Data-driven SEO strategies to boost rankings and organic traffic." },
  { icon: BarChart3, title: "Digital Marketing", desc: "Full-funnel marketing campaigns that deliver measurable ROI." },
  { icon: Palette, title: "UI/UX Design", desc: "Intuitive, beautiful designs that delight users and improve conversion." },
];

const stats = [
  { value: "200+", label: "Projects Completed" },
  { value: "50+", label: "Happy Clients" },
  { value: "5+", label: "Years Experience" },
  { value: "15+", label: "Team Members" },
];

const techStack = [
  "React", "Next.js", "Node.js", "TypeScript", "Flutter", "AWS", "MongoDB", "PostgreSQL", "Figma", "Tailwind CSS", "Python", "WordPress",
];

const testimonials = [
  { name: "Rajesh Kumar", company: "TechVision Pvt Ltd", text: "Nextzen Softech delivered an outstanding e-commerce platform that exceeded our expectations. Their attention to detail and technical expertise is remarkable.", rating: 5 },
  { name: "Priya Sharma", company: "GreenLeaf Solutions", text: "The team at Nextzen transformed our digital presence completely. Our traffic increased by 300% within 3 months of their SEO work.", rating: 5 },
  { name: "Amit Patel", company: "CloudScale Inc", text: "Professional, reliable, and innovative. They built a complex web application for us that runs flawlessly. Highly recommended!", rating: 5 },
];

const Index = () => {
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
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm font-medium mb-6">
                🚀 Digital Agency — India
              </span>
              <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground leading-[1.1] mb-6">
                Creating Impact <br />
                <span className="text-gradient">With Every Click</span>
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/70 mb-8 max-w-xl leading-relaxed">
                We build world-class digital solutions — from stunning websites to powerful mobile apps and growth-driven marketing strategies.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button variant="hero" size="xl" asChild>
                  <Link to="/contact">Start Your Project <ArrowRight size={20} /></Link>
                </Button>
                <Button variant="heroOutline" size="xl" asChild>
                  <Link to="/services">Our Services</Link>
                </Button>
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
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl p-6 text-center card-hover border border-border"
              >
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
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              End-to-end digital solutions tailored to accelerate your business growth.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, i) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card rounded-xl p-7 card-hover border border-border group"
              >
                <div className="w-12 h-12 rounded-lg accent-gradient flex items-center justify-center mb-5 group-hover:glow-red transition-shadow">
                  <service.icon size={22} className="text-accent-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{service.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{service.desc}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Button variant="accent" size="lg" asChild>
              <Link to="/services">View All Services <ArrowRight size={18} /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section-padding bg-muted/40">
        <div className="container-wide mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-accent text-sm font-semibold uppercase tracking-wider">About Us</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-5">
                Your Trusted Digital Partner
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Nextzen Softech is a full-service digital agency committed to delivering innovative and scalable solutions. From concept to deployment, we partner with businesses to create products that make a lasting impact.
              </p>
              <div className="space-y-3">
                {[
                  "Agile development methodology",
                  "Dedicated project managers",
                  "24/7 support & maintenance",
                  "Transparent communication",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle size={18} className="text-accent shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
              <Button variant="accent" size="lg" className="mt-8" asChild>
                <Link to="/about">Learn More About Us</Link>
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: Users, label: "Expert Team", count: "15+" },
                { icon: Briefcase, label: "Projects Done", count: "200+" },
                { icon: Star, label: "Client Rating", count: "4.9/5" },
                { icon: Zap, label: "Fast Delivery", count: "98%" },
              ].map(({ icon: Icon, label, count }) => (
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
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-12">
            What Makes Us Different
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Quality Driven", desc: "We don't cut corners. Every pixel, every line of code is crafted with precision and purpose.", icon: Star },
              { title: "Client-Centric", desc: "Your goals are our goals. We build solutions that align perfectly with your business vision.", icon: Users },
              { title: "Innovation First", desc: "We leverage cutting-edge technologies to deliver future-proof solutions that scale.", icon: Zap },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-xl border border-border bg-card card-hover"
              >
                <div className="w-14 h-14 rounded-full accent-gradient flex items-center justify-center mx-auto mb-5">
                  <item.icon size={24} className="text-accent-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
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
          <div className="flex flex-wrap justify-center gap-3">
            {techStack.map((tech) => (
              <span key={tech} className="px-5 py-2.5 rounded-full bg-card border border-border text-sm font-medium hover:border-accent hover:text-accent transition-colors cursor-default">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-padding">
        <div className="container-wide mx-auto">
          <div className="text-center mb-14">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">Testimonials</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">What Our Clients Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl p-7 card-hover border border-border"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={16} className="fill-accent text-accent" />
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

      {/* Latest Blog Posts */}
      <section className="section-padding bg-muted/40">
        <div className="container-wide mx-auto">
          <div className="text-center mb-14">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">From The Blog</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">Latest Blog Posts</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Top Web Development Trends in 2026", category: "Web Development", date: "Feb 28, 2026", excerpt: "Discover the latest trends shaping the future of web development and how they impact your business." },
              { title: "SEO Best Practices for Small Businesses", category: "SEO", date: "Feb 20, 2026", excerpt: "Learn proven SEO strategies that help small businesses rank higher and attract more customers." },
              { title: "Maximizing Your Digital Marketing ROI", category: "Digital Marketing", date: "Feb 10, 2026", excerpt: "Actionable tips to get the best return on investment from your digital marketing campaigns." },
            ].map((post, i) => (
              <motion.div
                key={post.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl overflow-hidden card-hover border border-border"
              >
                <div className="h-40 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <span className="text-4xl">📝</span>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">{post.category}</span>
                    <span className="text-xs text-muted-foreground">{post.date}</span>
                  </div>
                  <h3 className="font-display font-semibold mb-2">{post.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{post.excerpt}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Button variant="accent" size="lg" asChild>
              <Link to="/blog">View All Posts <ArrowRight size={18} /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-20 w-64 h-64 bg-accent/40 rounded-full blur-[100px]" />
        </div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Build Something Amazing?
            </h2>
            <p className="text-primary-foreground/70 mb-8 max-w-lg mx-auto">
              Let's discuss your project and turn your vision into reality. Get in touch today.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button variant="hero" size="xl" asChild>
                <Link to="/contact">Get Started <ArrowRight size={20} /></Link>
              </Button>
              <Button variant="heroOutline" size="xl" asChild>
                <Link to="/projects">View Our Work</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Index;
