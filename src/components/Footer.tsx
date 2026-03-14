import { useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Twitter, Youtube, Mail, Phone, MapPin, ChevronDown } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { useMenuByLocation } from "@/hooks/use-menu";
import logo from "@/assets/logo.png";

const FooterToggle = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden w-full flex items-center justify-between py-3 border-b border-primary-foreground/10"
      >
        <h4 className="font-display font-semibold text-lg">{title}</h4>
        <ChevronDown size={18} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`md:hidden overflow-hidden transition-all duration-300 ${open ? "max-h-96 pt-3 pb-2" : "max-h-0"}`}>
        {children}
      </div>
      <h4 className="hidden md:block font-display font-semibold text-lg mb-4">{title}</h4>
      <div className="hidden md:block">{children}</div>
    </div>
  );
};

const Footer = () => {
  const { data: settings } = useSiteSettings();
  const website = settings?.website || {};
  const { data: quickLinks = [] } = useMenuByLocation("footer-quick-links");
  const { data: serviceLinks = [] } = useMenuByLocation("footer-services");

  const socialLinks = [
    { icon: Facebook, key: "facebook" },
    { icon: Instagram, key: "instagram" },
    { icon: Linkedin, key: "linkedin" },
    { icon: Twitter, key: "twitter" },
    { icon: Youtube, key: "youtube" },
  ];

  return (
    <footer className="hero-gradient text-primary-foreground">
      <div className="container-wide mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-10">
          {/* Brand */}
          <div className="mb-4 md:mb-0">
            <img src={logo} alt="Nextzen Softech" className="h-10 w-auto mb-4 brightness-0 invert" />
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              {website.tagline || "Creating impact with every click. We are a leading digital agency specializing in web development, mobile apps, SEO, and digital marketing solutions."}
            </p>
            <div className="flex gap-3 mt-5">
              {socialLinks.map(({ icon: Icon, key }) => (
                <a key={key} href={website[key] || "#"} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-accent transition-colors" aria-label={key}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links - Dynamic */}
          <FooterToggle title="Quick Links">
            <ul className="space-y-2.5">
              {quickLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.url}
                    target={item.target === "_blank" ? "_blank" : undefined}
                    className="text-sm text-primary-foreground/70 hover:text-accent transition-colors"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterToggle>

          {/* Services - Dynamic */}
          <FooterToggle title="Services">
            <ul className="space-y-2.5">
              {serviceLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.url}
                    target={item.target === "_blank" ? "_blank" : undefined}
                    className="text-sm text-primary-foreground/70 hover:text-accent transition-colors"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterToggle>

          {/* Contact Info */}
          <FooterToggle title="Contact Info">
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-primary-foreground/70">
                <MapPin size={16} className="mt-0.5 shrink-0 text-accent" />
                <span>{website.address || "Nextzen Softech, Digital Hub, India"}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-primary-foreground/70">
                <Mail size={16} className="shrink-0 text-accent" />
                <a href={`mailto:${website.email || "info@nextzensoftech.com"}`} className="hover:text-accent transition-colors">{website.email || "info@nextzensoftech.com"}</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-primary-foreground/70">
                <Phone size={16} className="shrink-0 text-accent" />
                <a href={`tel:${website.phone || "+91-000-000-0000"}`} className="hover:text-accent transition-colors">{website.phone || "+91-000-000-0000"}</a>
              </li>
            </ul>
          </FooterToggle>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-6 flex flex-col items-center gap-4 text-center">
          <p className="text-xs text-primary-foreground/50">
            {website.footer_text || "© 2026 Nextzen Softech."} Design & Developed by{" "}
            <a href="https://nextzensoftech.com/" className="text-accent hover:underline" target="_blank" rel="noopener noreferrer">Nextzen Softech</a>
          </p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-primary-foreground/50">
            <Link to="/page/privacy-policy" className="hover:text-accent transition-colors">Privacy Policy</Link>
            <span className="hidden sm:inline text-primary-foreground/20">|</span>
            <Link to="/page/terms-and-conditions" className="hover:text-accent transition-colors">Terms & Conditions</Link>
            <span className="hidden sm:inline text-primary-foreground/20">|</span>
            <Link to="/page/refund-policy" className="hover:text-accent transition-colors">Refund Policy</Link>
            <span className="hidden sm:inline text-primary-foreground/20">|</span>
            <Link to="/page/disclaimer" className="hover:text-accent transition-colors">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
