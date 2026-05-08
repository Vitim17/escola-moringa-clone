import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, SendHorizontal, AlertCircle } from "lucide-react";
import { EmptyState } from "@/components/ds";
import { cn } from "@/lib/utils";

type Role = "aluno" | "tutor" | "admin" | null;
interface Cat {
  id: string;
  name: string;
  display_order: number | null;
}
interface Channel {
  id: string;
  category_id: string | null;
  name: string;
  visibility: string;
  display_order: number;
}
interface Message {
  id: string;
  channel_id: string;
  user_id: string;
  content: string;
  created_at: string;
  is_deleted: boolean;
  is_pinned: boolean;
  attachment_url: string | null;
  author_name?: string | null;
  author_role?: Role;
}

const roleLabel = (role: Role) => (role === "admin" ? "Admin" : role === "tutor" ? "Tutor" : "Aluno");

export default function CommunityHub() {
  const { user } = useAuth();
  const { channelId } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Cat[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [active, setActive] = useState<Channel | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");
  const [sendError, setSendError] = useState<string>("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadChannels = useCallback(async () => {
    const [catRes, chRes] = await Promise.all([
      supabase.from("community_categories").select("id,name,display_order").eq("is_active", true).order("display_order"),
      supabase.from("community_channels").select("id,category_id,name,visibility,display_order").eq("is_active", true).order("display_order"),
    ]);
    const cats = (catRes.data ?? []) as Cat[];
    const chs = (chRes.data ?? []) as Channel[];
    setCategories(cats);
    setChannels(chs);

    const desktop = typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

    if (channelId) {
      const sel = chs.find((c) => c.id === channelId) ?? null;
      setActive(sel);
    } else {
      setActive(null);
      if (desktop && chs.length > 0) {
        navigate(`/escola/comunidade/canal/${chs[0].id}`, { replace: true });
      }
    }
    setLoading(false);
  }, [channelId, navigate]);

  const loadMessages = useCallback(async (id: string) => {
    const { data } = await supabase
      .from("community_messages")
      .select("id,channel_id,user_id,content,attachment_url,is_deleted,is_pinned,created_at")
      .eq("channel_id", id)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: true });
    const rows = (data ?? []) as Message[];
    const ids = [...new Set(rows.map((r) => r.user_id))];
    if (ids.length) {
      const { data: prof } = await supabase.from("profiles").select("user_id,full_name,role").in("user_id", ids);
      type ProfRow = { user_id: string; full_name?: string | null; role?: string | null };
      const map = new Map<string, ProfRow>((prof as ProfRow[] | null)?.map((p) => [p.user_id, p]) ?? []);
      rows.forEach((m) => {
        const p = map.get(m.user_id);
        m.author_name = p?.full_name ?? "Usuário";
        m.author_role = (p?.role ?? "aluno") as Role;
      });
    }
    setMessages(rows);
  }, []);

  useEffect(() => {
    void loadChannels();
  }, [loadChannels]);

  useEffect(() => {
    if (active) void loadMessages(active.id);
  }, [active?.id, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!active) return;
    const ch = supabase
      .channel(`community-room-${active.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_messages", filter: `channel_id=eq.${active.id}` },
        () => {
          void loadMessages(active.id);
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [active?.id, loadMessages]);

  const grouped = useMemo(() => {
    return categories.map((cat) => ({ cat, channels: channels.filter((c) => c.category_id === cat.id) }));
  }, [categories, channels]);

  const send = async () => {
    if (!active || !user || !text.trim()) return;
    setSending(true);
    setSendError("");
    const { error } = await supabase.from("community_messages").insert({
      channel_id: active.id,
      user_id: user.id,
      content: text.trim(),
    });
    if (error) {
      setSendError(error.message);
      setSending(false);
      return;
    }
    setText("");
    setSending(false);
  };

  const showChannelList = !channelId;
  const showChatPane = Boolean(channelId);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!channels.length) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="Comunidade sem canais"
        description="Peça ao administrador para criar categorias e canais."
      />
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col gap-4 lg:grid lg:min-h-[calc(100dvh-10rem)] lg:grid-cols-[minmax(0,280px)_1fr] lg:gap-4">
      {/* Lista de canais — mobile: tela cheia; desktop: coluna */}
      <div
        className={cn(
          "flex min-h-0 flex-col overflow-hidden rounded-2xl border bg-card/70",
          showChatPane ? "hidden lg:flex" : "flex flex-1",
          "lg:max-h-[calc(100dvh-10rem)]"
        )}
      >
        <div className="border-b px-4 py-3">
          <h2 className="font-heading text-base font-semibold md:text-lg">Canais</h2>
          <p className="text-xs text-muted-foreground">Escolha um canal para conversar</p>
        </div>
        <ScrollArea className="min-h-[40dvh] flex-1 lg:min-h-0">
          <div className="space-y-4 p-3">
            {grouped.map(({ cat, channels: chs }) => (
              <div key={cat.id}>
                <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{cat.name}</p>
                <div className="space-y-1">
                  {chs.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        navigate(`/escola/comunidade/canal/${c.id}`);
                      }}
                      className={cn(
                        "flex min-h-[44px] w-full items-center rounded-xl px-3 py-2.5 text-left text-sm font-medium transition",
                        active?.id === c.id ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-muted"
                      )}
                    >
                      <span className="truncate"># {c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat */}
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-card/70",
          showChatPane ? "flex min-h-[65dvh]" : "hidden lg:flex",
          "lg:min-h-[calc(100dvh-10rem)]"
        )}
      >
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <MessageSquare className="h-4 w-4 shrink-0 text-brand-blue" />
          <h3 className="min-w-0 flex-1 truncate font-semibold">{active?.name ?? "Canal"}</h3>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-3 p-4">
            {messages.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="Sem mensagens neste canal"
                description="Seja o primeiro a iniciar a conversa."
              />
            ) : (
              messages.map((m) => (
                <div key={m.id} className="rounded-xl border bg-background/70 p-3">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{m.author_name}</p>
                    <Badge variant={m.author_role === "admin" ? "default" : "secondary"}>{roleLabel(m.author_role ?? "aluno")}</Badge>
                    {m.is_pinned && (
                      <Badge variant="outline" className="text-[10px]">
                        Fixada
                      </Badge>
                    )}
                  </div>
                  {m.is_deleted ? (
                    <p className="text-sm italic text-muted-foreground">Mensagem removida.</p>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>
                  )}
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        <div className="border-t pb-safe">
          <div className="space-y-2 p-3">
            {sendError ? (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-2 text-xs text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {sendError}
              </div>
            ) : null}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escreva sua mensagem..."
                rows={3}
                className="min-h-[88px] flex-1 resize-none sm:min-h-[72px]"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
              />
              <Button
                type="button"
                className="min-h-[44px] w-full shrink-0 sm:w-auto sm:min-w-[44px]"
                onClick={() => void send()}
                disabled={sending || !text.trim() || !active}
              >
                {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <SendHorizontal className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
