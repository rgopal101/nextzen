import { useState } from "react";
import { Plus, Search, Edit, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Project { id: string; title: string; client_name: string | null; description: string; images: string[]; tech_used: string[]; project_url: string | null; category: string | null; completion_date: string | null; status: string; created_at: string; updated_at: string; }

const AdminProjects = () => {
  const { data: projects, isLoading, insert, update, remove } = useAdminTable<Project>("projects", "created_at", false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState({ title: "", client_name: "", description: "", tech_used: "", project_url: "", category: "Web Development", completion_date: "", status: "in_progress" });

  const handleSave = async () => {
    if (!form.title) return;
    const payload = { ...form, tech_used: form.tech_used.split(",").map(t => t.trim()).filter(Boolean) };
    if (editing) { await update({ id: editing.id, ...payload }); } else { await insert(payload as any); }
    resetForm();
  };

  const resetForm = () => { setForm({ title: "", client_name: "", description: "", tech_used: "", project_url: "", category: "Web Development", completion_date: "", status: "in_progress" }); setEditing(null); setOpen(false); };

  const handleEdit = (p: Project) => {
    setEditing(p);
    setForm({ title: p.title, client_name: p.client_name || "", description: p.description || "", tech_used: (p.tech_used || []).join(", "), project_url: p.project_url || "", category: p.category || "Web Development", completion_date: p.completion_date || "", status: p.status });
    setOpen(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div><h1 className="font-display text-2xl font-bold">Projects</h1><p className="text-sm text-muted-foreground mt-1">Manage portfolio projects</p></div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild><Button variant="accent"><Plus size={16} /> Add Project</Button></DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editing ? "Edit Project" : "Add Project"}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Project Title *</label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Client Name</label><Input value={form.client_name} onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))} /></div>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">Description</label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} /></div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Technology Used</label><Input value={form.tech_used} onChange={e => setForm(f => ({ ...f, tech_used: e.target.value }))} placeholder="React, Node.js..." /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Project URL</label><Input value={form.project_url} onChange={e => setForm(f => ({ ...f, project_url: e.target.value }))} placeholder="https://..." /></div>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Category</label>
                    <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option>Web Development</option><option>Web Application</option><option>Mobile App</option><option>SEO</option><option>Digital Marketing</option><option>UI/UX Design</option>
                    </select></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Completion Date</label><Input type="date" value={form.completion_date} onChange={e => setForm(f => ({ ...f, completion_date: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option value="planning">Planning</option><option value="in_progress">In Progress</option><option value="testing">Testing</option><option value="completed">Completed</option>
                    </select></div>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Add"} Project</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Title</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Client</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Category</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                : projects.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No projects yet. Add your first project.</td></tr>
                : projects.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{p.title}</td>
                    <td className="p-4 text-sm text-muted-foreground">{p.client_name || "—"}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{p.category || "—"}</span></td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${p.status === "completed" ? "bg-green-100 text-green-700" : p.status === "in_progress" ? "bg-blue-100 text-blue-700" : p.status === "testing" ? "bg-yellow-100 text-yellow-700" : "bg-muted text-muted-foreground"}`}>{p.status}</span></td>
                    <td className="p-4"><div className="flex gap-1">
                      {p.project_url && <a href={p.project_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-muted transition-colors"><ExternalLink size={14} className="text-muted-foreground" /></a>}
                      <button onClick={() => handleEdit(p)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                      <button onClick={() => remove(p.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminProjects;
