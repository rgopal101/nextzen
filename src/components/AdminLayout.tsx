import { ReactNode, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FileText, Newspaper, Briefcase, FolderOpen, MessageSquare,
  Users, Menu as MenuIcon, Settings, Shield, Activity, Database, LogOut, Bell,
  Receipt, MessagesSquare, Bot, Mail, ChevronDown, ChevronRight, Plus, List,
  Image as ImageIcon, UserRound
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import defaultLogo from "@/assets/logo.png";
import { useSiteSettings } from "@/hooks/use-site-settings";

interface MenuItem {
  title: string;
  url: string;
  icon: any;
  children?: { title: string; url: string; icon: any }[];
}

const menuItems: MenuItem[] = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Homepage Slider", url: "/admin/sliders", icon: ImageIcon },
  {
    title: "Manage Pages", url: "/admin/pages", icon: FileText,
    children: [
      { title: "Page List", url: "/admin/pages", icon: List },
      { title: "Add Page", url: "/admin/pages/add", icon: Plus },
    ],
  },
  {
    title: "Manage Blog", url: "/admin/posts", icon: Newspaper,
    children: [
      { title: "Post List", url: "/admin/posts", icon: List },
      { title: "Add Post", url: "/admin/posts/add", icon: Plus },
    ],
  },
  {
    title: "Manage Services", url: "/admin/services", icon: Briefcase,
    children: [
      { title: "Service List", url: "/admin/services", icon: List },
      { title: "Add Service", url: "/admin/services/add", icon: Plus },
    ],
  },
  {
    title: "Manage Projects", url: "/admin/projects", icon: FolderOpen,
    children: [
      { title: "Project List", url: "/admin/projects", icon: List },
      { title: "Add Project", url: "/admin/projects/add", icon: Plus },
    ],
  },
  {
    title: "Manage Testimonials", url: "/admin/testimonials", icon: MessageSquare,
    children: [
      { title: "Testimonial List", url: "/admin/testimonials", icon: List },
      { title: "Add Testimonial", url: "/admin/testimonials/add", icon: Plus },
    ],
  },
  {
    title: "Leads", url: "/admin/leads", icon: Users,
    children: [
      { title: "Lead List", url: "/admin/leads", icon: List },
    ],
  },
  {
    title: "Clients", url: "/admin/clients", icon: UserRound,
    children: [
      { title: "Client List", url: "/admin/clients", icon: List },
    ],
  },
  {
    title: "Invoices", url: "/admin/invoices", icon: Receipt,
    children: [
      { title: "Invoice List", url: "/admin/invoices", icon: List },
    ],
  },
   {
    title: "Quotation", url: "/admin/quotation", icon: Receipt,
    children: [
      { title: "Quotation List", url: "/admin/quotation", icon: List },
    ],
  },
  { title: "Live Chat", url: "/admin/live-chat", icon: MessagesSquare },
  { title: "AI Chatbot", url: "/admin/chatbot", icon: Bot },
  { title: "Email Templates", url: "/admin/email-templates", icon: Mail },
  {
    title: "Menus", url: "/admin/menus", icon: MenuIcon,
    children: [
      { title: "Header Menu", url: "/admin/menus?type=header", icon: List },
      { title: "Footer Menu", url: "/admin/menus?type=footer", icon: List },
    ],
  },
  {
    title: "Users", url: "/admin/users", icon: Shield,
    children: [
      { title: "User List", url: "/admin/users", icon: List },
      { title: "Add User", url: "/admin/users/add", icon: Plus },
    ],
  },
  { title: "Activity Logs", url: "/admin/activity", icon: Activity },
  { title: "Backup Manager", url: "/admin/backup", icon: Database },
  { title: "Settings", url: "/admin/settings", icon: Settings },
];

function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { data: settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const adminLogo = branding.admin_logo || defaultLogo;

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarContent className="bg-sidebar">
        <div className="p-4 border-b border-sidebar-border">
          <Link to="/admin" className="flex items-center gap-2">
            <img src={adminLogo} alt="Nextzen Softech" className="h-8 w-auto brightness-0 invert" />
          </Link>
        </div>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) =>
                item.children && !collapsed ? (
                  <SidebarMenuItem key={item.title}>
                    <CollapsibleMenuItem item={item} currentPath={location.pathname} />
                  </SidebarMenuItem>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === "/admin"}
                        className="hover:bg-sidebar-accent/50 text-sidebar-foreground/70"
                        activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                      >
                        <item.icon className="mr-2 h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

function CollapsibleMenuItem({ item, currentPath }: { item: MenuItem; currentPath: string }) {
  const isActive = currentPath.startsWith(item.url.split("?")[0]);
  const [open, setOpen] = useState(isActive);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="w-full">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${isActive ? "bg-sidebar-accent text-sidebar-primary font-medium" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50"}`}>
          <item.icon className="h-4 w-4" />
          <span className="flex-1 text-left">{item.title}</span>
          {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="ml-6 mt-1 space-y-0.5 border-l border-sidebar-border pl-3">
          {item.children?.map((child) => (
            <SidebarMenuButton key={child.title} asChild>
              <NavLink
                to={child.url}
                className="text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/30 py-1.5"
                activeClassName="text-sidebar-primary font-medium"
              >
                <child.icon className="mr-2 h-3 w-3" />
                <span>{child.title}</span>
              </NavLink>
            </SidebarMenuButton>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface AdminLayoutProps { children: ReactNode; }

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const { user, profile, roles, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => { await signOut(); navigate("/admin/login"); };

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Admin";
  const initials = displayName.charAt(0).toUpperCase();
  const roleLabel = roles.includes("super_admin") ? "Super Admin" : roles.includes("admin") ? "Admin" : "Editor";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center justify-between border-b border-border bg-card px-4">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Admin Panel</span>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2 rounded-lg hover:bg-muted transition-colors" aria-label="Notifications">
                <Bell size={18} className="text-muted-foreground" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 pl-3 border-l border-border outline-none">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">{initials}</div>
                  <div className="hidden sm:block text-left">
                    <span className="text-sm font-medium block leading-tight">{displayName}</span>
                    <span className="text-[10px] text-muted-foreground">{roleLabel}</span>
                  </div>
                  <ChevronDown size={14} className="text-muted-foreground hidden sm:block" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="text-xs text-muted-foreground" disabled>{user?.email}</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to="/admin/settings">Settings</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/">View Website</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive"><LogOut size={14} className="mr-2" /> Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 p-6 bg-background overflow-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;
