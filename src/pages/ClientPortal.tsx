import { useState } from "react";
import { FolderOpen, FileText, MessageSquare, Receipt, BarChart3, Clock, CheckCircle, Upload, Download, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import logo from "@/assets/logo.png";
import { Link } from "react-router-dom";

const projects = [
  { name: "E-Commerce Platform", status: "In Progress", progress: 65, deadline: "Apr 15, 2026", tasks: 12, completed: 8 },
  { name: "Mobile App Redesign", status: "Planning", progress: 15, deadline: "May 1, 2026", tasks: 8, completed: 1 },
];

const invoices = [
  { number: "INV-001", service: "Website Development", total: "₹1,77,000", date: "Mar 1, 2026", status: "Pending" },
  { number: "INV-002", service: "SEO Services", total: "₹59,000", date: "Feb 15, 2026", status: "Paid" },
];

const messages = [
  { sender: "Admin", text: "Hi! Your project design mockups are ready for review.", time: "Mar 3, 2:30 PM" },
  { sender: "You", text: "Great! I'll review them today.", time: "Mar 3, 3:00 PM" },
  { sender: "Admin", text: "Perfect. Let us know if you need any changes.", time: "Mar 3, 3:05 PM" },
];

const ClientPortal = () => {
  const [msgInput, setMsgInput] = useState("");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="h-14 flex items-center justify-between border-b border-border bg-card px-6">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="Nextzen Softech" className="h-8 w-auto" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">C</div>
          <span className="text-sm font-medium hidden sm:block">Client User</span>
          <Link to="/">
            <Button variant="outline" size="sm">Logout</Button>
          </Link>
        </div>
      </header>

      <div className="container-wide mx-auto px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold">Client Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome back! Here's an overview of your projects.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: FolderOpen, label: "Active Projects", value: "2" },
            { icon: CheckCircle, label: "Completed Tasks", value: "9" },
            { icon: Receipt, label: "Pending Invoices", value: "1" },
            { icon: MessageSquare, label: "Messages", value: "3" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-card rounded-xl p-5 border border-border">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <Icon size={20} className="text-primary" />
              </div>
              <div className="text-2xl font-display font-bold">{value}</div>
              <div className="text-xs text-muted-foreground mt-1">{label}</div>
            </div>
          ))}
        </div>

        <Tabs defaultValue="projects">
          <TabsList className="bg-muted border border-border">
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="mt-6 space-y-4">
            {projects.map(p => (
              <div key={p.name} className="bg-card rounded-xl p-6 border border-border">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-display font-semibold text-lg">{p.name}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-1 inline-block ${p.status === "In Progress" ? "bg-accent/10 text-accent" : "bg-blue-100 text-blue-700"}`}>{p.status}</span>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <div className="flex items-center gap-1"><Clock size={14} /> Deadline: {p.deadline}</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-medium">{p.progress}%</span>
                  </div>
                  <Progress value={p.progress} className="h-2" />
                  <div className="text-xs text-muted-foreground">{p.completed}/{p.tasks} tasks completed</div>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="invoices" className="mt-6">
            <div className="bg-card rounded-xl border border-border overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-medium text-muted-foreground p-4">Invoice #</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-4">Service</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-4">Total</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv.number} className="border-b border-border last:border-0 hover:bg-muted/30">
                      <td className="p-4 text-sm font-mono font-medium">{inv.number}</td>
                      <td className="p-4 text-sm">{inv.service}</td>
                      <td className="p-4 text-sm font-medium">{inv.total}</td>
                      <td className="p-4 text-sm text-muted-foreground">{inv.date}</td>
                      <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${inv.status === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{inv.status}</span></td>
                      <td className="p-4"><Button variant="outline" size="sm"><Download size={14} /> Download</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="files" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-semibold">Project Files</h3>
                <Button variant="accent" size="sm"><Upload size={14} /> Upload File</Button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {["design-mockup.pdf", "logo-final.png", "requirements.docx", "contract.pdf"].map(file => (
                  <div key={file} className="p-4 rounded-lg border border-border bg-muted/20 text-center">
                    <FileText size={32} className="text-muted-foreground mx-auto mb-2" />
                    <p className="text-xs font-medium truncate">{file}</p>
                    <Button variant="ghost" size="sm" className="mt-2 text-xs"><Download size={12} /> Download</Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="messages" className="mt-6">
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="h-80 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === "You" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${msg.sender === "You" ? "accent-gradient text-accent-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                      <p>{msg.text}</p>
                      <span className="text-[10px] opacity-60 mt-1 block">{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-border">
                <form onSubmit={e => { e.preventDefault(); setMsgInput(""); }} className="flex gap-2">
                  <Input value={msgInput} onChange={e => setMsgInput(e.target.value)} placeholder="Type a message..." className="flex-1" />
                  <Button type="submit" variant="accent"><Send size={16} /></Button>
                </form>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ClientPortal;
