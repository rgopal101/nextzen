import { useState } from "react";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Post { id: string; title: string; content: string; featured_image: string | null; category: string | null; tags: string[]; seo_title: string | null; meta_description: string | null; status: string; created_at: string; updated_at: string; }

const AdminPosts = () => {
  const { data: posts, isLoading, insert, update, remove } = useAdminTable<Post>("posts", "updated_at", false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ title: "", category: "", tags: "", seo_title: "", meta_description: "", status: "draft", content: "" });

  const handleSave = async () => {
    if (!form.title) return;
    const payload = { ...form, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) };
    if (editing) {
      await update({ id: editing.id, ...payload });
    } else {
      await insert(payload as any);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: "", category: "", tags: "", seo_title: "", meta_description: "", status: "draft", content: "" });
    setEditing(null);
    setOpen(false);
  };

  const handleEdit = (p: Post) => {
    setEditing(p);
    setForm({ title: p.title, category: p.category || "", tags: (p.tags || []).join(", "), seo_title: p.seo_title || "", meta_description: p.meta_description || "", status: p.status, content: p.content || "" });
    setOpen(true);
  };

  const filtered = posts.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Blog Posts</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your blog content</p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild><Button variant="accent"><Plus size={16} /> New Post</Button></DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editing ? "Edit Post" : "Create Post"}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><label className="text-sm font-medium mb-1.5 block">Title *</label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Post title" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Category</label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="e.g. Web Development" /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Tags</label><Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="tag1, tag2, tag3" /></div>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">Content</label><Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={5} placeholder="Write your blog post content..." /></div>
                <div><label className="text-sm font-medium mb-1.5 block">SEO Title</label><Input value={form.seo_title} onChange={e => setForm(f => ({ ...f, seo_title: e.target.value }))} placeholder="SEO title" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Meta Description</label><Textarea value={form.meta_description} onChange={e => setForm(f => ({ ...f, meta_description: e.target.value }))} rows={2} placeholder="Meta description" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="draft">Draft</option><option value="published">Published</option></select>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Create"} Post</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border"><div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search posts..." className="pl-9" /></div></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Title</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Category</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No posts yet. Create your first post.</td></tr>
                : filtered.map((post) => (
                  <tr key={post.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{post.title}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{post.category || "—"}</span></td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${post.status === "published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{post.status}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(post.created_at).toLocaleDateString()}</td>
                    <td className="p-4"><div className="flex gap-1">
                      <button onClick={() => handleEdit(post)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                      <button onClick={() => remove(post.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminPosts;
