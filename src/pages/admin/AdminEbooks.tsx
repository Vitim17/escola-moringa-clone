import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, Loader2, FileText } from "lucide-react";
import { uploadFile, deleteFile } from "@/lib/storage";

interface Ebook {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  file_url: string;
  category_id: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function AdminEbooks() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEbook, setEditingEbook] = useState<Ebook | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    file_url: "",
    is_active: true,
  });
  const { toast } = useToast();

  const fetchEbooks = async () => {
    try {
      const { data, error } = await supabase
        .from("ebooks")
        .select("*")
        .order("display_order");

      if (error) throw error;
      setEbooks(data || []);
    } catch (error) {
      console.error("Error fetching ebooks:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os materiais.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEbooks();
  }, []);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const result = await uploadFile(file, "ebooks");
      if (result.error) {
        toast({
          title: "Erro no upload",
          description: result.error,
          variant: "destructive",
        });
        return;
      }
      setFormData((prev) => ({ ...prev, file_url: result.url }));
      toast({ title: "PDF enviado com sucesso!" });
    } catch (error) {
      toast({
        title: "Erro no upload",
        description: "Não foi possível fazer upload do PDF.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingEbook) {
        // Verificar se o arquivo antigo precisa ser deletado
        const oldEbook = ebooks.find((e) => e.id === editingEbook.id);
        if (oldEbook?.file_url && oldEbook.file_url !== formData.file_url) {
          // Extrair path do Storage da URL antiga
          const oldPath = oldEbook.file_url.split("/").slice(-2).join("/");
          if (oldPath.startsWith("ebooks/")) {
            await deleteFile("ebooks", oldPath);
          }
        }

        const { error } = await supabase
          .from("ebooks")
          .update({
            title: formData.title,
            description: formData.description || null,
            file_url: formData.file_url,
            category_id: null,
            is_active: formData.is_active,
          })
          .eq("id", editingEbook.id);

        if (error) throw error;

        toast({ title: "Livro atualizado com sucesso!" });
      } else {
        const { error } = await supabase.from("ebooks").insert({
          title: formData.title,
          description: formData.description || null,
          file_url: formData.file_url,
          category_id: null,
          is_active: formData.is_active,
        });

        if (error) throw error;

        toast({ title: "Livro criado com sucesso!" });
      }

      setDialogOpen(false);
      resetForm();
      fetchEbooks();
    } catch (error) {
      console.error("Error saving ebook:", error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o livro.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (ebook: Ebook) => {
    if (!confirm("Tem certeza que deseja excluir este livro?")) return;

    try {
      // Deletar arquivo do Storage
      if (ebook.file_url) {
        const filePath = ebook.file_url.split("/").slice(-2).join("/");
        if (filePath.startsWith("ebooks/")) {
          await deleteFile("ebooks", filePath);
        }
      }
      if (ebook.cover_image) {
        const coverPath = ebook.cover_image.split("/").slice(-2).join("/");
        if (coverPath.startsWith("covers/")) {
          await deleteFile("covers", coverPath);
        }
      }

      const { error } = await supabase.from("ebooks").delete().eq("id", ebook.id);

      if (error) throw error;

      toast({ title: "Livro excluído com sucesso!" });
      fetchEbooks();
    } catch (error) {
      console.error("Error deleting ebook:", error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o livro.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      file_url: "",
      is_active: true,
    });
    setEditingEbook(null);
  };

  const openEditDialog = (ebook: Ebook) => {
    setEditingEbook(ebook);
    setFormData({
      title: ebook.title,
      description: ebook.description || "",
      file_url: ebook.file_url,
      is_active: ebook.is_active,
    });
    setDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-brand-blue/20 bg-brand-blue/5 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium text-foreground">Fluxo recomendado atualizado</p>
          <p className="text-sm text-muted-foreground">
            Materiais PDF agora fazem parte de Cursos &gt; Módulos &gt; Aulas.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/cursos">Ir para Cursos</Link>
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Gestão de Materiais</h2>
          <p className="text-muted-foreground">Gerencie PDFs, guias e arquivos da plataforma</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Livro
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingEbook ? "Editar Livro" : "Novo Livro"}</DialogTitle>
              <DialogDescription>
                {editingEbook ? "Edite as informações do livro" : "Preencha as informações para criar um novo livro"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Arquivo PDF *</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="file"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                    disabled={uploading}
                  />
                  {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                </div>
                {formData.file_url && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    PDF enviado com sucesso
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, is_active: checked }))
                  }
                />
                <Label htmlFor="is_active">Ativo</Label>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={!formData.file_url || uploading}>
                  {editingEbook ? "Atualizar" : "Criar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table className="min-w-[600px]">
          <TableHeader>
            <TableRow>
              <TableHead>Capa</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ebooks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  Nenhum ebook cadastrado
                </TableCell>
              </TableRow>
            ) : (
              ebooks.map((ebook) => (
                <TableRow key={ebook.id}>
                  <TableCell>
                    {ebook.cover_image ? (
                      <img
                        src={ebook.cover_image}
                        alt={ebook.title}
                        className="h-16 w-12 object-cover rounded"
                      />
                    ) : (
                      <div className="h-16 w-12 bg-muted rounded flex items-center justify-center">
                        <FileText className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{ebook.title}</TableCell>
                  <TableCell>
                      <Badge variant={ebook.is_active ? "default" : "secondary"}>
                        {ebook.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(ebook)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(ebook)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
