"use client"
import { useState } from "react";
import { useStore } from "@/src/lib/store";
import { SaleItemType, SaleType } from "@/src/lib/types";
import { Card } from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Input } from "@/src/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { money, num } from "@/src/lib/format";
import { Search, Receipt, Eye, TrendingUp, ShoppingBag, Coins } from "lucide-react";
import HistoryCard from "@/src/components/HistoryCard";
import HistoryDialog from "@/src/components/HistoryDialog";


export default function HistoryPage() {
  const { sales } = useStore();
  const [q, setQ] = useState("");
  const [view, setView] = useState<SaleType | null>(null);

  const filtered: SaleType[] = sales.filter(s =>
    !q || s._id.includes(q) || (s.customer_name ?? "").toLowerCase().includes(q.toLowerCase())
  );

  const today = new Date().toISOString().slice(0, 10);
  const stats = sales.reduce((a, s) => {
    a.total += s.total_amount; a.count += 1;
    if (s.created_at.startsWith(today)) { a.todayTotal += s.total_amount; a.todayCount += 1; }
    return a;
  }, { total: 0, count: 0, todayTotal: 0, todayCount: 0 });



  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto">
      <header>
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">Records</p>
        <h1 className="text-3xl font-extrabold">Sales History</h1>
        <p className="text-muted-foreground text-sm">Every transaction, neatly logged.</p>
      </header>

      <div className="grid sm:grid-cols-3 gap-4">
        <Mini icon={TrendingUp} label="Today" value={money(stats.todayTotal)} sub={`${stats.todayCount} orders`} />
        <Mini icon={ShoppingBag} label="All-time orders" value={num(stats.count)} sub="recorded sales" />
        <Mini icon={Coins} label="All-time revenue" value={money(stats.total)} sub="across the books" />
      </div>

      <HistoryCard q={q} setQ={setQ} filtered={filtered} setView={setView} />

      <HistoryDialog view={view} setView={setView} />
    </div>
  );
}

function Mini({ icon: Icon, label, value, sub }: any) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="text-2xl font-extrabold mt-1">{value}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
        <div className="size-10 grid place-items-center rounded-xl bg-secondary"><Icon className="size-5 text-primary" /></div>
      </div>
    </Card>
  );
}
