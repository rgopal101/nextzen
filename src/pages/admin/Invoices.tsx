import { useState } from "react";
import { Plus, Search, Edit, Trash2, Download, Send, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Invoice {
  id: number;
  number: string;
  client: string;
  email: string;
  service: string;
  amount: number;
  tax: number;
  total: number;
  dueDate: string;
  status: "Pending" | "Paid" | "Overdue";
}

const initialInvoices: Invoice[] = [
  { id: 1, number: "INV-001", client: "TechVision Pvt Ltd", email: "tech@example.com", service: "Website Development", amount: 150000, tax: 27000, total: 177000, dueDate: "Mar 15, 2026", status: "Pending" },
  { id: 2, number: "INV-002", client: "GreenLeaf Solutions", email: "green@example.com", service: "SEO Services", amount: 50000, tax: 9000, total: 59000, dueDate: "Feb 28, 2026", status: "Paid" },
  { id: 3, number: "INV-003", client: "CloudScale Inc", email: "cloud@example.com", service: "Mobile App Development", amount: 300000, tax: 54000, total: 354000, dueDate: "Feb 20, 2026", status: "Overdue" },
  { id: 4, number: "INV-004", client: "DataFlow Systems", email: "data@example.com", service: "Digital Marketing", amount: 75000, tax: 13500, total: 88500, dueDate: "Mar 30, 2026", status: "Pending" },
];

const AdminInvoices = () => {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ number: "", client: "", email: "", service: "", amount: "", tax: "", dueDate: "", status: "Pending" as Invoice["status"] });

  const handleSave = () => {
    if (!form.client || !form.amount) return;
    const amount = parseFloat(form.amount);
    const tax = parseFloat(form.tax) || 0;
    setInvoices(prev => [...prev, {
      id: Date.now(),
      number: form.number || `INV-${String(prev.length + 1).padStart(3, "0")}`,
      client: form.client,
      email: form.email,
      service: form.service,
      amount, tax, total: amount + tax,
      dueDate: form.dueDate || "TBD",
      status: form.status,
    }]);
    toast({ title: "Invoice created" });
    setForm({ number: "", client: "", email: "", service: "", amount: "", tax: "", dueDate: "", status: "Pending" });
    setOpen(false);
  };

  const markPaid = (id: number) => {
    setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: "Paid" as const } : inv));
    toast({ title: "Invoice marked as paid" });
  };

  const statusColor = (s: string) => {
    if (s === "Paid") return "bg-green-100 text-green-700";
    if (s === "Overdue") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };

  const filtered = invoices.filter(inv => inv.client.toLowerCase().includes(search.toLowerCase()) || inv.number.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Invoices</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage client invoices and payments</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="accent"><Plus size={16} /> Create Invoice</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Create Invoice</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Invoice Number</label>
                    <Input value={form.number} onChange={e => setForm(f => ({ ...f, number: e.target.value }))} placeholder="INV-005 (auto)" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Due Date</label>
                    <Input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Client Name *</label>
                  <Input value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} placeholder="Client name" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Client Email</label>
                  <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="client@email.com" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Service</label>
                  <Input value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value }))} placeholder="Service name" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Amount (₹) *</label>
                    <Input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="0" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Tax (₹)</label>
                    <Input type="number" value={form.tax} onChange={e => setForm(f => ({ ...f, tax: e.target.value }))} placeholder="0" />
                  </div>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">Create Invoice</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoices..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Invoice #</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Client</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Service</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Total</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Due Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium font-mono">{inv.number}</td>
                    <td className="p-4 text-sm">{inv.client}</td>
                    <td className="p-4 text-sm text-muted-foreground">{inv.service}</td>
                    <td className="p-4 text-sm font-medium">₹{inv.total.toLocaleString()}</td>
                    <td className="p-4 text-sm text-muted-foreground">{inv.dueDate}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(inv.status)}`}>{inv.status}</span></td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        {inv.status !== "Paid" && (
                          <button onClick={() => markPaid(inv.id)} className="p-1.5 rounded hover:bg-green-50 transition-colors" title="Mark Paid">
                            <CheckCircle size={14} className="text-green-600" />
                          </button>
                        )}
                        <button className="p-1.5 rounded hover:bg-muted transition-colors" title="Download PDF"><Download size={14} className="text-muted-foreground" /></button>
                        <button className="p-1.5 rounded hover:bg-muted transition-colors" title="Send Email"><Send size={14} className="text-muted-foreground" /></button>
                        <button onClick={() => { setInvoices(prev => prev.filter(x => x.id !== inv.id)); toast({ title: "Invoice deleted" }); }} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminInvoices;
