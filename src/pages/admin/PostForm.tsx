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

interface Post { id: string; title: string; slug: string; content: string; featured_image: string | null; category: string | null; tags: string[]; seo_title: string | null; meta_description: string | null; status: string; created_at: string; updated_at: string; }

const generateSlug = (title: string) => title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

const PostForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const { data: posts, insert, update } = useAdminTable<Post>("posts", "updated_at", false);
  const [form, setForm] = useState({ title: "", slug: "", content: "", featured_image: "", category: "", tags: "", seo_title: "", meta_description: "", status: "draft" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && posts.length) {
      const post = posts.find(p => p.id === id);
      if (post) setForm({ title: post.title, slug: post.slug || "", content: post.content || "", featured_image: post.featured_image || "", category: post.category || "", tags: (post.tags || []).join(", "), seo_title: post.seo_title || "", meta_description: post.meta_description || "", status: post.status });
         if (post) setForm({ title: post.title, slug: post.slug || "", content: post.content || "", featured_image: post.featured_image || "", category: post.category || "", tags: (post.tags || []).join(", "), seo_title: post.seo_title || "", meta_description: post.meta_description || "", status: post.status });

    }
  }, [isEdit, id, posts]);

  const handleSave = async (status?: string) => {
    if (!form.title) return;
    setSaving(true);
    const slug = form.slug || generateSlug(form.title);
    const payload = { ...form, slug, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean), ...(status ? { status } : {}) };
    try {
      if (isEdit && id) { await update({ id, ...payload }); }
      else { await insert(payload as any); }
      navigate("/admin/posts");
    } finally { setSaving(false); }
  };

  const set = (key: string, val: string) => {
    setForm(f => {
      const updated = { ...f, [key]: val };
      if (key === "title" && !isEdit) updated.slug = generateSlug(val);
      return updated;
    });
  };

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
      <AdminBreadcrumb items={[{ label: "Manage Blog", href: "/admin/posts" }, { label: isEdit ? "Edit Post" : "Add Post" }]} />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold">{isEdit ? "Edit Post" : "Add New Post"}</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/posts")}><X size={14} /> Cancel</Button>
          <Button variant="outline" size="sm" onClick={() => handleSave("draft")} disabled={saving}><Save size={14} /> Save Draft</Button>
          <Button variant="accent" size="sm" onClick={() => handleSave("published")} disabled={saving}><Send size={14} /> Publish</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <div><label className="text-sm font-medium mb-1.5 block">Post Title *</label><Input value={form.title} onChange={e => set("title", e.target.value)} placeholder="Enter post title" className="text-lg" /></div>
            <div><label className="text-sm font-medium mb-1.5 block">Slug</label><Input value={form.slug} onChange={e => set("slug", e.target.value)} placeholder="post-url-slug" className="text-sm" /></div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Content</label>
              <div className="bg-background rounded-md border border-input">
                <ReactQuill
                  theme="snow"
                  value={form.content}
                  onChange={(val) => set("content", val)}
                  modules={quillModules}
                  placeholder="Write your blog post content..."
                  style={{ minHeight: 300 }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Status</h3>
            <select value={form.status} onChange={e => set("status", e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="draft">Draft</option><option value="published">Published</option>
            </select>
          </div>
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Category & Tags</h3>
            <div><label className="text-xs text-muted-foreground mb-1 block">Category</label><Input value={form.category} onChange={e => set("category", e.target.value)} placeholder="e.g. Web Development" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Tags</label><Input value={form.tags} onChange={e => set("tags", e.target.value)} placeholder="tag1, tag2, tag3" /></div>
          </div>
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">Featured Image</h3>
            <Input value={form.featured_image} onChange={e => set("featured_image", e.target.value)} placeholder="Image URL" />
            {form.featured_image && <img src={form.featured_image} alt="" className="rounded-lg w-full h-32 object-cover" />}
          </div>
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-display font-semibold text-sm">SEO Settings</h3>
            <div><label className="text-xs text-muted-foreground mb-1 block">SEO Title</label><Input value={form.seo_title} onChange={e => set("seo_title", e.target.value)} placeholder="SEO title" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Meta Description</label><Textarea value={form.meta_description} onChange={e => set("meta_description", e.target.value)} rows={3} placeholder="Meta description" /></div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default PostForm;
