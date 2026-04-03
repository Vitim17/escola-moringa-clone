import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, Loader2 } from "lucide-react";

interface Advertisement {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  button_text: string | null;
  button_link: string | null;
  position: string;
  is_active: boolean;
}

const positions = [
  { value: "top_banner", label: "Banner Topo" },
  { value: "sidebar", label: "Lateral" },
  { value: "between_content", label: "Entre Conteúdos" },
  { value: "promo", label: "Promoção" },
];

export default function AdminAds() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<Advertisement | null>(null);
  const [formData, setFormData] = useState({ title: "", description: "", image_url: "", button_text: "", button_link: "", position: "top_banner", is_active: true });
  const { toast } = useToast();

  const fetchAds = async () => {
    const { data } = await supabase.from("advertisements").select("*").order("created_at", { ascending: false });
    setAds(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchAds(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAd) {
        await supabase.from("advertisements").update({ ...formData, description: formData.description || null, image_url: formData.image_url || null, button_text: formData.button_text || null, button_link: formData.button_link || null }).eq("id", editingAd.id);
        toast({ title: "Propaganda atualizada!" });
      } else {
        await supabase.from("advertisements").insert({ ...formData, description: formData.description || null, image_url: formData.image_url || null, button_text: formData.button_text || null, button_link: formData.button_link || null });
        toast({ title: "Propaganda criada!" });
      }
      setDialogOpen(false);
      setEditingAd(null);
      setFormData({ title: "", description: "", image_url: "", button_text: "", button_link: "", position: "top_banner", is_active: true });
      fetchAds();
    } catch (error) {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir propaganda?")) return;
    await supabase.from("advertisements").delete().eq("id", id);
    toast({ title: "Propaganda excluída!" });
    fetchAds();
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold">Propagandas</h2>
          <p className="text-muted-foreground">Gerencie os anúncios da plataforma</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Nova Propaganda</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingAd ? "Editar" : "Nova"} Propaganda</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><Label>Título</Label><Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required /></div>
              <div><Label>Descrição</Label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
              <div><Label>URL da Imagem</Label><Input value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Texto do Botão</Label><Input value={formData.button_text} onChange={(e) => setFormData({ ...formData, button_text: e.target.value })} /></div>
                <div><Label>Link do Botão</Label><Input value={formData.button_link} onChange={(e) => setFormData({ ...formData, button_link: e.target.value })} /></div>
              </div>
              <div><Label>Posição</Label><Select value={formData.position} onValueChange={(v) => setFormData({ ...formData, position: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{positions.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent></Select></div>
              <div className="flex justify-between"><Label>Ativo</Label><Switch checked={formData.is_active} onCheckedChange={(c) => setFormData({ ...formData, is_active: c })} /></div>
              <div className="flex gap-2 justify-end"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button type="submit">Salvar</Button></div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="rounded-xl border bg-card overflow-hidden overflow-x-auto">
        <Table className="min-w-[600px]">
          <TableHeader><TableRow><TableHead>Título</TableHead><TableHead>Posição</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Ações</TableHead></TableRow></TableHeader>
          <TableBody>
            {ads.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Nenhuma propaganda</TableCell></TableRow> : ads.map((ad) => (
              <TableRow key={ad.id}>
                <TableCell className="font-medium">{ad.title}</TableCell>
                <TableCell>{positions.find((p) => p.value === ad.position)?.label}</TableCell>
                <TableCell><Badge variant={ad.is_active ? "default" : "secondary"}>{ad.is_active ? "Ativo" : "Inativo"}</Badge></TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={() => { setEditingAd(ad); setFormData({ title: ad.title, description: ad.description || "", image_url: ad.image_url || "", button_text: ad.button_text || "", button_link: ad.button_link || "", position: ad.position, is_active: ad.is_active }); setDialogOpen(true); }}><Edit2 className="h-4 w-4" /></Button><Button variant="ghost" size="sm" onClick={() => handleDelete(ad.id)}><Trash2 className="h-4 w-4" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
