import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";

const posts = [
  { title: "Top Web Development Trends in 2026", category: "Web Development", status: "Published", date: "Feb 28, 2026" },
  { title: "SEO Best Practices for Small Businesses", category: "SEO", status: "Published", date: "Feb 20, 2026" },
  { title: "The Complete Mobile App Development Guide", category: "Mobile Development", status: "Draft", date: "Feb 15, 2026" },
  { title: "Maximizing Your Digital Marketing ROI", category: "Digital Marketing", status: "Published", date: "Feb 10, 2026" },
];

const AdminPosts = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Blog Posts</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your blog content</p>
          </div>
          <Button variant="accent"><Plus size={16} /> New Post</Button>
        </div>

        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search posts..." className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Category</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.title} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{post.title}</td>
                    <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{post.category}</span></td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${post.status === "Published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {post.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{post.date}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded hover:bg-muted transition-colors"><Eye size={14} className="text-muted-foreground" /></button>
                        <button className="p-1.5 rounded hover:bg-muted transition-colors"><Edit size={14} className="text-muted-foreground" /></button>
                        <button className="p-1.5 rounded hover:bg-destructive/10 transition-colors"><Trash2 size={14} className="text-destructive" /></button>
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

export default AdminPosts;
