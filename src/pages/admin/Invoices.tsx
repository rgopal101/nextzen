import { useState } from "react";
import { Plus, Search, Edit, Trash2, Download, Send, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";

interface Invoice { id: string; invoice_number: string; client_name: string; client_email: string | null; client_phone: string | null; client_gst: string | null; company_gst: string | null; service: string | null; amount: number; tax: number; total: number; due_date: string | null; status: string; created_at: string; updated_at: string; }

const AdminInvoices = () => {
  const { data: invoices, isLoading, insert, update, remove } = useAdminTable<Invoice>("invoices", "created_at", false);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ invoice_number: "", client_name: "", client_email: "", client_phone: "", client_gst: "", company_gst: "", service: "", amount: "", tax: "", due_date: "", status: "pending" });

  const handleSave = async () => {
    if (!form.client_name || !form.amount) return;
    const amount = parseFloat(form.amount);
    const tax = parseFloat(form.tax) || 0;
    const invNum = form.invoice_number || `INV-${String(invoices.length + 1).padStart(3, "0")}`;
    await insert({
      invoice_number: invNum,
      client_name: form.client_name,
      client_email: form.client_email || null,
      client_phone: form.client_phone || null,
      client_gst: form.client_gst || null,
      company_gst: form.company_gst || null,
      service: form.service || null,
      amount, tax, total: amount + tax,
      due_date: form.due_date || null,
      status: form.status,
    } as any);
    setForm({ invoice_number: "", client_name: "", client_email: "", client_phone: "", client_gst: "", company_gst: "", service: "", amount: "", tax: "", due_date: "", status: "pending" });
    setOpen(false);
  };

  const markPaid = async (inv: Invoice) => {
    await update({ id: inv.id, status: "paid" } as any);
  };

  const statusColor = (s: string) => {
    if (s === "paid") return "bg-green-100 text-green-700";
    if (s === "overdue") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };

  const filtered = invoices.filter(inv => inv.client_name.toLowerCase().includes(search.toLowerCase()) || inv.invoice_number.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Invoices</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage client invoices and payments</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button variant="accent"><Plus size={16} /> Create Invoice</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Create Invoice</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Invoice Number</label><Input value={form.invoice_number} onChange={e => setForm(f => ({ ...f, invoice_number: e.target.value }))} placeholder="INV-005 (auto)" /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Due Date</label><Input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} /></div>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">Our GST Number</label><Input value={form.company_gst} onChange={e => setForm(f => ({ ...f, company_gst: e.target.value }))} placeholder="e.g. 27AABCU9603R1ZM" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Client Name *</label><Input value={form.client_name} onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Client Phone</label><Input value={form.client_phone} onChange={e => setForm(f => ({ ...f, client_phone: e.target.value }))} placeholder="+91 9876543210" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Client Email</label><Input value={form.client_email} onChange={e => setForm(f => ({ ...f, client_email: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Client GST Number</label><Input value={form.client_gst} onChange={e => setForm(f => ({ ...f, client_gst: e.target.value }))} placeholder="e.g. 29GGGGG1314R9Z6" /></div>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">Service</label><Input value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value }))} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Amount (₹) *</label><Input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Tax (₹)</label><Input type="number" value={form.tax} onChange={e => setForm(f => ({ ...f, tax: e.target.value }))} /></div>
                </div>
                <Button variant="accent" onClick={handleSave} className="w-full">Create Invoice</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border"><div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoices..." className="pl-9" /></div></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Invoice #</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Client</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Service</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Total</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Due Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">Loading...</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">No invoices yet</td></tr>
                : filtered.map((inv) => (
                  <tr key={inv.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium font-mono">{inv.invoice_number}</td>
                    <td className="p-4 text-sm">{inv.client_name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{inv.service || "—"}</td>
                    <td className="p-4 text-sm font-medium">₹{Number(inv.total).toLocaleString()}</td>
                    <td className="p-4 text-sm text-muted-foreground">{inv.due_date ? new Date(inv.due_date).toLocaleDateString() : "—"}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColor(inv.status)}`}>{inv.status}</span></td>
                    <td className="p-4"><div className="flex gap-1">
                      {inv.status !== "paid" && <button onClick={() => markPaid(inv)} className="p-1.5 rounded hover:bg-green-50 transition-colors" title="Mark Paid"><CheckCircle size={14} className="text-green-600" /></button>}
                      <button onClick={() => remove(inv.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
                    </div></td>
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
