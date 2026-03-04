import { useQuery } from "@tanstack/react-query";
import { FileText, Newspaper, FolderOpen, MessageSquare, Users, Plus, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/AdminLayout";

const AdminDashboard = () => {
  const { data: pageCount = 0 } = useQuery({
    queryKey: ["pages-count"],
    queryFn: async () => {
      const { count } = await supabase.from("pages").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });
  const { data: postCount = 0 } = useQuery({
    queryKey: ["posts-count"],
    queryFn: async () => {
      const { count } = await supabase.from("posts").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });
  const { data: projectCount = 0 } = useQuery({
    queryKey: ["projects-count"],
    queryFn: async () => {
      const { count } = await supabase.from("projects").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });
  const { data: testimonialCount = 0 } = useQuery({
    queryKey: ["testimonials-count"],
    queryFn: async () => {
      const { count } = await supabase.from("testimonials").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });
  const { data: leadCount = 0 } = useQuery({
    queryKey: ["leads-count"],
    queryFn: async () => {
      const { count } = await supabase.from("leads").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });
  const { data: recentLeads = [] } = useQuery({
    queryKey: ["recent-leads"],
    queryFn: async () => {
      const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(5);
      return data ?? [];
    },
  });

  const widgets = [
    { label: "Total Pages", value: pageCount, icon: FileText },
    { label: "Total Blog Posts", value: postCount, icon: Newspaper },
    { label: "Total Projects", value: projectCount, icon: FolderOpen },
    { label: "Total Testimonials", value: testimonialCount, icon: MessageSquare },
    { label: "Total Leads", value: leadCount, icon: Users },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Welcome back! Here's an overview of your site.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/admin/pages/add"><Plus size={14} /> New Page</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/admin/posts/add"><Plus size={14} /> New Post</Link></Button>
            <Button asChild variant="accent" size="sm"><Link to="/admin/projects/add"><Plus size={14} /> New Project</Link></Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {widgets.map((w) => (
            <div key={w.label} className="bg-card rounded-xl p-5 border border-border card-hover">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <w.icon size={20} className="text-primary" />
                </div>
              </div>
              <div className="text-2xl font-display font-bold">{w.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{w.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Leads */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-display font-semibold">Recent Leads</h2>
            <Link to="/admin/leads" className="text-xs text-accent hover:underline flex items-center gap-1">View all <ArrowUpRight size={12} /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Source</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentLeads.length === 0 ? (
                  <tr><td colSpan={4} className="p-8 text-center text-sm text-muted-foreground">No leads yet</td></tr>
                ) : (
                  recentLeads.map((lead: any) => (
                    <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="p-4 text-sm font-medium">{lead.name}</td>
                      <td className="p-4 text-sm text-muted-foreground">{lead.email}</td>
                      <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{lead.source_page || "Direct"}</span></td>
                      <td className="p-4 text-sm text-muted-foreground">{new Date(lead.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
