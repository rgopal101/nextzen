import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { useAdminTable } from "@/hooks/use-admin-table";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

interface Project { id: string; title: string; client_name: string | null; description: string; images: string[]; tech_used: string[]; project_url: string | null; category: string | null; completion_date: string | null; status: string; created_at: string; updated_at: string; }

const ProjectForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const { data: projects, insert, update } = useAdminTable<Project>("projects", "created_at", false);
  const [form, setForm] = useState({ title: "", client_name: "", description: "", tech_used: "", project_url: "", category: "Web Development", completion_date: "", status: "in_progress" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && projects.length) {
      const proj = projects.find(p => p.id === id);
      if (proj) setForm({ title: proj.title, client_name: proj.client_name || "", description: proj.description || "", tech_used: (proj.tech_used || []).join(", "), project_url: proj.project_url || "", category: proj.category || "Web Development", completion_date: proj.completion_date || "", status: proj.status });
    }
  }, [isEdit, id, projects]);

  const handleSave = async (status?: string) => {
    if (!form.title) return;
    setSaving(true);
    const payload = { ...form, tech_used: form.tech_used.split(",").map(t => t.trim()).filter(Boolean), ...(status ? { status } : {}) };
    try {
      if (isEdit && id) { await update({ id, ...payload }); }
      else { await insert(payload as any); }
      navigate("/admin/projects");
    } finally { setSaving(false); }
  };

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const quillModules = useMemo(() => ({
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ align: [] }],
      ["blockquote", "code-block"],
      ["link", "image"],
      [{ color: [] }, { background: [] }],
      ["clean"],
    ],
  }), []);

  return (
    <AdminLayout>
      <AdminBreadcrumb items={[{ label: "Manage Projects", href: "/admin/projects" }, { label: isEdit ? "Edit Project" : "Add Project" }]} />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold">{isEdit ? "Edit Project" : "Add New Project"}</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/projects")}><X size={14} /> Cancel</Button>
          <Button variant="outline" size="sm" onClick={() => handleSave()} disabled={saving}><Save size={14} /> Save</Button>
          <Button variant="accent" size="sm" onClick={() => handleSave("completed")} disabled={saving}><Send size={14} /> Mark Complete</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="text-sm font-medium mb-1.5 block">Project Title *</label><Input value={form.title} onChange={e => set("title", e.target.value)} placeholder="Project name" /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Client Name</label><Input value={form.client_name} onChange={e => set("client_name", e.target.value)} placeholder="Client company" /></div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Project Description</label>
              <div className="bg-background rounded-md border border-input">
                <ReactQuill
                  theme="snow"
                  value={form.description}
                  onChange={(val) => set("description", val)}
                  modules={quillModules}
                  placeholder="Describe the project..."
                  style={{ minHeight: 250 }}
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="text-sm font-medium mb-1.5 block">Technology Used</label><Input value={form.tech_used} onChange={e => set("tech_used", e.target.value)} placeholder="React, Node.js, etc." /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Project URL</label><Input value={form.project_url} onChange={e => set("project_url", e.target.value)} placeholder="https://..." /></div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Status</h3>
            <select value={form.status} onChange={e => set("status", e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="planning">Planning</option><option value="in_progress">In Progress</option><option value="testing">Testing</option><option value="completed">Completed</option>
            </select>
          </div>
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Details</h3>
            <div><label className="text-xs text-muted-foreground mb-1 block">Category</label>
              <select value={form.category} onChange={e => set("category", e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option>Web Development</option><option>Web Application</option><option>Mobile App</option><option>SEO</option><option>Digital Marketing</option><option>UI/UX Design</option>
              </select>
            </div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Completion Date</label><Input type="date" value={form.completion_date} onChange={e => set("completion_date", e.target.value)} /></div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProjectForm;
