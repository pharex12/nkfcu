import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Toast = { id: number; title: string; kind: "success" | "error" | "info" };
type Ctx = { toast: (title: string, kind?: Toast["kind"]) => void };

const ToastCtx = createContext<Ctx | null>(null);

// module-level emitter so non-component code can fire toasts
let emit: ((title: string, kind?: Toast["kind"]) => void) | null = null;
export function toast(title: string, kind: Toast["kind"] = "info") {
  emit?.(title, kind);
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  return ctx?.toast ?? ((t: string) => console.log(t));
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const add = useCallback((title: string, kind: Toast["kind"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, title, kind }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3800);
  }, []);

  emit = add;

  const icon = {
    success: <CheckCircle2 className="size-5 text-success" />,
    error: <AlertCircle className="size-5 text-destructive" />,
    info: <Info className="size-5 text-brand" />,
  };

  return (
    <ToastCtx.Provider value={{ toast: add }}>
      <div className="fixed bottom-5 right-5 z-[100] flex w-[340px] max-w-[calc(100vw-2.5rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-scale-in flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-lift"
          >
            {icon[t.kind]}
            <span className="flex-1 text-sm font-medium">{t.title}</span>
            <button
              onClick={() => setToasts((p) => p.filter((x) => x.id !== t.id))}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
