import ProtectedRoute from "@/components/auth/guards/ProtectedRoute";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute requireOnboarding={true}>{children}</ProtectedRoute>;
}
