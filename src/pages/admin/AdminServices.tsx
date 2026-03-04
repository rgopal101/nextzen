import { useState } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Service {
  id: number;
  title: string;
  description: string;
  seoTitle: string;
  metaDescription: string;
  status: string;
  updated: string;
}

const initialServices: Service[] = [
  { id: 1, title: "Website Development", description: "Custom responsive websites", seoTitle: "Website Development Services", metaDescription: "Professional website development", status: "Active", updated: "Mar 1, 2026" },
  { id: 2, title: "Web Application Development", description: "Scalable web applications", seoTitle: "Web App Development", metaDescription: "Custom web app development", status: "Active", updated: "Feb 28, 2026" },
  { id: 3, title: "Mobile App Development", description: "iOS and Android apps", seoTitle: "Mobile App Development", metaDescription: "Mobile app development services", status: "Active", updated: "Feb 25, 2026" },
  { id: 4, title: "SEO Services", description: "Search engine optimization", seoTitle: "SEO Services India", metaDescription: "Data-driven SEO services", status: "Active", updated: "Feb 20, 2026" },
  { id: 5, title: "Digital Marketing", description: "Full-funnel marketing", seoTitle: "Digital Marketing Agency", metaDescription: "Digital marketing services", status: "Active", updated: "Feb 15, 2026" },
  { id: 6, title: "UI/UX Design", description: "User-centered design", seoTitle: "UI/UX Design Services", metaDescription: "UI/UX design for apps and websites", status: "Active", updated: "Feb 10, 2026" },
];

const AdminServices = () => {
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>(initialServices);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ title: "", description: "", seoTitle: "", metaDescription: "", status: "Active" });

  const handleSave = () => {
    if (!form.title) return;
    if (editing) {
      setServices(prev => prev.map(s => s.id === editing.id ? { ...s, ...form, updated: "Just now" } : s));
      toast({ title: "Service updated" });
    } else {
      setServices(prev => [...prev, { id: Date.now(), ...form, updated: "Just now" }]);
      toast({ title: "Service created" });
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: "", description: "", seoTitle: "", metaDescription: "", status: "Active" });
    setEditing(null);
    setOpen(false);
  };

  const handleEdit = (s: Service) => {
    setEditing(s);
    setForm({ title: s.title, description: s.description, seoTitle: s.seoTitle, metaDescription: s.metaDescription, status: s.status });
    setOpen(true);
  };

  const handleDelete = (id: number) => {
    setServices(prev => prev.filter(s => s.id !== id));
    toast({ title: "Service deleted" });
  };

  const filtered = services.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Services</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your service offerings</p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button variant="accent"><Plus size={16} /> Add Service</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit Service" : "Add Service"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Service Name *</label>
                  <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Website Development" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Service Image</label>
                  <Input type="file" accept="image/*" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Description</label>
                  <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} placeholder="Describe this service..." />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">SEO Title</label>
                  <Input value={form.seoTitle} onChange={e => setForm(f => ({ ...f, seoTitle: e.target.value }))} placeholder="SEO title for this service" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Meta Description</label>
                  <Textarea value={form.metaDescription} onChange={e => setForm(f => ({ ...f, metaDescription: e.target.value }))} rows={2} placeholder="Meta description for search" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Add"} Service</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Service Name</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Description</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Updated</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{s.title}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{s.description}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${s.status === "Active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{s.status}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{s.updated}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button onClick={() => handleEdit(s)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
                      </div>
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

export default AdminServices;
