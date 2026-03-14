import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface MenuItem {
  id: string;
  menu_id: string;
  title: string;
  type: string;
  source_id: string | null;
  url: string;
  parent_id: string | null;
  target: string;
  order_no: number;
  status: string;
  children?: MenuItem[];
}

export interface Menu {
  id: string;
  name: string;
  slug: string;
  location: string;
}

function buildMenuTree(items: MenuItem[]): MenuItem[] {
  const map = new Map<string, MenuItem>();
  const roots: MenuItem[] = [];

  items.forEach((item) => {
    map.set(item.id, { ...item, children: [] });
  });

  map.forEach((item) => {
    if (item.parent_id && map.has(item.parent_id)) {
      map.get(item.parent_id)!.children!.push(item);
    } else {
      roots.push(item);
    }
  });

  return roots;
}

export function useMenuByLocation(location: string) {
  return useQuery({
    queryKey: ["menu", location],
    queryFn: async () => {
      const { data: menu } = await (supabase as any)
        .from("menus")
        .select("*")
        .eq("slug", location)
        .single();

      if (!menu) return [];

      const { data: items } = await (supabase as any)
        .from("menu_items")
        .select("*")
        .eq("menu_id", menu.id)
        .eq("status", "active")
        .order("order_no");

      return buildMenuTree(items || []);
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}

export function useAllMenus() {
  return useQuery({
    queryKey: ["menus-all"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("menus")
        .select("*")
        .order("created_at");
      if (error) throw error;
      return (data || []) as Menu[];
    },
  });
}

export function useMenuItems(menuId: string | null) {
  return useQuery({
    queryKey: ["menu-items", menuId],
    queryFn: async () => {
      if (!menuId) return [];
      const { data, error } = await (supabase as any)
        .from("menu_items")
        .select("*")
        .eq("menu_id", menuId)
        .order("order_no");
      if (error) throw error;
      return (data || []) as MenuItem[];
    },
    enabled: !!menuId,
  });
}

export { buildMenuTree };
