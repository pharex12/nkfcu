import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Snowflake, Wifi, Globe, Lock, Loader2, ShieldCheck, Settings2 } from "lucide-react";
import { api } from "@/lib/api";
import { fmtUSD } from "@/lib/format";
import { AppShell } from "@/components/app-shell";
import { VirtualCard } from "@/components/banking";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

export default function CardsPage() {
  const qc = useQueryClient();
  const cards = useQuery({ queryKey: ["cards"], queryFn: async () => (await api.cards.$get()).json() });
  const list: any[] = cards.data && "cards" in cards.data ? cards.data.cards : [];
  const [selected, setSelected] = useState<string>("");

  useEffect(() => {
    if (list.length && !selected) setSelected(list[0].id);
  }, [list, selected]);

  const card = list.find((c) => c.id === selected);

  const update = useMutation({
    mutationFn: async (patch: any) => {
      const res = await api.cards[":id"].$patch({ param: { id: selected }, json: patch });
      return res.json();
    },
    onMutate: async (patch: any) => {
      await qc.cancelQueries({ queryKey: ["cards"] });
      const prev = qc.getQueryData(["cards"]);
      qc.setQueryData(["cards"], (old: any) => ({
        cards: old.cards.map((c: any) => (c.id === selected ? { ...c, ...patch } : c)),
      }));
      return { prev };
    },
    onError: (_e, _v, ctx: any) => qc.setQueryData(["cards"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["cards"] }),
  });

  return (
    <AppShell title="Cards">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Card stack */}
        <div className="space-y-4">
          {cards.isLoading
            ? [0, 1].map((i) => <div key={i} className="skeleton aspect-[1.586/1] rounded-2xl" />)
            : list.map((c, i) => (
                <button
                  key={c.id}
                  onClick={() => setSelected(c.id)}
                  className={cn(
                    "block w-full text-left transition-all animate-fade-up",
                    `delay-${Math.min(i + 1, 6)}`,
                    selected === c.id ? "scale-100 ring-2 ring-brand ring-offset-4 ring-offset-background rounded-2xl" : "opacity-90 hover:opacity-100",
                  )}
                >
                  <VirtualCard {...c} />
                </button>
              ))}
          <button className="w-full rounded-2xl border border-dashed border-border py-4 text-sm font-semibold text-muted-foreground transition hover:border-brand/40 hover:text-brand">
            + Request a new card
          </button>
        </div>

        {/* Controls */}
        {card ? (
          <div className="animate-fade-up delay-1 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display text-lg font-bold">{card.brand} {card.type === "credit" ? "Credit" : "Debit"}</p>
                  <p className="text-sm text-muted-foreground tnum">•••• {card.last4}</p>
                </div>
                <span className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold",
                  card.frozen ? "bg-warning/10 text-warning" : "bg-success/10 text-success",
                )}>
                  {card.frozen ? "Frozen" : "Active"}
                </span>
              </div>

              <button
                onClick={() => {
                  update.mutate({ frozen: !card.frozen });
                  toast(card.frozen ? "Card unfrozen" : "Card frozen", card.frozen ? "success" : "info");
                }}
                className={cn(
                  "mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition",
                  card.frozen ? "bg-brand text-white hover:bg-brand/90" : "border border-border hover:bg-accent",
                )}
              >
                {update.isPending ? <Loader2 className="size-4 animate-spin" /> : <Snowflake className="size-4" />}
                {card.frozen ? "Unfreeze card" : "Freeze card"}
              </button>
            </div>

            {/* Toggles */}
            <div className="rounded-2xl border border-border bg-card p-2 shadow-card">
              <Toggle
                icon={Wifi}
                title="Contactless payments"
                desc="Tap to pay at terminals"
                on={card.contactless}
                onToggle={() => update.mutate({ contactless: !card.contactless })}
              />
              <Toggle
                icon={Globe}
                title="Online & international"
                desc="E-commerce and overseas purchases"
                on={card.onlinePayments}
                onToggle={() => update.mutate({ onlinePayments: !card.onlinePayments })}
              />
            </div>

            {/* Spending limit */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex items-center gap-2">
                <Settings2 className="size-4 text-brand" />
                <p className="font-display text-sm font-bold">Spending limit</p>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold tnum">
                {card.spendingLimit ? fmtUSD(card.spendingLimit) : "No limit set"}
              </p>
              <input
                type="range"
                min="500"
                max="20000"
                step="500"
                value={card.spendingLimit || 5000}
                onChange={(e) => update.mutate({ spendingLimit: Number(e.target.value) })}
                className="mt-3 w-full accent-brand"
              />
              <div className="mt-1 flex justify-between text-xs text-muted-foreground tnum">
                <span>$500</span>
                <span>$20,000</span>
              </div>
            </div>

            {/* Security note */}
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-accent/40 p-4">
              <ShieldCheck className="size-5 shrink-0 text-brand" />
              <p className="text-sm text-muted-foreground">
                Your card is protected with real-time fraud monitoring and zero-liability coverage on
                unauthorized transactions.
              </p>
            </div>
          </div>
        ) : (
          <div className="skeleton h-96 rounded-2xl" />
        )}
      </div>
    </AppShell>
  );
}

function Toggle({ icon: Icon, title, desc, on, onToggle }: any) {
  return (
    <div className="flex items-center gap-3 rounded-xl p-3.5 transition hover:bg-accent/30">
      <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-brand">
        <Icon className="size-[18px]" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <button
        onClick={onToggle}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          on ? "bg-brand" : "bg-border",
        )}
      >
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}
