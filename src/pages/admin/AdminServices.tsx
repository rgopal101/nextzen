import { useState } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Service { id: string; title: string; slug: string; description: string; icon: string | null; image: string | null; seo_title: string | null; meta_description: string | null; status: string; sort_order: number; created_at: string; updated_at: string; }

const AdminServices = () => {
  const { data: services, isLoading, remove } = useAdminTable<Service>("services", "sort_order", true);
  const [search, setSearch] = useState("");
  const filtered = services.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));
  const stripHtml = (html: string) => {
  const div = document.createElement("div");
  div.innerHTML = html;

  return div.textContent
    ?.replace(/\s+/g, " ")
    .trim() || "";
};

  return (
    <AdminLayout>
      <AdminBreadcrumb items={[{ label: "Manage Services" }]} />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div><h1 className="font-display text-2xl font-bold">Services</h1><p className="text-sm text-muted-foreground mt-1">Manage your service offerings</p></div>
          <Button asChild variant="accent"><Link to="/admin/services/add"><Plus size={16} /> Add Service</Link></Button>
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
                : filtered.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No services yet.</td></tr>
                : filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{s.title}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate"
                     dangerouslySetInnerHTML={{ __html: s.description || "" }}
></td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${s.status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{s.status}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(s.updated_at).toLocaleDateString()}</td>
                    <td className="p-4"><div className="flex gap-1">
                      <Link to={`/admin/services/edit/${s.id}`} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></Link>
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
