import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";

const services = [
  { title: "Website Development", status: "Active", updated: "Mar 1, 2026" },
  { title: "Web Application Development", status: "Active", updated: "Feb 28, 2026" },
  { title: "Mobile App Development", status: "Active", updated: "Feb 25, 2026" },
  { title: "SEO Services", status: "Active", updated: "Feb 20, 2026" },
  { title: "Digital Marketing", status: "Active", updated: "Feb 15, 2026" },
  { title: "UI/UX Design", status: "Active", updated: "Feb 10, 2026" },
];

const AdminServices = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Services</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your service offerings</p>
          </div>
          <Button variant="accent"><Plus size={16} /> Add Service</Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search services..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Service Name</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Updated</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.title} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{s.title}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">{s.status}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{s.updated}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminServices;
