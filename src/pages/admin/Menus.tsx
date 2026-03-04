import { useState } from "react";
import { Plus, GripVertical, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";

interface MenuItem { label: string; url: string; }
interface Menu { id: string; name: string; location: string; items: MenuItem[]; }

const AdminMenus = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newItem, setNewItem] = useState({ label: "", url: "" });

  const { data: menus = [], isLoading } = useQuery({
    queryKey: ["menus"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("menus").select("*").order("created_at");
      if (error) throw error;
      return (data || []).map((m: any) => ({ ...m, items: Array.isArray(m.items) ? m.items : [] })) as Menu[];
    },
  });

  const createMenu = useMutation({
    mutationFn: async (menu: { name: string; location: string }) => {
      const { error } = await (supabase as any).from("menus").insert({ ...menu, items: [] });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["menus"] }); toast({ title: "Menu created" }); },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const updateMenu = useMutation({
    mutationFn: async ({ id, items }: { id: string; items: MenuItem[] }) => {
      const { error } = await (supabase as any).from("menus").update({ items }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["menus"] }); toast({ title: "Menu saved" }); },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteMenu = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from("menus").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["menus"] }); toast({ title: "Menu deleted" }); },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  // Local state for editing items before saving
  const [localItems, setLocalItems] = useState<Record<string, MenuItem[]>>({});

  const getItems = (menu: Menu) => localItems[menu.id] ?? menu.items;

  const setItems = (menuId: string, items: MenuItem[]) => {
    setLocalItems(prev => ({ ...prev, [menuId]: items }));
  };

  const addItem = (menuId: string) => {
    if (!newItem.label || !newItem.url) return;
    const current = getItems(menus.find(m => m.id === menuId)!);
    setItems(menuId, [...current, { ...newItem }]);
    setNewItem({ label: "", url: "" });
  };

  const removeItem = (menuId: string, idx: number) => {
    const current = getItems(menus.find(m => m.id === menuId)!);
    setItems(menuId, current.filter((_, i) => i !== idx));
  };

  const moveItem = (menuId: string, idx: number, dir: "up" | "down") => {
    const current = [...getItems(menus.find(m => m.id === menuId)!)];
    if (dir === "up" && idx > 0) [current[idx - 1], current[idx]] = [current[idx], current[idx - 1]];
    if (dir === "down" && idx < current.length - 1) [current[idx + 1], current[idx]] = [current[idx], current[idx + 1]];
    setItems(menuId, current);
  };

  const saveMenu = (menuId: string) => {
    const items = localItems[menuId];
    if (items) updateMenu.mutate({ id: menuId, items });
  };

  // Seed default menus if none exist
  const seedDefaults = async () => {
    await createMenu.mutateAsync({ name: "Main Navigation", location: "header" });
    await createMenu.mutateAsync({ name: "Footer Links", location: "footer" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Menus</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage navigation menus</p>
          </div>
          <div className="flex gap-2">
            {menus.length === 0 && !isLoading && (
              <Button variant="outline" onClick={seedDefaults}>Create Default Menus</Button>
            )}
            <Button variant="accent" onClick={() => createMenu.mutate({ name: "New Menu", location: "header" })}>
              <Plus size={16} /> Create Menu
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center text-sm text-muted-foreground py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {menus.map((menu) => {
              const items = getItems(menu);
              const hasChanges = localItems[menu.id] !== undefined;
              return (
                <div key={menu.id} className="bg-card rounded-xl border border-border">
                  <div className="p-4 border-b border-border flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-semibold">{menu.name}</h3>
                      <span className="text-xs text-muted-foreground capitalize">{menu.location}</span>
                    </div>
                    <div className="flex gap-1">
                      {hasChanges && <Button variant="accent" size="sm" onClick={() => saveMenu(menu.id)}><Save size={14} /> Save</Button>}
                      <button onClick={() => deleteMenu.mutate(menu.id)} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 size={14} className="text-destructive" /></button>
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border border-border">
                        <div className="flex flex-col gap-0.5">
                          <button onClick={() => moveItem(menu.id, idx, "up")} disabled={idx === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-[10px]">▲</button>
                          <button onClick={() => moveItem(menu.id, idx, "down")} disabled={idx === items.length - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-[10px]">▼</button>
                        </div>
                        <GripVertical size={14} className="text-muted-foreground" />
                        <span className="text-sm font-medium flex-1">{item.label}</span>
                        <span className="text-xs text-muted-foreground font-mono">{item.url}</span>
                        <button onClick={() => removeItem(menu.id, idx)} className="p-1 rounded hover:bg-destructive/10"><Trash2 size={12} className="text-destructive" /></button>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-2">
                      <Input placeholder="Label" value={newItem.label} onChange={e => setNewItem(n => ({ ...n, label: e.target.value }))} className="text-sm" />
                      <Input placeholder="/url" value={newItem.url} onChange={e => setNewItem(n => ({ ...n, url: e.target.value }))} className="text-sm" />
                      <Button variant="outline" size="sm" onClick={() => addItem(menu.id)}><Plus size={14} /></Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminMenus;
