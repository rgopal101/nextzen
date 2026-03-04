import { useState } from "react";
import { Plus, Search, Edit, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Testimonial {
  id: number;
  clientName: string;
  company: string;
  photo: string;
  review: string;
  rating: number;
}

const initialTestimonials: Testimonial[] = [
  { id: 1, clientName: "Rajesh Kumar", company: "TechVision Pvt Ltd", photo: "", review: "Outstanding e-commerce platform that exceeded our expectations.", rating: 5 },
  { id: 2, clientName: "Priya Sharma", company: "GreenLeaf Solutions", photo: "", review: "Our traffic increased by 300% within 3 months of their SEO work.", rating: 5 },
  { id: 3, clientName: "Amit Patel", company: "CloudScale Inc", photo: "", review: "Professional, reliable, and innovative. Highly recommended!", rating: 5 },
];

const AdminTestimonials = () => {
  const { toast } = useToast();
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState({ clientName: "", company: "", photo: "", review: "", rating: 5 });

  const handleSave = () => {
    if (!form.clientName || !form.review) return;
    if (editing) {
      setTestimonials(prev => prev.map(t => t.id === editing.id ? { ...t, ...form } : t));
      toast({ title: "Testimonial updated" });
    } else {
      setTestimonials(prev => [...prev, { id: Date.now(), ...form }]);
      toast({ title: "Testimonial added" });
    }
    setForm({ clientName: "", company: "", photo: "", review: "", rating: 5 });
    setEditing(null);
    setOpen(false);
  };

  const handleEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({ clientName: t.clientName, company: t.company, photo: t.photo, review: t.review, rating: t.rating });
    setOpen(true);
  };

  const handleDelete = (id: number) => {
    setTestimonials(prev => prev.filter(t => t.id !== id));
    toast({ title: "Testimonial deleted" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Testimonials</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage client testimonials</p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditing(null); setForm({ clientName: "", company: "", photo: "", review: "", rating: 5 }); } }}>
            <DialogTrigger asChild>
              <Button variant="accent"><Plus size={16} /> Add Testimonial</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editing ? "Edit Testimonial" : "Add Testimonial"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Client Name *</label>
                  <Input value={form.clientName} onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))} placeholder="Client name" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Company</label>
                  <Input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} placeholder="Company name" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Photo URL</label>
                  <Input value={form.photo} onChange={e => setForm(f => ({ ...f, photo: e.target.value }))} placeholder="https://..." />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Review *</label>
                  <Textarea value={form.review} onChange={e => setForm(f => ({ ...f, review: e.target.value }))} rows={3} placeholder="Client review text" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Rating (1-5)</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(r => (
                      <button key={r} onClick={() => setForm(f => ({ ...f, rating: r }))} className="p-1">
                        <Star size={20} className={r <= form.rating ? "fill-accent text-accent" : "text-muted-foreground"} />
                      </button>
                    ))}
                  </div>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Add"} Testimonial</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search testimonials..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Client</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Company</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Review</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Rating</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {testimonials.map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{t.clientName}</td>
                    <td className="p-4 text-sm text-muted-foreground">{t.company}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{t.review}</td>
                    <td className="p-4">
                      <div className="flex gap-0.5">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={12} className="fill-accent text-accent" />)}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button onClick={() => handleEdit(t)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => handleDelete(t.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminTestimonials;
