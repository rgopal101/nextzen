import { useState } from "react";
import { Search, Trash2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Lead { id: string; name: string; email: string; phone: string | null; message: string | null; source_page: string | null; created_at: string; }

const AdminLeads = () => {
  const { data: leads, isLoading, remove } = useAdminTable<Lead>("leads", "created_at", false);
  const [search, setSearch] = useState("");

  const filtered = leads.filter(l => l.name.toLowerCase().includes(search.toLowerCase()) || l.email.toLowerCase().includes(search.toLowerCase()));

  const exportCSV = () => {
    const headers = ["Name", "Email", "Phone", "Message", "Source", "Date"];
    const rows = leads.map(l => [l.name, l.email, l.phone || "", l.message || "", l.source_page || "", new Date(l.created_at).toLocaleDateString()]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "leads.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div><h1 className="font-display text-2xl font-bold">Leads</h1><p className="text-sm text-muted-foreground mt-1">Manage incoming leads and inquiries</p></div>
          <Button variant="accent" onClick={exportCSV}><Download size={16} /> Export CSV</Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border"><div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..." className="pl-9" /></div></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Phone</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Message</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Source</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">No leads yet</td></tr>
                : filtered.map((lead) => (
                  <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{lead.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{lead.email}</td>
                    <td className="p-4 text-sm text-muted-foreground">{lead.phone || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{lead.message || "—"}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{lead.source_page || "Direct"}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(lead.created_at).toLocaleDateString()}</td>
                    <td className="p-4"><button onClick={() => remove(lead.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button></td>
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
