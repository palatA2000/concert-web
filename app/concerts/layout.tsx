import { AdminSidebar } from "./components/admin-sidebar";
import type { ReactNode } from "react";
import { AuthUserProvider } from "@/app/auth/components/auth-user-provider";

export default function ConcertsLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-transparent">
      <AuthUserProvider>
        <main className="grid min-h-screen border-x border-slate-300 bg-[#ededed] md:h-screen md:grid-cols-[190px_1fr] md:overflow-hidden">
          <AdminSidebar />
          <section className="p-4 sm:p-5 md:min-h-0 md:overflow-y-auto">
            {children}
          </section>
        </main>
      </AuthUserProvider>
    </div>
  );
}
