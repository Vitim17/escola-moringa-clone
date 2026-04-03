import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Hash,
  ImagePlus,
  Smile,
  Send,
  Reply,
  Loader2,
  MessageCircle,
  Plus,
  Trash2,
  X,
  Pencil,
  ChevronLeft,
} from "lucide-react";
import { uploadFile } from "@/lib/storage";
import EmojiPicker, { type EmojiClickData } from "emoji-picker-react";
import { toast } from "sonner";

interface CommunityCategory {
  id: string;
  name: string;
  display_order: number | null;
}

interface CommunityChannel {
  id: string;
  category_id: string | null;
  slug: string;
  name: string;
  description: string | null;
  is_private: boolean | null;
  admin_only?: boolean | null;
}

interface MessageRow {
  id: string;
  channel_id: string;
  user_id: string;
  content: string;
  image_url: string | null;
  inserted_at: string;
  deleted_at: string | null;
}

interface ProfileInfo {
  id: string;
  full_name: string | null;
  community_role: "aluno" | "tutor" | null;
}

interface Message extends MessageRow {
  full_name: string | null;
  community_role: "aluno" | "tutor" | null;
  handle: string;
}

/** Nome para exibição: sempre o nome real ou "Usuário", nunca user_id */
function displayName(fullName: string | null): string {
  const t = (fullName || "").trim();
  return t || "Usuário";
}

