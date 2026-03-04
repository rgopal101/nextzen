import { useState } from "react";
import { Plus, Search, Edit, Trash2, Shield } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";

const rolePermissions: Record<string, string[]> = {
  "super_admin": ["Full access to all features"],
  "admin": ["Manage content", "Manage leads", "Manage projects", "Manage settings"],
  "editor": ["Manage blog", "Edit pages", "View leads"],
};

const AdminUsers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ email: "", password: "", full_name: "", role: "editor" as string });

  // Fetch profiles + roles
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data: profiles, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      const { data: roles } = await supabase.from("user_roles").select("*");
      return (profiles || []).map((p: any) => ({
        ...p,
        role: (roles || []).find((r: any) => r.user_id === p.id)?.role || "—",
      }));
    },
  });

  const createUser = useMutation({
    mutationFn: async () => {
      // We can only create users via admin API / edge function
      // For now, show guidance
      toast({ title: "User creation", description: "New users should be created through the authentication system. Contact the super admin." });
    },
  });

  const deleteRole = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await (supabase as any).from("user_roles").delete().eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: "User role removed" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const updateRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      // Delete existing role first, then insert new one
      await (supabase as any).from("user_roles").delete().eq("user_id", userId);
      const { error } = await (supabase as any).from("user_roles").insert({ user_id: userId, role });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: "Role updated" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState("editor");

  const filtered = users.filter((u: any) =>
    (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Users & Roles</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage admin users and permissions</p>
          </div>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(rolePermissions).map(([role, perms]) => (
            <div key={role} className="bg-card rounded-xl p-5 border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Shield size={18} className="text-accent" />
                <h3 className="font-display font-semibold text-sm capitalize">{role.replace("_", " ")}</h3>
              </div>
              <ul className="space-y-1">
                {perms.map(p => <li key={p} className="text-xs text-muted-foreground">• {p}</li>)}
              </ul>
            </div>
          ))}
        </div>

        {/* Users Table */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Role</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Joined</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No users found</td></tr>
                ) : filtered.map((u: any) => (
                  <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{u.full_name || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      {editingId === u.id ? (
                        <div className="flex items-center gap-2">
                          <select value={editRole} onChange={e => setEditRole(e.target.value)} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                            <option value="super_admin">Super Admin</option>
                            <option value="admin">Admin</option>
                            <option value="editor">Editor</option>
                          </select>
                          <Button size="sm" variant="accent" className="h-7 text-xs" onClick={() => { updateRole.mutate({ userId: u.id, role: editRole }); setEditingId(null); }}>Save</Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setEditingId(null)}>Cancel</Button>
                        </div>
                      ) : (
                        <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                          u.role === "super_admin" ? "bg-accent/10 text-accent" :
                          u.role === "admin" ? "bg-primary/10 text-primary" :
                          u.role === "editor" ? "bg-muted text-muted-foreground" :
                          "bg-muted text-muted-foreground"
                        }`}>{(u.role || "—").replace("_", " ")}</span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button onClick={() => { setEditingId(u.id); setEditRole(u.role || "editor"); }} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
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

export default AdminUsers;
