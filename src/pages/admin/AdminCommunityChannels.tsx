import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Cat { id: string; name: string; }
interface Course { id: string; title: string; }
interface Channel { id: string; name: string; visibility: string; is_active: boolean; }

export default function AdminCommunityChannels() {
  const [cats, setCats] = useState<Cat[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [rows, setRows] = useState<Channel[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category_id: "",
    visibility: "all",
    course_id: "",
  });

  const load = async () => {
    const [catRes, courseRes, channelRes] = await Promise.all([
      supabase.from("community_categories").select("id,name").eq("is_active", true).order("display_order"),
      supabase.from("courses").select("id,title").eq("is_active", true).order("title"),
      supabase.from("community_channels").select("id,name,visibility,is_active").order("display_order"),
    ]);
    setCats((catRes.data as Cat[] | null) ?? []);
    setCourses((courseRes.data as Course[] | null) ?? []);
    setRows((channelRes.data as Channel[] | null) ?? []);
  };

  useEffect(() => { void load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    await supabase.from("community_channels").insert({
      name: form.name,
      description: form.description || null,
      category_id: form.category_id || null,
      visibility: form.visibility,
      course_id: form.visibility === "enrolled" ? (form.course_id || null) : null,
      is_active: true,
      display_order: rows.length + 1,
      slug: form.name.toLowerCase().replace(/\s+/g, "-"),
    });
    setForm({ name: "", description: "", category_id: "", visibility: "all", course_id: "" });
    void load();
  };

  const toggle = async (id: string, active: boolean) => {
    await supabase.from("community_channels").update({ is_active: !active }).eq("id", id);
    void load();
  };

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-bold">Canais da Comunidade</h2>
      <Card>
        <CardContent className="p-5">
          <form className="space-y-3" onSubmit={create}>
            <div><Label>Nome</Label><Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required /></div>
            <div><Label>Descrição</Label><Textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} /></div>
            <div><Label>Categoria</Label><Select value={form.category_id} onValueChange={(v) => setForm((p) => ({ ...p, category_id: v }))}><SelectTrigger><SelectValue placeholder="Selecione categoria" /></SelectTrigger><SelectContent>{cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Visibilidade</Label><Select value={form.visibility} onValueChange={(v) => setForm((p) => ({ ...p, visibility: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">all</SelectItem><SelectItem value="enrolled">enrolled</SelectItem><SelectItem value="tutors">tutors</SelectItem><SelectItem value="admins">admins</SelectItem></SelectContent></Select></div>
            {form.visibility === "enrolled" && (
              <div><Label>Curso vinculado</Label><Select value={form.course_id} onValueChange={(v) => setForm((p) => ({ ...p, course_id: v }))}><SelectTrigger><SelectValue placeholder="Selecione curso" /></SelectTrigger><SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select></div>
            )}
            <Button type="submit">Criar canal</Button>
          </form>
        </CardContent>
      </Card>
      {rows.map((r) => (
        <Card key={r.id}>
          <CardContent className="p-4 flex items-center justify-between">
            <div><p className="font-medium">{r.name}</p><p className="text-sm text-muted-foreground">{r.visibility}</p></div>
            <Button variant={r.is_active ? "outline" : "default"} size="sm" onClick={() => void toggle(r.id, r.is_active)}>
              {r.is_active ? "Desativar" : "Ativar"}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