function toHandle(name: string | null, userId: string): string {
  if (name && name.trim()) {
    return name
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\s+/g, "_")
      .replace(/[\u0300-\u036f]/g, "");
  }
  return "usuario";
}

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const today = now.toDateString() === d.toDateString();
  if (today) {
    return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (yesterday.toDateString() === d.toDateString()) {
    return `Ontem, ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  }
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function slugFromName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export default function CommunityHub() {
  const { user, isAdmin } = useAuth();
  const [categories, setCategories] = useState<CommunityCategory[]>([]);
  const [channels, setChannels] = useState<CommunityChannel[]>([]);
  const [activeChannel, setActiveChannel] = useState<CommunityChannel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelSlug, setNewChannelSlug] = useState("");
  const [newChannelDescription, setNewChannelDescription] = useState("");
  const [newChannelCategoryId, setNewChannelCategoryId] = useState<string>("");
  const [creatingChannel, setCreatingChannel] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<CommunityChannel | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editAdminOnly, setEditAdminOnly] = useState(false);
  const [updatingChannel, setUpdatingChannel] = useState(false);
  const [deletingChannel, setDeletingChannel] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{ id: string; authorName: string; content: string } | null>(null);
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadChannels = useCallback(async () => {
    setLoadingChannels(true);
    try {
      const [catRes, chRes] = await Promise.all([
        supabase.from("community_categories").select("id, name, display_order").order("display_order", { ascending: true }),
        supabase.from("community_channels").select("id, category_id, slug, name, description, is_private").order("slug"),
      ]);
      if (catRes.data) setCategories(catRes.data as CommunityCategory[]);
      if (chRes.data) {
        const ch = chRes.data as CommunityChannel[];
        setChannels(ch);
        setActiveChannel((current) => current ? ch.find((c) => c.id === current.id) ?? ch[0] ?? null : ch[0] ?? null);
      }
    } catch (e) {
      console.error(e);
      toast.error("Não foi possível carregar os canais.");
    } finally {
      setLoadingChannels(false);
    }
  }, []);

  useEffect(() => {
    loadChannels();
  }, [loadChannels]);

  // Fetch messages for active channel and subscribe to Realtime
  const fetchMessages = useCallback(async (channelId: string) => {
    setLoadingMessages(true);
    try {
      const { data: rows, error } = await supabase
        .from("community_messages")
        .select("id, channel_id, user_id, content, image_url, inserted_at, deleted_at")
        .eq("channel_id", channelId)
        .order("inserted_at", { ascending: true });

      if (error) throw error;
      const list = (rows || []) as MessageRow[];
      const userIds = [...new Set(list.map((m) => m.user_id))];
      let profilesMap: Record<string, ProfileInfo> = {};
      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name, community_role")
          .in("id", userIds);
        if (profiles) {
          (profiles as ProfileInfo[]).forEach((p) => {
            profilesMap[p.id] = p;
          });
        }
      }
      const msgs: Message[] = list.map((m) => {
        const p = profilesMap[m.user_id];
        return {
          ...m,
          full_name: p?.full_name ?? null,
          community_role: p?.community_role ?? null,
          handle: toHandle(p?.full_name ?? null, m.user_id),
        };
      });
      setMessages(msgs);
    } catch (e) {
      console.error(e);
      toast.error("Não foi possível carregar as mensagens.");
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (!activeChannel) return;
    fetchMessages(activeChannel.id);
  }, [activeChannel?.id, fetchMessages]);

  // Realtime: new messages for current channel
  useEffect(() => {
    if (!activeChannel) return;
    const channel = supabase
      .channel(`community:${activeChannel.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "community_messages",
          filter: `channel_id=eq.${activeChannel.id}`,
        },
        async (payload) => {
          const row = payload.new as MessageRow;
          let full_name: string | null = null;
          let community_role: "aluno" | "tutor" | null = null;
          const { data: profiles } = await supabase
            .from("profiles")
            .select("full_name, community_role")
            .eq("id", row.user_id)
            .maybeSingle();
          if (profiles) {
            full_name = (profiles as { full_name: string | null }).full_name;
            community_role = (profiles as { community_role: "aluno" | "tutor" | null }).community_role;
          }
          setMessages((prev) => [
            ...prev,
            {
              ...row,
              full_name,
              community_role,
              handle: toHandle(full_name, row.user_id),
            },
          ]);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "community_messages",
          filter: `channel_id=eq.${activeChannel.id}`,
        },
        (payload) => {
          const row = payload.new as MessageRow;
          setMessages((prev) =>
            prev.map((m) => (m.id === row.id ? { ...m, deleted_at: row.deleted_at } : m))
          );
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeChannel?.id]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = messageInput.trim();
    const hasContent = !!text || !!pendingImageUrl;
    if (!hasContent || !user || !activeChannel || sending) return;
    setSending(true);
    try {
      const quotePart = replyingTo
        ? `Em resposta a ${replyingTo.authorName}: "${(replyingTo.content.length > 50 ? replyingTo.content.slice(0, 50) + "…" : replyingTo.content).replace(/"/g, "'")}"\n`
        : "";
      const content = quotePart + text;
      const { error } = await supabase.from("community_messages").insert({
        channel_id: activeChannel.id,
        user_id: user.id,
        content,
        image_url: pendingImageUrl || null,
      });
      if (error) throw error;
      setMessageInput("");
      setReplyingTo(null);
      setPendingImageUrl(null);
    } catch (e) {
      console.error(e);
      toast.error("Não foi possível enviar a mensagem.");
    } finally {
      setSending(false);
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !activeChannel) return;
    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Envie apenas imagens (JPG, PNG, GIF ou WebP).");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem deve ter no máximo 5 MB.");
      e.target.value = "";
      return;
    }
    setUploadingImage(true);
    try {
      const result = await uploadFile(file, "comunidade");
      if (result.error) throw new Error(result.error);
      setPendingImageUrl(result.url);
      toast.success("Imagem anexada. Adicione uma legenda (opcional) e envie.");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível enviar a imagem. Tente de novo.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const insertEmoji = (emojiData: EmojiClickData) => {
    const emoji = emojiData.emoji;
    const input = messageInputRef.current;
    if (input) {
      const start = input.selectionStart ?? messageInput.length;
      const end = input.selectionEnd ?? messageInput.length;
      const newVal = messageInput.slice(0, start) + emoji + messageInput.slice(end);
      setMessageInput(newVal);
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + emoji.length, start + emoji.length);
      }, 0);
    } else {
      setMessageInput((prev) => prev + emoji);
    }
  };

  const handleReply = (messageId: string, authorName: string, content: string) => {
    setReplyingTo({ id: messageId, authorName, content });
    setTimeout(() => messageInputRef.current?.focus(), 0);
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!user || !activeChannel) return;
    try {
      const { error } = await supabase
        .from("community_messages")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", messageId)
        .eq("user_id", user.id);
      if (error) throw error;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, deleted_at: new Date().toISOString() } : m
        )
      );
      toast.success("Mensagem apagada.");
    } catch (e) {
      console.error(e);
      toast.error("Não foi possível apagar a mensagem.");
    }
  };

  const handleCreateChannel = async () => {
    const name = newChannelName.trim();
    const slug = newChannelSlug.trim() || slugFromName(name);
    if (!name || !slug) {
      toast.error("Preencha o nome do canal.");
      return;
    }
    if (!newChannelCategoryId) {
      toast.error("Selecione uma categoria.");
      return;
    }
    setCreatingChannel(true);
    try {
      const { error } = await supabase.from("community_channels").insert({
        category_id: newChannelCategoryId,
        slug,
        name,
        description: newChannelDescription.trim() || null,
        is_private: false,
      });
      if (error) throw error;
      toast.success("Canal criado! Ele já aparece para todos.");
      setCreateDialogOpen(false);
      setNewChannelName("");
      setNewChannelSlug("");
      setNewChannelDescription("");
      setNewChannelCategoryId("");
      await loadChannels();
    } catch (e) {
      console.error(e);
      toast.error("Não foi possível criar o canal. Verifique se o slug já existe.");
    } finally {
      setCreatingChannel(false);
    }
  };

  const openEditDialog = (ch: CommunityChannel) => {
    setEditingChannel(ch);
    setEditName(ch.name);
    setEditSlug(ch.slug);
    setEditDescription(ch.description || "");
    setEditAdminOnly(ch.admin_only === true);
    setEditDialogOpen(true);
  };

  const handleUpdateChannel = async () => {
    if (!editingChannel) return;
    const name = editName.trim();
    const slug = editSlug.trim() || slugFromName(name);
    if (!name || !slug) {
      toast.error("Preencha o nome e o slug do canal.");
      return;
    }
    setUpdatingChannel(true);
    try {
      const { error } = await supabase
        .from("community_channels")
        .update({ name, slug, description: editDescription.trim() || null })
        .eq("id", editingChannel.id);
      if (error) throw error;
      toast.success("Canal atualizado.");
      setEditDialogOpen(false);
      setEditingChannel(null);
      await loadChannels();
      setActiveChannel((prev) => (prev?.id === editingChannel.id ? { ...prev, name, slug, description: editDescription.trim() || null, admin_only: editAdminOnly } : prev));
    } catch (e) {
      console.error(e);
      toast.error("Não foi possível atualizar o canal. Verifique se o slug já existe.");
    } finally {
      setUpdatingChannel(false);
    }
  };

  const handleDeleteChannel = async () => {
    if (!editingChannel) return;
    if (!confirm(`Excluir o canal "${editingChannel.name}"? As mensagens serão removidas.`)) return;
    setDeletingChannel(true);
    try {
      const { error } = await supabase.from("community_channels").delete().eq("id", editingChannel.id);
      if (error) throw error;
      toast.success("Canal excluído.");
      setEditDialogOpen(false);
      setEditingChannel(null);
      if (activeChannel?.id === editingChannel.id) setActiveChannel(channels.find((c) => c.id !== editingChannel.id) ?? null);
      await loadChannels();
    } catch (e) {
      console.error(e);
      toast.error("Não foi possível excluir o canal.");
    } finally {
      setDeletingChannel(false);
    }
  };

  const generalChannels = channels.filter((ch) => {
    if (ch.slug === "bem-vindos") return false;
    const cat = categories.find((c) => c.id === ch.category_id);
    return cat?.name?.toUpperCase() === "GERAL";
  });
  const specialtyChannels = channels.filter((ch) => {
    const cat = categories.find((c) => c.id === ch.category_id);
    return cat?.name?.toUpperCase() === "SALAS DE ESPECIALIDADE";
  });

  const isAdminOnlyChannel = activeChannel?.admin_only === true && !isAdmin;

  const channelDescription = activeChannel?.description || (activeChannel ? `Canal ${activeChannel.name}` : "");

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-[calc(100vh-5rem)] min-h-0 -m-4 md:-m-6 bg-background">
        {/* Sidebar: canais da Comunidade — mobile: tela inteira; desktop: painel lateral */}
        <aside className={`${mobileSidebarOpen ? "flex" : "hidden"} md:flex w-full md:w-56 flex-shrink-0 flex-col border-r border-border bg-card/50`}>
          <div className="p-3 border-b border-border">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-primary" aria-hidden />
                <h2 className="font-heading font-semibold text-foreground">Comunidade</h2>
              </div>
              {isAdmin && (
                <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label="Criar novo canal"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Criar canal</DialogTitle>
                      <DialogDescription>
                        O novo canal aparecerá para todos os usuários. Somente administradores podem criar canais.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="channel-name">Nome do canal</Label>
                        <Input
                          id="channel-name"
                          value={newChannelName}
                          onChange={(e) => {
                            setNewChannelName(e.target.value);
                            if (!newChannelSlug) setNewChannelSlug(slugFromName(e.target.value));
                          }}
                          placeholder="Ex: Dúvidas gerais"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="channel-slug">Slug (identificador único)</Label>
                        <Input
                          id="channel-slug"
                          value={newChannelSlug}
                          onChange={(e) => setNewChannelSlug(e.target.value)}
                          placeholder="Ex: duvidas-gerais"
                        />
                        <p className="text-[11px] text-muted-foreground">Sem espaços; use hífens. Gerado automaticamente pelo nome.</p>
                      </div>
                      <div className="grid gap-2">
                        <Label>Categoria</Label>
                        <Select value={newChannelCategoryId} onValueChange={setNewChannelCategoryId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a categoria" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="channel-desc">Descrição (opcional)</Label>
                        <Textarea
                          id="channel-desc"
                          value={newChannelDescription}
                          onChange={(e) => setNewChannelDescription(e.target.value)}
                          placeholder="Breve descrição do canal"
                          rows={2}
                          className="resize-none"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleCreateChannel} disabled={creatingChannel}>
                        {creatingChannel ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                        Criar canal
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
              {/* Dialog Editar canal (admin) */}
              <Dialog open={editDialogOpen} onOpenChange={(open) => !open && setEditDialogOpen(false)}>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Editar canal</DialogTitle>
                    <DialogDescription>
                      Altere nome, slug, descrição ou se apenas administradores podem publicar.
                    </DialogDescription>
                  </DialogHeader>
                  {editingChannel && (
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="edit-channel-name">Nome do canal</Label>
                        <Input
                          id="edit-channel-name"
                          value={editName}
                          onChange={(e) => {
                            setEditName(e.target.value);
                            if (editSlug === slugFromName(editingChannel.name)) setEditSlug(slugFromName(e.target.value));
                          }}
                          placeholder="Ex: Anúncios"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="edit-channel-slug">Slug (identificador único)</Label>
                        <Input
                          id="edit-channel-slug"
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          placeholder="Ex: anuncios"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="edit-channel-desc">Descrição (opcional)</Label>
                        <Textarea
                          id="edit-channel-desc"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Breve descrição do canal"
                          rows={2}
                          className="resize-none"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="edit-admin-only"
                          checked={editAdminOnly}
                          onCheckedChange={(v) => setEditAdminOnly(v === true)}
                        />
                        <Label htmlFor="edit-admin-only" className="text-sm font-normal cursor-pointer">
                          Apenas administradores podem publicar neste canal (ex.: Anúncios)
                        </Label>
                      </div>
                    </div>
                  )}
                  <DialogFooter className="flex-row gap-2 sm:justify-between">
                    <Button
                      type="button"
                      variant="destructive"
                      className="mr-auto"
                      disabled={updatingChannel || deletingChannel}
                      onClick={handleDeleteChannel}
                    >
                      {deletingChannel ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      Excluir canal
                    </Button>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleUpdateChannel} disabled={updatingChannel}>
                        {updatingChannel ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                        Salvar
                      </Button>
                    </div>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">Canais</p>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2">
              {loadingChannels ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase text-muted-foreground">Geral</p>
                  <div className="space-y-0.5">
                    {generalChannels.map((ch) => {
                      const isActive = activeChannel?.id === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => { setActiveChannel(ch); setMobileSidebarOpen(false); }}
                          className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors min-h-[44px] ${
                            isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <Hash className="h-4 w-4 flex-shrink-0 opacity-70" />
                          <span className="truncate">{ch.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mb-1.5 mt-4 px-2 text-[11px] font-semibold uppercase text-muted-foreground">Salas de Especialidade</p>
                  <div className="space-y-0.5">
                    {specialtyChannels.map((ch) => {
                      const isActive = activeChannel?.id === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => { setActiveChannel(ch); setMobileSidebarOpen(false); }}
                          className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors min-h-[44px] ${
                            isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <Hash className="h-4 w-4 flex-shrink-0 opacity-70" />
                          <span className="truncate">{ch.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </aside>

        {/* Área central - Chat */}
        <section className={`${mobileSidebarOpen ? "hidden" : "flex"} md:flex flex-1 flex-col min-w-0`}>
          <div className="flex items-center gap-2 border-b border-border px-3 md:px-4 py-3">
            <button
              type="button"
              className="md:hidden p-1.5 -ml-1 rounded-lg hover:bg-muted transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label="Voltar aos canais"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <ChevronLeft className="h-5 w-5 text-muted-foreground" />
            </button>
            <Hash className="h-5 w-5 text-muted-foreground flex-shrink-0 hidden md:block" />
            <div className="min-w-0 flex-1">
              <h1 className="font-heading text-base md:text-lg font-semibold text-foreground truncate">
                {activeChannel ? activeChannel.name : "Selecione um canal"}
              </h1>
              {activeChannel?.description && (
                <p className="text-xs text-muted-foreground truncate hidden sm:block">{channelDescription}</p>
              )}
            </div>
            {isAdmin && activeChannel && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-foreground"
                aria-label="Editar canal"
                onClick={() => openEditDialog(activeChannel)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>

          <ScrollArea className="flex-1 px-4">
            <div className="space-y-4 py-4">
              {loadingMessages ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : !activeChannel ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-xl border border-border bg-muted/20" role="status">
                  <MessageCircle className="h-14 w-14 text-muted-foreground/50 mb-4" aria-hidden />
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1">Selecione um canal</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mb-4">
                    Escolha um canal na barra lateral para ver as conversas e participar.
                  </p>
                  <p className="text-xs text-muted-foreground">Dica: use os canais de Geral ou Salas de Especialidade.</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-xl border border-border bg-muted/20" role="status">
                  <MessageCircle className="h-14 w-14 text-muted-foreground/50 mb-4" aria-hidden />
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1">Nenhuma mensagem ainda</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mb-4">
                    Seja o primeiro a escrever neste canal. Compartilhe dúvidas ou ideias com a comunidade.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {["Olá! Alguém já fez o curso de irrigação?", "Dúvida sobre adubação", "Indicação de leitura"].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className="px-3 py-1.5 rounded-full text-sm bg-muted hover:bg-muted/80 text-foreground border border-border transition-colors focus-ring min-h-[40px]"
                        onClick={() => setMessageInput(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isDeleted = !!msg.deleted_at;
                  const isAuthor = user?.id === msg.user_id;
                  const showContent = !isDeleted || isAdmin;
                  const displayAuthorName = displayName(msg.full_name);

                  return (
                    <div key={msg.id} className="group">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-semibold text-foreground">{displayAuthorName}</span>
                          {msg.community_role && !isDeleted && (
                            <Badge variant={msg.community_role === "tutor" ? "default" : "secondary"} className="text-[10px] px-1.5 py-0">
                              {msg.community_role === "tutor" ? "Tutor" : "Aluno"}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">{formatMessageTime(msg.inserted_at)}</span>
                          {isAuthor && !isDeleted && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 focus-ring rounded ml-auto"
                              aria-label="Apagar mensagem"
                              onClick={() => handleDeleteMessage(msg.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                        {isDeleted ? (
                          <p className="mt-0.5 text-sm text-muted-foreground italic">
                            {isAdmin ? (
                              <>
                                Mensagem apagada pelo autor (conteúdo mantido para investigação).
                                <span className="block mt-1 text-foreground/70 not-italic border-l-2 border-muted-foreground/30 pl-2">
                                  {msg.content}
                                </span>
                              </>
                            ) : (
                              "Mensagem apagada."
                            )}
                          </p>
                        ) : (
                          <>
                            {(() => {
                              const replyMatch = msg.content.match(/^Em resposta a ([^:]+): "([^"]*)"\n?([\s\S]*)$/);
                              if (replyMatch) {
                                const [, quoteName, quoteText, body] = replyMatch;
                                return (
                                  <div className="mt-0.5 space-y-1.5">
                                    <div className="flex items-stretch gap-2 rounded-r border-l-2 border-primary bg-muted/40 py-1.5 pl-2 pr-2">
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium text-primary">{quoteName.trim()}</p>
                                        <p className="text-xs text-muted-foreground line-clamp-2">{quoteText}</p>
                                      </div>
                                    </div>
                                    {body.trim() ? (
                                      <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words">{body.trim()}</p>
                                    ) : null}
                                  </div>
                                );
                              }
                              return (
                                <p className="mt-0.5 text-sm text-foreground/90 whitespace-pre-wrap break-words">{msg.content}</p>
                              );
                            })()}
                            {msg.image_url && (
                              <div className="mt-2 rounded-lg overflow-hidden border border-border bg-muted/50 max-w-xs">
                                <img src={msg.image_url} alt="Anexo" className="max-h-40 object-cover w-full" />
                              </div>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="mt-1 h-7 gap-1 text-xs text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 focus-ring rounded"
                              aria-label={`Responder à mensagem de ${displayAuthorName}`}
                              onClick={() => handleReply(msg.id, displayAuthorName, msg.content)}
                            >
                              <Reply className="h-3 w-3" />
                              Responder
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={scrollRef} aria-hidden />
            </div>
          </ScrollArea>

          {/* Input de mensagem */}
          <div className="border-t border-border p-3">
            {!user ? (
              <p className="text-sm text-muted-foreground text-center py-2">Faça login para enviar mensagens.</p>
            ) : !activeChannel ? null : isAdminOnlyChannel ? (
              <p className="text-sm text-muted-foreground text-center py-2">Apenas administradores podem publicar neste canal.</p>
            ) : (
              <div className="space-y-1">
                {replyingTo && (
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 py-1.5 pl-3 pr-2">
                    <div className="min-w-0 flex-1 border-l-2 border-primary pl-2">
                      <p className="text-xs font-medium text-primary">{replyingTo.authorName}</p>
                      <p className="text-xs text-muted-foreground truncate">{replyingTo.content.length > 50 ? replyingTo.content.slice(0, 50) + "…" : replyingTo.content}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 flex-shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label="Cancelar resposta"
                      onClick={() => setReplyingTo(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                <div className="flex items-end gap-1.5 sm:gap-2 rounded-xl border border-input bg-background px-2 sm:px-3 py-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  aria-hidden
                  onChange={handleImageSelect}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 sm:h-10 sm:w-10 text-muted-foreground hover:text-foreground flex-shrink-0"
                  aria-label="Anexar imagem"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" className="h-9 w-9 sm:h-10 sm:w-10 text-muted-foreground hover:text-foreground flex-shrink-0 hidden sm:flex" aria-label="Inserir emoji">
                      <Smile className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-0" align="start" side="top">
                    <EmojiPicker onEmojiClick={insertEmoji} theme="light" width={320} height={360} searchDisabled={false} />
                  </PopoverContent>
                </Popover>
                {pendingImageUrl && (
                  <div className="relative flex-shrink-0">
                    <img src={pendingImageUrl} alt="Anexo" className="h-10 w-10 rounded object-cover border border-border" />
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="absolute -right-1 -top-1 h-5 w-5 rounded-full"
                      aria-label="Remover imagem"
                      onClick={() => setPendingImageUrl(null)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                <Textarea
                  ref={messageInputRef}
                  placeholder="Escreva uma mensagem..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  aria-label="Escrever mensagem no canal"
                  className="min-h-[40px] max-h-32 flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 resize-none py-2"
                  rows={1}
                />
                <Button
                  type="button"
                  size="icon"
                  onClick={handleSend}
                  disabled={sending || (!messageInput.trim() && !pendingImageUrl)}
                  aria-label="Enviar mensagem"
                  className="h-10 w-10 flex-shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 focus-ring min-w-[40px] min-h-[40px]"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground px-1 hidden sm:block">Enter envia · Shift+Enter quebra linha</p>
            </div>
            )}
          </div>
        </section>
      </div>
    </TooltipProvider>
  );
}
