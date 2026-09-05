import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Upload, Trash2, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/api-client";
import AdminLayout from "@/components/AdminLayout";

const LogoUploadField = ({
  label,
  value,
  onChange,
  bucket = "branding",
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  bucket?: string;
  hint?: string;
}) => {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${label.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(fileName, file, { upsert: true });
      if (error) throw error;
      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
      onChange(urlData.publicUrl);
      toast({ title: `${label} uploaded` });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium block">{label}</label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {value ? (
        <div className="relative inline-block">
          <img
            src={value}
            alt={label}
            className="h-16 max-w-[200px] object-contain rounded-lg border border-border bg-muted/30 p-2"
          />
          <button
            onClick={() => onChange("")}
            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 shadow-sm hover:scale-110 transition-transform"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ) : (
        <div className="w-[200px] h-16 rounded-lg border border-dashed border-border bg-muted/20 flex items-center justify-center">
          <ImageIcon size={20} className="text-muted-foreground" />
        </div>
      )}
      <label className="flex items-center gap-2 px-3 py-1.5 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors w-fit">
        <Upload size={14} className="text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{uploading ? "Uploading..." : "Upload"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
      </label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste URL"
        className="text-xs"
      />
    </div>
  );
};

const AdminSettings = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
  const [branding, setBranding] = useState<any>({});
  const [company, setCompany] = useState<any>({});

  useEffect(() => {
    if (allSettings.website) setWebsite(typeof allSettings.website==="string"? JSON.parse(allSettings.website): allSettings.website);
    if (allSettings.seo) setSeo(allSettings.seo);
    if (allSettings.scripts) setScripts( typeof allSettings.scripts==='string'? JSON.parse(allSettings.scripts):allSettings.scripts);
    if (allSettings.branding) setBranding(typeof allSettings.branding==='string'? JSON.parse(allSettings.branding):allSettings.branding);
    if (allSettings.company_info) setCompany( typeof allSettings.company_info === "string"? JSON.parse(allSettings.company_info): allSettings.company_info);
  }, [allSettings]);

  const saveSetting = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      const { error } = await supabase.from("site_settings").upsert({ key, value }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      queryClient.invalidateQueries({ queryKey: ["site-settings-public"] });
      toast({ title: "Settings saved" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const wSet = (k: string, v: string) => setWebsite((p: any) => ({ ...p, [k]: v }));
  const sSet = (k: string, v: string) => setSeo((p: any) => ({ ...p, [k]: v }));
  const scSet = (k: string, v: string) => setScripts((p: any) => ({ ...p, [k]: v }));
  const bSet = (k: string, v: string) => setBranding((p: any) => ({ ...p, [k]: v }));
  const cSet = (k: string, v: string) => setCompany((p: any) => ({ ...p, [k]: v }));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure your website settings</p>
        </div>

        <Tabs defaultValue="branding" className="w-full">
          <TabsList className="bg-muted border border-border">
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="company">Company Info</TabsTrigger>
            <TabsTrigger value="website">Website</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
            <TabsTrigger value="scripts">Scripts</TabsTrigger>
            <TabsTrigger value="accounts">Account Details</TabsTrigger>
          </TabsList>

          {/* Branding Tab */}
          <TabsContent value="branding" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-6">
              <h3 className="font-display font-semibold">Logo & Favicon Management</h3>
              <p className="text-sm text-muted-foreground -mt-4">Upload and manage logos used across the website and admin panel.</p>

              <div className="grid sm:grid-cols-2 gap-8">
                <LogoUploadField
                  label="Header Logo"
                  value={branding.header_logo || ""}
                  onChange={(v) => bSet("header_logo", v)}
                  hint="Displayed in the website navigation bar"
                />
                <LogoUploadField
                  label="Footer Logo"
                  value={branding.footer_logo || ""}
                  onChange={(v) => bSet("footer_logo", v)}
                  hint="Displayed in the website footer"
                />
                <LogoUploadField
                  label="Admin Logo"
                  value={branding.admin_logo || ""}
                  onChange={(v) => bSet("admin_logo", v)}
                  hint="Displayed in the admin panel sidebar"
                />
                <LogoUploadField
                  label="Favicon"
                  value={branding.favicon || ""}
                  onChange={(v) => bSet("favicon", v)}
                  hint="Browser tab icon (recommended: .ico or .png, 32×32 or 64×64)"
                />
              </div>
            </div>

            <div className="mt-6">
              <Button variant="accent" onClick={() => saveSetting.mutate({ key: "branding", value: branding })}>
                <Save size={16} /> Save Branding
              </Button>
            </div>
          </TabsContent>

          {/* Company Info Tab */}
          <TabsContent value="company" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">Company Information</h3>
              <p className="text-sm text-muted-foreground -mt-4">This info will be used in invoices and documents.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Company Name</label><Input value={company?.company_name || ""} onChange={e => cSet("company_name", e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">GST Number</label><Input value={company.gst_number || ""} onChange={e => cSet("gst_number", e.target.value)} placeholder="e.g. 27AABCU9603R1ZM" /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Mobile Number</label><Input value={company.mobile || ""} onChange={e => cSet("mobile", e.target.value)} placeholder="+91 9876543210" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Email Address</label><Input value={company.email || ""} onChange={e => cSet("email", e.target.value)} /></div>
              </div>
              <div><label className="text-sm font-medium mb-1.5 block">Company Address</label><Textarea value={website.address || ""} onChange={e => cSet("address", e.target.value)} rows={3} /></div>
              <div><label className="text-sm font-medium mb-1.5 block">Website URL</label><Input value={company.website || ""} onChange={e => cSet("website", e.target.value)} placeholder="https://yourcompany.com" /></div>
              <LogoUploadField
                label="Company Logo (for Invoices)"
                value={company.logo || ""}
                onChange={(v) => cSet("logo", v)}
                hint="Used in invoice headers and documents"
              />
            </div>
            <div className="mt-6">
              <Button variant="accent" onClick={() => saveSetting.mutate({ key: "company_info", value: company })}><Save size={16} /> Save Company Info</Button>
            </div>
          </TabsContent>

          <TabsContent value="website" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">General</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Site Title</label><Input value={website.site_title || ""} onChange={e => wSet("site_title", e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Tagline</label><Input value={website.tagline || ""} onChange={e => wSet("tagline", e.target.value)} /></div>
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
            <TabsContent value="accounts" className="mt-6">
            <div className="bg-card rounded-xl p-6 border border-border space-y-5">
              <h3 className="font-display font-semibold">Account Details</h3>
              <p className="text-sm text-muted-foreground -mt-4">This info will be used in invoices and documents.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Account Name</label><Input value={company?.account_name || ""} onChange={e => cSet("account_name", e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Account Number</label><Input value={company.account_number || ""} onChange={e => cSet("account_number", e.target.value)} placeholder="e.g. 133061900000582" /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Bank Name</label><Input value={company.bank_name || ""} onChange={e => cSet("bank_name", e.target.value)} placeholder="YES BANK LTD" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">IFSC</label><Input value={company.ifsc || ""} onChange={e => cSet("ifsc", e.target.value)} /></div>
              </div>
              <div><label className="text-sm font-medium mb-1.5 block">Branch</label><Input value={company.branch || ""} onChange={e => cSet("branch", e.target.value)} /></div>
             
            </div>
            <div className="mt-6">
              <Button variant="accent" onClick={() => saveSetting.mutate({ key: "company_info", value: company })}><Save size={16} /> Save Account Details</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
