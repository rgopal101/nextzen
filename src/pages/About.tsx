import { motion } from "framer-motion";
import { CheckCircle, Users, Target, Eye, Star, Zap, Briefcase, Award } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import PublicLayout from "@/components/PublicLayout";

const team = [
  { name: "Founder & CEO", role: "Visionary Leader", desc: "Leading the company with 10+ years of industry experience." },
  { name: "CTO", role: "Tech Architect", desc: "Expert in modern frameworks and scalable architecture." },
  { name: "Design Lead", role: "UI/UX Expert", desc: "Crafting beautiful, intuitive interfaces that users love." },
  { name: "Project Manager", role: "Delivery Expert", desc: "Ensuring every project is delivered on time and on budget." },
];

const About = () => {
  return (
    <PublicLayout>
      <SEOHead
        title="About Nextzen Softech — Our Mission, Vision & Team"
        description="Learn about Nextzen Softech, our mission to create digital impact, our experienced team, and why we're the right partner for your business."
        keywords="about Nextzen Softech, digital agency team, mission, vision"
      />

      {/* Page Header */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/30 rounded-full blur-[100px]" />
        </div>
        <div className="container-wide mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="text-accent text-sm font-semibold uppercase tracking-wider">About Us</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mt-2 mb-4">
              Who We Are
            </h1>
            <p className="text-primary-foreground/70 text-lg">
              A passionate team of designers, developers, and strategists building digital experiences that matter.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Company Intro */}
      <section className="section-padding">
        <div className="container-wide mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold mb-5">Creating Impact With Every Click</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Nextzen Softech was founded with a clear vision — to empower businesses with cutting-edge digital solutions that drive real growth. We combine technical expertise with creative innovation to deliver products that stand out.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                From startups to enterprises, we've helped companies across industries transform their digital presence. Our agile approach ensures rapid delivery without compromising quality.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Award, label: "Award-Winning", value: "Quality" },
                { icon: Users, label: "50+ Clients", value: "Trusted" },
                { icon: Briefcase, label: "200+ Projects", value: "Delivered" },
                { icon: Star, label: "4.9/5 Rating", value: "Rated" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-card rounded-xl p-6 text-center card-hover border border-border">
                  <Icon size={28} className="text-accent mx-auto mb-3" />
                  <div className="font-display font-bold text-lg">{value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section-padding bg-muted/40">
        <div className="container-wide mx-auto grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-card rounded-xl p-8 card-hover border border-border"
          >
            <div className="w-12 h-12 rounded-lg accent-gradient flex items-center justify-center mb-5">
              <Target size={22} className="text-accent-foreground" />
            </div>
            <h3 className="font-display font-bold text-xl mb-3">Our Mission</h3>
            <p className="text-muted-foreground leading-relaxed">
              To deliver innovative, scalable, and high-quality digital solutions that empower businesses to achieve their goals and create meaningful impact in the digital world.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl p-8 card-hover border border-border"
          >
            <div className="w-12 h-12 rounded-lg accent-gradient flex items-center justify-center mb-5">
              <Eye size={22} className="text-accent-foreground" />
            </div>
            <h3 className="font-display font-bold text-xl mb-3">Our Vision</h3>
            <p className="text-muted-foreground leading-relaxed">
              To be a globally recognized digital agency known for transforming ideas into impactful digital experiences, setting new standards of excellence in technology and design.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section className="section-padding">
        <div className="container-wide mx-auto text-center">
          <span className="text-accent text-sm font-semibold uppercase tracking-wider">Our Team</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-12">Meet The Experts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card rounded-xl p-6 card-hover border border-border"
              >
                <div className="w-20 h-20 rounded-full accent-gradient mx-auto mb-4 flex items-center justify-center">
                  <Users size={32} className="text-accent-foreground" />
                </div>
                <h3 className="font-display font-semibold">{member.name}</h3>
                <div className="text-accent text-sm font-medium mt-1">{member.role}</div>
                <p className="text-muted-foreground text-xs mt-2">{member.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-muted/40">
        <div className="container-wide mx-auto text-center">
          <span className="text-accent text-sm font-semibold uppercase tracking-wider">Why Choose Us</span>
          <h2 className="font-display text-3xl font-bold mt-2 mb-10">Our Strengths</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
            {[
              "5+ years of industry experience",
              "Agile development methodology",
              "Dedicated project managers",
              "Transparent communication",
              "Affordable & competitive pricing",
              "Post-launch support & maintenance",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 p-4 bg-card rounded-lg border border-border">
                <CheckCircle size={18} className="text-accent shrink-0" />
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default About;
