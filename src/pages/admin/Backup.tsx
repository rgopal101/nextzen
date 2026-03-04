import { useState } from "react";
import { Database, Download, Upload, Trash2, RefreshCw, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Backup {
  id: number;
  name: string;
  size: string;
  date: string;
  type: "Manual" | "Automatic";
  status: string;
}

const initialBackups: Backup[] = [
  { id: 1, name: "backup_2026-03-04_auto.sql", size: "12.4 MB", date: "Mar 4, 2026 02:00 AM", type: "Automatic", status: "Completed" },
  { id: 2, name: "backup_2026-03-03_auto.sql", size: "12.3 MB", date: "Mar 3, 2026 02:00 AM", type: "Automatic", status: "Completed" },
  { id: 3, name: "backup_2026-03-02_manual.sql", size: "12.1 MB", date: "Mar 2, 2026 04:30 PM", type: "Manual", status: "Completed" },
  { id: 4, name: "backup_2026-03-01_auto.sql", size: "11.9 MB", date: "Mar 1, 2026 02:00 AM", type: "Automatic", status: "Completed" },
  { id: 5, name: "backup_2026-02-28_auto.sql", size: "11.8 MB", date: "Feb 28, 2026 02:00 AM", type: "Automatic", status: "Completed" },
];

const AdminBackup = () => {
  const { toast } = useToast();
  const [backups, setBackups] = useState<Backup[]>(initialBackups);
  const [creating, setCreating] = useState(false);

  const createBackup = () => {
    setCreating(true);
    setTimeout(() => {
      const newBackup: Backup = {
        id: Date.now(),
        name: `backup_${new Date().toISOString().split("T")[0]}_manual.sql`,
        size: "12.5 MB",
        date: new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        type: "Manual",
        status: "Completed",
      };
      setBackups(prev => [newBackup, ...prev]);
      setCreating(false);
      toast({ title: "Backup created successfully" });
    }, 2000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Backup Manager</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage database backups and restores</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline"><Upload size={16} /> Restore</Button>
            <Button variant="accent" onClick={createBackup} disabled={creating}>
              {creating ? <><RefreshCw size={16} className="animate-spin" /> Creating...</> : <><Database size={16} /> Create Backup</>}
            </Button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <RefreshCw size={20} className="text-accent" />
              <h3 className="font-medium text-sm">Auto Backup</h3>
            </div>
            <div className="text-sm font-medium text-green-600">Enabled — Daily at 2:00 AM</div>
          </div>
        </div>

        {/* Backup History */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <h3 className="font-display font-semibold">Backup History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Filename</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Size</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Type</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {backups.map((b) => (
                  <tr key={b.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium font-mono text-xs">{b.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{b.size}</td>
                    <td className="p-4 text-sm text-muted-foreground">{b.date}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${b.type === "Automatic" ? "bg-blue-100 text-blue-700" : "bg-accent/10 text-accent"}`}>{b.type}</span>
                    </td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">{b.status}</span></td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded hover:bg-muted transition-colors" title="Download"><Download size={14} className="text-muted-foreground" /></button>
                        <button className="p-1.5 rounded hover:bg-muted transition-colors" title="Restore"><Upload size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => { setBackups(prev => prev.filter(x => x.id !== b.id)); toast({ title: "Backup deleted" }); }} className="p-1.5 rounded hover:bg-destructive/10 transition-colors" title="Delete"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminBackup;
