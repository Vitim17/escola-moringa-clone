import { useState } from "react";
import { Loader2 } from "lucide-react";

const STORE_URL = "https://www.agromoringa.com/";

export default function StudentStore() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex flex-col h-[calc(100vh-73px)] -m-4 md:-m-6">
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Carregando loja...</span>
        </div>
      )}
      <iframe
        src={STORE_URL}
        title="Loja Agromoringa"
        className={`flex-1 w-full border-0 ${loading ? "hidden" : ""}`}
        onLoad={() => setLoading(false)}
        allow="payment"
        sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation-by-user-activation"
      />
    </div>
  );
}
