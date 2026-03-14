import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Upload, GripVertical, ArrowUp, ArrowDown, Image as ImageIcon } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Slider {
  id: string;
  title: string;
  subtitle: string | null;
  button_text: string | null;
  button_link: string | null;
  secondary_button_text: string | null;
  secondary_button_link: string | null;
  background_image: string | null;
  order_no: number;
  status: string;
  created_at: string;
}

const emptySlider = {
  title: "",
  subtitle: "",
  button_text: "Learn More",
  button_link: "/services",
  secondary_button_text: "Contact Us",
  secondary_button_link: "/contact",
  background_image: "",
  order_no: 0,
  status: "active",
};

const Sliders = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSlider, setEditingSlider] = useState<Slider | null>(null);
  const [form, setForm] = useState(emptySlider);
  const [uploading, setUploading] = useState(false);

  const { data: sliders = [], isLoading } = useQuery({
    queryKey: ["admin-sliders"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("homepage_sliders")
        .select("*")
        .order("order_no", { ascending: true });
      if (error) throw error;
      return data as Slider[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: typeof form & { id?: string }) => {
      if (data.id) {
        const { id, ...updates } = data as any;
        const { error } = await (supabase as any).from("homepage_sliders").update(updates).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await (supabase as any).from("homepage_sliders").insert(data);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-sliders"] });
      queryClient.invalidateQueries({ queryKey: ["homepage-sliders"] });
      toast({ title: editingSlider ? "Slide updated" : "Slide created" });
      closeDialog();
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from("homepage_sliders").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-sliders"] });
      queryClient.invalidateQueries({ queryKey: ["homepage-sliders"] });
      toast({ title: "Slide deleted" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await (supabase as any).from("homepage_sliders").update({ order_no: newOrder }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-sliders"] });
      queryClient.invalidateQueries({ queryKey: ["homepage-sliders"] });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await (supabase as any).from("homepage_sliders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-sliders"] });
      queryClient.invalidateQueries({ queryKey: ["homepage-sliders"] });
    },
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingSlider(null);
    setForm(emptySlider);
  };

  const openEdit = (slider: Slider) => {
    setEditingSlider(slider);
    setForm({
      title: slider.title,
      subtitle: slider.subtitle || "",
      button_text: slider.button_text || "",
      button_link: slider.button_link || "",
      secondary_button_text: slider.secondary_button_text || "",
      secondary_button_link: slider.secondary_button_link || "",
      background_image: slider.background_image || "",
      order_no: slider.order_no,
      status: slider.status,
    });
    setDialogOpen(true);
  };

  const openAdd = () => {
    setEditingSlider(null);
    setForm({ ...emptySlider, order_no: sliders.length + 1 });
    setDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `slider-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("sliders").upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("sliders").getPublicUrl(fileName);
      setForm((f) => ({ ...f, background_image: urlData.publicUrl }));
      toast({ title: "Image uploaded" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    if (!form.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    saveMutation.mutate(editingSlider ? { ...form, id: editingSlider.id } : form);
  };

  const moveSlide = (index: number, direction: "up" | "down") => {
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= sliders.length) return;
    const current = sliders[index];
    const swap = sliders[swapIndex];
    reorderMutation.mutate({ id: current.id, newOrder: swap.order_no });
    reorderMutation.mutate({ id: swap.id, newOrder: current.order_no });
  };

  return (
    <AdminLayout>
      <AdminBreadcrumb items={[{ label: "Homepage Slider" }]} />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Homepage Slider</h1>
          <p className="text-sm text-muted-foreground">Manage hero slider slides</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} className="mr-2" /> Add Slide
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Order</TableHead>
              <TableHead className="w-20">Image</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="hidden md:table-cell">Button</TableHead>
              <TableHead className="w-20">Status</TableHead>
              <TableHead className="w-28 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : sliders.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No slides yet</TableCell></TableRow>
            ) : (
              sliders.map((slider, i) => (
                <TableRow key={slider.id}>
                  <TableCell>
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveSlide(i, "up")} disabled={i === 0} className="p-0.5 hover:text-accent disabled:opacity-30"><ArrowUp size={14} /></button>
                      <span className="text-xs text-center text-muted-foreground">{slider.order_no}</span>
                      <button onClick={() => moveSlide(i, "down")} disabled={i === sliders.length - 1} className="p-0.5 hover:text-accent disabled:opacity-30"><ArrowDown size={14} /></button>
                    </div>
                  </TableCell>
                  <TableCell>
                    {slider.background_image ? (
                      <img src={slider.background_image} alt="" className="w-16 h-10 rounded object-cover" />
                    ) : (
                      <div className="w-16 h-10 rounded bg-muted flex items-center justify-center"><ImageIcon size={14} className="text-muted-foreground" /></div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-sm">{slider.title}</div>
                    {slider.subtitle && <div className="text-xs text-muted-foreground line-clamp-1">{slider.subtitle}</div>}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-xs text-muted-foreground">{slider.button_text}</span>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={slider.status === "active"}
                      onCheckedChange={(checked) =>
                        toggleStatusMutation.mutate({ id: slider.id, status: checked ? "active" : "inactive" })
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(slider)}><Pencil size={14} /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => {
                        if (confirm("Delete this slide?")) deleteMutation.mutate(slider.id);
                      }}><Trash2 size={14} /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) closeDialog(); else setDialogOpen(true); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSlider ? "Edit Slide" : "Add Slide"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Smart IT Solutions" />
            </div>
            <div>
              <Label>Subtitle</Label>
              <Textarea value={form.subtitle} onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))} placeholder="Brief description..." rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Primary Button Text</Label>
                <Input value={form.button_text} onChange={(e) => setForm((f) => ({ ...f, button_text: e.target.value }))} />
              </div>
              <div>
                <Label>Primary Button Link</Label>
                <Input value={form.button_link} onChange={(e) => setForm((f) => ({ ...f, button_link: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Secondary Button Text</Label>
                <Input value={form.secondary_button_text} onChange={(e) => setForm((f) => ({ ...f, secondary_button_text: e.target.value }))} />
              </div>
              <div>
                <Label>Secondary Button Link</Label>
                <Input value={form.secondary_button_link} onChange={(e) => setForm((f) => ({ ...f, secondary_button_link: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label>Background Image</Label>
              <div className="mt-1">
                {form.background_image && (
                  <div className="relative mb-2">
                    <img src={form.background_image} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
                    <button onClick={() => setForm((f) => ({ ...f, background_image: "" }))} className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1">
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
                <label className="flex items-center gap-2 px-4 py-2 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                  <Upload size={16} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{uploading ? "Uploading..." : "Upload image"}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
                <Input className="mt-2" value={form.background_image} onChange={(e) => setForm((f) => ({ ...f, background_image: e.target.value }))} placeholder="Or paste image URL" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Order</Label>
                <Input type="number" value={form.order_no} onChange={(e) => setForm((f) => ({ ...f, order_no: parseInt(e.target.value) || 0 }))} />
              </div>
              <div className="flex items-end gap-2 pb-1">
                <Label>Active</Label>
                <Switch checked={form.status === "active"} onCheckedChange={(c) => setForm((f) => ({ ...f, status: c ? "active" : "inactive" }))} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button onClick={handleSave} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Saving..." : editingSlider ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Sliders;
