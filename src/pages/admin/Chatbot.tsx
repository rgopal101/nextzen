import { useState } from "react";
import { Bot, MessageSquare, Power, PowerOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/api-client";
import AdminLayout from "@/components/AdminLayout";
import axios from "axios";
interface FAQ { id: string; question: string; answer: string; sort_order: number; }

const AdminChatbot = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });

  // Chatbot settings from site_settings
  const { data: settings } = useQuery({
    queryKey: ["chatbot-settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").eq("key", "chatbot");
      return (data && data[0]?.value) as any || { enabled: true, welcome_message: "Hello 👋\nWelcome to Nextzen Softech.\nHow can we help you today?" };
   
  //   const res = await axios.get(
  //   `${API}/api/site-settings/chatbot`
  // );

  // return res.data.data;

    },
  });

  const { data: faqs = [], isLoading } = useQuery({
    queryKey: ["chatbot-faqs"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("chatbot_faqs").select("*").order("sort_order");
      if (error) throw error;
      return data as FAQ[];
    },
  });

  const saveSetting = useMutation({
    mutationFn: async (value: any) => {
      const { error } = await supabase.from("site_settings").upsert({ key: "chatbot", value }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["chatbot-settings"] }); toast({ title: "Settings saved" }); },
  });

  const addFaq = useMutation({
    mutationFn: async (faq: { question: string; answer: string }) => {
      const { error } = await (supabase as any).from("chatbot_faqs").insert({ ...faq, sort_order: faqs.length });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["chatbot-faqs"] }); setNewFaq({ question: "", answer: "" }); toast({ title: "FAQ added" }); },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const removeFaq = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from("chatbot_faqs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["chatbot-faqs"] }); toast({ title: "FAQ removed" }); },
  });

 const chatbotSettings =
  typeof settings === "string"
    && JSON.parse(settings)
    
const enabled = chatbotSettings.enabled;
const welcomeMessage = chatbotSettings.welcome_message;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">AI Chatbot</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage the website chatbot widget</p>
          </div>
          <Button variant={enabled ? "destructive" : "accent"} onClick={() => saveSetting.mutate({ ...chatbotSettings, enabled: !enabled })}>
            {enabled ? <PowerOff size={16} /> : <Power size={16} />}
            {enabled ? "Disable Chatbot" : "Enable Chatbot"}
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl p-6 border border-border space-y-4">
            <h3 className="font-display font-semibold flex items-center gap-2"><Bot size={18} className="text-accent" /> Welcome Message</h3>
            <Textarea defaultValue={welcomeMessage} id="welcome-msg" rows={4} />
            <Button variant="accent" size="sm" onClick={() => {
              const el = document.getElementById("welcome-msg") as HTMLTextAreaElement;
              saveSetting.mutate({ ...chatbotSettings, welcome_message: el?.value || welcomeMessage });
            }}>Save Message</Button>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display font-semibold mb-4">Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-2xl font-display font-bold">{faqs.length}</div>
                <div className="text-xs text-muted-foreground mt-1">Total FAQs</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-2xl font-display font-bold">{enabled ? "ON" : "OFF"}</div>
                <div className="text-xs text-muted-foreground mt-1">Chatbot Status</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border space-y-4">
          <h3 className="font-display font-semibold">FAQ Training</h3>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : (
            <div className="space-y-3">
              {faqs.map(faq => (
                <div key={faq.id} className="p-3 rounded-lg border border-border bg-muted/20 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium">{faq.question}</div>
                    <div className="text-xs text-muted-foreground mt-1">{faq.answer}</div>
                  </div>
                  <button onClick={() => removeFaq.mutate(faq.id)} className="p-1 rounded hover:bg-destructive/10 shrink-0"><Trash2 size={14} className="text-destructive" /></button>
                </div>
              ))}
              {faqs.length === 0 && <p className="text-sm text-muted-foreground">No FAQs yet. Add some below.</p>}
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            <Input value={newFaq.question} onChange={e => setNewFaq(f => ({ ...f, question: e.target.value }))} placeholder="Question" />
            <Input value={newFaq.answer} onChange={e => setNewFaq(f => ({ ...f, answer: e.target.value }))} placeholder="Answer" />
          </div>
          <Button variant="accent" size="sm" onClick={() => { if (newFaq.question && newFaq.answer) addFaq.mutate(newFaq); }}>Add FAQ</Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminChatbot;
