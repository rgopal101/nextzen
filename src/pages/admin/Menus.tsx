import { useState } from "react";
import { Plus, GripVertical, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface MenuItem {
  id: number;
  label: string;
  url: string;
  order: number;
}

interface MenuGroup {
  id: number;
  name: string;
  items: MenuItem[];
}

const initialMenus: MenuGroup[] = [
  { id: 1, name: "Main Navigation", items: [
    { id: 1, label: "Home", url: "/", order: 1 },
    { id: 2, label: "About", url: "/about", order: 2 },
    { id: 3, label: "Services", url: "/services", order: 3 },
    { id: 4, label: "Projects", url: "/projects", order: 4 },
    { id: 5, label: "Blog", url: "/blog", order: 5 },
    { id: 6, label: "Contact", url: "/contact", order: 6 },
  ]},
  { id: 2, name: "Footer Links", items: [
    { id: 7, label: "Privacy Policy", url: "/privacy-policy", order: 1 },
    { id: 8, label: "Terms & Conditions", url: "/terms", order: 2 },
    { id: 9, label: "Refund Policy", url: "/refund-policy", order: 3 },
  ]},
];

const AdminMenus = () => {
  const { toast } = useToast();
  const [menus, setMenus] = useState<MenuGroup[]>(initialMenus);
  const [open, setOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuGroup | null>(null);
  const [newItem, setNewItem] = useState({ label: "", url: "" });

  const addItemToMenu = (menuId: number) => {
    if (!newItem.label || !newItem.url) return;
    setMenus(prev => prev.map(m => m.id === menuId ? {
      ...m, items: [...m.items, { id: Date.now(), ...newItem, order: m.items.length + 1 }]
    } : m));
    setNewItem({ label: "", url: "" });
    toast({ title: "Menu item added" });
  };

  const removeItem = (menuId: number, itemId: number) => {
    setMenus(prev => prev.map(m => m.id === menuId ? {
      ...m, items: m.items.filter(i => i.id !== itemId)
    } : m));
  };

  const moveItem = (menuId: number, itemId: number, direction: "up" | "down") => {
    setMenus(prev => prev.map(m => {
      if (m.id !== menuId) return m;
      const items = [...m.items];
      const idx = items.findIndex(i => i.id === itemId);
      if (direction === "up" && idx > 0) [items[idx - 1], items[idx]] = [items[idx], items[idx - 1]];
      if (direction === "down" && idx < items.length - 1) [items[idx + 1], items[idx]] = [items[idx], items[idx + 1]];
      return { ...m, items };
    }));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Menus</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage navigation menus</p>
          </div>
          <Button variant="accent" onClick={() => {
            setMenus(prev => [...prev, { id: Date.now(), name: "New Menu", items: [] }]);
            toast({ title: "Menu created" });
          }}><Plus size={16} /> Create Menu</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {menus.map((menu) => (
            <div key={menu.id} className="bg-card rounded-xl border border-border">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-display font-semibold">{menu.name}</h3>
                <button onClick={() => { setMenus(prev => prev.filter(m => m.id !== menu.id)); toast({ title: "Menu deleted" }); }} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 size={14} className="text-destructive" /></button>
              </div>
              <div className="p-4 space-y-2">
                {menu.items.map((item, idx) => (
                  <div key={item.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border border-border">
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveItem(menu.id, item.id, "up")} disabled={idx === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-[10px]">▲</button>
                      <button onClick={() => moveItem(menu.id, item.id, "down")} disabled={idx === menu.items.length - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-[10px]">▼</button>
                    </div>
                    <GripVertical size={14} className="text-muted-foreground" />
                    <span className="text-sm font-medium flex-1">{item.label}</span>
                    <span className="text-xs text-muted-foreground font-mono">{item.url}</span>
                    <button onClick={() => removeItem(menu.id, item.id)} className="p-1 rounded hover:bg-destructive/10"><Trash2 size={12} className="text-destructive" /></button>
                  </div>
                ))}
                <div className="flex gap-2 pt-2">
                  <Input placeholder="Label" value={newItem.label} onChange={e => setNewItem(n => ({ ...n, label: e.target.value }))} className="text-sm" />
                  <Input placeholder="/url" value={newItem.url} onChange={e => setNewItem(n => ({ ...n, url: e.target.value }))} className="text-sm" />
                  <Button variant="outline" size="sm" onClick={() => addItemToMenu(menu.id)}><Plus size={14} /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminMenus;
