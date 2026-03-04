import { useState } from "react";
import { Plus, Search, Edit, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Project {
  id: number;
  title: string;
  client: string;
  description: string;
  techUsed: string;
  projectUrl: string;
  category: string;
  completionDate: string;
  status: string;
}

const initialProjects: Project[] = [
  { id: 1, title: "E-Commerce Platform", client: "TechVision Pvt Ltd", description: "Full-featured e-commerce platform", techUsed: "React, Node.js, MongoDB", projectUrl: "https://example.com", category: "Web Development", completionDate: "2026-01-15", status: "Completed" },
  { id: 2, title: "Healthcare Mobile App", client: "MedCare Solutions", description: "Cross-platform mobile app for patient management", techUsed: "Flutter, Firebase", projectUrl: "", category: "Mobile App", completionDate: "2026-02-10", status: "In Progress" },
  { id: 3, title: "SaaS Analytics Dashboard", client: "DataStream Inc", description: "Real-time analytics dashboard", techUsed: "Next.js, PostgreSQL, AWS", projectUrl: "https://example.com", category: "Web Application", completionDate: "2025-12-20", status: "Completed" },
];

const AdminProjects = () => {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState({ title: "", client: "", description: "", techUsed: "", projectUrl: "", category: "Web Development", completionDate: "", status: "In Progress" });

  const handleSave = () => {
    if (!form.title || !form.client) return;
    if (editing) {
      setProjects(prev => prev.map(p => p.id === editing.id ? { ...p, ...form } : p));
      toast({ title: "Project updated" });
    } else {
      setProjects(prev => [...prev, { id: Date.now(), ...form }]);
      toast({ title: "Project added" });
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: "", client: "", description: "", techUsed: "", projectUrl: "", category: "Web Development", completionDate: "", status: "In Progress" });
    setEditing(null);
    setOpen(false);
  };

  const handleEdit = (p: Project) => {
    setEditing(p);
    setForm({ title: p.title, client: p.client, description: p.description, techUsed: p.techUsed, projectUrl: p.projectUrl, category: p.category, completionDate: p.completionDate, status: p.status });
    setOpen(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Projects</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage portfolio projects</p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button variant="accent"><Plus size={16} /> Add Project</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit Project" : "Add Project"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Project Title *</label>
                    <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Client Name *</label>
                    <Input value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Description</label>
                  <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Technology Used</label>
                    <Input value={form.techUsed} onChange={e => setForm(f => ({ ...f, techUsed: e.target.value }))} placeholder="React, Node.js..." />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Project URL</label>
                    <Input value={form.projectUrl} onChange={e => setForm(f => ({ ...f, projectUrl: e.target.value }))} placeholder="https://..." />
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Category</label>
                    <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option>Web Development</option>
                      <option>Web Application</option>
                      <option>Mobile App</option>
                      <option>SEO</option>
                      <option>Digital Marketing</option>
                      <option>UI/UX Design</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Completion Date</label>
                    <Input type="date" value={form.completionDate} onChange={e => setForm(f => ({ ...f, completionDate: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option>Planning</option>
                      <option>In Progress</option>
                      <option>Testing</option>
                      <option>Completed</option>
                    </select>
                  </div>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Add"} Project</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search projects..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Client</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Category</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{p.title}</td>
                    <td className="p-4 text-sm text-muted-foreground">{p.client}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{p.category}</span></td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        p.status === "Completed" ? "bg-green-100 text-green-700" :
                        p.status === "In Progress" ? "bg-blue-100 text-blue-700" :
                        p.status === "Testing" ? "bg-yellow-100 text-yellow-700" :
                        "bg-muted text-muted-foreground"
                      }`}>{p.status}</span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{p.completionDate}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        {p.projectUrl && <a href={p.projectUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-muted transition-colors"><ExternalLink size={14} className="text-muted-foreground" /></a>}
                        <button onClick={() => handleEdit(p)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => { setProjects(prev => prev.filter(x => x.id !== p.id)); toast({ title: "Project deleted" }); }} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminProjects;
