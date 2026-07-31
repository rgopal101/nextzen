import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { useMenuByLocation, type MenuItem } from "@/hooks/use-menu";
import defaultLogo from "@/assets/logo.png";

const NavDropdown = ({ item, location }: { item: MenuItem; location: ReturnType<typeof useLocation> }) => {
  const [open, setOpen] = useState(false);
  const isActive = location.pathname === item.url || item.children?.some((c) => location.pathname === c.url);

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 ${
          isActive ? "text-accent font-semibold" : "text-foreground/70 hover:text-foreground"
        }`}
      >
        {item.title}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg py-1 min-w-[180px] z-50 animate-fade-in">
          {item.children?.map((child) => (
            <Link
              key={child.id}
              to={child.url}
              target={child.target === "_blank" ? "_blank" : undefined}
              rel={child.target === "_blank" ? "noopener noreferrer" : undefined}
              className={`block px-4 py-2 text-sm transition-colors ${
                location.pathname === child.url ? "text-accent bg-accent/5" : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {child.title}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

const MobileNavItem = ({ item, location, onClose }: { item: MenuItem; location: ReturnType<typeof useLocation>; onClose: () => void }) => {
  const [open, setOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium transition-colors ${
            location.pathname === item.url ? "text-accent bg-accent/10" : "text-foreground/70 hover:text-foreground"
          }`}
        >
          {item.title}
          <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="pl-4 space-y-0.5">
            {item.children!.map((child) => (
              <Link
                key={child.id}
                to={child.url}
                onClick={onClose}
                target={child.target === "_blank" ? "_blank" : undefined}
                className="block px-4 py-2.5 rounded-md text-sm text-foreground/60 hover:text-foreground"
              >
                {child.title}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      to={item.url}
      onClick={onClose}
      target={item.target === "_blank" ? "_blank" : undefined}
      className={`block px-4 py-3 rounded-md text-sm font-medium transition-colors ${
        location.pathname === item.url ? "text-accent bg-accent/10" : "text-foreground/70 hover:text-foreground"
      }`}
    >
      {item.title}
    </Link>
  );
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { data: settings } = useSiteSettings();
const website =
  typeof settings?.website === "string"
    ? JSON.parse(settings.website)
    : settings?.website || {};
const branding =
  typeof settings?.branding === "string"
    ? JSON.parse(settings.branding)
    : settings?.branding || {};
    const { data: menuItems = [] } = useMenuByLocation("top-navbar");

  const headerLogo = branding?.header_logo || defaultLogo;

  return (
    <>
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
            <img src={headerLogo} alt="Nextzen Softech" className="h-10 w-auto" />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {menuItems.map((item) =>
              item.children && item.children.length > 0 ? (
                <NavDropdown key={item.id} item={item} location={location} />
              ) : (
                <Link
                  key={item.id}
                  to={item.url}
                  target={item.target === "_blank" ? "_blank" : undefined}
                  rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.url ? "text-accent font-semibold" : "text-foreground/70 hover:text-foreground"
                  }`}
                >
                  {item.title}
                </Link>
              )
            )}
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
              {menuItems.map((item) => (
                <MobileNavItem key={item.id} item={item} location={location} onClose={() => setOpen(false)} />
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
