import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import ScrollToTop from "@/components/ScrollToTop";

import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Projects from "./pages/Projects";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Contact from "./pages/Contact";
import Testimonials from "./pages/Testimonials";
import ClientLogin from "./pages/ClientLogin";
import ClientPortal from "./pages/ClientPortal";

import AdminLogin from "./pages/admin/Login";
import ResetPassword from "./pages/admin/ResetPassword";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminPages from "./pages/admin/Pages";
import PageForm from "./pages/admin/PageForm";
import AdminPosts from "./pages/admin/Posts";
import PostForm from "./pages/admin/PostForm";
import UserForm from "./pages/admin/UserForm";
import AdminServices from "./pages/admin/AdminServices";
import ServiceForm from "./pages/admin/ServiceForm";
import AdminProjects from "./pages/admin/AdminProjects";
import ProjectForm from "./pages/admin/ProjectForm";
import AdminTestimonials from "./pages/admin/Testimonials";
import TestimonialForm from "./pages/admin/TestimonialForm";
import AdminLeads from "./pages/admin/Leads";
import AdminMenus from "./pages/admin/Menus";
import AdminUsers from "./pages/admin/Users";
import AdminActivityLogs from "./pages/admin/ActivityLogs";
import AdminBackup from "./pages/admin/Backup";
import AdminSettings from "./pages/admin/Settings";
import AdminInvoices from "./pages/admin/Invoices";
import AdminClients from "./pages/admin/Clients";
import AdminLiveChat from "./pages/admin/LiveChat";
import AdminChatbot from "./pages/admin/Chatbot";
import AdminEmailTemplates from "./pages/admin/EmailTemplates";
import AdminSliders from "./pages/admin/Sliders";
import PageDetails from "./pages/PageDetails";
import NotFound from "./pages/NotFound";
import ChatbotWidget from "./components/ChatbotWidget";
import DynamicFavicon from "./components/DynamicFavicon";
import AdminQuotation from "./pages/admin/Quotation";

const queryClient = new QueryClient();

const AdminRoute = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute>{children}</ProtectedRoute>
);

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <ScrollToTop />
            <DynamicFavicon />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<ServiceDetail />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/testimonials" element={<Testimonials />} />
              <Route path="/client-login" element={<ClientLogin />} />
              <Route path="/client-portal" element={<ClientPortal />} />

              {/* Auth Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected Admin Routes */}
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/pages" element={<AdminRoute><AdminPages /></AdminRoute>} />
              <Route path="/admin/pages/add" element={<AdminRoute><PageForm /></AdminRoute>} />
              <Route path="/admin/pages/edit/:id" element={<AdminRoute><PageForm /></AdminRoute>} />

              <Route path="/admin/posts" element={<AdminRoute><AdminPosts /></AdminRoute>} />
              <Route path="/admin/posts/add" element={<AdminRoute><PostForm /></AdminRoute>} />
              <Route path="/admin/posts/edit/:id" element={<AdminRoute><PostForm /></AdminRoute>} />

              <Route path="/admin/services" element={<AdminRoute><AdminServices /></AdminRoute>} />
              <Route path="/admin/services/add" element={<AdminRoute><ServiceForm /></AdminRoute>} />
              <Route path="/admin/services/edit/:id" element={<AdminRoute><ServiceForm /></AdminRoute>} />

              <Route path="/admin/projects" element={<AdminRoute><AdminProjects /></AdminRoute>} />
              <Route path="/admin/projects/add" element={<AdminRoute><ProjectForm /></AdminRoute>} />
              <Route path="/admin/projects/edit/:id" element={<AdminRoute><ProjectForm /></AdminRoute>} />

              <Route path="/admin/testimonials" element={<AdminRoute><AdminTestimonials /></AdminRoute>} />
              <Route path="/admin/testimonials/add" element={<AdminRoute><TestimonialForm /></AdminRoute>} />
              <Route path="/admin/testimonials/edit/:id" element={<AdminRoute><TestimonialForm /></AdminRoute>} />
              <Route path="/admin/leads" element={<AdminRoute><AdminLeads /></AdminRoute>} />
              <Route path="/admin/menus" element={<AdminRoute><AdminMenus /></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
              <Route path="/admin/users/add" element={<AdminRoute><UserForm /></AdminRoute>} />
              <Route path="/admin/activity" element={<AdminRoute><AdminActivityLogs /></AdminRoute>} />
              <Route path="/admin/backup" element={<AdminRoute><AdminBackup /></AdminRoute>} />
              <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />
              <Route path="/admin/invoices" element={<AdminRoute><AdminInvoices /></AdminRoute>} />
              <Route path="/admin/clients" element={<AdminRoute><AdminClients /></AdminRoute>} />
              <Route path="/admin/quotation" element={<AdminRoute><AdminQuotation /></AdminRoute>} />
              <Route path="/admin/live-chat" element={<AdminRoute><AdminLiveChat /></AdminRoute>} />
              <Route path="/admin/chatbot" element={<AdminRoute><AdminChatbot /></AdminRoute>} />
              <Route path="/admin/email-templates" element={<AdminRoute><AdminEmailTemplates /></AdminRoute>} />
              <Route path="/admin/sliders" element={<AdminRoute><AdminSliders /></AdminRoute>} />

              <Route path="/page/:slug" element={<PageDetails />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <ChatbotWidget />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
