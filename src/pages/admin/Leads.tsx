import { Search, Trash2, Download, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";

const leads = [
  { name: "Rahul Verma", email: "rahul@example.com", phone: "+91-98765-43210", message: "Need a website for my business", source: "Contact Form", date: "Mar 3, 2026" },
  { name: "Sneha Gupta", email: "sneha@example.com", phone: "+91-87654-32109", message: "Looking for SEO services", source: "Service Inquiry", date: "Mar 2, 2026" },
  { name: "Vikram Singh", email: "vikram@example.com", phone: "+91-76543-21098", message: "Mobile app development inquiry", source: "Chatbot", date: "Mar 1, 2026" },
  { name: "Ananya Roy", email: "ananya@example.com", phone: "+91-65432-10987", message: "E-commerce website project", source: "Contact Form", date: "Feb 28, 2026" },
  { name: "Deepak Kumar", email: "deepak@example.com", phone: "+91-54321-09876", message: "Digital marketing proposal", source: "Service Inquiry", date: "Feb 27, 2026" },
];

const AdminLeads = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Leads</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage incoming leads and inquiries</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline"><Filter size={16} /> Filter</Button>
            <Button variant="accent"><Download size={16} /> Export CSV</Button>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search leads..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Phone</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Source</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.email} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{lead.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{lead.email}</td>
                    <td className="p-4 text-sm text-muted-foreground">{lead.phone}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{lead.source}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{lead.date}</td>
                    <td className="p-4">
                      <button className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminLeads;
