import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/AdminLayout";

const logs = [
  { user: "Admin User", action: "Created post", module: "Blog", datetime: "Mar 4, 2026 10:30 AM", ip: "192.168.1.1" },
  { user: "Admin User", action: "Updated service", module: "Services", datetime: "Mar 4, 2026 09:15 AM", ip: "192.168.1.1" },
  { user: "Content Manager", action: "Deleted lead", module: "Leads", datetime: "Mar 3, 2026 04:22 PM", ip: "192.168.1.2" },
  { user: "Admin User", action: "Updated settings", module: "Settings", datetime: "Mar 3, 2026 02:00 PM", ip: "192.168.1.1" },
  { user: "Blog Writer", action: "Created post", module: "Blog", datetime: "Mar 3, 2026 11:45 AM", ip: "192.168.1.3" },
  { user: "Admin User", action: "Added user", module: "Users", datetime: "Mar 2, 2026 03:30 PM", ip: "192.168.1.1" },
  { user: "Content Manager", action: "Updated project", module: "Projects", datetime: "Mar 2, 2026 10:00 AM", ip: "192.168.1.2" },
  { user: "Admin User", action: "Created backup", module: "Backup", datetime: "Mar 1, 2026 08:00 AM", ip: "192.168.1.1" },
];

const AdminActivityLogs = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Activity Logs</h1>
            <p className="text-sm text-muted-foreground mt-1">Track admin actions and changes</p>
          </div>
          <Button variant="outline"><Filter size={16} /> Filter</Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search logs..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">User</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Action</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Module</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date & Time</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">IP Address</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{log.user}</td>
                    <td className="p-4 text-sm">{log.action}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{log.module}</span></td>
                    <td className="p-4 text-sm text-muted-foreground">{log.datetime}</td>
                    <td className="p-4 text-sm text-muted-foreground font-mono text-xs">{log.ip}</td>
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

export default AdminActivityLogs;
