import { useState } from "react";
import { Edit, Eye, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface Template {
  id: string;
  name: string;
  subject: string;
  body: string;
  description: string;
}

const initialTemplates: Template[] = [
  { id: "contact", name: "Contact Form Submission", subject: "New Contact Form Submission from {{name}}", body: "Hello Admin,\n\nYou have received a new inquiry from {{name}}.\n\nEmail: {{email}}\nPhone: {{phone}}\nMessage: {{message}}\n\nBest regards,\nNextzen Softech", description: "Sent when someone submits the contact form" },
  { id: "client-reg", name: "Client Registration", subject: "Welcome to Nextzen Softech, {{name}}!", body: "Hello {{name}},\n\nWelcome to Nextzen Softech Client Portal!\n\nYour account has been created. You can log in at:\n{{login_url}}\n\nUsername: {{email}}\n\nBest regards,\nNextzen Softech Team", description: "Sent when a new client is registered" },
  { id: "invoice-sent", name: "Invoice Sent", subject: "Invoice {{invoice_number}} from Nextzen Softech", body: "Hello {{client_name}},\n\nPlease find your invoice {{invoice_number}} attached.\n\nAmount: ₹{{amount}}\nDue Date: {{due_date}}\n\nYou can download your invoice from the client portal.\n\nThank you,\nNextzen Softech", description: "Sent when an invoice is generated" },
  { id: "invoice-paid", name: "Invoice Paid", subject: "Payment Received - Invoice {{invoice_number}}", body: "Hello {{client_name}},\n\nWe have received your payment for Invoice {{invoice_number}}.\n\nAmount: ₹{{amount}}\nDate: {{payment_date}}\n\nThank you for your payment!\n\nBest regards,\nNextzen Softech", description: "Sent when an invoice is marked as paid" },
  { id: "project-update", name: "Project Update", subject: "Project Update: {{project_name}}", body: "Hello {{client_name}},\n\nHere's an update on your project: {{project_name}}\n\nStatus: {{status}}\nProgress: {{progress}}%\n\nDetails: {{update_message}}\n\nView your project at: {{portal_url}}\n\nBest regards,\nNextzen Softech Team", description: "Sent when a project status is updated" },
];

const AdminEmailTemplates = () => {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<Template[]>(initialTemplates);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: "", body: "" });

  const editing = templates.find(t => t.id === editingId);

  const openEdit = (t: Template) => {
    setEditingId(t.id);
    setForm({ subject: t.subject, body: t.body });
  };

  const handleSave = () => {
    if (!editingId) return;
    setTemplates(prev => prev.map(t => t.id === editingId ? { ...t, subject: form.subject, body: form.body } : t));
    setEditingId(null);
    toast({ title: "Template saved" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Email Templates</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage automated email templates</p>
        </div>

        <div className="grid gap-4">
          {templates.map(t => (
            <div key={t.id} className="bg-card rounded-xl p-5 border border-border flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Mail size={18} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{t.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-mono">Subject: {t.subject}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => openEdit(t)}><Edit size={14} /> Edit</Button>
            </div>
          ))}
        </div>

        <Dialog open={!!editingId} onOpenChange={(o) => { if (!o) setEditingId(null); }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Template: {editing?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Subject Line</label>
                <Input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email Body</label>
                <Textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} rows={12} className="font-mono text-xs" />
              </div>
              <p className="text-xs text-muted-foreground">Use {"{{variable}}"} placeholders for dynamic content.</p>
              <Button variant="accent" onClick={handleSave}>Save Template</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminEmailTemplates;
