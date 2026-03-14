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

interface Service { id: string; title: string; slug: string; description: string; icon: string | null; image: string | null; seo_title: string | null; meta_description: string | null; status: string; sort_order: number; created_at: string; updated_at: string; }

const ServiceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const { data: services, insert, update } = useAdminTable<Service>("services", "sort_order", true);
  const [form, setForm] = useState({ title: "", slug: "", description: "", icon: "", image: "", seo_title: "", meta_description: "", status: "active" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && services.length) {
      const svc = services.find(s => s.id === id);
      if (svc) setForm({ title: svc.title, slug: svc.slug, description: svc.description || "", icon: svc.icon || "", image: svc.image || "", seo_title: svc.seo_title || "", meta_description: svc.meta_description || "", status: svc.status });
    }
  }, [isEdit, id, services]);

  const handleSave = async (status?: string) => {
    if (!form.title) return;
    setSaving(true);
    const slug = form.slug || form.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const payload = { ...form, slug, ...(status ? { status } : {}) };
    try {
      if (isEdit && id) { await update({ id, ...payload }); }
      else { await insert(payload as any); }
      navigate("/admin/services");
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
      <AdminBreadcrumb items={[{ label: "Manage Services", href: "/admin/services" }, { label: isEdit ? "Edit Service" : "Add Service" }]} />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold">{isEdit ? "Edit Service" : "Add New Service"}</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/services")}><X size={14} /> Cancel</Button>
          <Button variant="outline" size="sm" onClick={() => handleSave()} disabled={saving}><Save size={14} /> Save</Button>
          <Button variant="accent" size="sm" onClick={() => handleSave("active")} disabled={saving}><Send size={14} /> Publish</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <div><label className="text-sm font-medium mb-1.5 block">Service Title *</label><Input value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Web Development" className="text-lg" /></div>
            <div><label className="text-sm font-medium mb-1.5 block">Slug</label><Input value={form.slug} onChange={e => set("slug", e.target.value)} placeholder="auto-generated" /></div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description</label>
              <div className="bg-background rounded-md border border-input">
                <ReactQuill
                  theme="snow"
                  value={form.description}
                  onChange={(val) => set("description", val)}
                  modules={quillModules}
                  placeholder="Describe the service..."
                  style={{ minHeight: 200 }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Status</h3>
            <select value={form.status} onChange={e => set("status", e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="active">Active</option><option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Icon / Image</h3>
            <div><label className="text-xs text-muted-foreground mb-1 block">Icon Name</label><Input value={form.icon} onChange={e => set("icon", e.target.value)} placeholder="e.g. Globe, Code" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Image URL</label><Input value={form.image} onChange={e => set("image", e.target.value)} placeholder="https://..." /></div>
            {form.image && <img src={form.image} alt="" className="rounded-lg w-full h-32 object-cover" />}
          </div>
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">SEO Settings</h3>
            <div><label className="text-xs text-muted-foreground mb-1 block">SEO Title</label><Input value={form.seo_title} onChange={e => set("seo_title", e.target.value)} /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Meta Description</label><Textarea value={form.meta_description} onChange={e => set("meta_description", e.target.value)} rows={3} /></div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ServiceForm;
