import { useState } from "react";
import { Database, Download, RefreshCw, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";

const AdminBackup = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);

  // Use site_settings to store backup records
  const { data: backups = [] } = useQuery({
    queryKey: ["backups"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").eq("key", "backups");
      const val = data?.[0]?.value;
      return (Array.isArray(val) ? val : []) as { id: number; name: string; date: string; type: string; status: string }[];
    },
  });

  const saveBackups = useMutation({
    mutationFn: async (newBackups: any[]) => {
      const { error } = await supabase.from("site_settings").upsert({ key: "backups", value: newBackups as any }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["backups"] }),
  });

  const createBackup = async () => {
    setCreating(true);
    // Simulate backup creation
    setTimeout(async () => {
      const newBackup = {
        id: Date.now(),
        name: `backup_${new Date().toISOString().split("T")[0]}_manual`,
        size: "—",
        date: new Date().toLocaleString(),
        type: "Manual",
        status: "Completed",
      };
      await saveBackups.mutateAsync([newBackup, ...backups]);
      setCreating(false);
      toast({ title: "Backup record created" });
    }, 1500);
  };

  const deleteBackup = async (id: number) => {
    await saveBackups.mutateAsync(backups.filter((b: any) => b.id !== id));
    toast({ title: "Backup deleted" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Backup Manager</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage database backup records</p>
          </div>
          <Button variant="accent" onClick={createBackup} disabled={creating}>
            {creating ? <><RefreshCw size={16} className="animate-spin" /> Creating...</> : <><Database size={16} /> Create Backup</>}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-2"><Database size={20} className="text-accent" /><h3 className="font-medium text-sm">Total Backups</h3></div>
            <div className="text-2xl font-display font-bold">{backups.length}</div>
          </div>
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-2"><Clock size={20} className="text-accent" /><h3 className="font-medium text-sm">Last Backup</h3></div>
            <div className="text-sm font-medium">{backups[0]?.date || "None"}</div>
          </div>
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-2"><RefreshCw size={20} className="text-accent" /><h3 className="font-medium text-sm">Status</h3></div>
            <div className="text-sm font-medium text-green-600">Ready</div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border"><h3 className="font-display font-semibold">Backup History</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Type</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {backups.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No backups yet. Create your first backup.</td></tr>
                ) : backups.map((b: any) => (
                  <tr key={b.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium font-mono text-xs">{b.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{b.date}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${b.type === "Automatic" ? "bg-blue-100 text-blue-700" : "bg-accent/10 text-accent"}`}>{b.type}</span></td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">{b.status}</span></td>
                    <td className="p-4">
                      <button onClick={() => deleteBackup(b.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminBackup;
