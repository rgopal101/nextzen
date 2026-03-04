import { useState } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Service { id: string; title: string; slug: string; description: string; icon: string | null; image: string | null; seo_title: string | null; meta_description: string | null; status: string; sort_order: number; created_at: string; updated_at: string; }

const AdminServices = () => {
  const { data: services, isLoading, insert, update, remove } = useAdminTable<Service>("services", "sort_order", true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ title: "", slug: "", description: "", seo_title: "", meta_description: "", status: "active" });

  const handleSave = async () => {
    if (!form.title) return;
    const slug = form.slug || form.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const payload = { ...form, slug };
    if (editing) { await update({ id: editing.id, ...payload }); } else { await insert(payload as any); }
    resetForm();
  };

  const resetForm = () => { setForm({ title: "", slug: "", description: "", seo_title: "", meta_description: "", status: "active" }); setEditing(null); setOpen(false); };

  const handleEdit = (s: Service) => {
    setEditing(s);
    setForm({ title: s.title, slug: s.slug, description: s.description || "", seo_title: s.seo_title || "", meta_description: s.meta_description || "", status: s.status });
    setOpen(true);
  };

  const filtered = services.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div><h1 className="font-display text-2xl font-bold">Services</h1><p className="text-sm text-muted-foreground mt-1">Manage your service offerings</p></div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild><Button variant="accent"><Plus size={16} /> Add Service</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>{editing ? "Edit Service" : "Add Service"}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><label className="text-sm font-medium mb-1.5 block">Service Name *</label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Website Development" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Slug</label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="auto-generated" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Description</label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} placeholder="Describe this service..." /></div>
                <div><label className="text-sm font-medium mb-1.5 block">SEO Title</label><Input value={form.seo_title} onChange={e => setForm(f => ({ ...f, seo_title: e.target.value }))} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Meta Description</label><Textarea value={form.meta_description} onChange={e => setForm(f => ({ ...f, meta_description: e.target.value }))} rows={2} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="active">Active</option><option value="inactive">Inactive</option></select>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Add"} Service</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border"><div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services..." className="pl-9" /></div></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Service Name</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Description</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Updated</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No services yet. Add your first service.</td></tr>
                : filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{s.title}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{s.description}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${s.status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{s.status}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(s.updated_at).toLocaleDateString()}</td>
                    <td className="p-4"><div className="flex gap-1">
                      <button onClick={() => handleEdit(s)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                      <button onClick={() => remove(s.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminServices;
