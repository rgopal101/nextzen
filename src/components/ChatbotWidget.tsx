import { useState } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: number;
  text: string;
  sender: "bot" | "user";
  time: string;
}

const faqResponses: Record<string, string> = {
  services: "We offer Website Development, Web Applications, Mobile Apps, SEO, Digital Marketing, and UI/UX Design. Visit our Services page for details!",
  pricing: "Our pricing varies by project scope. Contact us for a free quote tailored to your needs!",
  contact: "You can reach us at info@nextzensoftech.com or call +91-000-000-0000. Or fill out our Contact form!",
  portfolio: "Check out our Projects page to see our recent work and case studies.",
  about: "Nextzen Softech is a full-service digital agency with 5+ years of experience and 200+ completed projects.",
};

const getAutoReply = (msg: string): string => {
  const lower = msg.toLowerCase();
  for (const [key, response] of Object.entries(faqResponses)) {
    if (lower.includes(key)) return response;
  }
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
    return "Hello! 👋 How can I help you today? You can ask about our services, pricing, portfolio, or anything else!";
  }
  return "Thanks for your message! Our team will get back to you shortly. In the meantime, you can check our Services or Contact page. Would you like to leave your email for a callback?";
};

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "Hello 👋\nWelcome to Nextzen Softech.\nHow can we help you today?", sender: "bot", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
  ]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: Message = { id: Date.now(), text: input, sender: "user", time: now };
    setMessages(prev => [...prev, userMsg]);
    const reply = getAutoReply(input);
    setInput("");
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now() + 1, text: reply, sender: "bot", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
    }, 800);
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full accent-gradient flex items-center justify-center shadow-xl hover:shadow-2xl transition-shadow"
            aria-label="Open chat"
          >
            <MessageCircle size={24} className="text-accent-foreground" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-48px)] h-[500px] max-h-[calc(100vh-100px)] bg-card rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="hero-gradient px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                  <Bot size={16} className="text-accent" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-primary-foreground">Nextzen Support</div>
                  <div className="text-[10px] text-primary-foreground/60">Online • Typically replies instantly</div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded hover:bg-primary-foreground/10 transition-colors">
                <X size={18} className="text-primary-foreground/70" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${msg.sender === "user" ? "accent-gradient text-accent-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                    <div className="flex items-center gap-1.5 mb-1">
                      {msg.sender === "bot" ? <Bot size={12} /> : <User size={12} />}
                      <span className="text-[10px] opacity-70">{msg.time}</span>
                    </div>
                    <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border">
              <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
                <Input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 rounded-full text-sm"
                />
                <Button type="submit" size="icon" className="rounded-full accent-gradient shrink-0">
                  <Send size={16} className="text-accent-foreground" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatbotWidget;
