import { useState } from "react";
import { Search, Filter, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";

interface ActivityLog { id: string; user_email: string | null; action: string; module: string | null; details: string | null; ip_address: string | null; created_at: string; }

const AdminActivityLogs = () => {
  const [search, setSearch] = useState("");

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["activity-logs"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("activity_logs").select("*").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data as ActivityLog[];
    },
  });

  const filtered = logs.filter(l =>
    (l.action || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.user_email || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.module || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Activity Logs</h1>
            <p className="text-sm text-muted-foreground mt-1">Track admin actions and changes</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search logs..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">User</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Action</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Module</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Details</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No activity logs yet. Actions will be logged as you use the admin panel.</td></tr>
                ) : filtered.map((log) => (
                  <tr key={log.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{log.user_email || "System"}</td>
                    <td className="p-4 text-sm">{log.action}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{log.module || "—"}</span></td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{log.details || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(log.created_at).toLocaleString()}</td>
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
