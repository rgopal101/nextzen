import { useState } from "react";
import { Plus, Search, Edit, Trash2, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Testimonial { id: string; client_name: string; company: string | null; photo: string | null; review: string; rating: number; created_at: string; }

const AdminTestimonials = () => {
  const { data: testimonials, isLoading, remove } = useAdminTable<Testimonial>("testimonials", "created_at", false);
  const [search, setSearch] = useState("");
  const filtered = testimonials.filter(t => t.client_name.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <AdminBreadcrumb items={[{ label: "Testimonials" }]} />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div><h1 className="font-display text-2xl font-bold">Testimonials</h1><p className="text-sm text-muted-foreground mt-1">Manage client testimonials</p></div>
          <Button asChild variant="accent"><Link to="/admin/testimonials/add"><Plus size={16} /> Add Testimonial</Link></Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border"><div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search testimonials..." className="pl-9" /></div></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Client</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Company</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Review</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Rating</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No testimonials yet.</td></tr>
                : filtered.map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{t.client_name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{t.company || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{t.review}</td>
                    <td className="p-4"><div className="flex gap-0.5">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={12} className="fill-accent text-accent" />)}</div></td>
                    <td className="p-4"><div className="flex gap-1">
                      <Link to={`/admin/testimonials/edit/${t.id}`} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></Link>
                      <button onClick={() => remove(t.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminTestimonials;
