import { useState } from "react";
import { Search, Trash2, Download, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Lead { id: string; name: string; email: string; phone: string | null; message: string | null; source_page: string | null; created_at: string; }

const AdminLeads = () => {
  const { data: leads, isLoading, remove } = useAdminTable<Lead>("leads", "created_at", false);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [viewLead, setViewLead] = useState<Lead | null>(null);

  const filtered = leads.filter(l => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) || l.email.toLowerCase().includes(search.toLowerCase());
    const matchDate = !dateFilter || l.created_at.startsWith(dateFilter);
    return matchSearch && matchDate;
  });

  const exportCSV = () => {
    const headers = ["Name", "Email", "Phone", "Message", "Source", "Date & Time"];
    const rows = leads.map(l => [l.name, l.email, l.phone || "", l.message || "", l.source_page || "", new Date(l.created_at).toLocaleString()]);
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
          <div><h1 className="font-display text-2xl font-bold">Leads / Client List</h1><p className="text-sm text-muted-foreground mt-1">All form submissions and inquiries</p></div>
          <Button variant="accent" onClick={exportCSV}><Download size={16} /> Export CSV</Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-3">
            <div className="relative max-w-xs flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="pl-9" /></div>
            <Input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="max-w-[180px]" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Phone</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Message</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Source</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Date & Time</th>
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
                    <td className="p-4 text-sm text-muted-foreground">{new Date(lead.created_at).toLocaleString()}</td>
                    <td className="p-4 flex gap-1">
                      <button onClick={() => setViewLead(lead)} className="p-1.5 rounded hover:bg-muted transition-colors"><Eye size={14} className="text-muted-foreground" /></button>
                      <button onClick={() => remove(lead.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-border text-xs text-muted-foreground">Total: {filtered.length} lead(s)</div>
        </div>
      </div>

      <Dialog open={!!viewLead} onOpenChange={() => setViewLead(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Lead Details</DialogTitle></DialogHeader>
          {viewLead && (
            <div className="space-y-3 text-sm">
              <div><strong>Name:</strong> {viewLead.name}</div>
              <div><strong>Email:</strong> {viewLead.email}</div>
              <div><strong>Phone:</strong> {viewLead.phone || "N/A"}</div>
              <div><strong>Source:</strong> {viewLead.source_page || "Direct"}</div>
              <div><strong>Date:</strong> {new Date(viewLead.created_at).toLocaleString()}</div>
              <div><strong>Message:</strong><p className="mt-1 p-3 bg-muted rounded-lg whitespace-pre-wrap">{viewLead.message || "No message"}</p></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminLeads;
