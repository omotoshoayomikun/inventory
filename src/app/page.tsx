"use client"


import { Card } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import Link from "next/link";
import { Boxes, Sparkles } from "lucide-react";
import SignUpCard from "../components/SignUpCard";
import SignInCard from "../components/SignInCard";
import { Suspense } from "react";


export default function Home() {



  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative bg-gradient-hero text-white p-12 flex-col justify-between overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-80 h-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="size-11 grid place-items-center rounded-xl bg-gradient-accent text-accent-foreground shadow-glow">
            <Boxes className="size-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight">CrateFlow</span>
        </div>
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <Sparkles className="size-3.5" /> Built for drink distributors
          </div>
          <h1 className="text-5xl font-extrabold leading-tight">
            Move crates. <br /> Count pieces. <br /> <span className="text-accent">Win the day.</span>
          </h1>
          <p className="text-white/70 max-w-md">
            Track every bottle, restock in seconds, sell by crate or piece, and watch your shop's pulse live on the dashboard.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            {[["+18%", "Avg revenue"], ["3.2s", "Per sale"], ["100%", "Stock accuracy"]].map(([a, b]) => (
              <div key={b} className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <div className="text-2xl font-bold text-accent">{a}</div>
                <div className="text-xs text-white/60">{b}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-white/40">© CrateFlow Inventory Suite</p>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12 bg-background">
        <Card className="w-full max-w-md p-8 shadow-soft">
          <div className="mb-6 lg:hidden flex items-center gap-2">
            <div className="size-9 grid place-items-center rounded-lg bg-gradient-brand text-primary-foreground"><Boxes className="size-5" /></div>
            <span className="font-bold text-lg">CrateFlow</span>
          </div>
          <h2 className="text-2xl font-bold">Welcome</h2>
          <p className="text-sm text-muted-foreground mt-1">Sign in to Mummy Dara store to manage your stock and sales.</p>

          <Tabs defaultValue="signin" className="mt-6">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Create account</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <Suspense fallback={<div>Loading...</div>}>
                <SignInCard />
              </Suspense>
            </TabsContent>
            <TabsContent value="signup">
              <SignUpCard />
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
