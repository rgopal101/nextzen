import { useState, useMemo } from "react";
import { Plus, Trash2, Save, GripVertical, ChevronDown, ChevronRight, ExternalLink, Link as LinkIcon, FileText, Briefcase, BookOpen, Tag, Edit2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";
import type { MenuItem } from "@/hooks/use-menu";

const LINK_TYPES = [
  { value: "custom", label: "Custom Link", icon: LinkIcon },
  { value: "page", label: "Page", icon: FileText },
  { value: "service", label: "Service", icon: Briefcase },
  { value: "blog", label: "Blog Post", icon: BookOpen },
  { value: "blog_category", label: "Blog Category", icon: Tag },
];

const AdminMenus = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedMenuId, setSelectedMenuId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Fetch menus
  const { data: menus = [], isLoading: menusLoading } = useQuery({
    queryKey: ["menus-admin"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("menus").select("*").order("created_at");
      if (error) throw error;
      return data || [];
    },
  });

  // Auto-select first menu
  const activeMenuId = selectedMenuId || menus[0]?.id;

  // Fetch menu items for selected menu
  const { data: menuItems = [], isLoading: itemsLoading } = useQuery({
    queryKey: ["menu-items-admin", activeMenuId],
    queryFn: async () => {
      if (!activeMenuId) return [];
      const { data, error } = await (supabase as any)
        .from("menu_items")
        .select("*")
        .eq("menu_id", activeMenuId)
        .order("order_no");
      if (error) throw error;
      return data || [];
    },
    enabled: !!activeMenuId,
  });

  // Fetch dynamic sources
  const { data: pages = [] } = useQuery({
    queryKey: ["pages-source"],
    queryFn: async () => {
      const { data } = await supabase.from("pages").select("id, title, slug").eq("status", "published");
      return data || [];
    },
  });

  const { data: services = [] } = useQuery({
    queryKey: ["services-source"],
    queryFn: async () => {
      const { data } = await supabase.from("services").select("id, title, slug").eq("status", "active");
      return data || [];
    },
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["posts-source"],
    queryFn: async () => {
      const { data } = await supabase.from("posts").select("id, title, slug, category").eq("status", "published");
      return data || [];
    },
  });

  const blogCategories = useMemo(() => {
    const cats = new Set<string>();
    posts.forEach((p: any) => p.category && cats.add(p.category));
    return Array.from(cats);
  }, [posts]);

  // Build tree structure
  const menuTree = useMemo(() => {
    const map = new Map<string, any>();
    const roots: any[] = [];
    menuItems.forEach((item: any) => map.set(item.id, { ...item, children: [] }));
    map.forEach((item) => {
      if (item.parent_id && map.has(item.parent_id)) {
        map.get(item.parent_id).children.push(item);
      } else {
        roots.push(item);
      }
    });
    return roots;
  }, [menuItems]);

  // Mutations
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["menu-items-admin", activeMenuId] });
    queryClient.invalidateQueries({ queryKey: ["menu", menus.find((m: any) => m.id === activeMenuId)?.slug] });
  };

  const createMenu = useMutation({
    mutationFn: async (menu: { name: string; slug: string; location: string }) => {
      const { error } = await (supabase as any).from("menus").insert({ ...menu, items: [] });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus-admin"] });
      toast({ title: "Menu created" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteMenu = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from("menus").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus-admin"] });
      setSelectedMenuId(null);
      toast({ title: "Menu deleted" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const saveItem = useMutation({
    mutationFn: async (item: any) => {
      if (item.id) {
        const { id, children, created_at, ...updates } = item;
        const { error } = await (supabase as any).from("menu_items").update(updates).eq("id", id);
        if (error) throw error;
      } else {
        const { children, ...newItem } = item;
        const { error } = await (supabase as any).from("menu_items").insert({ ...newItem, menu_id: activeMenuId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      invalidate();
      setEditingItem(null);
      toast({ title: "Menu item saved" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from("menu_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast({ title: "Item deleted" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const moveItem = useMutation({
    mutationFn: async ({ id, direction }: { id: string; direction: "up" | "down" }) => {
      const siblings = menuItems.filter((i: any) => {
        const target = menuItems.find((m: any) => m.id === id);
        return i.parent_id === target?.parent_id;
      });
      const sorted = [...siblings].sort((a: any, b: any) => a.order_no - b.order_no);
      const idx = sorted.findIndex((i: any) => i.id === id);
      if (direction === "up" && idx > 0) {
        const swapId = sorted[idx - 1].id;
        const swapOrder = sorted[idx - 1].order_no;
        await (supabase as any).from("menu_items").update({ order_no: swapOrder }).eq("id", id);
        await (supabase as any).from("menu_items").update({ order_no: sorted[idx].order_no }).eq("id", swapId);
      } else if (direction === "down" && idx < sorted.length - 1) {
        const swapId = sorted[idx + 1].id;
        const swapOrder = sorted[idx + 1].order_no;
        await (supabase as any).from("menu_items").update({ order_no: swapOrder }).eq("id", id);
        await (supabase as any).from("menu_items").update({ order_no: sorted[idx].order_no }).eq("id", swapId);
      }
    },
    onSuccess: invalidate,
  });

  // Auto-generate URL based on type
  const generateUrl = (type: string, sourceId?: string): string => {
    switch (type) {
      case "page": {
        const page = pages.find((p: any) => p.id === sourceId);
        return page ? `/page/${page.slug}` : "#";
      }
      case "service": {
        const service = services.find((s: any) => s.id === sourceId);
        return service ? `/services/${service.slug}` : "#";
      }
      case "blog": {
        const post = posts.find((p: any) => p.id === sourceId);
        return post ? `/blog/${post.slug}` : "#";
      }
      case "blog_category":
        return sourceId ? `/blog/category/${sourceId}` : "#";
      default:
        return "#";
    }
  };

  const handleTypeChange = (type: string) => {
    setEditingItem((prev) => ({
      ...prev,
      type,
      source_id: undefined,
      url: type === "custom" ? (prev?.url || "/") : "#",
    }));
  };

  const handleSourceChange = (sourceId: string) => {
    const type = editingItem?.type || "custom";
    let title = editingItem?.title || "";
    
    if (type === "page") {
      const page = pages.find((p: any) => p.id === sourceId);
      if (page && !editingItem?.title) title = page.title;
    } else if (type === "service") {
      const service = services.find((s: any) => s.id === sourceId);
      if (service && !editingItem?.title) title = service.title;
    } else if (type === "blog") {
      const post = posts.find((p: any) => p.id === sourceId);
      if (post && !editingItem?.title) title = post.title;
    } else if (type === "blog_category") {
      if (!editingItem?.title) title = sourceId;
    }

    setEditingItem((prev) => ({
      ...prev,
      source_id: sourceId as any,
      url: generateUrl(type, sourceId),
      title,
    }));
  };

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const renderMenuItem = (item: any, depth: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const typeInfo = LINK_TYPES.find((t) => t.value === item.type);
    const TypeIcon = typeInfo?.icon || LinkIcon;

    return (
      <div key={item.id}>
        <div
          className="flex items-center gap-2 p-3 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors group"
          style={{ marginLeft: depth * 24 }}
        >
          <div className="flex flex-col gap-0.5">
            <button onClick={() => moveItem.mutate({ id: item.id, direction: "up" })} className="text-muted-foreground hover:text-foreground text-[10px]">▲</button>
            <button onClick={() => moveItem.mutate({ id: item.id, direction: "down" })} className="text-muted-foreground hover:text-foreground text-[10px]">▼</button>
          </div>
          <GripVertical size={14} className="text-muted-foreground" />
          
          {hasChildren && (
            <button onClick={() => toggleExpand(item.id)} className="text-muted-foreground hover:text-foreground">
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          )}
          
          <TypeIcon size={14} className="text-muted-foreground shrink-0" />
          <span className="text-sm font-medium flex-1 truncate">{item.title}</span>
          <Badge variant="outline" className="text-[10px] hidden sm:inline-flex">{typeInfo?.label || item.type}</Badge>
          <span className="text-xs text-muted-foreground font-mono hidden md:inline truncate max-w-[200px]">{item.url}</span>
          {item.target === "_blank" && <ExternalLink size={12} className="text-muted-foreground" />}
          {item.status === "inactive" && <Badge variant="secondary" className="text-[10px]">Inactive</Badge>}
          
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setEditingItem(item)}
              className="p-1.5 rounded hover:bg-accent/10"
            >
              <Edit2 size={12} className="text-foreground" />
            </button>
            <button
              onClick={() => {
                if (confirm("Delete this menu item?")) deleteItem.mutate(item.id);
              }}
              className="p-1.5 rounded hover:bg-destructive/10"
            >
              <Trash2 size={12} className="text-destructive" />
            </button>
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.children.map((child: any) => renderMenuItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const activeMenu = menus.find((m: any) => m.id === activeMenuId);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Menu Manager</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage website navigation menus dynamically</p>
          </div>
          <Button
            variant="accent"
            onClick={() => {
              const name = prompt("Menu name:");
              if (!name) return;
              const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
              const location = prompt("Location (header/footer):", "header") || "header";
              createMenu.mutate({ name, slug, location });
            }}
          >
            <Plus size={16} /> Create Menu
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Menu List Sidebar */}
          <div className="lg:col-span-1 space-y-2">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Menu Groups</h3>
            {menusLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : (
              menus.map((menu: any) => (
                <button
                  key={menu.id}
                  onClick={() => setSelectedMenuId(menu.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    activeMenuId === menu.id
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/30"
                  }`}
                >
                  <div className="font-medium text-sm">{menu.name}</div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] font-mono text-muted-foreground">{menu.slug}</span>
                    <Badge variant="outline" className="text-[10px] capitalize">{menu.location}</Badge>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Menu Items Panel */}
          <div className="lg:col-span-3">
            {activeMenu ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold">{activeMenu.name}</h2>
                    <p className="text-xs text-muted-foreground">Location: {activeMenu.location} · Slug: {activeMenu.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingItem({ menu_id: activeMenuId, type: "custom", url: "/", target: "_self", status: "active", order_no: menuItems.length + 1 })}
                    >
                      <Plus size={14} /> Add Item
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (confirm("Delete this menu?")) deleteMenu.mutate(activeMenuId!);
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>

                {/* Menu Items List */}
                {itemsLoading ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">Loading items...</p>
                ) : menuTree.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-border rounded-xl">
                    <p className="text-muted-foreground text-sm">No menu items yet</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() => setEditingItem({ menu_id: activeMenuId, type: "custom", url: "/", target: "_self", status: "active", order_no: 1 })}
                    >
                      <Plus size={14} /> Add First Item
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {menuTree.map((item: any) => renderMenuItem(item))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <p>Select a menu from the sidebar</p>
              </div>
            )}
          </div>
        </div>

        {/* Edit/Add Item Modal */}
        {editingItem && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setEditingItem(null)}>
            <div className="bg-card rounded-xl border border-border shadow-xl w-full max-w-lg p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg">{editingItem.id ? "Edit Menu Item" : "Add Menu Item"}</h3>
                <button onClick={() => setEditingItem(null)} className="p-1 rounded hover:bg-muted"><X size={18} /></button>
              </div>

              {/* Title */}
              <div>
                <label className="text-sm font-medium mb-1 block">Title</label>
                <Input
                  value={editingItem.title || ""}
                  onChange={(e) => setEditingItem((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Menu item title"
                />
              </div>

              {/* Type */}
              <div>
                <label className="text-sm font-medium mb-1 block">Link Type</label>
                <Select value={editingItem.type || "custom"} onValueChange={handleTypeChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LINK_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Source Selection */}
              {editingItem.type === "page" && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Select Page</label>
                  <Select value={editingItem.source_id as string || ""} onValueChange={handleSourceChange}>
                    <SelectTrigger><SelectValue placeholder="Choose a page" /></SelectTrigger>
                    <SelectContent>
                      {pages.map((p: any) => (
                        <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {editingItem.type === "service" && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Select Service</label>
                  <Select value={editingItem.source_id as string || ""} onValueChange={handleSourceChange}>
                    <SelectTrigger><SelectValue placeholder="Choose a service" /></SelectTrigger>
                    <SelectContent>
                      {services.map((s: any) => (
                        <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {editingItem.type === "blog" && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Select Blog Post</label>
                  <Select value={editingItem.source_id as string || ""} onValueChange={handleSourceChange}>
                    <SelectTrigger><SelectValue placeholder="Choose a post" /></SelectTrigger>
                    <SelectContent>
                      {posts.map((p: any) => (
                        <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {editingItem.type === "blog_category" && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Select Category</label>
                  <Select value={editingItem.source_id as string || ""} onValueChange={(val) => handleSourceChange(val)}>
                    <SelectTrigger><SelectValue placeholder="Choose a category" /></SelectTrigger>
                    <SelectContent>
                      {blogCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* URL */}
              <div>
                <label className="text-sm font-medium mb-1 block">URL</label>
                <Input
                  value={editingItem.url || ""}
                  onChange={(e) => setEditingItem((p) => ({ ...p, url: e.target.value }))}
                  placeholder="/path"
                  disabled={editingItem.type !== "custom"}
                />
                {editingItem.type !== "custom" && (
                  <p className="text-[11px] text-muted-foreground mt-1">URL auto-generated from selected source</p>
                )}
              </div>

              {/* Parent */}
              <div>
                <label className="text-sm font-medium mb-1 block">Parent Item (for dropdown)</label>
                <Select
                  value={editingItem.parent_id as string || "none"}
                  onValueChange={(val) => setEditingItem((p) => ({ ...p, parent_id: val === "none" ? null : val }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Top Level)</SelectItem>
                    {menuItems
                      .filter((i: any) => i.id !== editingItem.id && !i.parent_id)
                      .map((i: any) => (
                        <SelectItem key={i.id} value={i.id}>{i.title}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {/* Target */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Target</label>
                  <Select
                    value={editingItem.target || "_self"}
                    onValueChange={(val) => setEditingItem((p) => ({ ...p, target: val }))}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_self">Same Tab</SelectItem>
                      <SelectItem value="_blank">New Tab</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Order */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Order</label>
                  <Input
                    type="number"
                    value={editingItem.order_no || 0}
                    onChange={(e) => setEditingItem((p) => ({ ...p, order_no: parseInt(e.target.value) || 0 }))}
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Status</label>
                  <Select
                    value={editingItem.status || "active"}
                    onValueChange={(val) => setEditingItem((p) => ({ ...p, status: val }))}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingItem(null)} className="flex-1">Cancel</Button>
                <Button
                  variant="accent"
                  onClick={() => {
                    if (!editingItem.title) {
                      toast({ title: "Title is required", variant: "destructive" });
                      return;
                    }
                    saveItem.mutate(editingItem);
                  }}
                  className="flex-1"
                  disabled={saveItem.isPending}
                >
                  <Save size={14} /> {editingItem.id ? "Update" : "Add"} Item
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminMenus;
