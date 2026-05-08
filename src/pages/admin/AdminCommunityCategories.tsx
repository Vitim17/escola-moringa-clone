import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Cat { id: string; name: string; description: string | null; is_active: boolean; }

export default function AdminCommunityCategories() {
  const [rows, setRows] = useState<Cat[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = async () => {
    const { data } = await supabase.from("community_categories").select("id,name,description,is_active").order("display_order");
    setRows((data as Cat[] | null) ?? []);
  };

  useEffect(() => { void load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    await supabase.from("community_categories").insert({ name, description: description || null, is_active: true });
    setName("");
    setDescription("");
    void load();
  };

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-bold">Categorias da Comunidade</h2>
      <Card>
        <CardContent className="p-5">
          <form className="space-y-3" onSubmit={create}>
            <div><Label>Nome</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div><Label>Descrição</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} /></div>
            <Button type="submit">Criar categoria</Button>
          </form>
        </CardContent>
      </Card>
      {rows.map((r) => (
        <Card key={r.id}><CardContent className="p-4"><p className="font-medium">{r.name}</p><p className="text-sm text-muted-foreground">{r.description}</p></CardContent></Card>
      ))}
    </div>
  );
}

