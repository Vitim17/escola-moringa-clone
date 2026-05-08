import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ds";

interface MessageRow {
  id: string;
  content: string;
  channel_id: string;
  user_id: string;
  is_pinned: boolean;
  is_deleted: boolean;
  created_at: string;
}

export default function AdminCommunity() {
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<MessageRow[]>([]);

  const load = async () => {
    const { data } = await supabase
      .from("community_messages")
      .select("id,content,channel_id,user_id,is_pinned,is_deleted,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    setMessages((data as MessageRow[] | null) ?? []);
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const pin = async (m: MessageRow) => {
    await supabase.from("community_messages").update({ is_pinned: !m.is_pinned }).eq("id", m.id);
    void load();
  };

  const softDelete = async (m: MessageRow) => {
    if (!confirm("Ocultar esta mensagem para os usuários?")) return;
    await supabase.from("community_messages").update({ is_deleted: true }).eq("id", m.id);
    void load();
  };

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-heading text-2xl font-bold">Moderação da Comunidade</h2>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm"><Link to="/admin/comunidade/categorias">Categorias</Link></Button>
          <Button asChild variant="outline" size="sm"><Link to="/admin/comunidade/canais">Canais</Link></Button>
        </div>
      </div>
      {messages.length === 0 ? (
        <EmptyState
          title="Sem mensagens na comunidade"
          description="As mensagens aparecerão aqui para moderação."
        />
      ) : messages.map((m) => (
        <Card key={m.id}>
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline">Canal: {m.channel_id.slice(0, 8)}</Badge>
              {m.is_pinned && <Badge>Fixada</Badge>}
              {m.is_deleted && <Badge variant="secondary">Deletada</Badge>}
            </div>
            <p className="text-sm">{m.content}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => void pin(m)}>{m.is_pinned ? "Desfixar" : "Fixar"}</Button>
              {!m.is_deleted && <Button variant="destructive" size="sm" onClick={() => void softDelete(m)}>Moderar (ocultar)</Button>}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

