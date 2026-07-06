"use client"

import { Card } from "@/src/components/ui/card";
import { money, num } from "@/src/lib/format";
import { useStore } from "@/src/lib/store";
import { ProductType, SaleItemType, SaleType } from "@/src/lib/types";
import { TrendingUp, Package, ShoppingCart, AlertTriangle, Beer, Boxes } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area,
} from "recharts";
import { ValueType } from "recharts/types/component/DefaultTooltipContent";

export default function Dashboard() {
  const { products, sales } = useStore();

  const since = new Date(); since.setDate(since.getDate() - 13);
  const recentSales = sales.filter(s => new Date(s.created_at) >= since);
  const items = recentSales.flatMap(s => s.product_details);

  const today = new Date().toISOString().slice(0, 10);
  const salesToday = sales.filter(s => s.created_at.startsWith(today));
  const revenueToday = salesToday.reduce((a, s) => Number(a) + Number(s.total_amount), 0);
  const revenueTotal = recentSales.reduce((a, s) => Number(a) + Number(s.total_amount), 0);
  const piecesSold = items.reduce((a, i) => Number(a) + Number(i.pieces_total), 0);
  const lowStock = products ? products.filter(p => Number(p.stock_pieces) <= Number(p.low_stock_threshold)) : [];
  const inventoryValue = products ? products.reduce((a, p) => Number(a) + Number(p.stock_pieces) * Number(p.price_per_piece), 0) : 0;

  const days: { date: string; label: string; revenue: number; orders: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const ss = sales.filter(s => s.created_at.startsWith(key));
    days.push({
      date: key,
      label: d.toLocaleDateString("en", { weekday: "short" }),
      revenue: ss.reduce((a, s) => Number(a) + Number(s.total_amount), 0),
      orders: ss.length,
    });
  }

  const byProduct: Record<string, { name: string; revenue: number; pieces: number }> = {};
  items.forEach(it => {
    const k = it.product_name;
    byProduct[k] = byProduct[k] || { name: k, revenue: 0, pieces: 0 };
    byProduct[k].revenue += Number(it.subtotal);
    byProduct[k].pieces += Number(it.pieces_total);
  });
  const topProducts = Object.values(byProduct).sort((a, b) => b.revenue - a.revenue).slice(0, 6);

  const byCat: Record<string, number> = {};
  products?.forEach(p => { byCat[p?.category] = byCat[p.category] + Number(p.stock_pieces); });
  const catData = Object.entries(byCat).map(([name, value]) => ({ name, value }));
  const catColors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

  const cratePieces = items.filter(i => i.unit_type === "crate").reduce((a, i) => a + Number(i.pieces_total), 0);
  const piecePieces = items.filter(i => i.unit_type === "piece").reduce((a, i) => a + Number(i.pieces_total), 0);
  const split = [
    { name: "Crates", value: cratePieces },
    { name: "Pieces", value: piecePieces },
  ];

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-primary font-semibold">Live Overview</p>
          <h1 className="text-3xl md:text-4xl font-extrabold">Today at a glance</h1>
          <p className="text-muted-foreground text-sm mt-1">{new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={TrendingUp} label="Revenue today" value={money(revenueToday)} sub={`${salesToday.length} orders`} tone="brand" />
        <Stat icon={ShoppingCart} label="Pieces sold (14d)" value={num(piecesSold)} sub={`${money(revenueTotal)} total`} tone="accent" />
        <Stat icon={Package} label="Inventory value" value={money(inventoryValue)} sub={products ? `${products.length} SKUs` : "0 SKUs"} tone="muted" />
        <Stat icon={AlertTriangle} label="Low stock alerts" value={String(lowStock.length)} sub={lowStock.length ? "needs restock" : "all good"} tone={lowStock.length ? "warn" : "success"} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold">Revenue — last 14 days</h3>
              <p className="text-xs text-muted-foreground">Daily totals and order count</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={days}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5}/>
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2}/>
              <XAxis dataKey="label" fontSize={12} stroke="var(--color-muted-foreground)"/>
              <YAxis fontSize={12} stroke="var(--color-muted-foreground)" tickFormatter={v=>`${v/1000}k`}/>
              <Tooltip contentStyle={{borderRadius:12, border:"1px solid var(--color-border)"}} formatter={(value:ValueType | undefined)=>money(value as number)}/>
              <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#rev)"/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold mb-1">Stock by category</h3>
          <p className="text-xs text-muted-foreground mb-2">Pieces on hand</p>
          {catData.length === 0 ? <Empty/> :
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={catData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {catData.map((_, i) => <Cell key={i} fill={catColors[i % catColors.length]} />)}
              </Pie>
              <Tooltip formatter={(value:ValueType | undefined)=>num(value as number)+" pcs"} contentStyle={{borderRadius:12, border:"1px solid var(--color-border)"}}/>
              <Legend wrapperStyle={{fontSize:12}}/>
            </PieChart>
          </ResponsiveContainer>}
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-6 lg:col-span-2">
          <h3 className="font-bold mb-1">Top selling products</h3>
          <p className="text-xs text-muted-foreground mb-3">By revenue, last 14 days</p>
          {topProducts.length === 0 ? <Empty/> :
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topProducts} layout="vertical" margin={{left:30}}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2}/>
              <XAxis type="number" fontSize={12} stroke="var(--color-muted-foreground)" tickFormatter={v=>`${v/1000}k`}/>
              <YAxis type="category" dataKey="name" width={120} fontSize={12} stroke="var(--color-muted-foreground)"/>
              <Tooltip contentStyle={{borderRadius:12, border:"1px solid var(--color-border)"}} formatter={(value:ValueType | undefined)=>money(value as number)}/>
              <Bar dataKey="revenue" fill="var(--color-accent)" radius={[0,8,8,0]}/>
            </BarChart>
          </ResponsiveContainer>}
        </Card>

        <Card className="p-6">
          <h3 className="font-bold mb-1">Crate vs Piece</h3>
          <p className="text-xs text-muted-foreground mb-2">Sales channel mix</p>
          {cratePieces + piecePieces === 0 ? <Empty/> :
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={split} dataKey="value" nameKey="name" outerRadius={95}>
                <Cell fill="var(--color-primary)"/>
                <Cell fill="var(--color-accent)"/>
              </Pie>
              <Tooltip formatter={(value:ValueType | undefined)=>num(value as number)+" pcs"} contentStyle={{borderRadius:12, border:"1px solid var(--color-border)"}}/>
              <Legend wrapperStyle={{fontSize:12}}/>
            </PieChart>
          </ResponsiveContainer>}
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">Low stock — restock soon</h3>
            <AlertTriangle className="size-4 text-warning"/>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">All products are above their low-stock threshold. </p>
          ) : (
            <ul className="divide-y">
              {lowStock.map(p => (
                <li key={p._id} className="py-3 flex items-center gap-3">
                  <div className="size-9 rounded-lg bg-warning/15 text-warning grid place-items-center"><Beer className="size-4"/></div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.brand} • {p.category}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{p.stock_pieces} pcs</div>
                    <div className="text-[11px] text-muted-foreground">min {p.low_stock_threshold}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">Orders trend</h3>
            <Boxes className="size-4 text-primary"/>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={days}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2}/>
              <XAxis dataKey="label" fontSize={12} stroke="var(--color-muted-foreground)"/>
              <YAxis fontSize={12} stroke="var(--color-muted-foreground)" allowDecimals={false}/>
              <Tooltip contentStyle={{borderRadius:12, border:"1px solid var(--color-border)"}}/>
              <Line type="monotone" dataKey="orders" stroke="var(--color-accent)" strokeWidth={3} dot={{r:3}}/>
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub, tone }: any) {
  const tones: Record<string,string> = {
    brand: "bg-gradient-brand text-primary-foreground",
    accent: "bg-gradient-accent text-accent-foreground",
    muted: "bg-secondary text-secondary-foreground",
    warn: "bg-warning/20 text-warning",
    success: "bg-success/15 text-success",
  };
  return (
    <Card className="p-5 shadow-soft">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
          <p className="text-xs md:text-sm font-extrabold mt-1.5" title={value.toString()}>
            {value.toString().length > 16 ? value.toString().slice(0, 16) + "..." : value.toString()}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{sub}</p>
        </div>
        <div className={`size-11 rounded-xl grid place-items-center ${tones[tone] || tones.muted}`}>
          <Icon className="size-5"/>
        </div>
      </div>
    </Card>
  );
}

function Empty() {
  return <div className="h-[200px] grid place-items-center text-sm text-muted-foreground">No data yet — record a sale to see this come alive.</div>;
}
