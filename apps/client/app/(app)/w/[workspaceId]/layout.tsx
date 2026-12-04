import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/navigation/appsidebar/AppSidebar";
import { UpdateLastWorkspace } from "@/components/workspace/UpdateLastWorkspace";
import { validateParams } from "@/lib/utils/params";
import { redirect } from "next/navigation";
import { CloseSidebarOnNavigate } from "@/components/navigation/CloseSidebarOnNavigate";

export default async function WorkspaceIdLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  if (!validateParams(workspaceId)) {
    redirect("/w");
  }

  return (
    <SidebarProvider>
      <UpdateLastWorkspace workspaceId={workspaceId} />

      <CloseSidebarOnNavigate />

      <AppSidebar workspaceId={workspaceId} />

      <main className="flex min-h-screen w-full min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center border-b px-4 md:hidden">
          <SidebarTrigger />
        </header>
        {children}
      </main>
    </SidebarProvider>
  );
}
