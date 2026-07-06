

import type { ReactNode } from "react";
import {Sidebar, SidebarDesktop} from "@/src/components/shared/Sidebar";



export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {


  
  return (
    <div className="min-h-screen flex bg-background">
      <SidebarDesktop />

      <div className="flex-1 flex flex-col min-w-0">
       <Sidebar />
        <main className="flex-1 overflow-auto md:ml-64 ml-0">{children}</main>
      </div>
    </div>
  );
}
