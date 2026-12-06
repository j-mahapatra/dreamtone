import { checkAuth } from "@/actions/auth";
import { Header } from "@/components/header";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Soundbar } from "@/components/soundbar";
import { SidebarInset } from "@/components/ui/sidebar";

export default async function MainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await checkAuth();

  return (
    <div className="flex h-full w-full flex-1">
      <AppSidebar />
      <div className="flex h-full w-full">
        <SidebarInset className="flex h-screen flex-col">
          <Header />
          <main className="flex-1 overflow-auto">{children}</main>
          <Soundbar />
        </SidebarInset>
      </div>
    </div>
  );
}
