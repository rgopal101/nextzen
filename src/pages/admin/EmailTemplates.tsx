import { useState } from "react";
import { Edit, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";

interface Template { id: string; name: string; slug: string; subject: string; body: string; description: string | null; }

const defaultTemplates = [
  { name: "Contact Form Submission", slug: "contact", subject: "New Contact Form Submission from {{name}}", body: "Hello Admin,\n\nYou have received a new inquiry from {{name}}.\n\nEmail: {{email}}\nPhone: {{phone}}\nMessage: {{message}}", description: "Sent when someone submits the contact form" },
  { name: "Client Registration", slug: "client-reg", subject: "Welcome to Nextzen Softech, {{name}}!", body: "Hello {{name}},\n\nWelcome to Nextzen Softech!\n\nYour account has been created.\nUsername: {{email}}", description: "Sent when a new client is registered" },
  { name: "Invoice Sent", slug: "invoice-sent", subject: "Invoice {{invoice_number}} from Nextzen Softech", body: "Hello {{client_name}},\n\nPlease find your invoice {{invoice_number}}.\n\nAmount: ₹{{amount}}\nDue Date: {{due_date}}", description: "Sent when an invoice is generated" },
  { name: "Project Update", slug: "project-update", subject: "Project Update: {{project_name}}", body: "Hello {{client_name}},\n\nUpdate on your project: {{project_name}}\n\nStatus: {{status}}\nProgress: {{progress}}%", description: "Sent when a project status is updated" },
];

const AdminEmailTemplates = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: "", body: "" });

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["email-templates"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("email_templates").select("*").order("created_at");
      if (error) throw error;
      return data as Template[];
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase as any).from("email_templates").insert(defaultTemplates);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["email-templates"] }); toast({ title: "Default templates created" }); },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, subject, body }: { id: string; subject: string; body: string }) => {
      const { error } = await (supabase as any).from("email_templates").update({ subject, body }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["email-templates"] }); setEditingId(null); toast({ title: "Template saved" }); },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const editing = templates.find(t => t.id === editingId);

  const openEdit = (t: Template) => {
    setEditingId(t.id);
    setForm({ subject: t.subject, body: t.body });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Email Templates</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage automated email templates</p>
          </div>
          {templates.length === 0 && !isLoading && (
            <Button variant="accent" onClick={() => seedMutation.mutate()}>Create Default Templates</Button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center text-sm text-muted-foreground py-12">Loading...</div>
        ) : (
          <div className="grid gap-4">
            {templates.map(t => (
              <div key={t.id} className="bg-card rounded-xl p-5 border border-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Mail size={18} className="text-primary" /></div>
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
        )}

        <Dialog open={!!editingId} onOpenChange={(o) => { if (!o) setEditingId(null); }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>Edit Template: {editing?.name}</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <div><label className="text-sm font-medium mb-1.5 block">Subject Line</label><Input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Email Body</label><Textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} rows={12} className="font-mono text-xs" /></div>
              <p className="text-xs text-muted-foreground">Use {"{{variable}}"} placeholders for dynamic content.</p>
              <Button variant="accent" onClick={() => editingId && updateMutation.mutate({ id: editingId, ...form })}>Save Template</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminEmailTemplates;
