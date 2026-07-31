import { useState } from "react";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Page { id: string; title: string; slug: string; content: string; featured_image: string | null; seo_title: string | null; meta_description: string | null; status: string; blocks: any; created_at: string; updated_at: string; }

const AdminPages = () => {
  const { data: pages, isLoading, remove } = useAdminTable<Page>("pages", "updated_at", false);
  const [search, setSearch] = useState("");
  const filtered = pages.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
const getPageUrl = (slug: string) => {
  switch (slug) {
    case "home":
      return "/";

    case "about":
    case "contact":
    case "services":
    case "blog":
    case "projects":
    case "testimonials":
  
      return `/${slug}`;

    default:
      return `/page/${slug}`;
  }
};
  return (
    <AdminLayout>
      <AdminBreadcrumb items={[{ label: "Manage Pages" }]} />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Pages</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage all website pages</p>
          </div>
          <Button asChild variant="accent"><Link to="/admin/pages/add"><Plus size={16} /> Add New Page</Link></Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pages..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Title</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Slug</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No pages yet. Create your first page.</td></tr>
                ) : filtered.map((page) => (
                  <tr key={page.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{page.title}</td>
                    <td className="p-4 text-sm text-muted-foreground font-mono text-xs">{page.slug}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${page.status === "published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{page.status}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(page.updated_at).toLocaleDateString()}</td>
                    <td className="p-4"><div className="flex gap-1">
                      <Link to={`/admin/pages/edit/${page.id}`} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></Link>
                      <button onClick={() => remove(page.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
                      {page.status === "published" && <Link  to={getPageUrl(page.slug)} target="_blank" className="p-1.5 rounded hover:bg-muted transition-colors"><Eye size={14} className="text-muted-foreground" /></Link>}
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

export default AdminPages;
