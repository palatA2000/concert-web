import { AdminSidebar } from "./components/admin-sidebar";
import type { ReactNode } from "react";

export default function ConcertsLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-transparent">
      <main className="grid min-h-screen border-x border-slate-300 bg-[#ededed] md:grid-cols-[190px_1fr]">
        <AdminSidebar />
        <section className="p-4 sm:p-5">{children}</section>
      </main>
    </div>
  );
}
