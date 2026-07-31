import { useState, useEffect, useMemo } from "react";
import { Plus, Search, Trash2, CheckCircle, Eye, Download, Printer, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { useAdminTable } from "@/hooks/use-admin-table";
import { supabase } from "@/lib/api-client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import InvoicePDF from "@/components/InvoicePDF";
import { useSiteSettings } from "@/hooks/use-site-settings";
import defaultLogo from "@/assets/logo.png";

import axios from "axios";
interface Client {
  id: string; name: string; company_name: string | null; gst_number: string | null;
  email: string | null; mobile: string | null; address: string | null;
  city: string | null; state: string | null; country: string | null; pincode: string | null;
}

interface Invoice {
  id: string; invoice_number: string; client_id: string | null; client_name: string;
  client_email: string | null; client_phone: string | null; client_gst: string | null;
  company_gst: string | null; service: string | null; amount: number; tax: number;
  total: number; subtotal: number; gst_percent: number; due_date: string | null;
  invoice_date: string | null; notes: string | null; status: string;
  created_at: string; updated_at: string;
}

interface InvoiceItem {
  id?: string; service_name: string; description: string; qty: number; rate: number; amount: number;
}

const emptyItem: InvoiceItem = { service_name: "", description: "", qty: 1, rate: 0, amount: 0 };

const AdminInvoices = () => {
  const { data: invoices, isLoading, remove } = useAdminTable<Invoice>("invoices", "created_at", false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);
  const [viewItems, setViewItems] = useState<InvoiceItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([{ ...emptyItem }]);
  const [form, setForm] = useState({
    invoice_number: "", invoice_date: new Date().toISOString().split("T")[0],
    due_date: "", notes: "", gst_percent: "18", status: "pending",
  });

  const { data: settings } = useSiteSettings();
const website =
  typeof settings?.website === "string"
    ? JSON.parse(settings.website)
    : settings?.website || {};
const branding =
  typeof settings?.branding === "string"
    ? JSON.parse(settings.branding)
    : settings?.branding || {};

  const headerLogo = branding?.header_logo || defaultLogo;
  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      // const { data, error } = await (supabase as any).from("clients").select("*").order("name");
      // if (error) throw error;
      // return data as Client[];

      const { data, error } = await (supabase as any).from("clients").select("*").order("name", { ascending: true });
      if (error) throw new Error(error.message);
      return data as Client[];

    },
  });

  const { data: companyInfo = {} } = useQuery({
    queryKey: ["site-settings-company"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").eq("key", "company_info").maybeSingle();
      return (data?.value as any) || {};

//        const res = await axios.get(
//    `${site_setting}/company_info`
//  );

//  return res.data?.data.value;
    },
  });

  const selectedClient = clients.find(c => c.id === selectedClientId);

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.amount, 0), [items]);
  const gstPercent = parseFloat(form.gst_percent) || 0;
  const taxAmount = subtotal * gstPercent / 100;
  const total = subtotal + taxAmount;

  const updateItem = (idx: number, field: keyof InvoiceItem, value: any) => {
    setItems(prev => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: value };
      if (field === "qty" || field === "rate") {
        updated[idx].amount = updated[idx].qty * updated[idx].rate;
      }
      return updated;
    });
  };

  const addItem = () => setItems(prev => [...prev, { ...emptyItem }]);
  const removeItem = (idx: number) => setItems(prev => prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev);

  const resetForm = () => {
    setEditingId(null);
    setForm({ invoice_number: "", invoice_date: new Date().toISOString().split("T")[0], due_date: "", notes: "", gst_percent: "18", status: "pending" });
    setItems([{ ...emptyItem }]);
    setSelectedClientId("");
  };

  const handleSave = async () => {
    if (!selectedClientId || items.every(i => !i.service_name)) {
      toast({ title: "Please select a client and add at least one service", variant: "destructive" });
      return;
    }
    const client = selectedClient!;
    const invCount = invoices.length + 1;
    const invNum = form.invoice_number || `INV-${String(invCount).padStart(4, "0")}`;

    try {
      const payload = {
        invoice_number: invNum,
        client_id: client.id,
        client_name: client.name,
        client_email: client.email,
        client_phone: client.mobile,
        client_gst: client.gst_number,
        company_gst: (companyInfo as any).gst_number || null,
        service: items.map(i => i.service_name).filter(Boolean).join(", "),
        subtotal, tax: taxAmount, total, amount: subtotal,
        gst_percent: gstPercent,
        invoice_date: form.invoice_date || null,
        due_date: form.due_date || null,
        notes: form.notes || null,
        status: form.status,
      };

      let invId: string;
      if (editingId) {
        const { error } = await (supabase as any).from("invoices").update(payload).eq("id", editingId);
        if (error) throw error;
        invId = editingId;
        // Replace items
        await (supabase as any).from("invoice_items").delete().eq("invoice_id", invId);
      } else {
        const { data: inv, error } = await (supabase as any).from("invoices").insert(payload).select().single();
        if (error) throw error;
        invId = inv.id;
      }

      const itemRows = items.filter(i => i.service_name).map(i => ({
        invoice_id: invId,
        service_name: i.service_name,
        description: i.description || null,
        qty: i.qty,
        rate: i.rate,
        amount: i.amount,
      }));
      if (itemRows.length > 0) {
        const { error: itemErr } = await (supabase as any).from("invoice_items").insert(itemRows);
        if (itemErr) throw itemErr;
      }

      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast({ title: editingId ? "Invoice updated successfully" : "Invoice created successfully" });
      resetForm();
      setOpen(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const markPaid = async (inv: Invoice) => {
    await (supabase as any).from("invoices").update({ status: "paid" }).eq("id", inv.id);
    queryClient.invalidateQueries({ queryKey: ["invoices"] });
    toast({ title: "Invoice marked as paid" });
  };

  const handleEdit = async (inv: Invoice) => {
    if (inv.status === "paid") {
      toast({ title: "Paid invoices cannot be edited", variant: "destructive" });
      return;
    }
    setEditingId(inv.id);
    setSelectedClientId(inv.client_id || "");
    setForm({
      invoice_number: inv.invoice_number,
      invoice_date: inv.invoice_date || "",
      due_date: inv.due_date || "",
      notes: inv.notes || "",
      gst_percent: String(inv.gst_percent ?? 18),
      status: inv.status,
    });
    const { data } = await (supabase as any).from("invoice_items").select("*").eq("invoice_id", inv.id);
    setItems((data && data.length > 0) ? data.map((d: any) => ({
      id: d.id, service_name: d.service_name, description: d.description || "", qty: d.qty, rate: Number(d.rate), amount: Number(d.amount),
    })) : [{ ...emptyItem }]);
    setOpen(true);
  };

  const handleView = async (inv: Invoice) => {
    setViewInvoice(inv);
    const { data } = await (supabase as any).from("invoice_items").select("*").eq("invoice_id", inv.id);
    setViewItems(data || []);
    setViewOpen(true);
  };


  const statusColor = (s: string) => {
    if (s === "paid") return "bg-green-100 text-green-700";
    if (s === "overdue" || s === "cancelled") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };

  const filtered = invoices.filter(inv =>
    inv.client_name.toLowerCase().includes(search.toLowerCase()) ||
    inv.invoice_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Invoices</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage client invoices and payments</p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild><Button variant="accent" onClick={() => resetForm()}><Plus size={16} /> Create Invoice</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editingId ? "Edit Invoice" : "Create Invoice"}</DialogTitle></DialogHeader>

              <div className="space-y-5 mt-2">
                {/* Invoice info */}
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Invoice #</label><Input value={form.invoice_number} onChange={e => setForm(f => ({ ...f, invoice_number: e.target.value }))} placeholder="Auto" /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Invoice Date</label><Input type="date" value={form.invoice_date} onChange={e => setForm(f => ({ ...f, invoice_date: e.target.value }))} /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Due Date</label><Input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} /></div>
                </div>

                {/* Client selection */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Select Client *</label>
                  <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                    <SelectTrigger><SelectValue placeholder="Choose a client" /></SelectTrigger>
                    <SelectContent>
                      {clients.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name} {c.company_name ? `(${c.company_name})` : ""}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedClient && (
                    <div className="mt-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 space-y-0.5">
                      {selectedClient.email && <div>Email: {selectedClient.email}</div>}
                      {selectedClient.mobile && <div>Mobile: {selectedClient.mobile}</div>}
                      {selectedClient.gst_number && <div>GST: {selectedClient.gst_number}</div>}
                      {selectedClient.address && <div>Address: {[selectedClient.address, selectedClient.city, selectedClient.state, selectedClient.pincode].filter(Boolean).join(", ")}</div>}
                    </div>
                  )}
                </div>

                {/* Service items */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Services</label>
                  <div className="space-y-2">
                    <div className="grid grid-cols-[1fr_1fr_60px_80px_80px_32px] gap-2 text-xs font-medium text-muted-foreground">
                      <span>Service</span><span>Description</span><span>Qty</span><span>Rate</span><span>Amount</span><span />
                    </div>
                    {items.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-[1fr_1fr_60px_80px_80px_32px] gap-2">
                        <Input value={item.service_name} onChange={e => updateItem(idx, "service_name", e.target.value)} placeholder="Service name" className="text-sm" />
                        <Input value={item.description} onChange={e => updateItem(idx, "description", e.target.value)} placeholder="Description" className="text-sm" />
                        <Input type="number" value={item.qty} onChange={e => updateItem(idx, "qty", parseInt(e.target.value) || 0)} className="text-sm" />
                        <Input type="number" value={item.rate} onChange={e => updateItem(idx, "rate", parseFloat(e.target.value) || 0)} className="text-sm" />
                        <Input value={`₹${item.amount.toLocaleString()}`} readOnly className="text-sm bg-muted/30" />
                        <button onClick={() => removeItem(idx)} className="p-1 rounded hover:bg-destructive/10 transition-colors self-center"><Trash2 size={14} className="text-destructive" /></button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={addItem}><Plus size={14} /> Add Service</Button>
                  </div>
                </div>

                {/* Totals */}
                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm items-center gap-2">
                    <span className="text-muted-foreground">GST</span>
                    <div className="flex items-center gap-2">
                      <Input type="number" value={form.gst_percent} onChange={e => setForm(f => ({ ...f, gst_percent: e.target.value }))} className="w-20 text-sm" />
                      <span className="text-xs text-muted-foreground">%</span>
                      <span className="w-24 text-right">₹{taxAmount.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t border-border pt-2"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
                </div>

                <div><label className="text-sm font-medium mb-1.5 block">Notes</label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Additional notes..." /></div>

                <Button variant="accent" onClick={handleSave} className="w-full">{editingId ? "Update Invoice" : "Create Invoice"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* View Invoice Dialog */}
        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Invoice Details</DialogTitle></DialogHeader>
            {viewInvoice && (
              <InvoicePDF invoice={viewInvoice} items={viewItems} companyInfo={companyInfo} website={website} branding={branding}/>
            )}
          </DialogContent>
        </Dialog>

        {/* Invoice list */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoices..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Invoice #</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Client</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Total</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Due</th>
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
                    <td className="p-4 text-sm text-muted-foreground">{inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString() : "—"}</td>
                    <td className="p-4 text-sm font-medium">₹{Number(inv.total).toLocaleString()}</td>
                    <td className="p-4 text-sm text-muted-foreground">{inv.due_date ? new Date(inv.due_date).toLocaleDateString() : "—"}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColor(inv.status)}`}>{inv.status}</span></td>
                    <td className="p-4"><div className="flex gap-1">
                      <button onClick={() => handleView(inv)} className="p-1.5 rounded hover:bg-muted transition-colors" title="View"><Eye size={14} className="text-muted-foreground" /></button>
                      {inv.status !== "paid" && <button onClick={() => handleEdit(inv)} className="p-1.5 rounded hover:bg-muted transition-colors" title="Edit"><Pencil size={14} className="text-muted-foreground" /></button>}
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
