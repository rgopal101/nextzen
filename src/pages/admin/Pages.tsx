import { useState } from "react";
import { Plus, Search, Edit, Trash2, Eye, GripVertical, Type, Image, Layout, MessageSquare, Video, Code, Mail, Star, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Page {
  id: number;
  title: string;
  slug: string;
  seoTitle: string;
  metaDescription: string;
  status: string;
  updated: string;
}

interface Block {
  id: number;
  type: string;
  content: string;
}

const blockTypes = [
  { type: "hero", label: "Hero Section", icon: Layout },
  { type: "text", label: "Text Block", icon: Type },
  { type: "image", label: "Image", icon: Image },
  { type: "gallery", label: "Gallery", icon: Layers },
  { type: "services", label: "Services Section", icon: Star },
  { type: "testimonials", label: "Testimonials", icon: MessageSquare },
  { type: "cta", label: "Call to Action", icon: Mail },
  { type: "video", label: "Video", icon: Video },
  { type: "html", label: "Custom HTML", icon: Code },
  { type: "contact", label: "Contact Form", icon: Mail },
];

const initialPages: Page[] = [
  { id: 1, title: "Privacy Policy", slug: "/privacy-policy", seoTitle: "Privacy Policy — Nextzen Softech", metaDescription: "Privacy policy for Nextzen Softech", status: "Published", updated: "Mar 1, 2026" },
  { id: 2, title: "Terms and Conditions", slug: "/terms", seoTitle: "Terms — Nextzen Softech", metaDescription: "Terms and conditions", status: "Published", updated: "Feb 28, 2026" },
  { id: 3, title: "Refund Policy", slug: "/refund-policy", seoTitle: "Refund Policy — Nextzen Softech", metaDescription: "Refund policy details", status: "Draft", updated: "Feb 25, 2026" },
  { id: 4, title: "Careers", slug: "/careers", seoTitle: "Careers — Nextzen Softech", metaDescription: "Join our team", status: "Published", updated: "Feb 20, 2026" },
];

const AdminPages = () => {
  const { toast } = useToast();
  const [pages, setPages] = useState<Page[]>(initialPages);
  const [open, setOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editing, setEditing] = useState<Page | null>(null);
  const [form, setForm] = useState({ title: "", slug: "", seoTitle: "", metaDescription: "", status: "Draft" });
  const [blocks, setBlocks] = useState<Block[]>([
    { id: 1, type: "hero", content: "Hero Section — Edit heading and subtext" },
    { id: 2, type: "text", content: "Page content goes here..." },
  ]);

  const handleSave = () => {
    if (!form.title) return;
    const slug = form.slug || `/${form.title.toLowerCase().replace(/\s+/g, "-")}`;
    if (editing) {
      setPages(prev => prev.map(p => p.id === editing.id ? { ...p, ...form, slug, updated: "Just now" } : p));
      toast({ title: "Page updated" });
    } else {
      setPages(prev => [...prev, { id: Date.now(), ...form, slug, updated: "Just now" }]);
      toast({ title: "Page created" });
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: "", slug: "", seoTitle: "", metaDescription: "", status: "Draft" });
    setEditing(null);
    setOpen(false);
  };

  const handleEdit = (p: Page) => {
    setEditing(p);
    setForm({ title: p.title, slug: p.slug, seoTitle: p.seoTitle, metaDescription: p.metaDescription, status: p.status });
    setOpen(true);
  };

  const addBlock = (type: string) => {
    const label = blockTypes.find(b => b.type === type)?.label || type;
    setBlocks(prev => [...prev, { id: Date.now(), type, content: `${label} — Click to edit` }]);
  };

  const moveBlock = (id: number, dir: "up" | "down") => {
    setBlocks(prev => {
      const arr = [...prev];
      const idx = arr.findIndex(b => b.id === id);
      if (dir === "up" && idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      if (dir === "down" && idx < arr.length - 1) [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
      return arr;
    });
  };

  const removeBlock = (id: number) => setBlocks(prev => prev.filter(b => b.id !== id));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Pages</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage website pages with drag & drop builder</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setBuilderOpen(true)}><Layers size={16} /> Page Builder</Button>
            <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
              <DialogTrigger asChild>
                <Button variant="accent"><Plus size={16} /> New Page</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editing ? "Edit Page" : "Create Page"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Page Title *</label>
                    <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Privacy Policy" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Slug</label>
                    <Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="/privacy-policy (auto-generated)" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">SEO Title</label>
                    <Input value={form.seoTitle} onChange={e => setForm(f => ({ ...f, seoTitle: e.target.value }))} placeholder="SEO title for search engines" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Meta Description</label>
                    <Textarea value={form.metaDescription} onChange={e => setForm(f => ({ ...f, metaDescription: e.target.value }))} rows={2} placeholder="Description for search results" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option>Draft</option>
                      <option>Published</option>
                    </select>
                  </div>
                  <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Create"} Page</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Page Builder Dialog */}
        <Dialog open={builderOpen} onOpenChange={setBuilderOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Page Builder — Drag & Drop</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-[200px_1fr] gap-6 mt-4">
              {/* Block Palette */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Add Blocks</h4>
                {blockTypes.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => addBlock(type)}
                    className="w-full flex items-center gap-2 p-2.5 rounded-lg border border-border bg-muted/30 hover:bg-muted text-sm font-medium transition-colors text-left"
                  >
                    <Icon size={16} className="text-accent shrink-0" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Canvas */}
              <div className="space-y-3 min-h-[400px]">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Page Layout (Live Preview)</h4>
                {blocks.length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-xl p-12 text-center text-muted-foreground">
                    Click blocks on the left to add sections
                  </div>
                )}
                {blocks.map((block, idx) => {
                  const bt = blockTypes.find(b => b.type === block.type);
                  const Icon = bt?.icon || Type;
                  return (
                    <div key={block.id} className="flex items-start gap-2 p-4 rounded-lg border border-border bg-card group hover:border-accent/50 transition-colors">
                      <div className="flex flex-col gap-0.5 pt-1">
                        <button onClick={() => moveBlock(block.id, "up")} disabled={idx === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-[10px]">▲</button>
                        <button onClick={() => moveBlock(block.id, "down")} disabled={idx === blocks.length - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-[10px]">▼</button>
                      </div>
                      <GripVertical size={16} className="text-muted-foreground mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon size={14} className="text-accent" />
                          <span className="text-xs font-semibold uppercase tracking-wider text-accent">{bt?.label}</span>
                        </div>
                        <Input
                          value={block.content}
                          onChange={e => setBlocks(prev => prev.map(b => b.id === block.id ? { ...b, content: e.target.value } : b))}
                          className="text-sm border-0 bg-transparent p-0 h-auto focus-visible:ring-0"
                        />
                      </div>
                      <button onClick={() => removeBlock(block.id)} className="p-1 rounded hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={14} className="text-destructive" />
                      </button>
                    </div>
                  );
                })}
                {blocks.length > 0 && (
                  <div className="pt-4">
                    <Button variant="accent" onClick={() => { setBuilderOpen(false); toast({ title: "Page layout saved" }); }}>Save Layout</Button>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Pages Table */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search pages..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Slug</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">SEO Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Updated</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((page) => (
                  <tr key={page.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{page.title}</td>
                    <td className="p-4 text-sm text-muted-foreground font-mono text-xs">{page.slug}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{page.seoTitle}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${page.status === "Published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {page.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{page.updated}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded hover:bg-muted transition-colors"><Eye size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => handleEdit(page)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => { setPages(prev => prev.filter(x => x.id !== page.id)); toast({ title: "Page deleted" }); }} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminPages;
