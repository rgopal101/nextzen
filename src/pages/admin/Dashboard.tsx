import { BarChart3, Users, FolderOpen, Briefcase, Newspaper, DollarSign, TrendingUp, ArrowUpRight } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";

const widgets = [
  { label: "Total Visitors", value: "12,450", icon: TrendingUp, change: "+12%" },
  { label: "Total Leads", value: "342", icon: Users, change: "+8%" },
  { label: "Total Projects", value: "48", icon: FolderOpen, change: "+3" },
  { label: "Total Clients", value: "56", icon: Briefcase, change: "+5" },
  { label: "Blog Posts", value: "87", icon: Newspaper, change: "+12" },
  { label: "Revenue", value: "₹24.5L", icon: DollarSign, change: "+18%" },
];

const recentLeads = [
  { name: "Rahul Verma", email: "rahul@example.com", source: "Contact Form", date: "Mar 3, 2026" },
  { name: "Sneha Gupta", email: "sneha@example.com", source: "Service Inquiry", date: "Mar 2, 2026" },
  { name: "Vikram Singh", email: "vikram@example.com", source: "Chatbot", date: "Mar 1, 2026" },
  { name: "Ananya Roy", email: "ananya@example.com", source: "Contact Form", date: "Feb 28, 2026" },
];

const AdminDashboard = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome back! Here's an overview of your site.</p>
        </div>

        {/* Widgets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {widgets.map((w) => (
            <div key={w.label} className="bg-card rounded-xl p-5 border border-border card-hover">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <w.icon size={20} className="text-primary" />
                </div>
                <span className="text-xs font-medium text-green-600 flex items-center gap-0.5">
                  {w.change} <ArrowUpRight size={12} />
                </span>
              </div>
              <div className="text-2xl font-display font-bold">{w.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{w.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Leads */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-5 border-b border-border">
            <h2 className="font-display font-semibold">Recent Leads</h2>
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
                {recentLeads.map((lead) => (
                  <tr key={lead.email} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{lead.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{lead.email}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{lead.source}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{lead.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card rounded-xl p-5 border border-border">
            <h3 className="font-display font-semibold mb-4">Project Status</h3>
            <div className="space-y-3">
              {[
                { label: "Planning", count: 4, color: "bg-blue-500" },
                { label: "In Progress", count: 8, color: "bg-accent" },
                { label: "Testing", count: 3, color: "bg-yellow-500" },
                { label: "Completed", count: 33, color: "bg-green-500" },
              ].map((s) => (
                <div key={s.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                    <span className="text-sm">{s.label}</span>
                  </div>
                  <span className="text-sm font-medium">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card rounded-xl p-5 border border-border">
            <h3 className="font-display font-semibold mb-4">Monthly Overview</h3>
            <div className="flex items-center justify-center h-40">
              <div className="text-center">
                <BarChart3 size={48} className="text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Connect to Cloud for live analytics</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
