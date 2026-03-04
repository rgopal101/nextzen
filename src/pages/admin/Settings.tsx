import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";

const AdminSettings = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Load all settings
  const { data: allSettings = {} } = useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*");
      const map: Record<string, any> = {};
      (data || []).forEach((s: any) => { map[s.key] = s.value; });
      return map;
    },
  });

  const [website, setWebsite] = useState<any>({});
  const [seo, setSeo] = useState<any>({});
  const [scripts, setScripts] = useState<any>({});

  useEffect(() => {
    if (allSettings.website) setWebsite(allSettings.website);
    if (allSettings.seo) setSeo(allSettings.seo);
    if (allSettings.scripts) setScripts(allSettings.scripts);
  }, [allSettings]);

  const saveSetting = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      const { error } = await supabase.from("site_settings").upsert({ key, value }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast({ title: "Settings saved" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const wSet = (k: string, v: string) => setWebsite((p: any) => ({ ...p, [k]: v }));
  const sSet = (k: string, v: string) => setSeo((p: any) => ({ ...p, [k]: v }));
  const scSet = (k: string, v: string) => setScripts((p: any) => ({ ...p, [k]: v }));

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
          </TabsList>

          <TabsContent value="website" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">General</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Site Title</label><Input value={website.site_title || ""} onChange={e => wSet("site_title", e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Tagline</label><Input value={website.tagline || ""} onChange={e => wSet("tagline", e.target.value)} /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Logo URL</label><Input value={website.logo_url || ""} onChange={e => wSet("logo_url", e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Favicon URL</label><Input value={website.favicon_url || ""} onChange={e => wSet("favicon_url", e.target.value)} /></div>
              </div>
              <div><label className="text-sm font-medium mb-1.5 block">Footer Text</label><Input value={website.footer_text || ""} onChange={e => wSet("footer_text", e.target.value)} /></div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border space-y-5 mt-6">
              <h3 className="font-display font-semibold">Contact Info</h3>
              <div><label className="text-sm font-medium mb-1.5 block">Office Address</label><Textarea value={website.address || ""} onChange={e => wSet("address", e.target.value)} rows={2} /></div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Contact Email</label><Input value={website.email || ""} onChange={e => wSet("email", e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Phone</label><Input value={website.phone || ""} onChange={e => wSet("phone", e.target.value)} /></div>
              </div>
              <div><label className="text-sm font-medium mb-1.5 block">Google Map Embed URL</label><Input value={website.map_url || ""} onChange={e => wSet("map_url", e.target.value)} /></div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border space-y-5 mt-6">
              <h3 className="font-display font-semibold">Social Links</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {["facebook", "instagram", "linkedin", "twitter", "youtube"].map((s) => (
                  <div key={s}>
                    <label className="text-sm font-medium mb-1.5 block capitalize">{s}</label>
                    <Input value={website[s] || ""} onChange={e => wSet(s, e.target.value)} placeholder={`https://${s}.com/...`} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <Button variant="accent" onClick={() => saveSetting.mutate({ key: "website", value: website })}><Save size={16} /> Save Settings</Button>
            </div>
          </TabsContent>

          <TabsContent value="seo" className="mt-6 space-y-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">SEO Settings</h3>
              <div><label className="text-sm font-medium mb-1.5 block">Default SEO Title</label><Input value={seo.default_title || ""} onChange={e => sSet("default_title", e.target.value)} /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Meta Description</label><Textarea value={seo.meta_description || ""} onChange={e => sSet("meta_description", e.target.value)} rows={3} /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Keywords</label><Input value={seo.keywords || ""} onChange={e => sSet("keywords", e.target.value)} /></div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Google Verification</label><Input value={seo.google_verification || ""} onChange={e => sSet("google_verification", e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Bing Verification</label><Input value={seo.bing_verification || ""} onChange={e => sSet("bing_verification", e.target.value)} /></div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">Robots.txt</h3>
              <div><Textarea value={seo.robots_txt || "User-agent: *\nAllow: /\n\nSitemap: https://nextzensoftech.com/sitemap.xml"} onChange={e => sSet("robots_txt", e.target.value)} rows={6} className="font-mono text-xs" /></div>
            </div>

            <Button variant="accent" onClick={() => saveSetting.mutate({ key: "seo", value: seo })}><Save size={16} /> Save SEO Settings</Button>
          </TabsContent>

          <TabsContent value="scripts" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">Scripts Manager</h3>
              <div><label className="text-sm font-medium mb-1.5 block">Head Scripts</label><Textarea value={scripts.head || ""} onChange={e => scSet("head", e.target.value)} rows={4} className="font-mono text-xs" placeholder="Scripts for <head>" /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Body Scripts</label><Textarea value={scripts.body || ""} onChange={e => scSet("body", e.target.value)} rows={4} className="font-mono text-xs" placeholder="Scripts after <body>" /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Footer Scripts</label><Textarea value={scripts.footer || ""} onChange={e => scSet("footer", e.target.value)} rows={4} className="font-mono text-xs" placeholder="Scripts before </body>" /></div>
              <Button variant="accent" onClick={() => saveSetting.mutate({ key: "scripts", value: scripts })}><Save size={16} /> Save Scripts</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
