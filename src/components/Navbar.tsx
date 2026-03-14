import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/hooks/use-site-settings";
import logo from "@/assets/logo.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { data: settings } = useSiteSettings();
  const website = settings?.website || {};

  return (
    <>
      {/* Top bar with contact info */}
      {(website.phone || website.email) && (
        <div className="bg-primary text-primary-foreground text-xs py-1.5 hidden md:block">
          <div className="container-wide mx-auto px-4 md:px-8 flex justify-end gap-5">
            {website.phone && (
              <a href={`tel:${website.phone}`} className="flex items-center gap-1.5 hover:text-accent transition-colors">
                <Phone size={12} /> {website.phone}
              </a>
            )}
            {website.email && (
              <a href={`mailto:${website.email}`} className="flex items-center gap-1.5 hover:text-accent transition-colors">
                <Mail size={12} /> {website.email}
              </a>
            )}
          </div>
        </div>
      )}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border/50" style={{ top: website.phone || website.email ? undefined : 0 }}>
        <div className="container-wide mx-auto flex items-center justify-between h-16 px-4 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Nextzen Softech" className="h-10 w-auto" />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.href ? "text-accent font-semibold" : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Button variant="accent" size="sm" className="ml-4" asChild>
              <Link to="/contact">Get a Quote</Link>
            </Button>
          </div>

          <button onClick={() => setOpen(!open)} className="md:hidden p-2 text-foreground" aria-label="Toggle menu">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {open && (
          <div className="md:hidden bg-card border-b border-border animate-fade-in">
            <div className="flex flex-col p-4 gap-1">
              {navLinks.map((link) => (
                <Link key={link.href} to={link.href} onClick={() => setOpen(false)}
                  className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === link.href ? "text-accent bg-accent/10" : "text-foreground/70 hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Button variant="accent" className="mt-2" asChild>
                <Link to="/contact" onClick={() => setOpen(false)}>Get a Quote</Link>
              </Button>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
