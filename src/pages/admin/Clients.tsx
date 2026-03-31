import { useState } from "react";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Client {
  id: string;
  name: string;
  company_name: string | null;
  gst_number: string | null;
  email: string | null;
  mobile: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pincode: string | null;
  created_at: string;
  updated_at: string;
}

const emptyForm = {
  name: "", company_name: "", gst_number: "", email: "", mobile: "",
  address: "", city: "", state: "", country: "India", pincode: "",
};

const AdminClients = () => {
  const { data: clients, isLoading, insert, update, remove } = useAdminTable<Client>("clients", "created_at", false);
  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewClient, setViewClient] = useState<Client | null>(null);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const handleSave = async () => {
    if (!form.name) return;
    const payload: any = {
      name: form.name,
      company_name: form.company_name || null,
      gst_number: form.gst_number || null,
      email: form.email || null,
      mobile: form.mobile || null,
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      country: form.country || null,
      pincode: form.pincode || null,
    };
    if (editingId) {
      await update({ id: editingId, ...payload });
    } else {
      await insert(payload);
    }
    setForm(emptyForm);
    setEditingId(null);
    setOpen(false);
  };

  const handleEdit = (c: Client) => {
    setEditingId(c.id);
    setForm({
      name: c.name, company_name: c.company_name || "", gst_number: c.gst_number || "",
      email: c.email || "", mobile: c.mobile || "", address: c.address || "",
      city: c.city || "", state: c.state || "", country: c.country || "India", pincode: c.pincode || "",
    });
    setOpen(true);
  };

  const handleView = (c: Client) => {
    setViewClient(c);
    setViewOpen(true);
  };

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.company_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Clients</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your client database</p>
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditingId(null); setForm(emptyForm); } }}>
            <DialogTrigger asChild><Button variant="accent"><Plus size={16} /> Add Client</Button></DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editingId ? "Edit Client" : "Add Client"}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Client Name *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Company Name</label><Input value={form.company_name} onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))} /></div>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">GST Number</label><Input value={form.gst_number} onChange={e => setForm(f => ({ ...f, gst_number: e.target.value }))} placeholder="e.g. 27AABCU9603R1ZM" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Email</label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Mobile</label><Input value={form.mobile} onChange={e => setForm(f => ({ ...f, mobile: e.target.value }))} placeholder="+91 9876543210" /></div>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">Address</label><Textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} rows={2} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">City</label><Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">State</label><Input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Country</label><Input value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Pincode</label><Input value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} /></div>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editingId ? "Update Client" : "Add Client"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* View Client Dialog */}
        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Client Details</DialogTitle></DialogHeader>
            {viewClient && (
              <div className="space-y-3 mt-2 text-sm">
                <div><span className="font-medium text-muted-foreground">Name:</span> {viewClient.name}</div>
                {viewClient.company_name && <div><span className="font-medium text-muted-foreground">Company:</span> {viewClient.company_name}</div>}
                {viewClient.gst_number && <div><span className="font-medium text-muted-foreground">GST:</span> {viewClient.gst_number}</div>}
                {viewClient.email && <div><span className="font-medium text-muted-foreground">Email:</span> {viewClient.email}</div>}
                {viewClient.mobile && <div><span className="font-medium text-muted-foreground">Mobile:</span> {viewClient.mobile}</div>}
                {viewClient.address && <div><span className="font-medium text-muted-foreground">Address:</span> {viewClient.address}</div>}
                <div><span className="font-medium text-muted-foreground">Location:</span> {[viewClient.city, viewClient.state, viewClient.country, viewClient.pincode].filter(Boolean).join(", ")}</div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Company</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Mobile</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">City</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">No clients yet</td></tr>
                : filtered.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{c.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{c.company_name || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground">{c.email || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground">{c.mobile || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground">{c.city || "—"}</td>
                    <td className="p-4"><div className="flex gap-1">
                      <button onClick={() => handleView(c)} className="p-1.5 rounded hover:bg-muted transition-colors"><Eye size={14} className="text-muted-foreground" /></button>
                      <button onClick={() => handleEdit(c)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                      <button onClick={() => remove(c.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
                    </div></td>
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

export default AdminClients;
