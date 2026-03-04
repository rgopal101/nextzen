import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";

const AdminSettings = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure your website settings</p>
        </div>

        <Tabs defaultValue="website" className="w-full">
          <TabsList className="bg-muted border border-border">
            <TabsTrigger value="website">Website</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
            <TabsTrigger value="scripts">Scripts</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
          </TabsList>

          <TabsContent value="website" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">General</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Site Title</label>
                  <Input defaultValue="Nextzen Softech" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Tagline</label>
                  <Input defaultValue="Creating Impact With Every Click" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Logo Upload</label>
                  <Input type="file" accept="image/*" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Favicon Upload</label>
                  <Input type="file" accept="image/*" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Footer Text</label>
                <Input defaultValue="© 2026 Nextzen Softech. All rights reserved." />
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border space-y-5 mt-6">
              <h3 className="font-display font-semibold">Contact Info</h3>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Office Address</label>
                <Textarea defaultValue="Nextzen Softech, Digital Hub, India" rows={2} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Contact Email</label>
                  <Input defaultValue="info@nextzensoftech.com" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Phone</label>
                  <Input defaultValue="+91-000-000-0000" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Google Map Embed URL</label>
                <Input placeholder="https://www.google.com/maps/embed?pb=..." />
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border space-y-5 mt-6">
              <h3 className="font-display font-semibold">Social Links</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {["Facebook", "Instagram", "LinkedIn", "Twitter", "YouTube"].map((s) => (
                  <div key={s}>
                    <label className="text-sm font-medium mb-1.5 block">{s}</label>
                    <Input placeholder={`https://${s.toLowerCase()}.com/...`} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <Button variant="accent"><Save size={16} /> Save Settings</Button>
            </div>
          </TabsContent>

          <TabsContent value="seo" className="mt-6 space-y-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">SEO Settings</h3>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Default SEO Title</label>
                <Input defaultValue="Nextzen Softech — Digital Agency" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Meta Description</label>
                <Textarea defaultValue="Leading digital agency offering web development, mobile apps, SEO, and digital marketing services." rows={3} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Keywords</label>
                <Input defaultValue="web development, mobile apps, SEO, digital marketing" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Open Graph Image</label>
                <Input type="file" accept="image/*" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Google Verification</label>
                  <Input placeholder="Verification code" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Bing Verification</label>
                  <Input placeholder="Verification code" />
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">Sitemap & Robots</h3>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border">
                <div>
                  <div className="text-sm font-medium">Auto-generate sitemap.xml</div>
                  <div className="text-xs text-muted-foreground">Automatically create and update sitemap</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-muted rounded-full peer-checked:bg-accent transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-background after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
                </label>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Robots.txt Editor</label>
                <Textarea defaultValue={"User-agent: *\nAllow: /\n\nSitemap: https://nextzensoftech.com/sitemap.xml"} rows={6} className="font-mono text-xs" />
              </div>
            </div>

            <Button variant="accent"><Save size={16} /> Save SEO Settings</Button>
          </TabsContent>

          <TabsContent value="scripts" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">Scripts Manager</h3>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Head Scripts</label>
                <Textarea placeholder="Paste scripts to be added in <head>" rows={4} className="font-mono text-xs" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Body Scripts</label>
                <Textarea placeholder="Paste scripts to be added after <body>" rows={4} className="font-mono text-xs" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Footer Scripts</label>
                <Textarea placeholder="Paste scripts before </body>" rows={4} className="font-mono text-xs" />
              </div>
              <Button variant="accent"><Save size={16} /> Save Scripts</Button>
            </div>
          </TabsContent>

          <TabsContent value="media" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">Media Manager</h3>
              <div className="flex items-center gap-4">
                <Button variant="accent">Upload Files</Button>
                <div className="relative flex-1 max-w-xs">
                  <Input placeholder="Search files..." />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-lg bg-muted border border-border flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">No files</span>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
