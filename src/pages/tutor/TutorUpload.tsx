import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, FileCheck2, FileType2, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function TutorUpload() {
  return (
    <Card>
      <CardContent className="p-8 text-center space-y-4">
        <UploadCloud className="h-10 w-10 mx-auto text-brand-blue" />
        <h2 className="font-heading text-xl font-bold">Upload rápido</h2>
        <p className="text-muted-foreground">
          Use o formulário de aula para enviar vídeo, PDF/material e thumbnail vinculados ao módulo correto.
        </p>
        <Button asChild>
          <Link to="/tutor/aula/nova">Abrir formulário de aula</Link>
        </Button>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Badge variant="outline"><Video className="h-3.5 w-3.5 mr-1" /> MP4/WEBM/MOV</Badge>
          <Badge variant="outline"><FileType2 className="h-3.5 w-3.5 mr-1" /> PDF</Badge>
          <Badge variant="outline"><FileCheck2 className="h-3.5 w-3.5 mr-1" /> JPG/PNG/WEBP</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

