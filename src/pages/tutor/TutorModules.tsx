import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface ModuleRow {
  id: string;
  title: string;
  description: string | null;
}

export default function TutorModules() {
  const { courseId } = useParams();
  const { user, isAdmin } = useAuth();
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const fetchData = async () => {
    if (!courseId || !user) return;
    const { data } = await supabase.from("modules").select("id,title,description").eq("course_id", courseId).order("display_order");
    setModules((data as ModuleRow[] | null) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void fetchData();
  }, [courseId, user]);

  const createModule = async (e: FormEvent) => {
    e.preventDefault();
    if (!courseId || !user) return;
    await supabase.from("modules").insert({
      course_id: courseId,
      title,
      description: description || null,
      created_by: user.id,
      is_active: true,
      display_order: modules.length + 1,
    });
    setTitle("");
    setDescription("");
    void fetchData();
  };

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Novo módulo</h3>
          <form className="space-y-3" onSubmit={createModule}>
            <div><Label>Título</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
            <div><Label>Descrição</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} /></div>
            <Button type="submit">Criar módulo</Button>
          </form>
        </CardContent>
      </Card>
      {modules.map((m) => (
        <Card key={m.id}>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">{m.title}</p>
              {m.description ? <p className="text-sm text-muted-foreground">{m.description}</p> : null}
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to={`/tutor/modulo/${m.id}/aulas`}>Ver aulas</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

