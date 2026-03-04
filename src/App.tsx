import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Projects from "./pages/Projects";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import Testimonials from "./pages/Testimonials";
import ClientLogin from "./pages/ClientLogin";
import ClientPortal from "./pages/ClientPortal";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminPages from "./pages/admin/Pages";
import AdminPosts from "./pages/admin/Posts";
import AdminServices from "./pages/admin/AdminServices";
import AdminProjects from "./pages/admin/AdminProjects";
import AdminTestimonials from "./pages/admin/Testimonials";
import AdminLeads from "./pages/admin/Leads";
import AdminMenus from "./pages/admin/Menus";
import AdminUsers from "./pages/admin/Users";
import AdminActivityLogs from "./pages/admin/ActivityLogs";
import AdminBackup from "./pages/admin/Backup";
import AdminSettings from "./pages/admin/Settings";
import AdminInvoices from "./pages/admin/Invoices";
import AdminLiveChat from "./pages/admin/LiveChat";
import AdminChatbot from "./pages/admin/Chatbot";
import AdminEmailTemplates from "./pages/admin/EmailTemplates";
import NotFound from "./pages/NotFound";
import ChatbotWidget from "./components/ChatbotWidget";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/testimonials" element={<Testimonials />} />
            <Route path="/client-login" element={<ClientLogin />} />
            <Route path="/client-portal" element={<ClientPortal />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/pages" element={<AdminPages />} />
            <Route path="/admin/posts" element={<AdminPosts />} />
            <Route path="/admin/services" element={<AdminServices />} />
            <Route path="/admin/projects" element={<AdminProjects />} />
            <Route path="/admin/testimonials" element={<AdminTestimonials />} />
            <Route path="/admin/leads" element={<AdminLeads />} />
            <Route path="/admin/menus" element={<AdminMenus />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/activity" element={<AdminActivityLogs />} />
            <Route path="/admin/backup" element={<AdminBackup />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/invoices" element={<AdminInvoices />} />
            <Route path="/admin/live-chat" element={<AdminLiveChat />} />
            <Route path="/admin/chatbot" element={<AdminChatbot />} />
            <Route path="/admin/email-templates" element={<AdminEmailTemplates />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
          {/* Floating Chatbot Widget - shown on public pages */}
          <ChatbotWidget />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
