import { useState } from "react";
import { Bot, MessageSquare, Eye, Download, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";

interface FAQ {
  id: number;
  question: string;
  answer: string;
}

interface ChatLog {
  id: number;
  visitor: string;
  messages: number;
  lastMessage: string;
  date: string;
  email?: string;
}

const initialFAQs: FAQ[] = [
  { id: 1, question: "What services do you offer?", answer: "We offer Website Development, Web Applications, Mobile Apps, SEO, Digital Marketing, and UI/UX Design." },
  { id: 2, question: "How much does a website cost?", answer: "Our pricing varies by project scope. Contact us for a free, customized quote!" },
  { id: 3, question: "How long does a project take?", answer: "Typical projects take 2-8 weeks depending on complexity. We'll provide a timeline during consultation." },
  { id: 4, question: "Do you offer support after launch?", answer: "Yes! We offer post-launch support and maintenance packages to keep your project running smoothly." },
];

const chatLogs: ChatLog[] = [
  { id: 1, visitor: "Visitor #1042", messages: 5, lastMessage: "I need a website for my startup", date: "Mar 3, 2026", email: "visitor1042@email.com" },
  { id: 2, visitor: "Visitor #1041", messages: 3, lastMessage: "What's your pricing?", date: "Mar 2, 2026" },
  { id: 3, visitor: "Visitor #1039", messages: 8, lastMessage: "Thanks for the info!", date: "Mar 1, 2026", email: "visitor1039@email.com" },
];

const AdminChatbot = () => {
  const { toast } = useToast();
  const [enabled, setEnabled] = useState(true);
  const [welcomeMessage, setWelcomeMessage] = useState("Hello 👋\nWelcome to Nextzen Softech.\nHow can we help you today?");
  const [faqs, setFAQs] = useState<FAQ[]>(initialFAQs);
  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });

  const addFAQ = () => {
    if (!newFaq.question || !newFaq.answer) return;
    setFAQs(prev => [...prev, { id: Date.now(), ...newFaq }]);
    setNewFaq({ question: "", answer: "" });
    toast({ title: "FAQ added" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">AI Chatbot</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage the website chatbot widget</p>
          </div>
          <Button variant={enabled ? "destructive" : "accent"} onClick={() => { setEnabled(!enabled); toast({ title: enabled ? "Chatbot disabled" : "Chatbot enabled" }); }}>
            {enabled ? <PowerOff size={16} /> : <Power size={16} />}
            {enabled ? "Disable Chatbot" : "Enable Chatbot"}
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Welcome Message */}
          <div className="bg-card rounded-xl p-6 border border-border space-y-4">
            <h3 className="font-display font-semibold flex items-center gap-2"><Bot size={18} className="text-accent" /> Welcome Message</h3>
            <Textarea value={welcomeMessage} onChange={e => setWelcomeMessage(e.target.value)} rows={4} />
            <Button variant="accent" size="sm" onClick={() => toast({ title: "Welcome message saved" })}>Save Message</Button>
          </div>

          {/* Stats */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display font-semibold mb-4">Chat Stats</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Chats", value: "156" },
                { label: "Leads Captured", value: "42" },
                { label: "Avg Response", value: "< 1s" },
              ].map(s => (
                <div key={s.label} className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-display font-bold">{s.value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FAQ Training */}
        <div className="bg-card rounded-xl p-6 border border-border space-y-4">
          <h3 className="font-display font-semibold">FAQ Training</h3>
          <div className="space-y-3">
            {faqs.map(faq => (
              <div key={faq.id} className="p-3 rounded-lg border border-border bg-muted/20">
                <div className="text-sm font-medium">{faq.question}</div>
                <div className="text-xs text-muted-foreground mt-1">{faq.answer}</div>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            <Input value={newFaq.question} onChange={e => setNewFaq(f => ({ ...f, question: e.target.value }))} placeholder="Question" />
            <Input value={newFaq.answer} onChange={e => setNewFaq(f => ({ ...f, answer: e.target.value }))} placeholder="Answer" />
          </div>
          <Button variant="accent" size="sm" onClick={addFAQ}>Add FAQ</Button>
        </div>

        {/* Chat Logs */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h3 className="font-display font-semibold flex items-center gap-2"><MessageSquare size={18} className="text-accent" /> Chat Conversations</h3>
            <Button variant="outline" size="sm"><Download size={14} /> Export Leads</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Visitor</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Messages</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Last Message</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {chatLogs.map(log => (
                  <tr key={log.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{log.visitor}</td>
                    <td className="p-4 text-sm">{log.messages}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">{log.lastMessage}</td>
                    <td className="p-4 text-sm text-muted-foreground">{log.email || "—"}</td>
                    <td className="p-4 text-sm text-muted-foreground">{log.date}</td>
                    <td className="p-4">
                      <button className="p-1.5 rounded hover:bg-muted transition-colors"><Eye size={14} className="text-muted-foreground" /></button>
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

export default AdminChatbot;
