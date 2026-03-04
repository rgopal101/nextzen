import { useState } from "react";
import { Send, User, Circle, X, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";

interface ChatSession {
  id: number;
  visitor: string;
  lastMessage: string;
  time: string;
  status: "active" | "closed";
  messages: { text: string; sender: "visitor" | "admin"; time: string }[];
}

const initialChats: ChatSession[] = [
  { id: 1, visitor: "Visitor #1042", lastMessage: "I need a website for my startup", time: "2 min ago", status: "active", messages: [
    { text: "Hello, I need a website for my startup", sender: "visitor", time: "10:30 AM" },
    { text: "I need a website for my startup", sender: "visitor", time: "10:31 AM" },
  ]},
  { id: 2, visitor: "Visitor #1041", lastMessage: "What's your pricing for SEO?", time: "15 min ago", status: "active", messages: [
    { text: "Hi there!", sender: "visitor", time: "10:15 AM" },
    { text: "What's your pricing for SEO?", sender: "visitor", time: "10:16 AM" },
  ]},
  { id: 3, visitor: "Visitor #1039", lastMessage: "Thanks for the info!", time: "1 hr ago", status: "closed", messages: [
    { text: "Can you build mobile apps?", sender: "visitor", time: "9:00 AM" },
    { text: "Yes! We build iOS and Android apps. Would you like to discuss your project?", sender: "admin", time: "9:02 AM" },
    { text: "Thanks for the info!", sender: "visitor", time: "9:05 AM" },
  ]},
];

const AdminLiveChat = () => {
  const [chats, setChats] = useState<ChatSession[]>(initialChats);
  const [selectedId, setSelectedId] = useState<number | null>(1);
  const [reply, setReply] = useState("");

  const selected = chats.find(c => c.id === selectedId);

  const sendReply = () => {
    if (!reply.trim() || !selectedId) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setChats(prev => prev.map(c => c.id === selectedId ? {
      ...c,
      lastMessage: reply,
      time: "Just now",
      messages: [...c.messages, { text: reply, sender: "admin", time: now }],
    } : c));
    setReply("");
  };

  const closeChat = (id: number) => {
    setChats(prev => prev.map(c => c.id === id ? { ...c, status: "closed" as const } : c));
  };

  const activeChats = chats.filter(c => c.status === "active");
  const closedChats = chats.filter(c => c.status === "closed");

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Live Chat</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage real-time visitor conversations</p>
        </div>

        <div className="grid grid-cols-[300px_1fr] gap-4 h-[calc(100vh-220px)] min-h-[500px]">
          {/* Chat List */}
          <div className="bg-card rounded-xl border border-border overflow-hidden flex flex-col">
            <div className="p-3 border-b border-border">
              <h3 className="text-sm font-semibold">Active ({activeChats.length})</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {activeChats.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedId(chat.id)}
                  className={`w-full p-3 text-left border-b border-border hover:bg-muted/30 transition-colors ${selectedId === chat.id ? "bg-muted/50" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Circle size={8} className="fill-green-500 text-green-500" />
                      <span className="text-sm font-medium">{chat.visitor}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{chat.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">{chat.lastMessage}</p>
                </button>
              ))}
              {closedChats.length > 0 && (
                <>
                  <div className="p-3 border-b border-border bg-muted/20">
                    <h3 className="text-xs font-semibold text-muted-foreground">Closed ({closedChats.length})</h3>
                  </div>
                  {closedChats.map(chat => (
                    <button
                      key={chat.id}
                      onClick={() => setSelectedId(chat.id)}
                      className={`w-full p-3 text-left border-b border-border hover:bg-muted/30 transition-colors opacity-60 ${selectedId === chat.id ? "bg-muted/50 opacity-100" : ""}`}
                    >
                      <div className="flex items-center gap-2">
                        <Circle size={8} className="fill-muted-foreground text-muted-foreground" />
                        <span className="text-sm font-medium">{chat.visitor}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate">{chat.lastMessage}</p>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Chat Window */}
          {selected ? (
            <div className="bg-card rounded-xl border border-border flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                    <User size={16} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{selected.visitor}</div>
                    <div className="text-[10px] text-muted-foreground">{selected.status === "active" ? "Online" : "Offline"}</div>
                  </div>
                </div>
                {selected.status === "active" && (
                  <Button variant="outline" size="sm" onClick={() => closeChat(selected.id)}>
                    <X size={14} /> Close Chat
                  </Button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {selected.messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${msg.sender === "admin" ? "accent-gradient text-accent-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                      <p>{msg.text}</p>
                      <span className="text-[10px] opacity-60 mt-1 block">{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>
              {selected.status === "active" && (
                <div className="p-3 border-t border-border">
                  <form onSubmit={e => { e.preventDefault(); sendReply(); }} className="flex gap-2">
                    <Input value={reply} onChange={e => setReply(e.target.value)} placeholder="Type your reply..." className="flex-1" />
                    <Button type="submit" variant="accent"><Send size={16} /></Button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageSquare size={48} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Select a chat to view conversation</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminLiveChat;
