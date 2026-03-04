import { useState } from "react";
import { Plus, Search, Edit, Trash2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Project { id: string; title: string; client_name: string | null; description: string; images: string[]; tech_used: string[]; project_url: string | null; category: string | null; completion_date: string | null; status: string; created_at: string; updated_at: string; }

const AdminProjects = () => {
  const { data: projects, isLoading, remove } = useAdminTable<Project>("projects", "created_at", false);
  const [search, setSearch] = useState("");
  const filtered = projects.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <AdminBreadcrumb items={[{ label: "Manage Projects" }]} />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div><h1 className="font-display text-2xl font-bold">Projects</h1><p className="text-sm text-muted-foreground mt-1">Manage portfolio projects</p></div>
          <Button asChild variant="accent"><Link to="/admin/projects/add"><Plus size={16} /> Add Project</Link></Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border"><div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..." className="pl-9" /></div></div>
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
                : filtered.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No projects yet.</td></tr>
                : filtered.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{p.title}</td>
                    <td className="p-4 text-sm text-muted-foreground">{p.client_name || "—"}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{p.category || "—"}</span></td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${p.status === "completed" ? "bg-green-100 text-green-700" : p.status === "in_progress" ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>{p.status}</span></td>
                    <td className="p-4"><div className="flex gap-1">
                      {p.project_url && <a href={p.project_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-muted transition-colors"><ExternalLink size={14} className="text-muted-foreground" /></a>}
                      <Link to={`/admin/projects/edit/${p.id}`} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></Link>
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
