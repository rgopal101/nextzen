import { useState } from "react";
import { Database, Download, RefreshCw, Clock, Trash2, FileDown, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";

interface BackupRecord {
  id: number;
  name: string;
  date: string;
  type: string;
  status: string;
  size?: string;
  tables?: number;
  rows?: number;
}

const AdminBackup = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState<number | null>(null);

  const { data: backups = [] } = useQuery({
    queryKey: ["backups"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").eq("key", "backups");
      const val = data?.[0]?.value;
      return (Array.isArray(val) ? val : []) as unknown as BackupRecord[];
    },
  });

  const saveBackups = useMutation({
    mutationFn: async (newBackups: BackupRecord[]) => {
      const { error } = await supabase
        .from("site_settings")
        .upsert({ key: "backups", value: newBackups as any }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["backups"] }),
  });

  const createBackup = async () => {
    setCreating(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({ title: "Error", description: "You must be logged in", variant: "destructive" });
        setCreating(false);
        return;
      }

      const response = await supabase.functions.invoke("database-backup", {});

      if (response.error) {
        throw new Error(response.error.message);
      }

      const backupData = response.data;
      console.log("Backup response keys:", Object.keys(backupData || {}));
      
      const sqlContent = backupData?.sql;
      if (!sqlContent || sqlContent.length < 50) {
        throw new Error("Backup returned empty SQL. Please try again.");
      }
      
      const metadata = backupData?.metadata;
      const sizeBytes = new Blob([sqlContent]).size;
      const sizeStr = sizeBytes > 1024 * 1024
        ? `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB`
        : `${(sizeBytes / 1024).toFixed(1)} KB`;

      const totalRows = metadata?.total_rows || 0;
      const totalTables = metadata?.tables || 0;

      // Auto-download the SQL file
      const blob = new Blob([sqlContent], { type: "application/sql" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `backup_${new Date().toISOString().split("T")[0]}_${Date.now()}.sql`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Save backup record
      const newBackup: BackupRecord = {
        id: Date.now(),
        name: `backup_${new Date().toISOString().split("T")[0]}_manual`,
        date: new Date().toLocaleString(),
        type: "Manual",
        status: "Completed",
        size: sizeStr,
        tables: totalTables,
        rows: totalRows,
      };

      await saveBackups.mutateAsync([newBackup, ...backups]);
      toast({ title: "Backup created & downloaded", description: `${totalTables} tables, ${totalRows} rows (${sizeStr})` });
    } catch (err: any) {
      toast({ title: "Backup failed", description: err.message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const redownloadBackup = async (backup: BackupRecord) => {
    setDownloading(backup.id);
    try {
      const response = await supabase.functions.invoke("database-backup", {});
      if (response.error) throw new Error(response.error.message);

      const sqlContent = response.data.sql;
      const blob = new Blob([sqlContent], { type: "application/sql" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${backup.name}.sql`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "Backup downloaded" });
    } catch (err: any) {
      toast({ title: "Download failed", description: err.message, variant: "destructive" });
    } finally {
      setDownloading(null);
    }
  };

  const deleteBackup = async (id: number) => {
    await saveBackups.mutateAsync(backups.filter((b) => b.id !== id));
    toast({ title: "Backup record deleted" });
  };

  const totalRows = backups.reduce((sum, b) => sum + (b.rows || 0), 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Database Backup</h1>
            <p className="text-sm text-muted-foreground mt-1">Export complete database backups as JSON files</p>
          </div>
          <Button variant="accent" onClick={createBackup} disabled={creating}>
            {creating ? (
              <><RefreshCw size={16} className="animate-spin" /> Creating Backup...</>
            ) : (
              <><Database size={16} /> Create Full Backup</>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <Database size={20} className="text-accent" />
              <h3 className="font-medium text-sm">Total Backups</h3>
            </div>
            <div className="text-2xl font-display font-bold">{backups.length}</div>
          </div>
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <Clock size={20} className="text-accent" />
              <h3 className="font-medium text-sm">Last Backup</h3>
            </div>
            <div className="text-sm font-medium">{backups[0]?.date || "None"}</div>
          </div>
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <FileDown size={20} className="text-accent" />
              <h3 className="font-medium text-sm">Last Size</h3>
            </div>
            <div className="text-sm font-medium">{backups[0]?.size || "—"}</div>
          </div>
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <Shield size={20} className="text-accent" />
              <h3 className="font-medium text-sm">Tables Backed Up</h3>
            </div>
            <div className="text-sm font-medium">{backups[0]?.tables || 0} tables / {backups[0]?.rows || 0} rows</div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <h3 className="font-display font-semibold">Backup History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Name</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Size</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Tables / Rows</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {backups.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">
                      No backups yet. Create your first full database backup.
                    </td>
                  </tr>
                ) : (
                  backups.map((b) => (
                    <tr key={b.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-mono text-xs font-medium">{b.name}</td>
                      <td className="p-4 text-sm text-muted-foreground">{b.date}</td>
                      <td className="p-4 text-sm text-muted-foreground">{b.size || "—"}</td>
                      <td className="p-4 text-sm text-muted-foreground">{b.tables || 0} / {b.rows || 0}</td>
                      <td className="p-4">
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                          {b.status}
                        </span>
                      </td>
                      <td className="p-4 flex items-center gap-1">
                        <button
                          onClick={() => redownloadBackup(b)}
                          disabled={downloading === b.id}
                          className="p-1.5 rounded hover:bg-accent/10 transition-colors"
                          title="Download fresh backup"
                        >
                          {downloading === b.id ? (
                            <RefreshCw size={14} className="text-accent animate-spin" />
                          ) : (
                            <Download size={14} className="text-accent" />
                          )}
                        </button>
                        <button
                          onClick={() => deleteBackup(b.id)}
                          className="p-1.5 rounded hover:bg-destructive/10 transition-colors"
                          title="Delete record"
                        >
                          <Trash2 size={14} className="text-destructive" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminBackup;
