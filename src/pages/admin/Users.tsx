import { useState } from "react";
import { Plus, Search, Edit, Trash2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface User {
  id: number;
  name: string;
  email: string;
  role: "Super Admin" | "Admin" | "Editor";
  status: string;
  lastLogin: string;
}

const rolePermissions: Record<string, string[]> = {
  "Super Admin": ["Full access to all features"],
  "Admin": ["Manage content", "Manage leads", "Manage projects", "Manage settings"],
  "Editor": ["Manage blog", "Edit pages", "View leads"],
};

const initialUsers: User[] = [
  { id: 1, name: "Admin User", email: "admin@nextzensoftech.com", role: "Super Admin", status: "Active", lastLogin: "Mar 3, 2026" },
  { id: 2, name: "Content Manager", email: "content@nextzensoftech.com", role: "Admin", status: "Active", lastLogin: "Mar 2, 2026" },
  { id: 3, name: "Blog Writer", email: "writer@nextzensoftech.com", role: "Editor", status: "Active", lastLogin: "Feb 28, 2026" },
];

const AdminUsers = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", email: "", role: "Editor" as User["role"], status: "Active" });

  const handleSave = () => {
    if (!form.name || !form.email) return;
    if (editing) {
      setUsers(prev => prev.map(u => u.id === editing.id ? { ...u, ...form } : u));
      toast({ title: "User updated" });
    } else {
      setUsers(prev => [...prev, { id: Date.now(), ...form, lastLogin: "Never" }]);
      toast({ title: "User added" });
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ name: "", email: "", role: "Editor", status: "Active" });
    setEditing(null);
    setOpen(false);
  };

  const handleEdit = (u: User) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, role: u.role, status: u.status });
    setOpen(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Users & Roles</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage admin users and permissions</p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button variant="accent"><Plus size={16} /> Add User</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editing ? "Edit User" : "Add User"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Full Name *</label>
                  <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Email *</label>
                  <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Role</label>
                  <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as User["role"] }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                    <option>Super Admin</option>
                    <option>Admin</option>
                    <option>Editor</option>
                  </select>
                  <div className="mt-2 p-3 rounded-lg bg-muted text-xs">
                    <span className="font-medium">Permissions: </span>
                    {rolePermissions[form.role]?.join(", ")}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">{editing ? "Update" : "Add"} User</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(rolePermissions).map(([role, perms]) => (
            <div key={role} className="bg-card rounded-xl p-5 border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Shield size={18} className="text-accent" />
                <h3 className="font-display font-semibold text-sm">{role}</h3>
              </div>
              <ul className="space-y-1">
                {perms.map(p => (
                  <li key={p} className="text-xs text-muted-foreground">• {p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Users Table */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search users..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Role</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Last Login</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{u.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        u.role === "Super Admin" ? "bg-accent/10 text-accent" :
                        u.role === "Admin" ? "bg-primary/10 text-primary" :
                        "bg-muted text-muted-foreground"
                      }`}>{u.role}</span>
                    </td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.status === "Active" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>{u.status}</span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{u.lastLogin}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button onClick={() => handleEdit(u)} className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => { setUsers(prev => prev.filter(x => x.id !== u.id)); toast({ title: "User deleted" }); }} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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
