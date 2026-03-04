import { useState } from "react";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Post {
  id: number;
  title: string;
  category: string;
  tags: string;
  seoTitle: string;
  metaDescription: string;
  status: string;
  date: string;
}

const initialPosts: Post[] = [
  { id: 1, title: "Top Web Development Trends in 2026", category: "Web Development", tags: "web, trends, 2026", seoTitle: "Top Web Dev Trends 2026", metaDescription: "Explore the latest web development trends", status: "Published", date: "Feb 28, 2026" },
  { id: 2, title: "SEO Best Practices for Small Businesses", category: "SEO", tags: "seo, business", seoTitle: "SEO Best Practices", metaDescription: "Learn SEO strategies for small businesses", status: "Published", date: "Feb 20, 2026" },
  { id: 3, title: "The Complete Mobile App Development Guide", category: "Mobile Development", tags: "mobile, apps, guide", seoTitle: "Mobile App Dev Guide", metaDescription: "Complete guide to mobile app development", status: "Draft", date: "Feb 15, 2026" },
  { id: 4, title: "Maximizing Your Digital Marketing ROI", category: "Digital Marketing", tags: "marketing, ROI", seoTitle: "Digital Marketing ROI", metaDescription: "How to maximize digital marketing returns", status: "Published", date: "Feb 10, 2026" },
];

const AdminPosts = () => {
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ title: "", category: "", tags: "", seoTitle: "", metaDescription: "", status: "Draft" });

  const handleSave = () => {
    if (!form.title) return;
    if (editing) {
      setPosts(prev => prev.map(p => p.id === editing.id ? { ...p, ...form, date: "Just now" } : p));
      toast({ title: "Post updated" });
    } else {
      setPosts(prev => [...prev, { id: Date.now(), ...form, date: "Just now" }]);
      toast({ title: "Post created" });
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: "", category: "", tags: "", seoTitle: "", metaDescription: "", status: "Draft" });
    setEditing(null);
    setOpen(false);
  };

  const handleEdit = (p: Post) => {
    setEditing(p);
    setForm({ title: p.title, category: p.category, tags: p.tags, seoTitle: p.seoTitle, metaDescription: p.metaDescription, status: p.status });
    setOpen(true);
  };

  const handleDelete = (id: number) => {
    setPosts(prev => prev.filter(p => p.id !== id));
    toast({ title: "Post deleted" });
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
            <DialogTrigger asChild>
              <Button variant="accent"><Plus size={16} /> New Post</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit Post" : "Create Post"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Title *</label>
                  <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Post title" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Category</label>
                    <Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="e.g. Web Development" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Tags</label>
                    <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="tag1, tag2, tag3" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Featured Image</label>
                  <Input type="file" accept="image/*" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Content</label>
                  <Textarea rows={5} placeholder="Write your blog post content..." />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">SEO Title</label>
                  <Input value={form.seoTitle} onChange={e => setForm(f => ({ ...f, seoTitle: e.target.value }))} placeholder="SEO title" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Meta Description</label>
                  <Textarea value={form.metaDescription} onChange={e => setForm(f => ({ ...f, metaDescription: e.target.value }))} rows={2} placeholder="Meta description for search" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                    <option>Draft</option>
                    <option>Published</option>
                  </select>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Create"} Post</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search posts..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Category</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Tags</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((post) => (
                  <tr key={post.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{post.title}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{post.category}</span></td>
                    <td className="p-4 text-xs text-muted-foreground">{post.tags}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${post.status === "Published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {post.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{post.date}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded hover:bg-muted transition-colors"><Eye size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => handleEdit(post)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => handleDelete(post.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminPosts;
