import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FileText, Newspaper, Briefcase, FolderOpen, MessageSquare,
  Users, Menu as MenuIcon, Settings, Shield, Activity, Database, LogOut, Bell,
  Receipt, MessagesSquare, Bot, Mail
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/NavLink";
import logo from "@/assets/logo.png";

const menuItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Pages", url: "/admin/pages", icon: FileText },
  { title: "Posts", url: "/admin/posts", icon: Newspaper },
  { title: "Services", url: "/admin/services", icon: Briefcase },
  { title: "Projects", url: "/admin/projects", icon: FolderOpen },
  { title: "Testimonials", url: "/admin/testimonials", icon: MessageSquare },
  { title: "Leads", url: "/admin/leads", icon: Users },
  { title: "Invoices", url: "/admin/invoices", icon: Receipt },
  { title: "Live Chat", url: "/admin/live-chat", icon: MessagesSquare },
  { title: "AI Chatbot", url: "/admin/chatbot", icon: Bot },
  { title: "Email Templates", url: "/admin/email-templates", icon: Mail },
  { title: "Menus", url: "/admin/menus", icon: MenuIcon },
  { title: "Users", url: "/admin/users", icon: Shield },
  { title: "Activity Logs", url: "/admin/activity", icon: Activity },
  { title: "Backup Manager", url: "/admin/backup", icon: Database },
  { title: "Settings", url: "/admin/settings", icon: Settings },
];

function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarContent className="bg-sidebar">
        <div className="p-4 border-b border-sidebar-border">
          <Link to="/admin" className="flex items-center gap-2">
            <img src={logo} alt="Nextzen Softech" className="h-8 w-auto brightness-0 invert" />
          </Link>
        </div>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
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
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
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
              <div className="flex items-center gap-2 pl-3 border-l border-border">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">A</div>
                <span className="text-sm font-medium hidden sm:block">Admin</span>
              </div>
              <Link to="/" className="p-2 rounded-lg hover:bg-muted transition-colors" title="Back to Website">
                <LogOut size={18} className="text-muted-foreground" />
              </Link>
            </div>
          </header>
          <main className="flex-1 p-6 bg-background overflow-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;
