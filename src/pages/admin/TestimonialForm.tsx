import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Testimonial { id: string; client_name: string; company: string | null; photo: string | null; review: string; rating: number; created_at: string; }

const TestimonialForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const { data: testimonials, insert, update } = useAdminTable<Testimonial>("testimonials", "created_at", false);
  const [form, setForm] = useState({ client_name: "", company: "", photo: "", review: "", rating: 5 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && testimonials.length) {
      const t = testimonials.find(t => t.id === id);
      if (t) setForm({ client_name: t.client_name, company: t.company || "", photo: t.photo || "", review: t.review, rating: t.rating });
    }
  }, [isEdit, id, testimonials]);

  const handleSave = async () => {
    if (!form.client_name || !form.review) return;
    setSaving(true);
    try {
      if (isEdit && id) { await update({ id, ...form }); }
      else { await insert(form as any); }
      navigate("/admin/testimonials");
    } finally { setSaving(false); }
  };

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  return (
    <AdminLayout>
      <AdminBreadcrumb items={[{ label: "Testimonials", href: "/admin/testimonials" }, { label: isEdit ? "Edit Testimonial" : "Add Testimonial" }]} />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold">{isEdit ? "Edit Testimonial" : "Add New Testimonial"}</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/testimonials")}><X size={14} /> Cancel</Button>
          <Button variant="accent" size="sm" onClick={handleSave} disabled={saving}><Save size={14} /> Save</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="text-sm font-medium mb-1.5 block">Client Name *</label><Input value={form.client_name} onChange={e => set("client_name", e.target.value)} placeholder="Full name" /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Company Name</label><Input value={form.company} onChange={e => set("company", e.target.value)} placeholder="Company" /></div>
            </div>
            <div><label className="text-sm font-medium mb-1.5 block">Review Text *</label><Textarea value={form.review} onChange={e => set("review", e.target.value)} rows={6} placeholder="Client review..." /></div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Rating</h3>
            <div className="flex gap-1">{[1,2,3,4,5].map(r => <button key={r} onClick={() => set("rating", r)} className="p-1"><Star size={24} className={r <= form.rating ? "fill-accent text-accent" : "text-muted-foreground"} /></button>)}</div>
          </div>
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Photo</h3>
            <Input value={form.photo} onChange={e => set("photo", e.target.value)} placeholder="Photo URL" />
            {form.photo && <img src={form.photo} alt="" className="rounded-full w-20 h-20 object-cover mx-auto" />}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default TestimonialForm;
